# Muzzy FC

A responsive club website with Home, Matchdays, Merch, and The Club views, built with plain HTML, CSS, and JavaScript. No build step or dependencies required.

## Run locally

```sh
python3 -m http.server 8080
```

Open http://localhost:8080. Use a local server: opening `index.html` directly prevents browsers from loading the JSON archive.

## Club assets and content

The white monogram in `src/assets/muzzy_instagram_profile.webp` was downloaded from the public metadata of https://www.instagram.com/muzzyfc/. It is a WebP conversion of the supplied 100×100 image; replace it with a higher-resolution original when available. The profile name and bio (`sixtyeight ~LXVIII~`) were verified from that page.

Instagram did not provide the post feed and returned a login requirement. **No match posts have been imported.** The old sample matches, players, stadium, founding date, and contact email have been removed from the website.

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

## Design and interactions

The four routes share `src/club.css`. The light palette takes its red, black and white from the second shirt. The header switch toggles dark mode and `src/theme.js` remembers the choice when local storage is available.

Merch shows two shirts. The second shirt uses AI-generated studio renders based on the supplied design sheet, with MUZZY FC above the number 20. The home shirt pairs the original hanging front view with a matching generated back showing number 13. Each shirt has a front, a back and a downloadable 1080 × 1350 JPEG poster in `src/assets/merch/`. Use the buttons or swipe horizontally to change sides. Tap the image to enlarge it, then swipe or use the arrow keys. The displayed photos use WebP, and the downloads remain JPEG. There is no checkout.

## Verification

```sh
node --test tests/*.test.cjs
node --check src/app.js
node --check src/merch.js
node --check src/scroll.js
node --check src/theme.js
```

Check Home, Matchdays, Merch and The club on desktop and mobile. Verify keyboard navigation, menu dismissal, theme persistence, shirt swipes, scroll reveals, poster download, close-ups, focus restoration and reduced motion. Use a local archive fixture to check the latest match, search, competition filters and sorting without publishing sample matches.
