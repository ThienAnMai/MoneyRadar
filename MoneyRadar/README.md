# Money Radar: application folder

This folder contains the Money Radar React application. For the project overview, task walkthrough and limitations, see the [main README](../README.md).

## Commands (run inside this folder)

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies from `package-lock.json` (Node.js 22.12+ recommended) |
| `npm run dev` | Start the development server (usually http://localhost:5173) |
| `npm run build` | Create the production build in `dist/` |
| `npm run preview` | Serve the production build locally (usually http://localhost:4173) |
| `npm test` | Run the Vitest unit tests |
| `npm run lint` | Run Oxlint |

## Source layout

| Path | Purpose |
| --- | --- |
| `src/App.jsx` | App shell, hash routes, pages (Explore, My Radar, Compare & Plan, Tracking) and actions |
| `src/data/opportunities.js` | Verified opportunity catalog (sources and check dates on each entry) |
| `src/recommendations.js` | Rule-based matching (met / conflict / unknown, four match levels) |
| `src/lib/` | Profile questions, storage, router, formatting, Explore filters, comparison rows, checklists, dialog focus helper |
| `src/state/appState.js` | Per-profile state reducer (saved, comparison, tracking, undo) |
| `src/components/` | UI components (cards, details, comparison table, tracking card, menus, dialogs, landing page) |
| `*.test.js` | Vitest unit tests next to the code they test |

There is no backend. All user data is stored in the browser's `localStorage` (see the main README).
