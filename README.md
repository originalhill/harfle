# Harfle – setup

Without Supabase the game already works (guest mode). Steps 2–4 add Google login and the leaderboard.

## 1. Publish on GitHub Pages
1. Create a public repository, e.g. `harfle`.
2. **Add file > Upload files**, drag in everything from this folder (the files themselves, not the folder), then commit.
3. **Settings > Pages > Deploy from a branch > main / (root)**, Save.
4. After a minute the site is at `https://YOURNAME.github.io/harfle/`.

## 2. Supabase
1. Create a free project at supabase.com.
2. Open **SQL Editor**, paste all of `supabase.sql`, press **Run**.
3. Copy the Project URL and the **publishable** key (`sb_publishable_...`) into `config.js`.
4. **Authentication > URL Configuration**: set *Site URL* to your Pages address and add the same address to *Redirect URLs* (with the trailing `/`).

## 3. Google login
1. In Supabase, open **Authentication > Sign In / Providers > Google** and copy the **Callback URL** shown there.
2. In Google Cloud Console, create a project, then set up the OAuth consent screen (app name: Harfle, audience: External).
3. Create an **OAuth client ID** of type *Web application*:
   - Authorized JavaScript origin: `https://YOURNAME.github.io`
   - Authorized redirect URI: the Supabase callback URL
4. Paste the Client ID and Client Secret into the Supabase Google provider and enable it. The secret goes **only** there, never into your files.
5. In Google Cloud, **publish** the consent screen. While it is in "Testing", only listed test users can sign in.

The game uses Google's own sign-in button, so also put the **Client ID** (not the secret) in `GOOGLE_CLIENT_ID` in `config.js`. The same ID must stay listed in the Supabase Google provider.

## 4. Check it
Play a word, sign in, choose a nickname, open 🏆.

## Good to know
- **Launch date:** puzzle #1 is 2026-12-26. To change it, edit it in **both** `config.js` and `supabase.sql` (then run the SQL again) before anyone plays.
- **Words:** 856 answers in `words.js` (about 2 years 4 months, then they repeat). Skim the list and remove any you dislike **before launch**. Afterwards, only add to the end.
- **Cheating:** the answers are in the page's code and results are reported by the browser, so a determined player can cheat. Fine for friends or a class, not for prizes.
- **Guests:** when a new account first signs in, guest history is copied to it. Past guest games count in personal stats but not on the leaderboard.
- **Free tier:** Supabase may pause a project after about a week without activity. Restore it from the dashboard.
- **Link previews:** for the preview image to show reliably, change `paylasim.png` in the `og:image` line of `index.html` to the full `https://...` address.
