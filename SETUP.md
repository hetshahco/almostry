# Putting Almostry live on almostry.com

Three parts, about 30 minutes in total. Do them in this order.

---

## Part 1: Supabase (the place your data is saved), ~10 min

1. Go to https://supabase.com and sign up (free plan).
2. Click **New project**. Name it `almostry`, choose a strong database password (save it somewhere), region **Mumbai (ap-south-1)**. Wait for it to finish setting up.
3. Left menu → **SQL Editor** → **New query**. Open `supabase-setup.sql` from this folder, copy everything, paste it in, click **Run**. You should see "Success".
4. Left menu → **Project Settings** → **API**. Copy two things:
   - **Project URL** (looks like `https://abcd1234.supabase.co`)
   - **anon public** key (a long text starting `eyJ…`)
5. Open `config.js` in this folder and paste them between the quotes:
   ```js
   supabaseUrl: 'https://abcd1234.supabase.co',
   supabaseKey: 'eyJ...'
   ```
   The anon key is safe to be public. The rules from step 3 mean only you can see your data once signed in.
6. Left menu → **Authentication** → **URL Configuration**:
   - **Site URL**: `https://almostry.com`
   - **Redirect URLs**: add `https://almostry.com` and `https://www.almostry.com`

(Do step 7 after Part 3, once you have made your own account on the live site.)

7. **Authentication** → **Sign In / Providers** → turn **off** "Allow new users to sign up". Now nobody else can create an account on your site.

---

## Part 2: GitHub Pages (the website itself), ~10 min

1. Sign up at https://github.com if you don't have an account.
2. Top right **+** → **New repository**. Name: `almostry`. Choose **Public** (free Pages needs public; your money data is NOT in these files, it lives in Supabase). Click **Create repository**.
3. On the new page click **uploading an existing file**. Drag in every file from this `almostry` folder **except** `SETUP.md` (fine to include it too):
   `index.html, app.js, config.js, CNAME, manifest.webmanifest, icon.svg, icon-192.png, icon-512.png, supabase-setup.sql`
   Make sure `config.js` already has your Supabase details from Part 1. Click **Commit changes**.
4. Repository → **Settings** → **Pages** (left menu):
   - Source: **Deploy from a branch**
   - Branch: **main**, folder **/ (root)** → **Save**
   - Custom domain should already say `almostry.com` (from the CNAME file). If not, type it and Save.
5. Leave this page open. After Part 3 it will show a green tick; then tick **Enforce HTTPS** (can take up to an hour to become clickable).

To change the site later: open the file on GitHub, click the pencil, edit, Commit. Live in about a minute.

---

## Part 3: Point almostry.com at GitHub (one.com), ~5 min + waiting

1. Log in to one.com → **Advanced settings** → **DNS settings** for almostry.com.
2. Delete any existing **A** records for `@` (the bare domain) and any existing **www** record. one.com's own web-hosting records will clash with GitHub.
3. Add four **A** records, hostname `@` (or blank), each pointing to one of:
   ```
   185.199.108.153
   185.199.109.153
   185.199.110.153
   185.199.111.153
   ```
4. Add one **CNAME** record: hostname `www`, points to `YOUR-GITHUB-USERNAME.github.io` (your username, not the repo name).
5. Wait. Usually 15–60 minutes, sometimes up to 24 hours. Then open https://almostry.com.

---

## First time on the live site

1. Open https://almostry.com → type your email and a password → **Create account**.
2. Confirm from the email Supabase sends, then sign in.
3. Do Supabase Part 1 step 7 (turn off new sign-ups).
4. Go to **Accounts** and enter today's bank and cash balances.
5. On your phone, open the site, sign in, then **Share → Add to Home Screen** (iPhone) or **⋮ → Install app** (Android). It opens like an app.

## Backups

Settings → **Download backup** saves everything as a file. Do it once a month; it's your safety net if anything goes wrong.
