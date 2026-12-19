# Level Up — real-life challenge

A free website and installable phone app for a disciplined group challenge.

**The rules**
- Everyone plays the **same level on the same day**. Every 3 days *everyone* moves up one level together:
  Level 1 = 20–22 Dec 2026, Level 2 = 23–25 Dec, Level 3 = 26–28 Dec … Level 45 ends 3 May 2027.
- Level *n* is worth *n* × 100 EXP (L1 100, L2 200, L3 300), split evenly over that level's tasks.
- **EXP is only for ranking.** Most total EXP = #1 **Conqueror**, #2 = **Warrior**, no title below that.
- **Every missed EXP = ৳1 fine** (paid by bKash). That is the punishment; you still move to the next level.
- Proof photos and videos go in the WhatsApp group (the green button at the top right).

- **Sign up / log in** with email + password (Gmail works), optional Google login
- **45 levels × 3 days**, Level *n* = *n* × 100 EXP, split evenly over that level's task check-ins
- **Fajr time** worked out daily for your city; wake-up must be tapped within 30 min of Fajr
- **Live leaderboard, fines, activity feed**: everyone sees everyone
- **Bell with a red counter** + sound + pop-up when anyone taps Done ("Tanvir finished Fajr prayer"); phone notifications while the app is open in the background
- **Live tab**: a grid of every player × every task for today/yesterday (✓ done, ✗ missed, • open)
- **Hub tab**: admins post announcements, rules, resources and stories; everyone gets a pop-up
- **Titles**: admins can give any player a custom title (shown next to their name)
- **bKash payments**: players submit amount + TrxID, an admin confirms
- **Admin panel**: edit every level, task, EXP value, day count, fine rate, start date, WhatsApp link, bKash number,
  and pick **which days** each task runs (e.g. a task only on 27 Dec). Levels 1–3 come filled with the 10 daily tasks;
  add Level 4+ tasks as the game goes on
- **English by default**, বাংলা with one tap
- Times are stamped by the server, and players can only tick today or yesterday

Costs nothing: **GitHub Pages** hosts the site, **Supabase** (free plan) stores logins and data.

---

## Setup (about 15 minutes, once)

### 1. Supabase: database and logins
1. Go to <https://supabase.com>, sign up (free, no card), and click **New project**.
   Pick a name, a database password (keep it safe) and the region **Singapore** (closest to Bangladesh).
2. When it is ready, open **SQL Editor → New query**, paste everything from
   [`supabase/schema.sql`](supabase/schema.sql), and press **Run**. It should say *Success*.
3. **Authentication → Sign In / Providers → Email**: turn **off** "Confirm email".
   (The free plan can only send a few emails per hour, which is not enough for 100 sign-ups.)
4. **Project Settings → API**: copy the **Project URL** and the **anon public** key.

### 2. Put the keys in the app
Open [`config.js`](config.js) and fill in:

```js
SUPABASE_URL: 'https://YOUR-PROJECT.supabase.co',
SUPABASE_ANON_KEY: 'your anon public key',
```

The anon key is meant to be public; the database rules in `schema.sql` protect the data.
Never put the **service_role** key anywhere in this project.

### 3. GitHub: put the site online
1. Sign up at <https://github.com> and click **New repository**. Name it `levelup`, make it **Public**, create it.
2. Upload the files: on the new repository page click **uploading an existing file**, drag in
   *everything inside this folder* (index.html, app.js, styles.css, config.js, sw.js, manifest.webmanifest,
   bg.jpg, the `icons` and `supabase` folders, README.md) and click **Commit changes**.
   *(Or, with Git: `git remote add origin https://github.com/YOUR-NAME/levelup.git` then `git push -u origin main`.)*
3. **Settings → Pages**: under *Branch* choose **main** and **/ (root)**, press **Save**.
   After a minute your site is live at `https://YOUR-NAME.github.io/levelup/`.
4. Back in Supabase, **Authentication → URL Configuration**: set **Site URL** to that address and add it
   under **Redirect URLs** (needed for password reset and Google login).

### 4. Admin
1. In Supabase **SQL Editor**, run the private file `supabase/admin-setup.sql` (it holds the admin Gmail;
   it is in `.gitignore`, so it is never uploaded to GitHub). That Gmail becomes admin automatically when it signs up.
2. Open your site, **Sign up** with that Gmail, and create your player. You now see the **Admin** tab.
3. Press **Create 45 levels** (Levels 1–3 come with the 10 daily tasks, starting 20 Dec 2026).
4. In **Admin → General**, add the bKash number for fines, then **Save everything**. The WhatsApp group link is already set.
   You can make friends admins and give titles from **Admin → Players, titles & admins**.

### 5. Share
Send the link in the WhatsApp group. Everyone signs up, picks a gamer name and plays.
To install it like an app: **Android** browser menu ⋮ → *Install app / Add to Home screen*;
**iPhone** Share → *Add to Home Screen*.

### Optional: Google login
Supabase → **Authentication → Providers → Google**: follow the steps there to create a Google OAuth client
(free), paste its ID and secret, then set `GOOGLE_LOGIN: true` in `config.js`.

---

## How the game counts

| | |
|---|---|
| Level length | 3 days (changeable per level); everyone moves up together |
| Level EXP | Level *n* = *n* × 100 (L1 = 100, L20 = 2,000, L45 = 4,500) |
| EXP per task | Level EXP ÷ (tasks per day × days). Level 1: 100 ÷ 30 = 3.33 |
| Fine | missed EXP × rate (default ৳1 per EXP) |
| Missed | a task whose time window has closed without a tick |
| New players | days before they joined are not fined |
| Rank | total EXP; #1 Conqueror, #2 Warrior; tie → smaller fine first |

Task windows: *wake* = 3 AM until Fajr + 30 min · morning tasks = Fajr until 9 PM ·
*before* tasks = until their deadline · night tasks = 5 PM until 12 PM next day ·
*confirm* tasks (e.g. "asleep by 10 PM") = next morning 3 AM to 12 PM.

## Free plan limits (Supabase)
50,000 users a month, 500 MB database, 5 GB downloads a month, 200 people online at once.
Free projects pause after 7 days with **no** activity: a daily game keeps it awake.

## Try it without Supabase
Leave `config.js` empty and open the site: it runs in **demo mode** with sample players.
`?auth` shows the login screen, `?join` the create-player screen.
To run it on your computer: any static server in this folder, e.g. `npx serve .`.

## Files
| File | What it is |
|---|---|
| `index.html` | page shell |
| `app.js` | the whole app (plain JavaScript) |
| `styles.css` | look and feel |
| `config.js` | your Supabase keys |
| `sw.js`, `manifest.webmanifest`, `icons/` | make it installable as an app |
| `supabase/schema.sql` | database tables and security rules |
| `supabase/admin-setup.sql` | private: admin emails (not uploaded) |

## Updating the app later
- **Game content** (tasks, levels, fines, links, posts, titles): change it in the **Admin** panel. Live for everyone at once.
- **New features / design**: edit the files (or ask Claude to), then upload the changed files to GitHub again.
  GitHub Pages updates the site within a minute and every player's app picks it up on next open.
  Player data in Supabase is untouched by app updates.
