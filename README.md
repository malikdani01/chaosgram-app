# Chaosgram

Ammar's personal photo & reels app — his own app name, his own profile
(`chaoson_replay`), his own photos and reels. Plain HTML/CSS/JS, no build
step, no external CDNs. It talks to the **real Chaosgram backend**
(`chaosgram-backend` repo: Node/Express + Neon Postgres + Cloudinary media),
so accounts, posts, reels, likes, comments, messages and notifications are
the same on every phone.

**Deploying the whole system? Follow `DEPLOY.md` in the backend repo** — it is
the one canonical guide (GitHub ×2, Neon, Cloudinary, Render ×2, env vars,
seed, first backup). The only front-end setting is the API URL in
`js/config.js`.

## Status

The **5 main pages** are built and measured from Ammar's reference screenshots
(see `MEASUREMENTS.md`):

1. **Home** — stories, scrolling feed, like / double-tap like / comment / share / save, follow
2. **Reels** — full-screen vertical snap scrolling, action rail, video autoplay + tap to mute
3. **Inbox** — search, notes, All/Primary/General/Requests tabs, chats with a working message thread
4. **Search** — live search, 3-column grid, tap a tile for the post
5. **Profile** — stats, bio, edit profile, share, posts/reels/reposts/tagged tabs

Plus **Chaosgram's own accounts** (register / log in, profile setup, logout)
and the **+ create flow**: upload a photo or video from the device, choose
Post, Reel or Story, add a caption — it is uploaded to the server (Cloudinary
in production) and appears in the feed / reels / profile. Own uploads can be
deleted, the profile photo can be changed, other people's profiles can be
opened, followed and messaged, and notifications are real.

> **More pages are coming.** These 5 are the main pages only. Ammar will send
> screenshots of other pages/sections one by one, and they will be added
> iteratively — built, measured against his screenshot, reviewed live, and
> fixed from his bug reports. Supporting views that already exist (chat thread,
> post detail, comments, edit profile, upload, story viewer) are intentionally
> clean and simple for now, and will be redesigned when their screenshots arrive.

## Project structure

```
index.html            shell: 5 page sections, bottom nav, overlay
styles.css            all styling (values from MEASUREMENTS.md)
MEASUREMENTS.md       measured UI spec from Ammar's screenshots
assets/               local fonts + demo-seed photos (backend seed points here)
js/icons.js           custom SVG icons
js/config.js          the ONE API address (localhost auto-detected)
js/api.js             fetch wrapper: JWT, refresh-once on 401, slow-server notice
js/store.js           state filled from the API, item mapping, avatar fallback
js/auth.js            login / register / profile setup / loading states
js/components.js      shared pieces: post card, grid tile, follow, media
js/views.js           supporting screens (upload, chat, detail, edit, …)
js/pages/home.js      ┐
js/pages/reels.js     │
js/pages/inbox.js     ├─ the 5 main pages, one file each
js/pages/search.js    │
js/pages/profile.js   ┘
js/app.js             router (#/home …), bottom nav, global tap actions
screenshots/          verification renders at 390×844
```

**Adding a new page later:** create `js/pages/<name>.js` that sets
`CG.pages.<name>`, add a `<section id="page-<name>">` and a script tag in
`index.html`, and a `CG.NAV` entry in `js/app.js` if it needs a tab. New
supporting screens go in `js/views.js`. Reuse `js/components.js` so everything
stays visually consistent.

## Run locally

Run the backend first (see its README; `USE_PGLITE=1 npm start` on port 4000
is the quick local way), then any static server here. On localhost the app
finds the API at `http://localhost:4000/api` automatically.

```bash
cd chaosgram-app
python3 -m http.server 8000
# open http://localhost:8000  (register an account; demo seed is in the backend)
```

On a phone it is full-screen; on a computer it shows a centred phone-width
column so pages can be reviewed there too.

## Deploy (GitHub + Render)

1. Create an empty GitHub repository (no README/.gitignore — this repo already has them).
2. Push this folder:
   ```bash
   git remote add origin https://github.com/<username>/chaosgram.git
   git branch -M main
   git push -u origin main
   ```
3. On Render: **New → Static Site**, connect the GitHub repo.
   - Build command: *(leave empty)*
   - Publish directory: `.`
   - Or simply use **New → Blueprint** — `render.yaml` in this repo already
     describes the static site, including an SPA fallback rewrite.
4. Every later `git push` to `main` auto-deploys, so fixes from Ammar's review
   go live by pushing.

