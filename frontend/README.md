# frontend

The Vite, React and TypeScript single-page app.

## Commands

Run these in `frontend/`.

| Task | Command |
| --- | --- |
| Install dependencies | `npm install` |
| Start the dev server (port 5173) | `npm run dev` |
| Run tests (Vitest, Testing Library, axe) | `npm test` |
| Type-check | `npm run typecheck` |
| Production build | `npm run build` |
| Regenerate the API client | `npm run generate` |

## Themes

Colours are CSS custom properties in `src/styles/themes.css`, switched by a `data-theme` attribute on `<html>`: `light` (also the fallback), `dark`, `atom-one-dark` and `catppuccin-mocha`. Every theme defines the same tokens. Component CSS uses only `var(--color-…)` tokens and never hard-codes a colour. `src/styles/themes.test.ts` enforces this and checks the contrast below.

WCAG 2.2 AA contrast ratios, on the page background / on a surface. Text, links and accent need 4.5:1. Borders and focus rings need 3:1.

| Theme | text | text-muted | link | accent | border | focus-ring |
| --- | --- | --- | --- | --- | --- | --- |
| Light | 17.7 / 16.1 | 7.7 / 7.0 | 6.7 / 6.1 | 5.5 / 5.0 | 4.8 / 4.4 | 6.7 / 6.1 |
| Dark | 17.2 / 15.5 | 7.4 / 6.6 | 7.4 / 6.7 | 10.1 / 9.1 | 3.9 / 3.5 | 7.4 / 6.7 |
| Atom One Dark | 6.6 / 7.2 | 4.7 / 5.2 | 5.9 / 6.5 | 6.9 / 7.6 | 3.7 / 4.1 | 5.9 / 6.5 |
| Catppuccin Mocha | 11.3 / 8.7 | 7.4 / 5.6 | 7.8 / 6.0 | 11.0 / 8.5 | 4.4 / 3.4 | 7.8 / 6.0 |

Changes from the published palettes, made to pass AA:

- **Atom One Dark:** muted text `#7f848e` → `#8f96a3`, border `#5c6370` → `#7f848e`.
- **Catppuccin Mocha:** border Overlay0 `#6c7086` → Overlay1 `#7f849c`.

## API client

The client in `src/api/generated/` is generated from `../contract/openapi.yaml` and is not committed. Never edit it by hand. `dev`, `build`, `test` and `typecheck` regenerate it first.

In dev, Vite proxies `/api` to the backend on `http://localhost:8080`, so there is no CORS configuration. Start the backend first (`cd backend && ./gradlew bootRun`).
