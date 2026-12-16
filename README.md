# Muzzy FC

A responsive club website with Home, Matchdays, Merch, and The Club views, built with plain HTML, CSS, and JavaScript. No build step or dependencies required.

## Run locally

```sh
python3 -m http.server 8080
```

Open http://localhost:8080. Use a local server: opening `index.html` directly prevents browsers from loading the JSON archive.

## Club assets and content

The white monogram in `src/assets/muzzy_instagram_profile.jpg` was downloaded from the public metadata of https://www.instagram.com/muzzyfc/. It is the exact supplied 100×100 image; replace it with a higher-resolution original when available. The profile name and bio (`sixtyeight ~LXVIII~`) were verified from that page.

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

The four routes share one stylesheet, `src/club.css`. Native system fonts, black and charcoal surfaces, restrained green accents, and reduced-motion support are shared across pages. Keep the centered team image aligned with the two Home links.

Merch displays three concepts. The hanging jersey is the lead image, and the collection shows both sides of the kit. Responsive JPEG sizes are selected through `srcset`. The tee and cap use SVG. There is no checkout, pricing, stock or confirmed release date.

## Verification

```sh
node --test tests/*.test.cjs
node --check src/app.js
node --check src/merch.js
node --check src/scroll.js
```

Check Home, Matchdays, Merch and The club on desktop and mobile. Verify keyboard navigation, menu dismissal, collection filters, product previews, focus restoration, FAQ toggles and reduced motion. Use a local archive fixture to check the latest match, search, competition filters and sorting without publishing sample matches.