**Credentials:** never send passwords in chat. GitHub/Render access should be
given through a secure entry flow, a personal access token with limited scope,
or by logging in directly in the browser.

## Data & limitations (current version)

- Everything is server data now: accounts, feed, stories, reels, explore,
  profiles, likes/saves/comments/follows, uploads, inbox, notifications.
  Only the login tokens live on the phone (localStorage), so the installed
  app stays logged in.
- A brand-new system is empty, and every page has an honest empty state.
  **Recommended: run the backend's demo seed once at deploy** (invented demo
  users/posts, clearly demo, removable later — see backend `DEPLOY.md`) so
  the feed is not blank on day one. Ammar's own account is never seeded; he
  registers `chaoson_replay` himself.
- The free Render API sleeps after ~15 minutes: the first open can take up to
  a minute, and the app says "Waking up the server…" instead of erroring.
- Messages poll every few seconds (no WebSocket yet); reposts/shares counts,
  General/Requests folders, banners and tagged posts have no backend yet.
- No email verification / password reset / push notifications in v1.

## Android app (PWA) — the product target

**Chaosgram is for Android mobiles only.** Not desktop, not iPhone, not
laptop. A computer only ever shows a centred phone-width column so Ammar can
review pages there; every design decision is Android-first (touch, dvh,
safe areas, Android back button, 320–430 CSS px widths).

Phase 1 is an **installable web application (PWA)**; phase 2, later, is a
proper APK from this same code (below).

### Install on an Android phone (once deployed)

1. Open the Chaosgram link in **Chrome** on the phone.
2. Tap the **three dots ⋮** at the top right of Chrome.
3. Tap **Install app** (on some phones: *Add to Home screen → Install*).
4. Tap **Install** again to confirm.
5. The **Chaosgram icon** appears on the home screen. Opening it from there
   runs full screen like a real app — no browser bar, no address bar.

The app also shows its own small "Install Chaosgram" banner when Chrome
allows installation, and *Profile → menu → Install app*. Installation needs
HTTPS, which Render provides automatically (localhost also counts, for tests).

### How updates work (bug-fix rounds)

The service worker (`sw.js`) is **network-first for all code** (HTML/CSS/JS):
every open with internet loads the newest deploy, and the cache is only an
offline fallback. Images and fonts are cache-first so the app opens instantly
and works offline. A new service worker activates immediately and deletes old
caches. Result: a fix pushed to Render is live the next time Ammar opens the
app — he never clears data or reinstalls. API calls are **network-only** in the
service worker (feed/likes/messages never come from a cache), and his data
lives in the backend database, so updates cannot wipe it or log him out.

### Android behaviour

- `100dvh` + safe-area insets: correct with Chrome's URL bar showing/hiding,
  and truly full screen when installed. Notch/gesture-bar safe.
- **Back button:** closes the open chat / post / comments / sheet first, then
  walks back through tabs, and only then leaves the app.
- No pull-to-refresh fighting the feed or Reels snap scrolling
  (`overscroll-behavior`), no hover-dependent UI, no tap flash.
- Responsive-checked at **320 / 360 / 375 / 390 / 412 / 430** CSS px and short
  (568/640) to tall (915/932) heights: no horizontal overflow, grids and nav
  are fluid, long usernames/audio/captions truncate. See `CHECKLIST.md`.

## Later: from this PWA to a proper APK

Not built yet, on purpose — the web app gets finished and fixed first. Two
realistic routes, both reuse this exact code:

1. **TWA (Trusted Web Activity) via Bubblewrap** — the simplest. Wraps the
   deployed HTTPS PWA in a real signed APK/AAB; the app stays the website, so
   every Render deploy updates the installed APK too. Needs: the deployed
   HTTPS URL, this manifest + icons (already done), a signing keystore
   (created once, **kept safe and backed up — losing it means never updating
   the same app again**), and a `/.well-known/assetlinks.json` file on the
   site proving ownership. Requires the phone to be online for first load.
2. **Capacitor** — bundles the HTML/CSS/JS *inside* the APK and adds native
   plugins (camera, gallery, notifications, status bar) if Chaosgram needs
   them later. More work and every fix needs a new APK build, but it is a
   fully self-contained app. Needs Android Studio / JDK + Android SDK and the
   same signing keystore.

Recommendation: start with **TWA** (fixes keep flowing from Render), move to
Capacitor only if native features are needed. Keeping the code as a static,
relative-path, no-build-step PWA keeps both doors open.
