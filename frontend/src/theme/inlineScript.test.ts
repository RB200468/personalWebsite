import { afterEach, describe, expect, it } from "vitest";
import indexHtml from "../../index.html?raw";
import { blockStorage, resetThemeState, stubSystemTheme } from "../test/theme";
import { THEMES, THEME_STORAGE_KEY, initialTheme } from "./themes";

afterEach(resetThemeState);

// The small script in index.html sets data-theme before the page first paints.
// It cannot import our modules, so these tests keep it in step with them.
const inlineScript = (() => {
  const match = indexHtml.match(/<script>([\s\S]*?)<\/script>/);
  if (!match) throw new Error("No inline <script> found in index.html");
  return match[1];
})();

function runInlineScript() {
  new Function(inlineScript)();
  return document.documentElement.getAttribute("data-theme");
}

describe("inline theme script in index.html", () => {
  it("runs in the head, before the app script, so there is no flash of the wrong theme", () => {
    const head = indexHtml.slice(0, indexHtml.indexOf("</head>"));
    expect(head).toContain("<script>");
    expect(indexHtml.indexOf("<script>")).toBeLessThan(
      indexHtml.indexOf('<script type="module"'),
    );
  });

  it("reads the same storage key and knows the same theme ids as the app", () => {
    expect(inlineScript).toContain(`getItem("${THEME_STORAGE_KEY}")`);
    for (const { id } of THEMES) {
      expect(inlineScript).toContain(`"${id}"`);
    }
  });

  it.each([
    ["nothing saved", () => {}],
    ["a saved theme", () => localStorage.setItem(THEME_STORAGE_KEY, "catppuccin-mocha")],
    ["an unknown saved value", () => localStorage.setItem(THEME_STORAGE_KEY, "hot-pink")],
    ["blocked storage", blockStorage],
  ])("picks the same theme as the app with %s", (_name, setUp) => {
    for (const prefersDark of [true, false]) {
      resetThemeState();
      stubSystemTheme(prefersDark);
      setUp();

      expect(runInlineScript()).toBe(initialTheme());
    }
  });

  it("uses the saved theme over the OS setting", () => {
    stubSystemTheme(true);
    localStorage.setItem(THEME_STORAGE_KEY, "atom-one-dark");

    expect(runInlineScript()).toBe("atom-one-dark");
  });

  it("follows the OS when nothing is saved", () => {
    stubSystemTheme(false);

    expect(runInlineScript()).toBe("light");
  });
});
