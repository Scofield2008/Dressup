# Dres Up — setup guide

Your app is already connected to Supabase project **tjgrnuzyalokhxgmrahf**.
Do these steps once, in order, in the Supabase dashboard (supabase.com/dashboard → your project).

---

## 1. Update the database (2 min)
**SQL Editor → New query** → paste **all** of `supabase/setup.sql` → **Run** → "Success. No rows returned".
(Safe to re-run any time. This version adds Messenger, private photos and "delete my account".)

## 2. Turn the Email sign-in ON, with confirmation ON
**Authentication → Sign In / Providers → Email**
- **Enable Email provider**: ON  ← it's currently OFF, so nobody can sign up yet
- **Confirm email**: ON
- **Minimum password length**: 8
- **Password requirements**: "Letters and digits"
- **Save**

## 3. Make the emails send a 6-digit code
The app asks for a code (works in the Android app *and* the website, no links to break).
**Authentication → Emails → Templates**

| Template | Subject | Body |
|---|---|---|
| **Confirm signup** | `Your Dres Up code: {{ .Token }}` | paste `supabase/email-templates/confirm-signup.html` |
| **Reset password** | `Your Dres Up reset code: {{ .Token }}` | paste `supabase/email-templates/reset-password.html` |

Save each one.

## 4. Free email sending that actually works

Supabase only lets you edit the templates in step 3 **after** this is set up, so you may need to do this first.

### Option A: Gmail (easiest, 500 emails/day, no SMS needed)
1. **myaccount.google.com → Security** → turn on **2-Step Verification**.
2. Same page → search **App passwords** → create one called `Dres Up` → copy the 16-letter password (don't share it).
3. Supabase → **Authentication → Emails → SMTP Settings** (or "Set up SMTP"):
   Sender email = your Gmail · Sender name `Dres Up` · Host `smtp.gmail.com` · Port `587` ·
   Username = your Gmail · Password = the app password → Save.

### Option B: Brevo (300 emails/day; needs a phone code, which some Nigerian numbers don't receive)
Supabase's built-in email only sends a few per hour (meant for testing).
1. Sign up free at **brevo.com**.
2. **Senders, Domains & Dedicated IPs → Senders → Add a sender** → use your own email
   (e.g. your Gmail) → click the link Brevo emails you to verify it.
3. **SMTP & API → SMTP** → note the **SMTP server** (`smtp-relay.brevo.com`), **port** (`587`),
   **login**, and click **Generate a new SMTP key** (copy it; it's a password, don't share it).
4. Back in Supabase: **Authentication → Emails → SMTP Settings → Enable custom SMTP**:
   - Sender email: the email you verified in Brevo
   - Sender name: `Dres Up`
   - Host `smtp-relay.brevo.com` · Port `587` · Username = Brevo login · Password = the SMTP key
   - Save.
5. **Authentication → Rate Limits** → "Rate limit for sending emails" → set to `30` per hour.

## 5. Test it yourself first
Install the app → **Sign up** with your real email → you get the code → enter it → the Setup Wizard opens.
Then try **Forgot password?** once.

---

## Put it online (free)
1. **app.netlify.com/signup** → free account.
2. **app.netlify.com/drop** → unzip `dres-up-site.zip` → drag the **folder** onto the page.
3. **Site configuration → Change site name** → e.g. `dresup` → `https://dresup.netlify.app`.
4. In Supabase: **Authentication → URL Configuration → Site URL** = your Netlify link.
5. Share the link:
   - **Android**: "Download the app" button (APK).
   - **iPhone**: open in **Safari → Share → Add to Home Screen**.

---

## Security & privacy (what's built in)
- **Email verification** with one-time codes before an account works; **password reset** by code.
- **Password rules**: 8+ characters, letters and numbers (checked in the app *and* by Supabase).
- **Row Level Security on every table**: you can only change your own data; your closet, fits,
  posts, comments and reactions are visible only to you and friends you've accepted.
- **Private photo storage**: photos are in a private bucket. The app gets short-lived signed links,
  and the database only signs links for your photos and your friends'.
- **Notifications can't be faked**: only database triggers can create them.
- **Private chat**: only the two people in a chat can read it, you can only message accepted
  friends, recipients can only mark messages as read (not edit them), and senders can unsend.
- **Delete my account**: removes the login, photos and every row (Character → Account).
- **Log out everywhere**: signs you out on all devices.
- The app only contains the *publishable* key; the secret key never leaves Supabase.

---

## For developers
```
npm install
npm run dev
npm run build
npx cap sync android && cd android && ./gradlew assembleDebug
```
Tested locally against Postgres: `supabase/setup.sql` (privacy rules, triggers, account deletion).
