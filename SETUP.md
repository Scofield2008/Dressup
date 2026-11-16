# Dres Up — setup guide (no coding needed, $0)

Three steps. Do them in order:

1. **Supabase**: the free database everyone shares (accounts, closets, feed, friends).
2. **Send Claude your 2 Supabase details**: Claude puts them into the app and rebuilds it.
3. **Netlify**: a free website where friends download the app (Android) or install it (iPhone).

Until step 2 is done, the app works in **solo mode**: everything stays on your own phone,
and the feed only shows your own posts.

---

## 1. Supabase (free forever, no trial, no card)

1. Go to **supabase.com** → **Start your project** → sign up with GitHub or email.
2. **New project** → name `dres-up` → click *Generate a password* → pick the closest region → **Free** plan.
   Wait ~2 minutes.
3. Left sidebar → **SQL Editor** → **New query**. Open `supabase/setup.sql`, copy **everything**,
   paste, press **Run**. You should see "Success. No rows returned".
4. Left sidebar → **Authentication** → **Sign In / Providers** → **Email** →
   turn **OFF "Confirm email"** → Save. (Supabase's free email only sends a few per hour,
   so this stops friends getting stuck at sign-up.)
5. Click **Connect** at the top (or **Project Settings → API**) and copy:
   - **Project URL**: looks like `https://abcdefgh.supabase.co`
   - **anon / publishable key**: a long string. This one is safe to share.
   - ⚠️ Never share the **service_role / secret** key.

> If nobody opens the app for 7 days, the free project pauses. Log in to supabase.com and
> click **Restore**. Nothing is lost.

## 2. Send Claude the Project URL + anon key

Claude adds them and gives you a new `DresUp.apk` and a new `dres-up-site.zip`.

---

## 3. Put it online so friends can get it (free)

1. Make a free account at **app.netlify.com**.
2. Go to **app.netlify.com/drop**, unzip `dres-up-site.zip`, and drag the **folder** onto the page.
3. You get a link like `https://random-name.netlify.app`. Rename it in
   **Site configuration → Change site name** (e.g. `dresup`). That gives `https://dresup.netlify.app`.
4. Send that link to everyone. The site knows what phone they have:
   - **Android** → shows a **Download the app** button (the APK is on the site).
   - **iPhone** → shows how to **Add to Home Screen** from Safari.

To update later: Netlify → your site → **Deploys** → drag the new folder in.

### Installing on Android
Tap **Download the app** → open the file → allow installs from your browser →
if Play Protect warns "unknown developer", tap **More details → Install anyway**.

### Installing on iPhone (free, no App Store)
Open the link in **Safari** → **Share** button → **Add to Home Screen** → **Add**.
It gets its own icon and opens full screen. Scanning is slower than on Android,
because iPhones run the cut-out inside Safari.

### Why no App Store / Play Store?
- **Apple App Store**: $99 per year. There's no free way, so iPhone users use the Home Screen version.
- **Google Play**: $25 once. Optional later. The APK from your site works without it.

---

## How friends work
- Everyone **signs up in the app** (username + email + password). Your username is your @handle.
- **Friends** → **Add** → search their @username → **Add friend**. They accept under **Requests**.
- Only accepted friends can see your closet, fits and posts. Anyone can find your @username and character.

---

## For developers

```
npm install
npm run dev      # local test server
npm run build    # makes dist/ (the website)
npx cap sync android && cd android && ./gradlew assembleDebug   # Android APK (Android SDK + Java 21)
```
Android uses Google ML Kit (`android/app/src/main/java/com/dresup/app/CutoutPlugin.java`) for fast background removal.
