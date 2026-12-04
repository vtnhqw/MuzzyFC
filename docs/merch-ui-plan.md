# Merch preview and UI polish

Approved scope: keep the original static HTML/CSS/JS site and Live Server compatibility. Add a Merch collection preview (user selected this option), not a transactional store. No prices, inventory, launch dates, or purchase claims. Use three explicitly labeled design concepts with original illustrated apparel, category filters, and accessible native detail dialogs. Add links from navigation, Home, and footer.

Fix cross-page width shifts by reserving the root scrollbar gutter, with an always-scroll fallback. Use a dark scrollbar with visible contrasting thumb; preserve keyboard and OS scrolling. Improve responsive navigation, legibility, button consistency, spacing, and empty states while retaining the preferred original design.

Implementation: index.html navigation/page/dialog; src/merch.js isolated preview interactions; src/refinements.css shared polish and merch layout; src/app.js route integration and navigation behavior. No dependencies or build step.

Verification: existing archive regressions, new Merch route test, DOM interaction checks for filtering/dialog focus/navigation, syntax/markup checks. Browser visual QA attempted if the browser host becomes available.

Completed: static Merch route, three original SVG concepts, category filters, detail dialog, FAQ, Home teaser, footer links, stable scrollbar gutter and WebKit fallback, navigation breakpoint and outside-dismiss behavior, readable control text, dark-theme surface polish.

Verification: 8 Node regression tests passed; JavaScript syntax and git whitespace checks passed. Temporary jsdom integration checks exercised the actual HTML/scripts for route activation, category counts, all three detail contents, close/focus behavior, collection jump without hash changes, route-change dismissal, and mobile menu Escape. Native dialog methods were shimmed in this DOM-only check, so browser focus trapping remains unverified. Both CSS files parsed with Lightning CSS; all SVGs parsed as XML. Existing Live Server on port 5500 serves the updated page. Browser host/approval infrastructure was unavailable for visual QA.
