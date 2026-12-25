# Kdmv

Spin-the-wheel and chance tools in English and Khmer. Vite, React, TypeScript, Tailwind CSS.

Live: https://kdmv168.vercel.app

    npm install
    npm run dev      # local server
    npm test         # unit tests
    npm run build    # type-check and build to dist/

## Features

- Wheels for custom entries, yes/no, numbers, letters, dates and colours, plus templates
- Truth or dare, mystery wheel and result, and reading results aloud
- Teams by number or size, with custom names and random leaders
- Team splitter, random order, prize draw, coin flip and dice
- Timer and stopwatch, scoreboard, random numbers and passwords
- Tournament bracket and seating chart
- A searchable page of all tools
- QR code generator for links, text, Wi-Fi, phone, email and contacts
- Works offline after the first visit (built app only) and can be installed
- One row per entry, with weight, colour, hide, reorder, search and bulk actions, or a plain-text view
- A File menu with new, open, save, save as and settings
- Saved wheels, share links and picture download
- Excel/CSV import and export, and syncing from a link-shared Google Sheet
- Sounds, celebrations, themes and light/dark mode

## Layout

    src/components          shared UI; `studio/` holds the parts of the wheel screen
    src/hooks/useSpin.ts    the spin animation
    src/pages               one file per route or group of related routes
    src/lib                 logic without UI: wheel maths, files, sound, storage
    src/i18n                `en.ts` defines the message shape, `km.ts` must match it

Data stays in the browser's local storage. Keys start with `wp:`.

## Deploying

`vercel.json` sends every path to `index.html` so that page addresses work after a reload.
