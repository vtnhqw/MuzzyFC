"use strict";

function instagramPostUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      ["instagram.com", "www.instagram.com"].includes(url.hostname) &&
      /^\/(p|reel)\/[A-Za-z0-9_-]+\/?$/.test(url.pathname) &&
      !url.username &&
      !url.password
      ? url.href
      : null;
  } catch {
    return null;
  }
}

// An MD announcement alone is not evidence that a match was played.
function prepareMatches(payload) {
  if (!Array.isArray(payload)) return [];
  return payload
    .filter(
      (match) =>
        match &&
        match.verified === true &&
        match.status === "played" &&
        typeof match.id === "string" &&
        typeof match.opponent === "string" &&
        match.opponent.trim() &&
        (match.type === undefined || typeof match.type === "string") &&
        (match.matchday === undefined ||
          (Number.isInteger(match.matchday) && match.matchday > 0)) &&
        typeof match.date === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(match.date) &&
        Number.isFinite(Date.parse(match.date)) &&
        new Date(match.date).toISOString().slice(0, 10) === match.date &&
        instagramPostUrl(match.instagramUrl),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
}

function formatDate(date) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function filterMatches(matches, query = "", competition = "all") {
  const search = query.toLowerCase().trim();
  return matches.filter(
    (match) =>
      (competition === "all" ||
        (match.type || "").toLowerCase() === competition) &&
      `${match.opponent} ${match.date} ${formatDate(match.date)} ${match.type || ""} MD ${match.matchday || ""} MD${match.matchday || ""}`
        .toLowerCase()
        .includes(search),
  );
}

function getPageTitle() {
  return "Muzzy FC";
}

function getInternalRoute(href) {
  if (typeof href !== "string" || !href.startsWith("#")) return null;
  const route = href.slice(1);
  return ["home", "collections", "merch", "about"].includes(route)
    ? route
    : null;
}

document.addEventListener("DOMContentLoaded", async () => {
  const nav = document.getElementById("primary-nav");
  const toggle = document.querySelector(".menu-toggle");
  const main = document.getElementById("main-content");
  const search = document.getElementById("match-search");
  const sort = document.getElementById("match-sort");
  const filterButtons = [...document.querySelectorAll("[data-filter]")];
  let matches = [];
  let competition = "all";
  let loadFailed = false;

  function setMenu(open) {
    toggle.setAttribute("aria-expanded", open);
    nav.classList.toggle("open", open);
  }

  function route(focus = false) {
    const page = getInternalRoute(location.hash) || "home";
    if (location.hash && location.hash !== "#" + page)
      history.replaceState(null, "", "#home");
    document.querySelectorAll(".page-view").forEach((view) => {
      view.hidden = view.id !== page;
    });
    nav.querySelectorAll("a").forEach((link) => {
      if (link.hash === "#" + page) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    document.title = getPageTitle();
    setMenu(false);
    if (focus) {
      main.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }

  toggle.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  window.matchMedia("(min-width: 861px)").addEventListener("change", () => setMenu(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (!toggle.contains(event.target)) setMenu(false);
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    // In-page jumps should not replace the active route in browser history.
    if (link.hash === "#main-content") {
      event.preventDefault();
      main.focus({ preventScroll: true });
      main.scrollIntoView();
    } else if (link.hash === location.hash) {
      event.preventDefault();
      route(true);
    }
  });
  window.addEventListener("hashchange", () => route(true));
  route();
  document.getElementById("year").textContent = new Date().getFullYear();

  // Enhance sections once as they enter the viewport. Content stays visible
  // before observation and when the browser doesn't support the API.
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const reveals = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        if (!isIntersecting) continue;
        reveals.unobserve(target);
        if (boundingClientRect.top > window.innerHeight * 0.35) {
          target.classList.add("reveal");
        }
      }
    });
    document.querySelectorAll(
      ".club-links a, #home section, .shirt, .feature img, .empty-state, #matches-grid",
    ).forEach((section) => reveals.observe(section));
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function externalLink(label, url) {
    const link = element("a", "text-link");
    link.textContent = label + " ↗";
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", `${label} (opens in new tab)`);
    return link;
  }
  function matchCard(match) {
    const card = element("article", "match-card");
    const placeholder = () =>
      element("div", "poster-placeholder", `MD ${match.matchday || "—"}`);
    if (
      typeof match.coverImage === "string" &&
      /^src\/assets\/[\w.-]+\.(jpg|jpeg|png|webp)$/i.test(match.coverImage)
    ) {
      const img = element("img", "match-poster");
      img.src = match.coverImage;
      img.alt = `Matchday ${match.matchday || ""}: Muzzy FC vs ${match.opponent}`;
      img.loading = "lazy";
      img.addEventListener("error", () => img.replaceWith(placeholder()), {
        once: true,
      });
      card.append(img);
    } else card.append(placeholder());
    const details = element("div", "match-details");
    details.append(
      element(
        "p",
        "match-meta",
        `MD ${match.matchday || "—"} · ${match.type || "Matchday"} · Played`,
      ),
      element("h3", "", `Muzzy FC vs ${match.opponent}`),
      element("p", "", formatDate(match.date)),
    );
    if (typeof match.score === "string" && match.score.trim())
      details.append(element("p", "match-result", match.score));
    const links = element("div", "match-links");
    links.append(
      externalLink("View Instagram post", instagramPostUrl(match.instagramUrl)),
    );
    try {
      const drive = new URL(match.driveUrl);
      if (
        drive.protocol === "https:" &&
        drive.hostname === "drive.google.com" &&
        !drive.username &&
        !drive.password &&
        /^\/drive\/folders\/[\w-]+\/?$/.test(drive.pathname)
      )
        links.append(externalLink("Match photos", drive.href));
    } catch {
      /* Photo folders are optional. */
    }
    details.append(links);
    card.append(details);
    return card;
  }
  function render() {
    const filtered = filterMatches(matches, search.value, competition);
    if (sort.value === "oldest") filtered.reverse();
    document
      .getElementById("matches-grid")
      .replaceChildren(...filtered.map(matchCard));
    document.getElementById("match-count").textContent =
      `${filtered.length} ${filtered.length === 1 ? "match" : "matches"}`;
    document.getElementById("archive-empty").hidden = filtered.length > 0;
    document.getElementById("clear-archive-filters").hidden =
      !search.value && competition === "all" && sort.value === "newest";
    const noMatches = matches.length === 0;
    document.querySelector(".archive-controls").hidden = noMatches;
    document.querySelector("#collections .toolbar").hidden = noMatches;
    document.getElementById("empty-title").textContent = noMatches
      ? loadFailed
        ? "The archive couldn’t load."
        : "The archive is on its way."
      : "No matches found.";
    document.getElementById("empty-description").textContent = noMatches
      ? loadFailed
        ? "Try reloading this page, or explore the club’s original posts on Instagram."
        : "We’re bringing the club’s played matchdays here. In the meantime, explore the original posts on Instagram."
      : "Try another opponent, MD number, or competition.";
    document.getElementById("empty-instagram").hidden = !noMatches;
  }
  search.addEventListener("input", render);
  sort.addEventListener("change", render);
  filterButtons.forEach((button) =>
    button.addEventListener("click", () => {
      competition = button.dataset.filter;
      filterButtons.forEach((item) =>
        item.setAttribute("aria-pressed", String(item === button)),
      );
      render();
    }),
  );
  function clearFilters() {
    search.value = "";
    sort.value = "newest";
    competition = "all";
    filterButtons.forEach((item) =>
      item.setAttribute("aria-pressed", String(item.dataset.filter === "all")),
    );
    render();
    search.focus({ preventScroll: true });
  }
  document
    .getElementById("clear-archive-filters")
    .addEventListener("click", clearFilters);
  try {
    const response = await fetch("src/data/matches.json");
    if (!response.ok) throw new Error("Match archive request failed");
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error("Invalid match archive");
    matches = prepareMatches(data);
  } catch {
    loadFailed = true;
  }
  render();
  const featured = document.getElementById("featured-match-container");
  if (matches.length) {
    featured.replaceChildren(matchCard(matches[0]));
    featured.closest("section").hidden = false;
  }
});
