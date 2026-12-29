# CI/CD: how updates ship

Every push to GitHub runs [`.github/workflows/ci.yml`](../.github/workflows/ci.yml):

| Step | What it does | Runs on |
| --- | --- | --- |
| **Build + security tests** | Builds the app, starts a throwaway Supabase, applies `supabase/setup.sql` twice (it must be safe to re-run) and runs the attack tests. Also prints a dependency vulnerability report. If anything fails, nothing ships. | every push and pull request |
| **Publish website** | Deploys the built site to Netlify. | `main` only, after the tests pass |
| **Build Android APK** | Builds a signed APK. It's only published as a GitHub Release when the native side changed (see below). | `main` only, after the tests pass |

The live **database** is never changed automatically. When `setup.sql` changes, run **Actions → Update database rules → Run workflow** and type `apply` ([`database.yml`](../.github/workflows/database.yml)). You can also paste the file into Supabase → SQL Editor as before.

Dependabot ([`.github/dependabot.yml`](../.github/dependabot.yml)) opens weekly pull requests to keep packages and actions patched; CI tests each one.

## One-time setup: secrets

GitHub → the repo → **Settings → Secrets and variables → Actions**. Put these under an environment called **production** (Settings → Environments → New environment → `production`), except the four Android ones, which go under **Repository secrets**.

| Secret | Where to get it |
| --- | --- |
| `NETLIFY_AUTH_TOKEN` | Netlify → your avatar → User settings → Applications → Personal access tokens → New access token. |
| `NETLIFY_SITE_ID` | Netlify → your site → Site configuration → General → Site details → **Site ID**. |
| `ANDROID_KEYSTORE_BASE64` | From the signing-secrets file you were given privately. |
| `ANDROID_KEYSTORE_PASSWORD` | Same file. |
| `ANDROID_KEY_ALIAS` | Same file (`dresup`). |
| `ANDROID_KEY_PASSWORD` | Same file. |
| `SUPABASE_DB_URL` *(optional)* | Supabase → Connect → Session pooler connection string, with your database password filled in. Only needed for the "Update database rules" button. |

Without the Netlify secrets the website step is skipped with a warning. Without the Android secrets CI still builds an APK, but debug-signed, as a downloadable artifact instead of a Release.

## The signing key

Android only installs an update if it is signed with the same key as the installed app. The key is **not** in this repo (`*.jks` is git-ignored); it lives in GitHub secrets and in your own backup. Keep a copy of the signing-secrets file somewhere safe (a password manager). If it is lost, everyone has to uninstall and reinstall the app once.

## How phones get updates

Installed apps update themselves; nobody downloads an APK again. Each build also produces a small zip of the app (`dist/bundles/…zip`, about 2 MB) and lists it, with its SHA-256, in `version.json` on the website. On launch, on resume and every 20 minutes the app checks that file. If there's a newer build it can run, it downloads the zip in the background, checks the SHA-256, and switches to it on the next start (or straight away from the **Restart** button). If an update fails to start within 15 seconds, it rolls back to the last working version by itself.

This uses the open-source [Capgo updater](https://github.com/Cap-go/capacitor-updater) in self-hosted mode: updates come only from your own website, and its usage reporting and cloud checks are switched off (`capacitor.config.json`).

**When you do need a new APK:** only when the native side changes (a new Capacitor plugin, an Android permission, the icon, the app name). Then bump `dressup.minNative` in `package.json` to the new version. Older apps skip web updates they can't run, CI publishes the new APK as a Release (`app-v<version>`), and everyone installs it once.

## Making an update

1. Change the code (or merge a Dependabot pull request).
2. For a new app version, bump `version` in `package.json` and add a `WHATS_NEW` entry in `src/lib/version.js`.
3. Push to `main`. When the run is green:
   - the website is live, and open apps show **"A new version is ready → Restart"**;
   - installed apps download the update in the background and switch to it on their next restart.
4. If `supabase/setup.sql` changed, run **Update database rules**.
