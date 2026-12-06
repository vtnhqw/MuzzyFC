# Muzzy FC

A responsive club website with Home, Matchdays, and The Club views, built with plain HTML, CSS, and JavaScript. No build step or dependencies required.

## Run locally

```sh
python3 -m http.server 8080
```

Open http://localhost:8080. Use a local server: opening `index.html` directly prevents browsers from loading the JSON archive.

## Club assets and content

The white monogram in `src/assets/muzzy_instagram_profile.jpg` was downloaded from the public metadata of https://www.instagram.com/muzzyfc/. It is the exact supplied 100×100 image; replace it with a higher-resolution original when available. The profile name and bio (`sixtyeight ~LXVIII~`) were verified from that page.

Instagram did not provide the post feed and returned a login requirement. **No match posts have been imported.** The old sample matches, players, stadium, founding date, and contact email have been removed from the website. Legacy sample images remain on disk but are not displayed. The site uses an original CSS pitch illustration instead of unverified photographs.

The archive starts empty. It does not automatically sync with Instagram. Add verified played matches to `src/data/matches.json`. Verify captions/results and images against the original club posts; an MD announcement alone does not prove the match was played.

## Add a played match

The following is a **schema example only**, not a real club fixture:

```json
[
  {
    "id": "md-1",
    "matchday": 1,
    "opponent": "Replace with verified opponent",
    "date": "2026-01-01",
    "type": "Friendly",
    "status": "played",
    "verified": true,
    "score": null,
    "instagramUrl": "https://www.instagram.com/p/REPLACE_WITH_POST_ID/",
    "coverImage": "src/assets/md-1.jpg",
    "driveUrl": null
  }
]
```

- `date`: actual match date in `YYYY-MM-DD` format, not posting date.
- `type`: `Friendly`, `League`, or `Cup` for competition filters.
- `status: "played"`, `verified: true`, a valid date, and an Instagram post/reel URL are required for display.
- `score`: optional confirmed result. Leave `null` when unknown; it will not be invented.
- `coverImage`: optional locally saved club poster/photo in `src/assets/`. JPG, JPEG, PNG, WebP supported. Missing images fall back to an MD tile.
- `driveUrl`: optional real `https://drive.google.com/drive/folders/...` gallery link. Generic Drive URLs do not appear.

Matches sort newest first. The most recent played match is featured on Home. Matchdays supports opponent/date/MD search, competition filters, oldest/newest sorting, and a clear-filters state. Text is inserted safely and external links are restricted to the relevant services.

## Verification

```sh
node --test tests/*.test.cjs
node --check src/app.js
```

Tests exercise archive verification, source validation, date sorting, and combined search/filter behavior. Check the page at desktop and mobile widths when changing layout. Navigation supports keyboard focus, Escape to close the mobile menu, and direct hash links (`#home`, `#collections`, `#about`).

Contact links go directly to the club’s Instagram profile; there is no email submission backend or simulated contact form.
# MuzzyFC

## Merch preview and UI refinements

The **Merch** tab (`#merch`) is a collection preview with three original apparel/accessory concept illustrations. Filter by category, open a concept detail dialog, or follow the club on Instagram. The artwork is illustrative: there are no confirmed products, prices, stock, release dates, checkout, or purchase actions. Replace the concepts with verified product information before offering real merchandise.

`src/merch.js` manages filters and native detail dialogs. `src/refinements.css` adds the storefront styling, responsive navigation, larger control text, and dark native scrollbars. A stable root scrollbar gutter prevents the page width from jumping between routes; browsers without gutter support get an always-reserved scrollbar fallback. Scrolling remains native, with keyboard access and reduced-motion preferences preserved.

Run through Home → Matchdays → Merch → The club on desktop and mobile. On Merch, check category filters, all three detail views, Escape/close buttons, restored keyboard focus, and FAQ disclosure controls. Test with the operating system's “always show scrollbars” setting to verify width stability. Native dialog focus trapping and visual layout require a real browser; DOM-only tests cannot verify these browser features.

**No build tools are required.** Keep using Live Server (`http://127.0.0.1:5500/index.html#merch`) or the Python server described above.

The page shell uses a viewport-height flex column so the footer stays at the bottom on short views without a hard-coded footer-height estimate. Check short pages at tall desktop sizes and narrow mobile sizes, including with JavaScript disabled. The homepage primary action currently opens Instagram while the verified match archive is empty. The hero crest is capped at its source resolution; a genuine higher-resolution crest and verified club photography are still needed.

Instagram links in the header/footer use accessible SVG icons. Hover colors are paired explicitly to keep text/icons readable. `src/motion.js` animates native FAQ expansion/collapse with rapid-toggle handling; the mobile menu fades and collapses while closed links are inert. Product dialogs animate on open/close and keep native Escape and focus behavior. Motion is skipped when reduced motion is requested.
