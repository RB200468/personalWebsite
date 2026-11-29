import { describe, expect, it } from "vitest";
import { contrastRatio } from "./contrast";
import globalCss from "./global.css?raw";
import themesCss from "./themes.css?raw";

// Every CSS Module in the app, so we can check none of them hard-codes a colour.
const componentCss = import.meta.glob("../**/*.module.css", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const THEMES = ["light", "dark", "atom-one-dark", "catppuccin-mocha"];

const TOKENS = [
  "--color-bg",
  "--color-surface",
  "--color-text",
  "--color-text-muted",
  "--color-link",
  "--color-border",
  "--color-accent",
  "--color-focus-ring",
];

// Colours that sit on the page or a surface, with the WCAG AA ratio each needs.
// Text and links need 4.5:1. Borders and focus rings are non-text UI and need 3:1.
const CONTRAST_RULES: [token: string, minimum: number][] = [
  ["--color-text", 4.5],
  ["--color-text-muted", 4.5],
  ["--color-link", 4.5],
  ["--color-accent", 4.5],
  ["--color-border", 3],
  ["--color-focus-ring", 3],
];

function withoutComments(css: string) {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

function readTheme(theme: string): Record<string, string> {
  const blocks = [...withoutComments(themesCss).matchAll(/([^{}]+)\{([^}]*)\}/g)];
  const block = blocks.find(([, selector]) =>
    selector.includes(`[data-theme="${theme}"]`),
  );
  if (!block) throw new Error(`No block for theme "${theme}" in themes.css`);

  const tokens: Record<string, string> = {};
  for (const [, name, value] of block[2].matchAll(/(--[\w-]+):\s*([^;]+);/g)) {
    tokens[name] = value.trim();
  }
  return tokens;
}

describe("theme tokens", () => {
  it.each(THEMES)("%s defines exactly the shared set of tokens", (theme) => {
    expect(Object.keys(readTheme(theme)).sort()).toEqual([...TOKENS].sort());
  });

  it.each(THEMES)("%s uses 6-digit hex colours", (theme) => {
    for (const value of Object.values(readTheme(theme))) {
      expect(value).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it("falls back to the light theme when no data-theme is set", () => {
    const lightSelector = withoutComments(themesCss)
      .split("{")[0]
      .trim();
    expect(lightSelector).toContain(":root");
    expect(lightSelector).toContain('[data-theme="light"]');
  });
});

describe.each(THEMES)("%s contrast (WCAG 2.2 AA)", (theme) => {
  const tokens = readTheme(theme);

  it.each(CONTRAST_RULES)("%s on the page background", (token, minimum) => {
    expect(contrastRatio(tokens[token], tokens["--color-bg"])).toBeGreaterThanOrEqual(
      minimum,
    );
  });

  it.each(CONTRAST_RULES)("%s on a surface", (token, minimum) => {
    expect(
      contrastRatio(tokens[token], tokens["--color-surface"]),
    ).toBeGreaterThanOrEqual(minimum);
  });
});

describe("stylesheets", () => {
  const allCss = {
    "styles/global.css": globalCss,
    "styles/themes.css": themesCss,
    ...componentCss,
  };

  it("finds the component stylesheets it is meant to check", () => {
    expect(Object.keys(componentCss).length).toBeGreaterThan(0);
  });

  it.each(Object.entries(componentCss))(
    "%s hard-codes no colours",
    (_file, css) => {
      expect(withoutComments(css)).not.toMatch(/#[0-9a-f]{3,8}\b/i);
      expect(withoutComments(css)).not.toMatch(/\b(rgb|rgba|hsl|hsla|oklch|lab)\(/i);
      // System colour keywords would also bypass the themes.
      expect(withoutComments(css)).not.toMatch(
        /\b(Canvas|CanvasText|LinkText|Field|FieldText)\b/,
      );
    },
  );

  it.each(Object.entries(allCss))("%s uses no gradients", (_file, css) => {
    expect(withoutComments(css)).not.toMatch(/gradient\(/i);
  });

  it("styles the page, links and focus ring from the theme tokens", () => {
    const css = withoutComments(globalCss);
    expect(css).toMatch(/background:\s*var\(--color-bg\)/);
    expect(css).toMatch(/color:\s*var\(--color-text\)/);
    expect(css).toMatch(/color:\s*var\(--color-link\)/);
    expect(css).toMatch(/:focus-visible[^}]*var\(--color-focus-ring\)/);
  });
});
