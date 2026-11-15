# Dres Up — setup guide (no coding needed)

## Install the Android app (fastest way to try it)

1. Send `DresUp.apk` to your Android phone (Google Drive, WhatsApp to yourself, USB…).
2. Tap it. Android will ask to allow installs from that app (Chrome / Files / Drive):
   tap **Settings → Allow from this source**, go back, tap **Install**.
3. If Play Protect warns "unknown developer", tap **More details → Install anyway**.
   (That's normal for apps that aren't on the Play Store.)
4. Open **Dres Up**. The Setup Wizard makes your character.

The first time you snap a piece, the app downloads its cut-out model (~40 MB),
so do that on Wi-Fi. After that it's fast and works offline.

Until Supabase is connected, everything stays on your phone only.
After you connect Supabase, the app needs to be rebuilt with your keys (ask Claude).

The app works **straight away in "phone-only" mode** (everything saved on each phone).
Follow Part A to connect Supabase so you and your friends share one database
and can see each other's closets. Part B puts it online.

---

## Part A — Supabase (free, no trial, no card)

1. Go to **supabase.com** → **Start your project** → sign up with GitHub or email.
2. Click **New project**.
   - Name: `dres-up`
   - Database password: click *Generate* (you won't need it for the app — save it somewhere anyway)
   - Region: the one closest to you
   - Plan: **Free**
   - Wait ~2 minutes while it sets up.
3. Left sidebar → **SQL Editor** → **New query**.
   Open the file `supabase/setup.sql`, copy **everything**, paste it in, press **Run**.
   You should see "Success. No rows returned".
4. Left sidebar → **Authentication** → **Sign In / Providers** (or "Providers") → **Email**
   → turn **OFF "Confirm email"** → Save.
   (Supabase's free email sender only sends a few emails per hour, so this
   stops your friends getting stuck at sign-up.)
5. Get your two keys: click **Connect** at the top (or **Project Settings → API**) and copy:
   - **Project URL** — looks like `https://abcdefgh.supabase.co`
   - **anon / publishable key** — a long string (this one is *meant* to be public, it's safe)
   - ⚠️ Never use the **service_role / secret** key in the app.
6. Open `config.js` (in the site folder) and paste them between the quotes:
   ```js
   window.DRESUP_CONFIG = {
     SUPABASE_URL: "https://abcdefgh.supabase.co",
     SUPABASE_KEY: "eyJhbGciOi...or sb_publishable_...",
   };
   ```
   Or just send Claude the URL + anon key and it'll do it for you.

> Free-plan note: if nobody opens the app for 7 days, Supabase pauses the project.
> Log in to supabase.com and click **Restore** — nothing is lost.

---

## Part B — Put it online (free)

1. Go to **app.netlify.com** and make a free account (so your site stays up).
2. Go to **app.netlify.com/drop**.
3. Unzip `dres-up-site.zip` and drag the **folder** onto the page.
4. You get a link like `https://random-name.netlify.app` — rename it in
   *Site configuration → Change site name* (e.g. `dresup-tosan`).
5. Send the link to your friends.

To update later: in Netlify open your site → **Deploys** → drag the new folder in.

---

## Part C — Install on your phone

- **iPhone (Safari):** open the link → Share button → **Add to Home Screen**.
- **Android (Chrome):** open the link → ⋮ menu → **Install app** / **Add to Home screen**.

It now opens full-screen with its own icon, like a real app.

---

## For developers (later)

```
npm install
npm run dev      # local test server
npm run build    # makes the dist/ folder to upload
npx cap sync android && cd android && ./gradlew assembleDebug   # Android APK (needs Android SDK + Java 21)
```
