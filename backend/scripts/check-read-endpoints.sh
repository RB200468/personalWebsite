#!/usr/bin/env bash
# Done-when check for ENG-15: the contract must define the public read endpoints, and both
# generators (Spring interfaces and the TypeScript client) must produce code for them.
# It also checks the rules that keep the public API read-only and free of a `status` field.
set -euo pipefail
cd "$(dirname "$0")/.."

API=build/generated/openapi/src/main/java/com/ryanbendall/website/api
MODEL=$API/model
FRONTEND=../frontend/src/api/generated

fail() {
  echo "FAIL: $1" >&2
  exit 1
}

# Not written as `! grep`: bash exempts a negated command from `set -e`, so that form can never fail.
must_contain() { grep -qE "$1" "$2" || fail "$2 does not match: $1"; }
must_not_contain() { if grep -qE "$1" "$2"; then fail "$2 should not match: $1"; fi; }

rm -rf build/generated
./gradlew --quiet generateApi

# Backend: one generated interface per tag, with the right paths.
must_contain '"/api/home"' "$API/HomeApi.java"
must_contain '"/api/about"' "$API/AboutApi.java"
must_contain '"/api/posts"' "$API/PostsApi.java"
must_contain '"/api/posts/\{slug\}"' "$API/PostsApi.java"

# Paging parameters: page starts at 1 (default 1), size defaults to 10 and is capped at 50.
must_contain 'defaultValue = "1"' "$API/PostsApi.java"
must_contain 'defaultValue = "10"' "$API/PostsApi.java"
must_contain '@Min\(value = 1\)' "$API/PostsApi.java"
must_contain '@Max\(value = 50\)' "$API/PostsApi.java"

# Models: the list page, a summary without a body, and a full post with one.
for field in items page size totalItems totalPages; do
  must_contain "private .* $field" "$MODEL/PostPage.java"
done
for field in slug title summary publishedAt; do
  must_contain "private .* $field" "$MODEL/PostSummary.java"
  must_contain "private .* $field" "$MODEL/Post.java"
done
must_not_contain "private .* body" "$MODEL/PostSummary.java"
must_contain "private String body" "$MODEL/Post.java"
must_contain "private String content" "$MODEL/TextBlock.java"
must_contain "private String message" "$MODEL/ApiError.java"

# The public API is read-only.
for api in HomeApi AboutApi PostsApi; do
  must_not_contain 'RequestMethod\.(POST|PUT|PATCH|DELETE)' "$API/$api.java"
done

# No public schema exposes a `status` field (only Health has one).
for model in PostPage PostSummary Post TextBlock ApiError; do
  must_not_contain '[Ss]tatus' "$MODEL/$model.java"
done

# 404 for a missing post and 400 for bad paging are declared.
must_contain 'status code 404' "$API/PostsApi.java"
must_contain 'status code 400' "$API/PostsApi.java"

# Frontend: the client has a function and types for each endpoint.
(cd ../frontend && npm run --silent generate >/dev/null)
for name in getHome getAbout listPosts getPost; do
  must_contain "export const $name " "$FRONTEND/sdk.gen.ts"
done
for type in TextBlock PostPage PostSummary Post ApiError; do
  must_contain "export type $type = " "$FRONTEND/types.gen.ts"
done

echo "read endpoints check passed"
