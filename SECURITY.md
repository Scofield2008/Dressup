# Security

DressUp holds photos of people's real clothes and private chats, so the server enforces privacy itself. The app never decides who can see what; the database does.

## How data is protected

| What | How |
| --- | --- |
| Closet, fits, posts | Row-level security: only you and your accepted friends can read them. |
| Photos | Private storage bucket. Files load through signed links that expire, and only for you and your friends. Uploads go only into your own folder, images only, 10 MB maximum. |
| Friendships | Accepting a request can change its status only. It can never change who the request is between. |
| Your friend list | Nobody can check who else is friends with whom. |
| Finding people | Search matches an exact @username only, so the user list can't be browsed. You can see the profiles of your friends, people you have a request with, and friends of friends. |
| Messages | Only between friends. The recipient can change nothing except the "read" time. |
| Fit battles | Every action goes through database functions, never direct writes. Only friends can battle, and an entry must be a picture you uploaded yourself, so nobody can slip someone else's private photo into a battle. Players can't vote in their own battle, each person has one vote, and votes stay secret: you only see your own, and totals appear when voting closes. Win/loss records are counted by the database. |
| Parties | Hosting, arriving, voting and ending a party all go through database functions. Only friends can be invited (up to 12), and only the host and invited guests can see a party, its guest list or its pictures. A guest's look must be a picture they uploaded themselves. You must arrive before you vote, can't vote for yourself, and votes stay secret until the party ends. Party coins are paid once per party, only after it ends, only to guests who arrived, and not at all for a party ended within its first hour, so a host can't farm coins by starting and stopping parties. Guest rows aren't streamed live (deletions would reveal guest lists); the party row itself is. |
| Design Studio & Friends Market | A design is stored as a short description (shape, hex colours, print and graphic names, up to 3 vibe words), never as a picture, so nothing anyone uploads is shown to friends. The database checks every key and value (so no script or markup can hide in a colour or name), and the app re-checks a design before drawing it. Designs are private until put on sale, and only friends see what's on sale. Buying goes through one database function that locks both wallets, checks the price (20-500) and your balance, and gives the seller 90%. The 10% fee and a 1000-coins-a-day sales cap stop the market being used to move unlimited coins between accounts. A design someone has bought can't be changed or deleted, so a seller can't swap it for something else after the sale. |
| Report & block | Report and block go through database functions only. A report must point at something that really belongs to the reported person and that the reporter could see (their message to you, their post or comment, their listed design), so nobody can be framed. The server keeps a copy of the reported words in case they are deleted. Reports are readable only by the reporter and the app owner, never by the reported person. A block ends the friendship and is enforced by the database: the blocked person can't send requests, message you, or find you by username, and nobody can learn who blocked whom. Reports are limited to 20 a day. |
| Age & terms | Sign-up requires ticking "I'm 13 or older and agree to the Terms and Privacy Policy". The consent and terms version are recorded by the sign-up trigger. People who joined earlier are asked once before they continue. The age check is self-declared, like most apps; accounts reported as under 13 are deleted. |
| Live updates | New posts, comments, notifications and battle changes stream live, but the server checks each listener's access rules for every row first. Deleted rows are announced to all listeners with only their key, so only tables keyed by a random id are published: reactions (keyed by post + person) and friendships are deliberately left out, so nobody can watch who took back a reaction or unfriended whom. |
| App updates | The Android app updates itself from the project's own website over HTTPS only. Each update's SHA-256 is published next to it and checked before it's used, updates never go backwards, an update that doesn't start rolls back by itself, and the updater's usage reporting and cloud services are switched off, so nothing is sent to a third party. |
| Coins, Mall and rooms | Coins are kept in the database and change only through its functions. Every way to earn is checked there: it must be your own new post, a battle you really won, or a vote you really cast. Each thing pays once, with daily limits. The database sets prices, not the app, and a room can hold only decor you own. Games played on the phone (Runway Rhythm, the rival, Jobs) can't be checked by the server, so their pay is capped (at most 40, 30 and 30 coins) and only a few times a day. The judges run on the phone and send nothing anywhere. Coins can be sent only to friends, 5–200 at a time, with daily limits on both sides so a second account can't farm coins for a main one. |
| Notifications | Written by the database itself, never by the app. |
| Sign-up | Email confirmation with a 6-digit code. Passwords need at least 8 characters. |
| Limits | Username format, text lengths, list sizes and pending friend requests are capped in the database. |
| Browser | A strict Content Security Policy and other security headers (`public/_headers`). |
| Account deletion | Deletes your photos, then your login, which removes everything else you own. |
| Friends Market | A purchase only goes through at the price and version of the design the buyer saw (no bait-and-switch), and a buyer can buy at most 2 designs a day from the same designer, so a second account can't get round the coin-gift limits. |
| Mystery Box | Opened by the database: it picks the prize, records it as owned and allows one box per UTC day. Rares can't be bought and editing your own profile can't unlock them. |
| Battle share links | A link holds a random code made by the database, never the battle id. Only someone who can already see a live battle can make one. Opening it while logged in reveals only the theme and who shared it; the pictures stay friends-only, and a link never lets a stranger vote. Logged-out visitors, made-up codes and blocked people get nothing. |
| Welcome bonus | Paid once by the database after it checks the steps itself (a saved fit, a paid job, a purchase, a saved room, a friend request). Ticking boxes in the app isn't enough, and claiming twice or at the same moment pays nothing extra. |

The app only contains Supabase's publishable key, which is designed to be public. All protection comes from the rules in [`supabase/setup.sql`](supabase/setup.sql).

## Attack tests

[`supabase/tests/security.test.mjs`](supabase/tests/security.test.mjs) plays an attacker against a local copy of the database. It tries things like forcing a friendship, reading a stranger's closet and photos, browsing the user list, messaging strangers, planting files in someone else's folder, uploading HTML, rigging or peeking at fit battle votes and smuggling a stranger's photo into a battle, or eavesdropping on private posts and other people's notifications over the live connection. All 38 test groups must pass. Against the earlier rules, 7 of the original 12 succeeded.

```bash
npx supabase start
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -f supabase/setup.sql
SUPABASE_URL=http://127.0.0.1:54321 SUPABASE_ANON_KEY=<local anon key> npm run test:security
```

The tests refuse to run against anything except a local database.

## In CI

Every push runs the attack tests against a fresh database, applies the rules twice to prove they are safe to re-run, and reports known vulnerabilities in dependencies; Dependabot keeps packages patched. See [docs/CI.md](docs/CI.md). Secrets (Netlify token, Android signing key, database URL) live only in GitHub's encrypted secrets, never in the repo, and the live database is only changed by a manual, confirmed workflow.

**Known and assessed:** `npm audit` flags `zod` 3.x (GHSA-mrhx-c7xc-m3w5, memory exhaustion on oversized input), pulled in by the in-browser cut-out library to check its own settings. No user input reaches it, there is no patched 3.x release, and zod 4 would break that library, so it is accepted until the library updates.

## Reporting a problem

If you find a security issue, please message me privately on [LinkedIn](https://linkedin.com/in/scofield-lori-965a01258) rather than opening a public issue.
