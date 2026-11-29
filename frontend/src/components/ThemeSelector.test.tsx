import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { blockStorage, resetThemeState, stubSystemTheme } from "../test/theme";
import { THEME_STORAGE_KEY } from "../theme/themes";
import ThemeSelector from "./ThemeSelector";

afterEach(resetThemeState);

function themeSelect() {
  return screen.getByRole("combobox", { name: "Theme" });
}

function currentTheme() {
  return document.documentElement.getAttribute("data-theme");
}

describe("ThemeSelector", () => {
  it("offers the four themes by name", () => {
    stubSystemTheme(false);
    render(<ThemeSelector />);

    const options = screen.getAllByRole("option").map((option) => option.textContent);
    expect(options).toEqual(["Light", "Dark", "Atom One Dark", "Catppuccin Mocha"]);
  });

  it("has a visible label that gives it its accessible name", () => {
    stubSystemTheme(false);
    render(<ThemeSelector />);

    expect(screen.getByText("Theme")).toBeVisible();
    expect(themeSelect()).toBeInTheDocument();
  });

  it.each([
    [true, "Dark", "dark"],
    [false, "Light", "light"],
  ])("follows the OS on a first visit (prefers dark: %s)", (prefersDark, label, id) => {
    stubSystemTheme(prefersDark);
    render(<ThemeSelector />);

    expect(themeSelect()).toHaveDisplayValue(label);
    expect(currentTheme()).toBe(id);
  });

  it("does not save anything until the visitor chooses", () => {
    stubSystemTheme(true);
    render(<ThemeSelector />);

    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });

  it("applies and saves the chosen theme, and announces it through the select's value", async () => {
    stubSystemTheme(false);
    const user = userEvent.setup();
    render(<ThemeSelector />);

    await user.selectOptions(themeSelect(), "Atom One Dark");

    expect(currentTheme()).toBe("atom-one-dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("atom-one-dark");
    expect(themeSelect()).toHaveDisplayValue("Atom One Dark");
  });

  it("shows the saved choice again after a reload", async () => {
    stubSystemTheme(false);
    const user = userEvent.setup();
    const first = render(<ThemeSelector />);
    await user.selectOptions(themeSelect(), "Catppuccin Mocha");

    // A reload: the page and its data-theme go away, localStorage stays.
    first.unmount();
    document.documentElement.removeAttribute("data-theme");
    render(<ThemeSelector />);

    expect(themeSelect()).toHaveDisplayValue("Catppuccin Mocha");
    expect(currentTheme()).toBe("catppuccin-mocha");
  });

  it("prefers a saved theme over the OS setting", () => {
    stubSystemTheme(true);
    localStorage.setItem(THEME_STORAGE_KEY, "light");
    render(<ThemeSelector />);

    expect(themeSelect()).toHaveDisplayValue("Light");
  });

  it("falls back to the OS setting when the saved value is unknown", () => {
    stubSystemTheme(true);
    localStorage.setItem(THEME_STORAGE_KEY, "hot-pink");
    render(<ThemeSelector />);

    expect(themeSelect()).toHaveDisplayValue("Dark");
    expect(currentTheme()).toBe("dark");
  });

  it("still works when localStorage is blocked", async () => {
    stubSystemTheme(true);
    blockStorage();
    const user = userEvent.setup();
    render(<ThemeSelector />);

    expect(themeSelect()).toHaveDisplayValue("Dark");

    await user.selectOptions(themeSelect(), "Light");
    expect(currentTheme()).toBe("light");
  });

  it("can be focused with the keyboard", async () => {
    stubSystemTheme(false);
    const user = userEvent.setup();
    render(<ThemeSelector />);

    await user.tab();

    expect(themeSelect()).toHaveFocus();
  });

  it("has no axe violations", async () => {
    stubSystemTheme(false);
    const { container } = render(<ThemeSelector />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
