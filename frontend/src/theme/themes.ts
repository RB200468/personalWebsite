// Theme ids, storage key and helpers shared by the app.
// The inline script in index.html repeats the key and ids, because it runs before the app loads.
// inlineScript.test.ts checks the two stay in step. Change them in both places.

export const THEMES = [
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
  { id: "atom-one-dark", label: "Atom One Dark" },
  { id: "catppuccin-mocha", label: "Catppuccin Mocha" },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];

export const THEME_STORAGE_KEY = "theme";

export function isThemeId(value: unknown): value is ThemeId {
  return THEMES.some((theme) => theme.id === value);
}

// localStorage can throw (blocked site data, private windows), so a failure means "nothing saved".
function readStoredTheme(): ThemeId | null {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return isThemeId(stored) ? stored : null;
  } catch {
    return null;
  }
}

function systemTheme(): ThemeId {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

// The saved choice if there is a valid one, otherwise whatever the OS prefers.
export function initialTheme(): ThemeId {
  return readStoredTheme() ?? systemTheme();
}

export function saveTheme(theme: ThemeId) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // The theme still changes for this visit. It just will not be remembered.
  }
}

export function applyTheme(theme: ThemeId) {
  document.documentElement.setAttribute("data-theme", theme);
}
