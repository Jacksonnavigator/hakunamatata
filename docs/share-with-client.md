# Sharing a preview with the client (from this PC)

This runs the real site (the prerendered pages and the API, in production mode) on this Windows PC and
makes it reachable through an ngrok tunnel. It is a demo, not hosting: when the PC sleeps, shuts down
or loses its connection, the link stops working.

`npm run share` does the safety checks, builds the site for the ngrok address and serves everything on
one port. It does **not** start ngrok; you start the tunnel yourself first.

## 1. One-time setup

1. **Install ngrok.** Use the Microsoft Store ("ngrok") or `winget install ngrok.ngrok`. Then check it
   is on the PATH: `ngrok version`.
2. **Add your own authtoken.** Sign in at dashboard.ngrok.com, copy your authtoken and run
   `ngrok config add-authtoken <your token>`. Each person uses their own account. The token is not
   stored in this repository.
3. **Claim your free static domain.** In the ngrok dashboard, open *Domains* and claim your free domain
   (for example `something-something.ngrok-free.app`). The client's link then stays the same every
   time you share. Without it, every tunnel gets a new random address.
4. **Create `server/.env.share`.** Copy `server/.env.share.example` to `server/.env.share`. This file
   is git-ignored. Fill in:
   - `JWT_SECRET`: a new random value of 32 or more characters. It must be different from the one in
     `server/.env`. To generate one in PowerShell:
     `[Convert]::ToBase64String((1..48 | % { Get-Random -Max 256 }) -as [byte[]])`
   - `PREVIEW_PASSWORD`: the password visitors must type to open the preview; any user name works.
     Recommended. If you leave it empty, anyone with the link can open the site.
   - `PORT=4000`: keep this unless port 4000 is busy. ngrok must forward to the same port.
   - `DATABASE_URL=file:./share.db`: the preview's own database (this is also the default when the
     line is missing). It never uses the development database `dev.db`.
   - `ADMIN_EMAIL` and `ADMIN_PASSWORD`: the admin account of the sharing database. The password must
     be 12 or more characters and different from `ADMIN_PASSWORD` in `server/.env`.
5. **Create the sharing database.** Run `npm run share:db`. It creates `server/prisma/share.db`
   (git-ignored), applies the migrations and adds the demo content only: tours, parks, routes, blog
   posts, pages, sample reviews (hidden in share mode) and the admin account from `server/.env.share`. It adds no
   enquiries, bookings or subscribers. It prints only the file path, never a password.
   - It refuses to run if `ADMIN_PASSWORD` is missing, shorter than 12 characters or the same as the
     development password.
   - It refuses to overwrite an existing `share.db`. To start again from clean demo data (for example
     after a demo, or after changing `ADMIN_PASSWORD`), run `npm run share:db -- --reset`.

   **Never run `npm run seed` for sharing.** It seeds the development database and resets that admin
   password to `ADMIN_PASSWORD` from `server/.env`.
## 2. Each time you share

Use two PowerShell windows in the repository folder.

**Window 1: the tunnel** (replace the address with your static domain):

```powershell
ngrok http 4000 --url https://your-domain.ngrok-free.app
```

`--url` is the flag shown by `ngrok http --help` (ngrok 3.39) for a fixed endpoint address. If you
skip it, ngrok assigns a random address, which also works but changes every time. Leave this window
open.

**Window 2: check, then start:**

```powershell
npm run share:check   # read-only safety checks; fix every FAIL line
npm run share         # checks again, builds for the ngrok URL, then serves on port 4000
```

`share:check` verifies the following:

- which database file it inspected (printed first; it fails if that is the development database);
- the database is migrated and seeded and has an admin account;
- the stored admin password is not the development password from `server/.env` (read from that file
  directly, even though `server/.env.share` sets its own `ADMIN_PASSWORD`);
- how many enquiries, bookings and subscribers the database holds (INFO only, so you can see the demo
  data is clean);
