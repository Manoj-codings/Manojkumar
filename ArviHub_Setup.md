# ArviHub — Hosting & Install Guide

## Why your Sheet looked disconnected

Short version: it wasn't. `file://` pages — the kind you get from double-clicking an HTML file — are blocked by the browser from making network requests to another domain. Chrome enforces this as a hard security rule, not a bug. Every `fetch()` call to your Apps Script URL was failing silently and falling back to demo data, and because the Sheet's seed data is identical to the demo seed data, it *looked* like nothing was happening.

Hosting the file on a real `https://` URL fixes this permanently. It's also required for the two other things you asked for — installing it as an app, and the service worker that makes it load instantly.

---

## Step 1 — Host it (5 minutes, free)

**Netlify Drop** — the fastest path, no account required to start.

1. Go to **[app.netlify.com/drop](https://app.netlify.com/drop)**
2. You have six files: `index.html`, `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png`, `maskable-512.png`, `apple-touch-icon.png`, `favicon-32.png` — put them all in **one folder** together (same level, no subfolders)
3. Drag that folder onto the Netlify Drop page
4. You'll get a live URL like `https://arvihub-xyz123.netlify.app`
5. Optional: **Site settings → Change site name** → set it to `arvihub` → your URL becomes `arvihub.netlify.app`

That's it. Every file you drag in replaces the previous version — to push an update, edit `index.html` and drag the folder in again.

**Alternative — GitHub Pages** (better if you want version history):
```
1. New repo → arvihub → Public
2. Upload all 8 files to the repo root (not a subfolder)
3. Settings → Pages → Source: main branch, root → Save
4. Live at https://<your-username>.github.io/arvihub/
```

---

## Step 1.5 — Update the backend for Admin Settings ⚠️

The backend **has** changed this round: it now stores your company records. Two minutes.

1. Open your Apps Script project → select all → paste the new `ArviHub_Backend.gs`
2. Save (`Ctrl+S`)
3. Run **`migrateAddSettings`** from the function dropdown

   This adds a **Settings** tab and an **admin** column to Team. It does **not** touch your existing projects, expenses, tasks or rewards — safe to run on live data. It also grants admin to the first person in your Team sheet so you can't lock yourself out.
4. **Deploy → Manage deployments → pencil icon → Version: New version → Deploy**

Skipping step 4 means the live URL keeps serving the old code and Admin Settings won't save.

> Starting completely fresh instead? Just run `setupSheets` — it builds all seven tabs including Settings.

---

## Step 2 — Connect Google Sheets properly

1. Open `index.html` in a text editor
2. Find `CONFIG.SHEET_API: ""` near the top of the script
3. Paste your `/exec` URL between the quotes
4. Save, then re-drag the folder into Netlify (or push to GitHub)

**Now that it's hosted, verify the connection is actually live** — not just visually similar to demo data:

- Open the hosted URL, sign in, click the **status pill** in the top bar (reads "Sheets" or "Demo")
- It runs a live ping and shows round-trip latency — a real number (e.g. "42ms") means it's genuinely talking to your Sheet
- Add a test project in the app, then check the **Projects** tab in your actual Google Sheet — the row should appear within a second or two
- If you see a red "Running on demo data" banner with an error message, read the hint underneath it — it now tells you specifically what's wrong instead of a generic failure

---

## Step 3 — Install it as an app

Once hosted on `https://`, the app installs like a native one on every platform.

**Android (Chrome):**
Open the URL → Chrome shows an "Install app" banner automatically, or tap ⋮ menu → **Install app**. It gets a home screen icon, opens without browser chrome, and shows up in your app drawer.

**iPhone/iPad (Safari):**
Open the URL → tap the Share icon → **Add to Home Screen**. iOS doesn't do automatic install prompts, but this achieves the same result — full-screen, no address bar, real app icon.

**Desktop (Chrome/Edge):**
Look for the install icon (⊕ or a small monitor icon) in the address bar → **Install ArviHub**. It opens in its own window, pinned to your taskbar/dock like any other app.

Once installed, it opens instantly even on a flaky connection — the service worker caches the shell (layout, fonts, icons), while Sheets data always pulls fresh over the network, live.

---

## Admin Settings — your business record

A new **Admin Settings** screen (sidebar → Business) holds everything about Arvi as a company. 46 fields across six groups:

| Group | What goes in it |
|---|---|
| 🏢 **Company** | Legal entity name, brand name, tagline, founded, **office logo URL**, primary domain, other domains |
| ✉️ **Contact** | Primary / billing / support email, phone, website, registered address, city, state, PIN |
| ⚖️ **Legal & Tax** | **GSTIN, PAN, CIN, TAN, Udyam/MSME**, GST state code, GST scheme |
| 🏦 **Banking** | Bank, account holder, account number, IFSC, branch, UPI ID |
| 🌐 **Digital IDs** | Instagram, LinkedIn, X, Behance, Dribbble, GitHub org, Figma team, Workspace admin |
| 🧾 **Invoicing** | Invoice prefix, next number, payment terms, currency, SAC/HSN, default GST rate |

How it behaves:

- **Format validation on Indian IDs** — GSTIN checks the real 15-character pattern, PAN the 10-character one, IFSC the 11-character one. You get a green ✓ when valid, a specific error when not, and the Save button stays disabled until it's fixed.
- **Sensitive fields are masked** — GSTIN, PAN, CIN, TAN and account number show as `•••••••1Z5` with an eye icon to reveal. Stops shoulder-surfing during a screen share.
- **Admin-only** — anyone without `admin = yes` in the Team sheet sees a locked screen instead. Manoj and Aravind are admins by default; Vinitha is a member. Change it in the Team tab.
- **Completeness meter** — shows what percentage of your company record is filled, so you can see at a glance what's still missing before your first GST invoice.
- **Logo preview** — paste a URL to your logo and it renders live in the header card and on the login screen.

**Adding more fields later** (you mentioned GST returns, contracts, insurance): open `index.html`, find the `SETTINGS` array near the top, and add an entry. It automatically appears in the UI, saves to the Sheet, and counts toward completeness — no other code to touch:

```js
{k:"gstReturnDue", l:"GST return due date", h:"Monthly GSTR-3B", ph:"20th"},
```

The Settings sheet is a simple `key | value` table, so you can also edit values directly in Google Sheets if that's faster.

---

## What changed in this version

**Brand.** The whole interface is now built from your logo. I sampled the actual pixels:

| Token | Hex | Where it's used |
|---|---|---|
| Cream | `#EFE9DD` | App background, icon background |
| Ink | `#0C0C0B` | All text, dark-mode surface |
| Vermillion | `#F93C10` | Accent, active nav, buttons, charts |

The **ARVI.** wordmark (Archivo Black, vermillion V and dot) appears in the sidebar and on the login screen, and the app icon is a matching cream-and-vermillion "A." mark. The cream background is the big visual shift — it's what makes this read as *Arvi's* tool rather than a generic template. Dark mode inverts to warm near-black, keeping the vermillion.

You can see the palette live under Admin Settings → Brand palette.

**Design.** Dropped the fake macOS window — real full-viewport SaaS dashboard shell instead: fixed sidebar, sticky top bar, global search (press `/`), refined typography (Plus Jakarta Sans, bold throughout as requested), a calmer color system so the cards do the work instead of the background.

**Motion.** GSAP now drives every animated element: counters count up with proper easing, cards stagger in when you switch views, a parallax background follows your cursor on the login screen, and the confetti burst on task completion is GSAP-timed instead of CSS keyframes.

**Data visualization.** Added a 6-month cash flow chart on the dashboard — animated SVG line/area chart, draws itself in on load, shows received vs. spent trends month over month.

**Carousel.** Team Moments is now a proper swipeable carousel — scroll-snap on mobile (real touch dragging), arrow buttons and dot indicators on desktop, GSAP-eased scrolling either way.

**Points system.** This is the one you asked me to get right:

| Action | Points to recipient |
|---|---|
| ⭐ Star | +10 |
| 🍫 Chocolate | +5 |

Every reward now shows its point value in the toast ("+10 points → Aravind"), the Recognition Wall ranks by total points instead of a raw count, and Team Profiles show a running "Arvi Points" total. I made stars worth more than chocolates since that's the more deliberate, considered recognition — chocolates work as a lighter, more frequent "thanks." If you want a different split (e.g. equal value, or points *deducted* from the giver as a budget system), tell me the numbers and I'll adjust — it's one constant (`CONFIG.POINTS`) at the top of the file.

**Diagnostics.** The connection status pill isn't decorative anymore — click it to ping the backend and see real latency, or a specific error if something's wrong, instead of a vague "demo data" fallback.

**Mobile.** Rebuilt mobile-first: bottom nav bar with safe-area padding for iPhone notches, touch-sized tap targets throughout, the carousel uses real momentum scrolling, and the whole shell is now installable as shown above.

---

## Files in this delivery

| File | Purpose |
|---|---|
| `index.html` | The app — rename never needed, already hosting-ready |
| `manifest.webmanifest` | Makes it installable |
| `sw.js` | Service worker — caches the shell, never caches Sheets data |
| `icon-192.png`, `icon-512.png`, `maskable-512.png` | App icons (Android) |
| `apple-touch-icon.png` | App icon (iOS) |
| `favicon-32.png` | Browser tab icon |
| `ArviHub_Backend.gs` | Unchanged — your existing deployment still works |

Drag all seven non-`.gs` files into the same Netlify folder together. The `.gs` file stays in Apps Script, not in the hosted folder.

---

## If something's still off

**Status pill still shows amber "Demo" after hosting:** you likely forgot to paste the `/exec` URL into `CONFIG.SHEET_API`, or pasted it with a trailing space. Open the file, check exactly what's between the quotes.

**Status pill shows "Sheets" but data still looks unchanged:** that's expected the first time — your Sheet's seed rows are the same numbers as the demo seed by design. Add something new and check the Sheet to confirm the round trip.

**Install banner doesn't appear on Android:** the manifest and service worker both need `https://` — confirm you're on the Netlify/GitHub URL, not still testing locally.

**Icons look wrong or missing after install:** clear the site data (Chrome → Site settings → Clear & reset) and reinstall — icons get cached aggressively.
