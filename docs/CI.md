# CI/CD: how updates ship

Every push to GitHub runs [`.github/workflows/ci.yml`](../.github/workflows/ci.yml):

| Step | What it does | Runs on |
| --- | --- | --- |
| **Build + security tests** | Builds the app, starts a throwaway Supabase, applies `supabase/setup.sql` twice (it must be safe to re-run) and runs the attack tests. Also prints a dependency vulnerability report. If anything fails, nothing ships. | every push and pull request |
| **Publish website** | Deploys the built site to Netlify. | `main` only, after the tests pass |
| **Build Android APK** | Builds a signed APK and publishes it as a GitHub Release. | `main` only, after the tests pass |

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

## Making an update

1. Change the code (or merge a Dependabot pull request).
2. For a new app version, bump `version` in `package.json` and add a `WHATS_NEW` entry in `src/lib/version.js`.
3. Push to `main`. When the run is green:
   - the website is live, and open apps show **"A new version is ready → Restart"**;
   - the APK is on the repo's **Releases** page. Open it on your phone to update.
4. If `supabase/setup.sql` changed, run **Update database rules**.
