# DressUp

A friends-only fashion app with a Y2K desktop look. Snap photos of your real clothes, dress an animated chibi character in them, get outfit suggestions for the weather and the occasion, and share fits with your friends.

Runs as a website (installable on iPhone with *Add to Home Screen*) and as an Android app.

<p>
  <img src="docs/screenshots/desktop.png" width="200" alt="Home screen styled like a Y2K desktop">
  <img src="docs/screenshots/dress-up.png" width="200" alt="Dress Up window with a character in scrubs and a lab coat">
  <img src="docs/screenshots/character.png" width="200" alt="Character editor with emotes">
  <img src="docs/screenshots/challenges.png" width="200" alt="Weekly challenge window">
</p>

## Features

- **Closet from photos.** Snap or upload clothes, and the background is cut out automatically: Google ML Kit on Android, an in-browser model on the web. A built-in starter wardrobe has hundreds of pieces, including streetwear, career outfits, Afro-inspired fits, costumes and seasonal drops, and any piece can be recoloured.
- **Animated character.** An SVG chibi with masculine, feminine and neutral frames, many hairstyles (twists, locs, braids, waves, afros and more) drawn with real hairlines and textures, separate brow and hair colours, facial hair and 30+ emotes. Your real clothing photos are mapped onto the garments.
- **Style me.** Suggests outfits from your closet using the occasion, live weather (Open-Meteo) and colour harmony.
- **Friends-only social.** Username friend requests, a feed with reactions and comments, a daily Fit Check with streaks, weekly challenges with crowns, "style my friend" suggestions, notifications, and live one-to-one chat with online status.
- **Personalisation.** Themes, wallpaper patterns, colours or your own photo. Seasonal decorations (fairy lights for Detty December, hearts in Valentine's week, green-and-white bunting for Independence Day), and soft Y2K interface sounds for taps, windows and pop-ups, each with its own switch.
- **Games and collecting (v1.1).** A daily Mystery Box with rare and legendary pieces, Style Rush (a timed outfit challenge), Icon Collections (looks inspired by famous artists' wardrobes, with matching hair), 20 achievements, a daily style prompt and 24 rotating weekly themes.
- **More to wear (v1.1).** Formal wear (tuxes, waistcoats, bow ties, turtlenecks), more streetwear, hats (ushanka, fedora, top hat, cowboy hat, headwrap, crown and more) and a jewelry section: earrings, nose ring, grillz, chains, watches, bracelets and rings.
- **Screen & Runway (v1.2).** 76 new pieces and 18 looks inspired by films, series, runways, fashion magazines and pop culture (a sci-fi hacker, 90s teen-movie plaid, a 1920s tweed gang, a regency ball, the fashion editor, a Nollywood premiere, quiet luxury and more), with new prints: snakeskin, croc, paisley, baroque, lace, chainmail, liquid metal, 8-bit, glitch and the DressUp monogram. Names and designs are original; the looks are inspired by, not copied.
- **Red Carpet (v1.2).** Walk the carpet in your fit while paparazzi flash and shout and a host asks who you're wearing; the answer is built from your actual pieces. Strike poses, earn fame and climb from Local Star to Icon. Turn the moment into a magazine cover with four styles and generated headlines, then save it or post it to DressUp Net. All sounds are synthesized in the browser.
- **Fit Battles (v1.2).** Challenge a friend on a theme like "Owambe guest"; both enter a look and your friends vote for 24 hours. Votes are secret until the end, the database counts them, and winners get a crown, fame and a win on their record.
- **Music (v1.1).** Original chiptune background tracks, with a mute button in the tray and a Sound tab in Display settings.

## CI/CD

Every push is built and attack-tested on a throwaway database; pushes to `main` then publish the website and a signed Android APK automatically. See [docs/CI.md](docs/CI.md).

## Security

Privacy is enforced by the database, not the app, and checked by attack tests that try to break in. See [SECURITY.md](SECURITY.md).

## Tech

| Area | Stack |
|---|---|
| Frontend | React 18, Vite 5, hand-drawn SVG and pixel icons, installable PWA with a service worker |
| Android | Capacitor 8, plus a custom native plugin (Java) for ML Kit subject segmentation |
| Backend | Supabase: Postgres, Auth, Storage and Realtime |
| Security | Row Level Security on every table, friends-only access checks in SQL, a private storage bucket with signed URLs, email verification by one-time code, and in-app account deletion |
| Hosting | Netlify (static site) |

Without Supabase settings the app runs in **solo mode** and saves everything on the device in IndexedDB.

## Run it locally

```bash
npm install
```

```bash
npm run dev
```

To connect your own backend, create a free Supabase project, run `supabase/setup.sql` in its SQL editor, and put the project URL and **publishable** key in `public/config.js`. [SETUP.md](SETUP.md) has the full steps, including the email templates.

## Build

```bash
npm run build
```

The `dist/` folder deploys to any static host. For the Android app:

```bash
npx cap sync android
```

```bash
cd android && ./gradlew assembleDebug
```

## Project layout

```
src/screens      app windows (Closet, Dress Up, Feed, Messenger, …)
src/components   Chibi character, hair, costumes, window chrome, dialogs
src/lib          data layer (Supabase + local), starter wardrobe, stylist, themes
supabase/        database schema, security policies, email templates
android/         Capacitor Android project and the native cut-out plugin
```
