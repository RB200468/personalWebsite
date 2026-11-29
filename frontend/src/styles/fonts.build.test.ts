import { build } from "vite";
import type { Rollup } from "vite";
import { beforeAll, describe, expect, it } from "vitest";

// Builds the real app in memory, so we check what would actually ship.
let files: { name: string; text: string }[];
let fontFiles: string[];

beforeAll(async () => {
  const result = (await build({
    logLevel: "silent",
    build: { write: false },
  })) as Rollup.RollupOutput | Rollup.RollupOutput[];

  const output = (Array.isArray(result) ? result : [result]).flatMap(
    (bundle) => bundle.output,
  );

  files = output.flatMap((item) => {
    if (item.type === "chunk") return [{ name: item.fileName, text: item.code }];
    const isText = /\.(css|html)$/.test(item.fileName);
    return isText ? [{ name: item.fileName, text: String(item.source) }] : [];
  });
  fontFiles = output
    .map((item) => item.fileName)
    .filter((name) => /\.woff2?$/.test(name));
}, 60_000);

function cssText() {
  return files
    .filter((file) => file.name.endsWith(".css"))
    .map((file) => file.text)
    .join("\n");
}

describe("self-hosted fonts in the production build", () => {
  it("ships the fonts as files from the app itself", () => {
    expect(fontFiles.length).toBeGreaterThan(0);
  });

  it("ships only the weights in use (Inter 400 and 600, JetBrains Mono 400), latin only", () => {
    // File names look like assets/inter-latin-400-normal-C38fXH4l.woff2: strip the folder, the 8-character hash and the extension.
    const families = new Set(
      fontFiles.map((name) =>
        name.replace(/^assets\//, "").replace(/-[\w-]{8}\.woff2?$/, ""),
      ),
    );
    expect([...families].sort()).toEqual([
      "inter-latin-400-normal",
      "inter-latin-600-normal",
      "jetbrains-mono-latin-400-normal",
    ]);
  });

  it("declares both font families", () => {
    expect(cssText()).toMatch(/font-family:\s*Inter/);
    expect(cssText()).toMatch(/font-family:\s*["']?JetBrains Mono/);
  });

  it("loads every font with font-display: swap", () => {
    const faces = cssText().match(/@font-face\s*\{[^}]*\}/g) ?? [];
    expect(faces.length).toBeGreaterThan(0);
    for (const face of faces) {
      expect(face).toMatch(/font-display:\s*swap/);
    }
  });

  it("points no CSS or HTML at an external host", () => {
    for (const file of files.filter((f) => /\.(css|html)$/.test(f.name))) {
      expect(file.text, file.name).not.toMatch(/https?:\/\//i);
      expect(file.text, file.name).not.toMatch(/\/\/fonts\.(googleapis|gstatic)\.com/i);
    }
  });
});
