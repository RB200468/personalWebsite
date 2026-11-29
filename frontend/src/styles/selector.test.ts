import { describe, expect, it } from "vitest";
import globalCss from "./global.css?raw";
import themesCss from "./themes.css?raw";

const componentCss = import.meta.glob("../**/*.module.css", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

function withoutComments(css: string) {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

// Native controls such as the theme select take their own colours (the open list, scrollbars)
// from color-scheme, so each theme says whether it is light or dark.
describe("color-scheme", () => {
  it.each([
    ["light", "light"],
    ["dark", "dark"],
    ["atom-one-dark", "dark"],
    ["catppuccin-mocha", "dark"],
  ])("%s declares color-scheme: %s", (theme, scheme) => {
    const blocks = [...withoutComments(themesCss).matchAll(/([^{}]+)\{([^}]*)\}/g)];
    const block = blocks.find(([, selector]) =>
      selector.includes(`[data-theme="${theme}"]`),
    );
    expect(block?.[2]).toMatch(new RegExp(`color-scheme:\\s*${scheme}\\s*;`));
  });
});

describe("theme changes", () => {
  it("do not animate: no stylesheet uses transitions or animations", () => {
    const all = { "global.css": globalCss, "themes.css": themesCss, ...componentCss };
    for (const [file, css] of Object.entries(all)) {
      expect(withoutComments(css), file).not.toMatch(/\b(transition|animation)\b/);
    }
  });
});

describe("select focus", () => {
  it("shows the focus ring on the theme select", () => {
    expect(withoutComments(globalCss)).toMatch(
      /select:focus-visible[^{]*\{[^}]*var\(--color-focus-ring\)/,
    );
  });
});
