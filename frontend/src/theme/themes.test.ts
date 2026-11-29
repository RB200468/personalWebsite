import { afterEach, describe, expect, it } from "vitest";
import { blockStorage, resetThemeState, stubSystemTheme } from "../test/theme";
import {
  THEMES,
  THEME_STORAGE_KEY,
  applyTheme,
  initialTheme,
  isThemeId,
  saveTheme,
} from "./themes";

afterEach(resetThemeState);

describe("themes", () => {
  it("lists the four themes, with default light first", () => {
    expect(THEMES.map((theme) => theme.id)).toEqual([
      "light",
      "dark",
      "atom-one-dark",
      "catppuccin-mocha",
    ]);
    expect(THEMES.map((theme) => theme.label)).toEqual([
      "Light",
      "Dark",
      "Atom One Dark",
      "Catppuccin Mocha",
    ]);
  });

  it("recognises only real theme ids", () => {
    expect(isThemeId("catppuccin-mocha")).toBe(true);
    expect(isThemeId("hot-pink")).toBe(false);
    expect(isThemeId(null)).toBe(false);
  });
});

describe("initialTheme", () => {
  it.each([
    [true, "dark"],
    [false, "light"],
  ])("follows the OS on a first visit (prefers dark: %s)", (prefersDark, expected) => {
    stubSystemTheme(prefersDark);

    expect(initialTheme()).toBe(expected);
  });

  it("uses the saved theme over the OS setting", () => {
    stubSystemTheme(true);
    localStorage.setItem(THEME_STORAGE_KEY, "atom-one-dark");

    expect(initialTheme()).toBe("atom-one-dark");
  });

  it("ignores an unknown saved value and follows the OS", () => {
    stubSystemTheme(true);
    localStorage.setItem(THEME_STORAGE_KEY, "hot-pink");

    expect(initialTheme()).toBe("dark");
  });

  it("follows the OS when localStorage is blocked", () => {
    stubSystemTheme(true);
    blockStorage();

    expect(initialTheme()).toBe("dark");
  });
});

describe("saveTheme", () => {
  it("saves the choice under the shared storage key", () => {
    saveTheme("catppuccin-mocha");

    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("catppuccin-mocha");
  });

  it("does not throw when localStorage is blocked", () => {
    blockStorage();

    expect(() => saveTheme("dark")).not.toThrow();
  });
});

describe("applyTheme", () => {
  it("sets data-theme on the html element", () => {
    applyTheme("dark");

    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
  });
});