- `JWT_SECRET` is new and strong;
- whether `PREVIEW_PASSWORD` is set (a warning only);
- ngrok is running with an https tunnel to the same port;
- there is enough free disk space where the database lives.

`npm run share` then prints the preview URL. Send the client the link, and send the password by a
different channel.

### What `npm run share` sets for you

The environment comes from three sources. Highest priority first: the shell, `server/.env.share`,
then `server/.env`. The safety values below are always forced; if you set a different value, it is
ignored, and the check prints a note.

| Variable | Value in the preview |
| --- | --- |
| `SITE_URL` = `CLIENT_ORIGIN` | the public ngrok URL (read from ngrok's local API) |
| `NODE_ENV` | `production` |
| `MAIL_TRANSPORT` | `log`: emails are written to the server log, never sent |
| `PAYMENTS_ENABLED` | `false` |
| `SHOW_PRICES` | unset: no prices anywhere |
| `SHOW_SAMPLE_REVIEWS` | `false`: only verified reviews show; with none, there is no reviews section or link |
| `SHOW_DRAFT_LABELS` | `false`: no "to be confirmed" or placeholder labels; anything not supplied yet is left out (see `docs/missing-info.md`) |
| `PREVIEW_MODE` | `true`: `noindex` on every response, and robots.txt disallows everything |
| `DATABASE_URL` | from `server/.env.share`; `file:./share.db` when not set (never the one in `server/.env`) |
| `PREVIEW_PASSWORD` | from `server/.env.share` (the password prompt) |
| `CLIENT_DIST_DIR` | `client/dist`: the API process also serves the built site |

`API_RATE_LIMIT` (optional) overrides the API rate limit. The default is 300 requests per IP per
15 minutes in production. You don't need it for a client demo. The automated test runs raise it.

## 3. What to tell the client

- This is a **demo running on my PC**, not the live website. It goes offline whenever my PC is off,
  asleep or disconnected.
- **No emails are sent.** Quote and contact requests **are saved**, so I can see what you tried. Use
  test details, not real bookings.
- Some sections are **not shown yet** because we are waiting for your details or photos (contact
  details, team, reviews). Nothing is invented to fill the gaps. `npm run missing-info` writes the list
  of what is still missing to `docs/missing-info.md`, grouped by page.
- Prices are not shown yet.
- ngrok may first show a **warning page** ("You are about to visit…"). Click *Visit Site* to continue.
  It is part of the free tunnel service, not the website.
- If asked, type the preview password I sent separately; the user name can be anything.

## 4. Stopping and cleaning up

1. Optionally, before stopping, read what the client submitted. Quote and contact requests are in the
   sharing database: sign in at `/admin` on the preview URL with the `server/.env.share` admin account.
   Emails that would have been sent are in the window 2 output. (`npm run dev` shows the development
   database, not these.)
2. Press **Ctrl+C** in window 2 to stop the preview server.
3. Press **Ctrl+C** in window 1 to close the tunnel. The link stops working at once.
4. Before going back to normal development, run `npm run build` once if you want `client/dist`
   rebuilt for localhost. The shared build has the ngrok address baked into its canonical URLs and
   sitemap.
5. `share.db` keeps what was submitted until you recreate it with `npm run share:db -- --reset`.
6. `server/.env.share` can stay for next time. It is git-ignored, so never commit it or send it to
   anyone. To revoke access permanently, change `PREVIEW_PASSWORD`, or reset your authtoken in the
   ngrok dashboard.

## 5. Testing the share setup without a tunnel

The automated suites can run against the same single-origin server, without ngrok. Set
`E2E_SHARE=1`: the test stack then starts the production server on port 5273, serving
`client/dist` and `/api` with `PREVIEW_MODE` on. Build first with `npm run build`.

```powershell
$env:E2E_SHARE = '1'
npm run e2e:forms; npm run e2e:admin; npm run e2e:content; npm run e2e:nav
Remove-Item Env:E2E_SHARE
```
