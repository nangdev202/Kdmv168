# Nissay (និស្ស័យ)

Nissay is a fast, browser-based collection of spin-the-wheel and randomization tools for English- and Khmer-speaking users.

Live app: **[kdmv168.vercel.app](https://kdmv168.vercel.app)**

## What you can do

- Create custom wheels with weighted entries, colours, hidden items, search, reordering, and bulk actions
- Import and export wheels as Excel or CSV files
- Save wheels locally, create share links, and download wheel results as pictures
- Use ready-made wheels for yes/no choices, numbers, letters, dates, colours, truth or dare, and mystery results
- Create teams by count or team size, with custom names and random leaders
- Randomize an order, split a list, draw prizes, flip a coin, roll dice, and generate random numbers or passwords
- Run a timer or stopwatch, keep score, build tournament brackets, and create seating charts
- Generate QR codes for text, URLs, Wi-Fi, phone numbers, email addresses, and contacts
- Read results aloud and add sounds, celebrations, themes, and light/dark mode
- Use the app offline after its first visit and install it as a Progressive Web App

## Quick start

Requirements: Node.js and npm.

```bash
git clone https://github.com/nangdev202/Kdmv168.git
cd Kdmv168
npm install
npm run dev
```

Open the local URL printed by Vite. The app runs entirely in the browser during development.

## Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run the test suite once |

## Technology

- React and React DOM
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Vitest

## Project structure

```text
src/
├── components/   Shared UI components; studio/ contains wheel-screen components
├── hooks/        Reusable React hooks, including spin behaviour
├── i18n/         English and Khmer translations
├── lib/          Wheel logic, storage, files, QR codes, sound, and utilities
└── pages/        Route-level screens and tools
public/           Static icons, logos, and PWA assets
vercel.json       SPA fallback configuration for deployment
```

## Data and privacy

Wheel data and saved settings are stored locally in the browser. The app does not require an account for normal use. Sharing a wheel or syncing from a link-shared Google Sheet requires the corresponding link or file to be provided by the user.

## Deployment

Run `npm run build` and deploy the generated `dist/` directory to a static host. The included `vercel.json` routes unknown paths to `index.html`, which allows client-side routes to work after a page refresh on Vercel.

## Contributing

1. Create a branch for your change.
2. Install dependencies with `npm install`.
3. Run `npm test` and `npm run build` before opening a pull request.
4. Describe the user-facing change and include screenshots when the UI changes.

## License

This project is licensed under the [MIT License](LICENSE).
