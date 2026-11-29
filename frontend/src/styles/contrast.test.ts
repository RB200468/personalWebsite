import { describe, expect, it } from "vitest";
import { contrastRatio } from "./contrast";

describe("contrastRatio", () => {
  it("is 21 for black on white", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
  });

  it("is 1 for the same colour", () => {
    expect(contrastRatio("#336699", "#336699")).toBeCloseTo(1, 5);
  });

  it("gives the same ratio whichever colour is passed first", () => {
    expect(contrastRatio("#767676", "#ffffff")).toBeCloseTo(
      contrastRatio("#ffffff", "#767676"),
      5,
    );
  });

  it("matches the known ratio for #777777 on white (4.48, just under AA)", () => {
    expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.48, 2);
  });

  it("rejects a colour that is not a 6-digit hex", () => {
    expect(() => contrastRatio("red", "#ffffff")).toThrow(/hex/i);
  });
});
