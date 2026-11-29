package com.ryanbendall.website;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.nio.file.Path;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.transaction.annotation.Transactional;

/**
 * Checks the tables the admin will later write to. Each rule is tested by inserting a good
 * row (it must work) and a bad row (the database itself must refuse it).
 */
@SpringBootTest
@Transactional // Every test's rows are rolled back, so tests do not affect each other.
class PostsSchemaTest {

    @TempDir
    static Path tempDir;

    @DynamicPropertySource
    static void useTemporaryDatabase(DynamicPropertyRegistry registry) {
        registry.add("app.database.path", () -> tempDir.resolve("posts-schema-test.db").toString());
    }

    @Autowired
    JdbcClient jdbc;

    private void insertPost(String slug, String status, String publishedAt) {
        jdbc.sql("""
                INSERT INTO posts (title, slug, summary, body, status, published_at)
                VALUES ('A title', :slug, 'A summary', 'The **body**', :status, :publishedAt)
                """)
                .param("slug", slug)
                .param("status", status)
                .param("publishedAt", publishedAt)
                .update();
    }

    private int count(String table) {
        return jdbc.sql("SELECT COUNT(*) FROM " + table).query(Integer.class).single();
    }

    @Test
    void postsTableHasTheSpecFields() {
        List<String> columns = jdbc.sql("SELECT name FROM pragma_table_info('posts')")
                .query(String.class)
                .list();

        assertThat(columns).contains("title", "slug", "summary", "body", "status", "published_at");
    }

    @Test
    void aDraftNeedsNoPublishedDate() {
        assertThatCode(() -> insertPost("a-draft", "draft", null)).doesNotThrowAnyException();
    }

    @Test
    void aPublishedPostWithADateIsAccepted() {
        assertThatCode(() -> insertPost("a-post", "published", "2026-01-15T09:00:00Z"))
                .doesNotThrowAnyException();
        assertThat(count("posts")).isEqualTo(1);
    }

    @Test
    void anArchivedPostIsAccepted() {
        assertThatCode(() -> insertPost("old-post", "archived", "2025-06-01T09:00:00Z"))
                .doesNotThrowAnyException();
    }

    @Test
    void duplicateSlugIsRejected() {
        insertPost("same-slug", "draft", null);

        assertThatThrownBy(() -> insertPost("same-slug", "draft", null))
                .isInstanceOf(DataAccessException.class)
                .hasMessageContaining("posts.slug");
    }

    @Test
    void aStatusOutsideTheThreeStatesIsRejected() {
        assertThatThrownBy(() -> insertPost("pending-post", "pending", null))
                .isInstanceOf(DataAccessException.class)
                .hasMessageMatching("(?is).*constraint failed.*");
    }

    @Test
    void statusMustBeLowercase() {
        assertThatThrownBy(() -> insertPost("loud-post", "Published", "2026-01-15T09:00:00Z"))
                .isInstanceOf(DataAccessException.class)
                .hasMessageMatching("(?is).*constraint failed.*");
    }

    @Test
    void aPublishedPostWithoutAPublishedDateIsRejected() {
        assertThatThrownBy(() -> insertPost("undated", "published", null))
                .isInstanceOf(DataAccessException.class)
                .hasMessageMatching("(?is).*constraint failed.*");
    }

    @Test
    void titleSlugSummaryBodyAndStatusAreRequired() {
        for (String column : List.of("title", "slug", "summary", "body", "status")) {
            // Start from a valid row and blank out one required column at a time.
            String sql = """
                    INSERT INTO posts (title, slug, summary, body, status)
                    VALUES (%s, %s, %s, %s, %s)
                    """.formatted(
                    column.equals("title") ? "NULL" : "'t'",
                    column.equals("slug") ? "NULL" : "'s-" + column + "'",
                    column.equals("summary") ? "NULL" : "'m'",
                    column.equals("body") ? "NULL" : "'b'",
                    column.equals("status") ? "NULL" : "'draft'");

            assertThatThrownBy(() -> jdbc.sql(sql).update())
                    .as("a null %s", column)
                    .isInstanceOf(DataAccessException.class)
                    .hasMessageContaining("NOT NULL constraint failed: posts." + column);
        }
    }

    @Test
    void textBlocksCanHoldTheHomeIntroAndAbout() {
        jdbc.sql("INSERT INTO text_blocks (name, content) VALUES ('home_intro', 'Hello')").update();
        jdbc.sql("INSERT INTO text_blocks (name, content) VALUES ('about', 'About me')").update();

        assertThat(count("text_blocks")).isEqualTo(2);
    }

    @Test
    void aTextBlockNameIsUnique() {
        jdbc.sql("INSERT INTO text_blocks (name, content) VALUES ('about', 'One')").update();

        assertThatThrownBy(() ->
                        jdbc.sql("INSERT INTO text_blocks (name, content) VALUES ('about', 'Two')").update())
                .isInstanceOf(DataAccessException.class)
                .hasMessageContaining("text_blocks.name");
    }

    @Test
    void aTextBlockNeedsANameAndContent() {
        assertThatThrownBy(() ->
                        jdbc.sql("INSERT INTO text_blocks (name, content) VALUES (NULL, 'x')").update())
                .isInstanceOf(DataAccessException.class)
                .hasMessageContaining("NOT NULL constraint failed: text_blocks.name");
        assertThatThrownBy(() ->
                        jdbc.sql("INSERT INTO text_blocks (name, content) VALUES ('about', NULL)").update())
                .isInstanceOf(DataAccessException.class)
                .hasMessageContaining("NOT NULL constraint failed: text_blocks.content");
    }

    @Test
    void theNewestFirstListQueryUsesAnIndexWithoutASeparateSort() {
        List<String> plan = jdbc.sql("""
                        EXPLAIN QUERY PLAN
                        SELECT slug FROM posts
                        WHERE status = 'published'
                        ORDER BY published_at DESC
                        LIMIT 10 OFFSET 0
                        """)
                .query((rs, row) -> rs.getString("detail"))
                .list();

        assertThat(String.join(" | ", plan))
                .contains("USING INDEX")
                .doesNotContain("TEMP B-TREE");
    }

    @Test
    void theMigrationInsertsNoContent() {
        assertThat(count("posts")).isZero();
        assertThat(count("text_blocks")).isZero();
    }
}
