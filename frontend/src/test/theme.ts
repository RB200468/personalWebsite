import { vi } from "vitest";

// jsdom has no matchMedia, so tests say what the OS prefers.
export function stubSystemTheme(prefersDark: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: prefersDark && query.includes("prefers-color-scheme: dark"),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

// Makes localStorage throw on read and write, like a browser with site data blocked.
export function blockStorage() {
  const blocked = () => {
    throw new Error("localStorage is blocked");
  };
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);
}

export function resetThemeState() {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
}
