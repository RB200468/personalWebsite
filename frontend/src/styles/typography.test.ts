import { describe, expect, it } from "vitest";
import globalCss from "./global.css?raw";
import layoutCss from "../components/Layout.module.css?raw";

function withoutComments(css: string) {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

// The declarations inside the first rule whose selector matches `selector` exactly.
function rule(css: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // Selectors can span lines in the source, so compare with whitespace collapsed.
  const flat = withoutComments(css).replace(/\s*,\s*/g, ", ").replace(/\s+/g, " ");
  const match = flat.match(
    new RegExp(`(?:^|[}\\s])${escaped}\\s*\\{([^}]*)\\}`),
  );
  if (!match) throw new Error(`No "${selector}" rule found`);
  return match[1];
}

describe("base typography", () => {
  it("defines the text and mono font stacks with system fallbacks", () => {
    const root = rule(globalCss, ":root");
    expect(root).toMatch(/--font-text:\s*Inter[^;]*sans-serif/);
    expect(root).toMatch(/--font-mono:\s*["']?JetBrains Mono["']?[^;]*monospace/);
  });

  it("sets body text in Inter at 1rem or more, with a 1.5 line height", () => {
    const body = rule(globalCss, "body");
    expect(body).toMatch(/font-family:\s*var\(--font-text\)/);
    expect(body).toMatch(/font-size:\s*1(\.\d+)?rem/);
    const lineHeight = Number(body.match(/line-height:\s*([\d.]+)\s*;/)?.[1]);
    expect(lineHeight).toBeGreaterThanOrEqual(1.5);
  });

  it("sets code and small accents in JetBrains Mono", () => {
    expect(rule(globalCss, "code, pre, kbd")).toMatch(
      /font-family:\s*var\(--font-mono\)/,
    );
    expect(rule(layoutCss, ".navList")).toMatch(
      /font-family:\s*var\(--font-mono\)/,
    );
  });

  it("uses the semibold Inter weight for headings, so that weight is really used", () => {
    expect(rule(globalCss, "h1, h2, h3")).toMatch(/font-weight:\s*600/);
  });

  it("sizes text in relative units so it scales to 200% (WCAG 1.4.4)", () => {
    for (const css of [globalCss, layoutCss]) {
      expect(withoutComments(css)).not.toMatch(/font-size:\s*[\d.]+px/);
    }
  });
});

describe("content column", () => {
  it("centres main in one column about 65ch wide with side padding", () => {
    const main = rule(layoutCss, ".main");
    expect(main).toMatch(/max-width:\s*65ch/);
    expect(main).toMatch(/margin-inline:\s*auto/);
    expect(main).toMatch(/padding:\s*[\d.]+rem\s+[\d.]+rem/);
  });

  it("wraps long words so content reflows without horizontal scrolling (WCAG 1.4.10)", () => {
    expect(rule(layoutCss, ".main")).toMatch(/overflow-wrap:\s*break-word/);
  });
});

describe("shape", () => {
  it("defines one corner radius and uses it for the shell's rounded corners", () => {
    expect(rule(globalCss, ":root")).toMatch(/--radius:\s*[\d.]+rem/);
    expect(rule(layoutCss, ".skipLink")).toMatch(/border-radius:\s*var\(--radius\)/);
    expect(rule(layoutCss, ".navList a")).toMatch(/border-radius:\s*var\(--radius\)/);
  });
});
