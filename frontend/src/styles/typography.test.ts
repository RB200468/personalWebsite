import { describe, expect, it } from "vitest";
import globalCss from "./global.css?raw";
import footerCss from "../components/Footer.module.css?raw";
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
  // In the page's flex column, an item with auto side margins shrinks to its content.
  // width: 100% stops that, and border-box with the extra 2rem keeps 65ch of text beside the padding.
  it.each([
    ["main", layoutCss, ".main"],
    ["footer", footerCss, ".footer"],
  ])("centres the %s in one column 65ch wide, with the side padding outside it", (_name, css, selector) => {
    const column = rule(css, selector);
    expect(column).toMatch(/(^|[\s;])width:\s*100%/);
    expect(column).toMatch(/max-width:\s*calc\(65ch \+ 2rem\)/);
    expect(column).toMatch(/box-sizing:\s*border-box/);
    expect(column).toMatch(/margin-inline:\s*auto/);
    expect(column).toMatch(/padding:\s*[\d.]+rem\s+1rem/);
  });

  it("wraps long words so content reflows without horizontal scrolling (WCAG 1.4.10)", () => {
    expect(rule(layoutCss, ".main")).toMatch(/overflow-wrap:\s*break-word/);
  });
});

describe("footer position", () => {
  it("makes the page at least as tall as the window, with a fallback for older browsers", () => {
    const page = rule(layoutCss, ".page");
    expect(page).toMatch(/display:\s*flex/);
    expect(page).toMatch(/flex-direction:\s*column/);
    // Both declarations must be there, 100vh first so browsers without dvh still get it.
    expect(page).toMatch(/min-height:\s*100vh;\s*min-height:\s*100dvh/);
  });

  it("lets main grow to fill the space, which pushes the footer down on short pages", () => {
    expect(rule(layoutCss, ".main")).toMatch(/(^|[\s;])flex:\s*1/);
  });

  it("scrolls the footer with the page: nothing is fixed or sticky", () => {
    for (const css of [layoutCss, footerCss]) {
      expect(withoutComments(css)).not.toMatch(/position:\s*(fixed|sticky)/);
    }
  });
});

describe("shape", () => {
  it("defines one corner radius and uses it for the shell's rounded corners", () => {
    expect(rule(globalCss, ":root")).toMatch(/--radius:\s*[\d.]+rem/);
    expect(rule(layoutCss, ".skipLink")).toMatch(/border-radius:\s*var\(--radius\)/);
    expect(rule(layoutCss, ".navList a")).toMatch(/border-radius:\s*var\(--radius\)/);
  });
});
