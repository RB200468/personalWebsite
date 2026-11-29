import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  server: {
    // The browser only talks to Vite, so there is no CORS to configure.
    proxy: {
      "/api": "http://localhost:8080",
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    // Without this, Vitest returns an empty string for `?raw` CSS imports, and the
    // theme tests read the stylesheets that way.
    css: { include: [/.+/] },
  },
});
