<div align="center">

# Selene ꒰ঌ(˶ˆᗜˆ˵)໒꒱

[Español](README.md) · **English**

</div>

<p align="center">
  <img src="docs/images/desktop.png" alt="Selene on desktop" width="720" />
</p>

Selene is a menstrual cycle tracker with a Windows 98 desktop aesthetic and Kawaii Webcore touches. It runs completely in the browser: no account, no server, and no analytics. Everything you enter stays in your device's `localStorage`.

## Features

- **Cycle orb:** a moon ring showing the current day, phase, and approximate countdown.
- **Calendar and notes:** mark or end period days, projections, intimacy, energy, sleep, and daily notes with custom options.
- **Statistics:** average cycle and period length, spread, symptom breakdown, and history (unlocks after three completed cycles).
- **Self-care:** daily tips (filtered by phase and/or symptoms) with activities and teas, plus warnings, red flags, and medical sources.
- **Installable PWA:** offline cache and discreet notifications.
- **Settings and backup:** initial setup or data editing, language toggle, and `.json` backup export/import.
- **Responsive:** draggable multi-window desktop on large screens; one view at a time on phones.

## Privacy

Selene never sends data anywhere ([docs/privacy.md](docs/privacy.md)). Clearing site data in your browser deletes your saved entries, so export a `.json` backup first.

## Installation

- **Android / Chrome:** install button in Settings or from the browser menu.
- **iOS:** Share → Add to Home Screen.

## Project structure

```
selene/
├── index.html             # App shell and script loading
├── manifest.webmanifest   # PWA manifest
├── sw.js                  # Service worker (offline cache and alerts)
├── styles/                # Styling
├── src/
│   ├── core/              # Constants, cycle, dates, DOM, i18n, moon, session and storage
│   ├── data/              # Categories, teas and daily tips
│   ├── features/          # Calendar, orb, notes, period actions, setup, stats, tips
│   ├── ui/                # Dialogs, events, rendering, sprites and window manager
│   └── pwa/               # Installation, metadata cache, and notifications
├── public/                # Icons and images
└── docs/                  # Documentation and screenshots
```

## Health disclaimer

Informational project, not a medical device. Estimates and tips do not replace medical advice. Sources in [docs/health-content.md](docs/health-content.md).

## Credits

- [98.css](https://jdan.github.io/98.css/) (MIT)
- [Silkscreen](https://fonts.google.com/specimen/Silkscreen) and [Space Mono](https://fonts.google.com/specimen/Space+Mono) (SIL Open Font License)
