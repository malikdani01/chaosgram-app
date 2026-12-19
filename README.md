# Chaosgram

Ammar's personal photo & reels app — his own app name, his own profile
(`chaoson_replay`), his own photos and reels. Plain HTML/CSS/JS, no backend,
no build step, no external CDNs (fonts and images are local).

## Status

The **5 main pages** are built and measured from Ammar's reference screenshots
(see `MEASUREMENTS.md`):

1. **Home** — stories, scrolling feed, like / double-tap like / comment / share / save, follow
2. **Reels** — full-screen vertical snap scrolling, action rail, video autoplay + tap to mute
3. **Inbox** — search, notes, All/Primary/General/Requests tabs, chats with a working message thread
4. **Search** — live search, 3-column grid, tap a tile for the post
5. **Profile** — stats, bio, edit profile, share, posts/reels/reposts/tagged tabs

Plus the **+ create flow**: upload a photo or video from the device, choose
Post or Reel, add a caption — it appears in the feed / reels / profile and is
stored on the device (IndexedDB, so videos fit too). Own uploads can be deleted,
and the profile photo can be changed.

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
assets/               local fonts + placeholder photos
js/icons.js           custom SVG icons
js/data.js            placeholder/seed content
js/store.js           state + persistence (localStorage + IndexedDB)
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

Any static server works (opening `index.html` directly also mostly works, but
a server is recommended so uploads/IndexedDB behave normally):

```bash
cd chaosgram-app
python3 -m http.server 8000
# open http://localhost:8000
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

- No backend/accounts yet: uploads, likes, comments, messages and profile edits
  are stored **on the device/browser** that made them. They will not sync
  between phone and computer until a backend is added.
- Placeholder photos and invented usernames fill the feed until Ammar's own
  media replaces them.
- Messages are local only (the other side does not reply).
