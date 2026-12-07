# ⭐ Review Stories

**Log the books, comics, TV, films, games and music you finish, rate them in stars, and turn any review into an Instagram story.**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![Built with Expo](https://img.shields.io/badge/Built%20with-Expo-000020?logo=expo&logoColor=white)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React%20Native-0.83-61DAFB?logo=react&logoColor=white)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![PWA Ready](https://img.shields.io/badge/PWA-Ready-5A0FC8?logo=pwa&logoColor=white)](https://web.dev/progressive-web-apps/)

---

## 📖 What is Review Stories?

Review Stories is a quiet place to log what you have read, watched, played and listened to. Each entry has a title, a creator, cover art, a rating from one to five stars, the date you finished it (or that you abandoned it, and how far you got) and an optional comment or quote.

Any entry can become a story image sized for Instagram, with the cover, the stars, the date and your comment laid out inside the parts of the screen Instagram does not cover. You then share it from the system share sheet or save it as a PNG.

There is no account, no backend and no tracking. Everything is stored on the device.

---

## ✨ Features

- 📝 **History** — a list of everything you have logged, newest first, filterable by type
- 🎬 **Six types** — film, TV, book, comic, game and music, each with its own colour and wording ("Watched on", "Finished on", "Read on", "Played on", "Listened on")
- ⭐ **Star ratings** — tap or drag across the row to set one to five; stars fade out above the value. The edit sheet shows what each level means and the story names it
- 🖼️ **Cover art** — pick an image, which is downscaled before it is stored. Covers are portrait or square: square by default for music, with a switch for audiobooks and anything else
- 💬 **Comment or quote** — up to 280 characters
- 📅 **Date consumed** — the browser's date input on web, a native picker on iOS and Android
- 🚫 **Abandoned** — mark something you stopped before the end, and how far you got as a percentage; it shows on the card and in the story
- 📸 **Story export** — a 1080×1920 image in a light or dark style, optionally tinted with the colours of the cover, with the logo and web address at the foot, shared or saved as a PNG
- 💬 **Quotes tab** — save lines from a book, film, show, game or album with the same cover, type and date as a review but no rating, and turn each into a story of its own: the cover and details at the top left, a very large faint opening quote mark with the quote beside it
- 🫧 **Drifting background** — pink and blue washes that move slowly, and hold still if reduced motion is on
- 🌐 **PWA** — installable, with a service worker for offline use
- ℹ️ **About screen** — version, licence and credits

### The rating scale

| Stars | Meaning |
|-------|---------|
| 1 | Abandoned or wished I had |
| 2 | Finished, but a slog |
| 3 | Good. Enjoyable and satisfying, a comfort read |
| 4 | Great. Rich enough that I thought about it afterward |
| 5 | Wonder. Changed how I read |

The two lines that mention reading change with the type: a film is "a comfort watch" and "changed how I watch", an album "a comfort listen", and a game "a comfort game" and "changed how I play". The wording lives in `utils/rating.ts`.

---

## 🗂️ Project Structure

```
ReviewStories/
├── app/
│   ├── _layout.tsx           # Root layout: fonts, transparent nav theme, background, service worker
│   ├── +html.tsx             # Web <head>: manifest, icons, focus styles
│   ├── (tabs)/
│   │   ├── _layout.tsx       # The Reviews and Quotes tab bar
│   │   ├── index.tsx         # History: type filter, review cards, add button
│   │   └── quotes.tsx        # Quotes: type filter, quote cards, add button
│   ├── edit.tsx              # Create and edit a review (bottom sheet)
│   ├── story.tsx             # Review story preview, style switch, share and save
│   ├── quote-edit.tsx        # Create and edit a quote (bottom sheet)
│   ├── quote-story.tsx       # Quote story preview, style switch, share and save
│   └── about.tsx             # About, licence and credits
├── components/
│   ├── Background.tsx        # Dot grid and drifting pink and blue washes
│   ├── GlassCard.tsx         # Frosted card
│   ├── Btn.tsx               # Gradient primary and outline buttons
│   ├── BlueFill.tsx          # The blue gradient, as a fill
│   ├── CategoryChips.tsx     # Type chips for the form and the filter
│   ├── StarRating.tsx        # Tap or drag one to five stars
│   ├── PercentSlider.tsx     # Percentage slider with fine-adjust buttons
│   ├── ShapeChips.tsx        # Portrait or square cover chips
│   ├── ReviewCard.tsx        # One row of the history
│   ├── QuoteCard.tsx         # One row of the quotes list
│   ├── DateField.tsx         # Native date picker (DateField.web.tsx on web)
│   ├── StoryCanvas.tsx       # The 1080×1920 review story image
│   ├── QuoteStoryCanvas.tsx  # The 1080×1920 quote story image
│   └── AppIcon.tsx           # The icon, drawn in SVG for the About screen
├── storage/
│   ├── storage.ts            # AsyncStorage read and write, for reviews and quotes
│   ├── ReviewsContext.tsx    # Reviews state and save/remove
│   └── QuotesContext.tsx     # Quotes state and save/remove
├── theme/
│   ├── colours.ts            # Palette, category colours, gradient
│   ├── coverPalette.ts       # Story palette built from a cover's colours
│   ├── typography.ts         # Fonts, sizes, radii, touch targets
│   └── modal.ts              # Bottom sheet tokens
├── types/
│   ├── review.ts             # Review, Category, StoryVariant, CoverShape
│   └── quote.ts              # Quote
├── utils/
│   ├── exportStory.web.ts    # Render the story to a PNG, share or download (web)
│   ├── exportStory.ts        # Native stub
│   ├── coverColours.web.ts   # Read a cover's main colours (web)
│   ├── coverColours.ts       # Native stub
│   ├── pickCover.ts          # Image picker and downscaling
│   ├── rating.ts             # The rating scale and its wording
│   ├── quote.ts              # Quote length limit and the per-type location hint
│   ├── confirm.ts            # Alerts that also work on web
│   ├── review.ts             # IDs, dates, slugs
│   └── storySize.ts          # 1080×1920 and the Instagram safe margins
├── scripts/
│   └── make-icons.mjs        # Draws the icon and renders every size
├── public/
│   ├── manifest.json         # PWA manifest
│   ├── service-worker.js     # Network first, falls back to cache
│   └── …                     # Icons, written by npm run icons
└── netlify.toml              # Build and redirect settings
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) ≥ 20
- For iOS: Xcode with an iOS Simulator
- For Android: Android Studio with an emulator

### Installation

```bash
git clone https://github.com/lucasfr/ReviewStories.git
cd ReviewStories
npm install
npm run icons
```

`npm run icons` draws the app icon and writes the PNGs that `app.json` and the PWA manifest point at. Run it once before the first start, and again if you change the artwork.

### Run as a web app

```bash
npm run web
```

### Run on iOS or Android

```bash
npx expo run:ios
npx expo run:android
```

Story export is web only for now. On native the story screen shows a preview and a note.

### Build the PWA locally

```bash
npm run build:web
npx serve dist -s
```

The service worker is only registered in production builds, so use this to test installing and offline use. `localhost` counts as a secure context, so the install prompt works there.

### Deploy to Netlify

1. Push the repo to GitHub.
2. In Netlify, choose **Add new site**, then **Import an existing project**, and pick `lucasfr/ReviewStories`.
3. Leave the build settings as they are. They come from `netlify.toml`, so there is nothing to fill in. Deploy.

Or from the command line:

```bash
npx netlify-cli deploy --build --prod
```

Netlify serves the site over HTTPS, which installing and service workers both need. `netlify.toml` does four things:

- Draws the icons at build time, so the PWA icons always exist
- Builds with `npx expo export --platform web` and publishes `dist`
- Rewrites every route to `index.html`, so links like `/story` work when opened directly
- Sets cache headers: the service worker is never cached, so updates arrive, and the hashed bundles are cached for a year

### Install and offline use

- **Chrome and Edge:** use the install icon in the address bar
- **Android:** Install app from the browser menu
- **iOS Safari:** Share, then Add to Home Screen (iOS has no install prompt)

On iOS the status bar takes the colour of the page, and Home Screen apps cannot draw underneath it. iOS reads the status bar and icon settings when the icon is added, so after changing them, delete the icon from the Home Screen and add it again.

After the first visit the app works offline. The service worker caches the app and its fonts, and reviews are stored on the device, so nothing needs a connection. A new deploy is picked up on the next online visit.

### Other scripts

| Script | What it does |
|--------|--------------|
| `npm run typecheck` | Runs TypeScript with no output |
| `npm run icons` | Redraws the icon and every PNG size |

---

## 📸 How the story image works

- The story is drawn at a fixed **1080×1920** and scaled down for the preview, so the exported PNG is always full size.
- Covers are drawn in their own shape, portrait or square. A square cover is shorter, so it is drawn wider to fill the same space.
- Instagram covers roughly the bottom 280px of a story with its reply bar. The logo and `reviewstories.lfranca.uk` sit just above it, and the content is centred in the space above them.
- The **Cover colours** switch reads the three main colours of the cover on a small canvas and tints the background with them, in whichever mode is chosen: a pale tint with dark text in light mode, a deep tint with white text in dark mode. Either way the text stays readable. It needs a cover and works on web only.
- The PNG is rendered ahead of time, as soon as the story opens or the style changes. Browsers only allow `navigator.share` straight from a tap, so the button stays disabled until the image is ready.
- Where the browser can share files, **Share story** opens the system share sheet, where Instagram appears. Everywhere else, **Save image** downloads the PNG and you add it to a story from your photos. A web app cannot open Instagram directly.
- The story uses its own fixed palette, so the export never depends on the device.

### The quote story

The quote story is drawn on the same fixed 1080×1920 canvas, with its own layout:

- The cover sits at the top left, with the title, creator, location and date centred beside it.
- Below it, with clear space between, is a very large opening quote mark in Libre Baskerville bold, faint so it reads as a watermark, with the quote to its right in Cormorant Garamond italic.
- The quote's type size steps down as it gets longer (96px for short lines, 46px at the 400-character limit), so it stays inside the safe area.
- Everything sits inside Instagram's dead zones: 250px clear at the top and at the bottom, and 72px at the sides. The logo and address sit just above the bottom margin. The margins are `SAFE_TOP`, `SAFE_BOTTOM` and `SAFE_SIDE` in `utils/storySize.ts`.
- Light, dark and the cover-colour tint work as they do on the review story, and the quote mark takes the dominant cover colour when the tint is on.

### Things to know

- **Reviews live in browser storage.** Clearing the site's data deletes them, and there is no export or backup yet.
- **Covers are downscaled** to a 720px wide JPEG before they are stored, because web storage is small. If a save fails, a smaller image will fix it.
- **The icon is drawn twice**: as SVG in `scripts/make-icons.mjs` for the PNGs and as `components/AppIcon.tsx` for the About screen. Change both together.

---

## 🎨 Design System

The palette comes from TallyApp, and the app is light only. Cormorant Garamond and the named size and radius scales follow music.log. The glass surfaces, dot grid and bottom sheets follow Bear with Me.

| Token | Hex | Usage |
|-------|-----|-------|
| `bg` | `#EEF4FA` | Page |
| `text` | `#2C3947` | Headings and body |
| `textMuted` | `#7A90A0` | Secondary text |
| `textDim` | `#B0C0CC` | Placeholders only |
| Blue | `#44ACFF` | Primary buttons, film |
| Light blue | `#89D4FF` | Music |
| Pink | `#FE9EC7` | TV |
| Yellow | `#F9F6C4` | Books |
| Mint | `#C1E5E2` | Comics |
| Periwinkle | `#A1A5E3` | Games |
| Gold | `#FFD02E` | Stars |

Gold is the one colour that is not from TallyApp, because its yellow is too pale to read as a star. Mint and periwinkle are blends of two TallyApp hues (light blue with yellow, and pink with blue), because the palette only has four.

**Fonts:** Cormorant Garamond (titles) · Lato (everything else) · Libre Baskerville bold (the quote mark only)

### Customising

| To change | Edit |
|-----------|------|
| Types, their colours and wording | `CATEGORIES` in `theme/colours.ts` |
| What each star level means | `utils/rating.ts` |
| Story layout and sizes | `components/StoryCanvas.tsx` |
| Quote story layout, mark size and type steps | `components/QuoteStoryCanvas.tsx` |
| Instagram dead zones for the quote story | `SAFE_TOP`, `SAFE_BOTTOM`, `SAFE_SIDE` in `utils/storySize.ts` |
| Longest quote, and the location label per type | `utils/quote.ts` |
| How cover colours become a background | `coverPalette` in `theme/coverPalette.ts` |
| Footer address | `SHARE_URL` in `components/StoryCanvas.tsx` |
| Where the content and footer sit | `CONTENT_TOP`, `REPLY_BAR` and the `FOOTER_*` constants in `components/StoryCanvas.tsx` |
| Palette | `LIGHT` and `DARK` in `theme/colours.ts` (`DARK` is only used by the story styles) |
| Background motion | `DriftingWashes` in `components/Background.tsx` |
| Icon | `scripts/make-icons.mjs` and `components/AppIcon.tsx` |

---

## 📦 Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `expo` | ~55 | Framework and build tooling |
| `expo-router` | ~55 | File-based navigation |
| `expo-blur` | ~55 | Frosted glass surfaces |
| `expo-linear-gradient` | ~55 | The blue gradient buttons |
| `expo-image-picker` | ~55 | Choosing cover art |
| `expo-font` | ~55 | Loading fonts |
| `expo-status-bar` | ~55 | Status bar style |
| `@react-navigation/native` | ^7 | Transparent navigation theme |
| `@react-native-async-storage/async-storage` | 2.2.0 | Local storage of reviews |
| `@react-native-community/datetimepicker` | 8.6.0 | Native date picker |
| `react-native-svg` | 15.15.3 | Stars, background, icon |
| `react-native-safe-area-context` | 5.6.2 | Safe area insets |
| `react-native-screens` | 4.23.0 | Native screens |
| `react-native-web` | ^0.21.0 | Web target |
| `html-to-image` | ^1.11.13 | Rendering the story to a PNG on web |
| `@expo-google-fonts/cormorant-garamond` | ~0.3.0 | Title font |
| `@expo-google-fonts/lato` | ~0.3.0 | Body font |
| `@expo-google-fonts/libre-baskerville` | ~0.3.0 | The big quote mark on quote stories |
| `@expo/vector-icons` | ^15.0.2 | Interface icons |
| `sharp` | ^0.34.5 | Rendering the icon PNGs (dev) |

---

## 👥 Authors

| Role | Name |
|------|------|
| Developer and designer | Lucas França · [lfranca.uk](https://lfranca.uk) |

---

## 📄 Licence

Released under the [MIT License](./LICENSE).

Copyright © Lucas França, 2026
