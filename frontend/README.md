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

## Fonts and layout

Inter (text) and JetBrains Mono (code and small accents) are self-hosted through the `@fontsource` packages, imported in `src/main.tsx`. Only the latin subset of the weights in use ships: Inter 400 and 600, JetBrains Mono 400. If you use another weight, import its CSS in `main.tsx`. `src/styles/fonts.build.test.ts` builds the app and fails if any other font file ships or any CSS or HTML points at an external host.

Page content sits in one centred column of about 65 characters, set on `main` in `src/components/Layout.module.css`. Text sizes use `rem` so they scale with the browser's text size.

## Themes

Colours are CSS custom properties in `src/styles/themes.css`, switched by a `data-theme` attribute on `<html>`: `light` (also the fallback), `dark`, `atom-one-dark` and `catppuccin-mocha`. Every theme defines the same tokens. Component CSS uses only `var(--color-…)` tokens and never hard-codes a colour. `src/styles/themes.test.ts` enforces this and checks the contrast below.

The theme selector is a native `select` in the footer. On a first visit the theme follows the OS (`prefers-color-scheme`). A choice is saved in `localStorage` under `theme`, and a blocked or unknown saved value falls back to the OS. A small inline script in `index.html` sets `data-theme` before the first paint so there is no flash. It repeats the storage key and theme ids from `src/theme/themes.ts`, so change them in both places. `src/theme/inlineScript.test.ts` runs the real script and fails if the two drift apart.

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
