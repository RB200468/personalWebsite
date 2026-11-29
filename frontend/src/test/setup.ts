import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, expect } from "vitest";
import * as axeMatchers from "vitest-axe/matchers";
import { client } from "../api/generated/client.gen";

expect.extend(axeMatchers);

// Node cannot build a Request from a relative URL like /api/health. Browsers can.
client.setConfig({ baseUrl: "http://localhost" });

// jsdom has no matchMedia. By default the OS prefers light. Tests can change this with stubSystemTheme.
Object.defineProperty(window, "matchMedia", {
  writable: true,
  configurable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }),
});

afterEach(() => {
  cleanup();
  // Keep the chosen theme from leaking from one test into the next.
  localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
});
