/*
  build-website.js
  ----------------
  Puts the website together. It reads everything in "site-source" and writes the
  finished, ready-to-publish website into "site-output".

    site-source/pages/           one file per page (only that page's own content)
    site-source/shared-parts/    pieces every page shares: header, footer, contact box
    site-source/content/         project details and case study text (plain data files)
    site-source/static/          images, icons, fonts, styles, scripts (copied as they are)

  Case studies written in Sanity (the editor in "sanity-studio") are fetched here too, and
  take the place of a file in site-source/content with the same name. See "Content from Sanity".

  Run it with:  npm run build
  It has no dependencies: it only needs Node.js.
*/

const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const SOURCE = path.join(ROOT, "site-source");
const OUTPUT = path.join(ROOT, "site-output");
const SITE = JSON.parse(fs.readFileSync(path.join(SOURCE, "content", "site-details.json"), "utf8"));
// The projects kept in this folder. Ones written in Sanity are added to this list when the build runs.
let PROJECTS = JSON.parse(fs.readFileSync(path.join(SOURCE, "content", "projects.json"), "utf8")).map((p, index) => ({
  order: 1000 + index, // after anything from Sanity, in the order they are written in the file
  homeOrder: 1000 + index,
  ...p,
}));

const read = (...parts) => fs.readFileSync(path.join(SOURCE, ...parts), "utf8");
const part = (name) => read("shared-parts", name + ".html").trim();
const escapeHtml = (text) =>
  String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Text that is really there: empty when nothing was written (or only spaces), or when any part of it
// is still a [placeholder in square brackets].
const realText = (text) => {
  const written = String(text == null ? "" : text).trim();
  return written && !/\[[^\]]*\]/.test(written) ? written : "";
};
// The same for longer writing (a quote, a book title), where square brackets can be part of the real
// text ("[the team] shipped on time"): only a value that is nothing but a placeholder counts as empty.
const realWriting = (text) => {
  const written = String(text == null ? "" : text).trim();
  return written && !/^["“”'‘’\s]*\[[^\]]*\]["“”'‘’\s.]*$/.test(written) ? written : "";
};
// The Role and Outcome lines of a project, leaving out any that is not really there, and the whole
// list when neither is.
const projectFacts = (p, listClass, factClass) => {
  const fact = (label, value) => (realText(value) ? `<div${factClass ? ` class="${factClass}"` : ""}><dt>${label}</dt><dd>${escapeHtml(realText(value))}</dd></div>` : "");
  const facts = fact("Role", p.role) + fact("Outcome", p.outcome);
  return facts ? `<dl class="${listClass}">${facts}</dl>` : "";
};
const project = (id) => {
  const found = PROJECTS.find((p) => p.id === id);
  if (!found) throw new Error(`No project called "${id}" in Sanity or in site-source/content/projects.json`);
  return found;
};

/* ---------- Shared pieces ---------- */

function renderHeader(active, contactHref) {
  const links = [
    ["work", "Work", "/work/"],
    ["about", "About", "/about/"],
    ["exploration", "Exploration", "/exploration/"],
    ["resume", "Resume", "/resume/"],
  ]
    .map(([id, label, href]) => `<a class="nav-link" href="${href}"${id === active ? ' aria-current="page"' : ""}${id === "work" ? " data-sheet-work" : ""}>${label}</a>`)
    .join("\n      ");
  return fill(part("site-header"), { navLinks: links, contactHref, workSheet: sheetWorkProjects() });
}

/* The projects shown inside the phone menu when Work is tapped: the Product design list, in the same
   order as the Work page. Each has its picture, summary, role and outcome, a button to open the case
   study and a button that moves to the next project without leaving the sheet. */
function sheetWorkProjects() {
  const list = inWorkOrder().filter((p) => p.url && p.lists.includes("product"));
  const closeButton = `<button class="nav-sheet__close" type="button" aria-label="Close menu" data-menu-close><img src="/icons/icon-x-16.svg" width="16" height="16" alt=""></button>`;
  return list
    .map((p, index) => {
      const next = list[(index + 1) % list.length];
      return `<article class="sheet-project" data-sheet-project hidden>
          <div class="sheet-project__title-row">
            <div class="sheet-project__title">
              <h2 class="sheet-project__name">${escapeHtml(p.name)}</h2>
              ${p.category ? `<span class="badge-category badge-category--small">${escapeHtml(p.category)}</span>` : ""}
            </div>
            ${closeButton}
          </div>
          <div class="sheet-project__body">
            ${projectArt(p, "(max-width: 767px) 100vw, 400px", false)}
            ${p.summary ? `<p class="sheet-project__summary">${escapeHtml(p.summary)}</p>` : ""}
            ${projectFacts(p, "sheet-project__facts", "")}
            <div class="sheet-project__actions">
              <a class="button button--secondary button--small" href="${p.url}"><span>${escapeHtml(p.buttonLabel || "View case study")}</span></a>
              ${list.length > 1 ? `<button class="button button--small sheet-project__next" type="button" data-sheet-next><span>Next: ${escapeHtml(next.name)}</span></button>` : ""}
            </div>
          </div>
        </article>`;
    })
    .join("\n        ");
}

function projectArt(p, sizes, eager) {
  if (p.cover) {
    return `<div class="project-art"><img src="${p.cover.image}" srcset="${p.cover.srcset}" sizes="${sizes}" width="${p.cover.width}" height="${p.cover.height}" alt="${escapeHtml(p.cover.alt)}"${eager ? "" : ' loading="lazy"'} decoding="async"></div>`;
  }
  if (p.art === "image") {
    return `<div class="project-art"><img src="/images/project-art-${p.id}-680w.webp" srcset="/images/project-art-${p.id}-680w.webp 680w, /images/project-art-${p.id}-1360w.webp 1360w" sizes="${sizes}" width="680" height="420" alt="${escapeHtml(p.artDescription)}"${eager ? "" : ' loading="lazy"'} decoding="async"></div>`;
  }
  if (p.art === "confidential") {
    return `<div class="project-art project-art--confidential"><img src="/icons/icon-lock-white.svg" width="32" height="32" alt=""><span>Protected by an NDA</span></div>`;
  }
  return `<div class="project-art project-art--placeholder">${escapeHtml(p.artPlaceholder || "Add project visual")}</div>`;
}

/* One project shown as a row: details on the left, picture on the right. */
function projectRow(p, overrides = {}, eager = false) {
  const item = { ...p, ...overrides };
  const buttonLabel = item.buttonLabel || "View case study";
  const link = item.url
    ? (cls) => `<a class="button ${cls}" href="${item.url}"><span>${buttonLabel}</span></a>`
    : (cls) => `<a class="button ${cls}" aria-disabled="true" title="This case study is not ready yet"><span>${buttonLabel}</span></a>`;
  // The picture opens the case study too. On the desktop Work page a short line and a button sit under
  // it, so it is clear the project can be opened; other layouts already show their own button.
  const art = projectArt(item, "(max-width: 767px) 100vw, (max-width: 1099px) 48vw, 680px", eager);
  return `<article class="project-row" data-project="${item.id}">
      <div class="project-row__details">
        <div class="project-row__title-row">
          <h2 class="project-row__title">${item.url ? `<a href="${item.url}">${escapeHtml(item.name)}</a>` : escapeHtml(item.name)}</h2>
          <span class="badge-category">${escapeHtml(item.category)}</span>
        </div>
        <p class="body-16">${escapeHtml(item.summary)}</p>
        ${projectFacts(item, "project-row__facts", "project-row__fact")}
        ${link("button--primary button--when-desktop")}
        ${link("button--secondary button--small button--when-phone")}
      </div>
      <div class="project-row__stage">
        ${item.url ? `<a class="project-art-link" href="${item.url}" tabindex="-1" aria-hidden="true">${art}</a>` : art}
        <div class="project-row__peek">
          <p class="project-row__peek-text">${escapeHtml(item.summary)}</p>
          ${link("button--primary button--small")}
        </div>
      </div>
    </article>`;
}

/* The tall tiles on the home page: every project marked to show there, in its home page position.
   Three projects have artwork drawn specially for their tile. Any other project shows its
   "Home tile picture" from Sanity, or its name on a plain tile until it has one. */
const tilePhone = (id, w, h, small, large) =>
  `<img class="work-tile__phone" src="/images/${id}-phone-${small}w.webp" srcset="/images/${id}-phone-${small}w.webp 1x, /images/${id}-phone-${large}w.webp 2x" width="${w}" height="${h}" alt="" decoding="async">`;
const BUILT_IN_TILE_ART = {
  afemairide: (p) => `<img class="work-tile__logo" src="/icons/logo-afemairide.svg" width="201" height="48" alt="Afemairide">\n          ${tilePhone("afemairide", 323, 656, 323, 646)}`,
  dukacards: (p) => `<span class="work-tile__title">${escapeHtml(p.name)}</span>\n          ${tilePhone("dukacards", 248, 512, 248, 496)}`,
  "confidential-project": (p) => `<img class="work-tile__lock" src="/icons/icon-lock-white.svg" width="32" height="32" alt="">\n          <span class="work-tile__title">${escapeHtml(p.name)}</span>`,
};
const BUILT_IN_TILE_STYLE = { afemairide: "afemairide", dukacards: "dukacards", "confidential-project": "confidential" };

function homeWorkTiles() {
  return PROJECTS.filter((p) => p.home && p.url)
    .sort((a, b) => a.homeOrder - b.homeOrder)
    .map((p) => {
      let style, inner;
      // Its own tile picture first; then a drawing built into the site; then the middle of its cover.
      const picture = p.tilePicture || (!BUILT_IN_TILE_ART[p.id] && p.coverAsTile && p.coverAsTile.image ? p.coverAsTile : null);
      if (picture) {
        style = "picture";
        inner = `<img class="work-tile__picture" src="${picture.image}" srcset="${picture.srcset}" sizes="(max-width: 767px) 280px, 34vw" width="${picture.width}" height="${picture.height}" alt="${escapeHtml(picture.alt)}" decoding="async">`;
      } else if (BUILT_IN_TILE_ART[p.id]) {
        style = BUILT_IN_TILE_STYLE[p.id];
        inner = BUILT_IN_TILE_ART[p.id](p);
      } else {
        style = "plain";
        inner = `<span class="work-tile__title">${escapeHtml(p.name)}</span>\n          <span class="work-tile__note">Add project visual</span>`;
      }
      return `<a class="work-tile work-tile--${style}" href="${p.url}">
        <span class="work-tile__media">
          ${inner}
          <span class="work-tile__cursor-label"><img src="/icons/icon-view-white.svg" width="20" height="20" alt=""><span>${escapeHtml(p.buttonLabel || "View case study")}</span></span>
        </span>
        <span class="work-tile__caption">
          <span class="work-tile__name">${escapeHtml(p.name)}</span>
          <span class="work-tile__meta">${escapeHtml(p.tileMeta || p.category || "")}</span>
        </span>
      </a>`;
    })
    .join("\n      ");
}

const inWorkOrder = () => [...PROJECTS].sort((a, b) => a.order - b.order);
const workProductList = () => inWorkOrder().filter((p) => p.lists.includes("product")).map((p) => projectRow(p, {}, true)).join("\n    ");
const workBrandList = () => inWorkOrder().filter((p) => p.lists.includes("brand")).map((p) => projectRow(p, p.brand || {}, true)).join("\n    ");

/* "Next project" at the foot of a case study: the one after it on the Work page, going back to the first after the last. */
function projectAfter(id) {
  const linked = inWorkOrder().filter((p) => p.url && (p.art !== "confidential" || p.id === id)); // never suggests the password-protected one
  const here = linked.findIndex((p) => p.id === id);
  return linked[(here + 1) % linked.length];
}

const GENERATED_PARTS = {
  "home-work-tiles": homeWorkTiles,
  "work-product-list": workProductList,
  "work-brand-list": workBrandList,
  "exploration-tiles": explorationTiles,
  "exploration-shortlist": explorationShortlist,
  "about-playlists": aboutPlaylists,
  "kind-words": kindWords,
  "about-books-tab": aboutBooksTab,
  "about-books": aboutBooks,
};

/* ---------- Case studies ----------
   A case study page is the Overview (the same for every case study) followed by any number of
   sections. Each section has a name ("Goals", "First draft"…), an optional heading, then text,
   a numbered list or big numbers, and optional pictures. Sections come from Sanity in whatever
   order David arranged them. A section with nothing in it is left out. */

// A picture (or animated GIF), or a video. Videos carry no sound and loop like a GIF; the script
// in site.js starts one when it comes on screen and pauses it when it leaves.
// Text typed with a blank line in it is split into separate paragraphs.
const paragraphsIn = (text) => String(text || "").split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);
const casePicture = (v, lazy) =>
  v.video
    ? `<video class="case-video" src="${v.video}" muted loop playsinline preload="none" data-autoplay${v.alt ? ` aria-label="${escapeHtml(v.alt)}"` : ""}></video>`
    : `<img src="${v.image}" ${v.srcset ? `srcset="${v.srcset}" sizes="(max-width: 1099px) 100vw, 50vw" ` : ""}width="${v.width}" height="${v.height}" alt="${escapeHtml(v.alt || "")}"${lazy ? ' loading="lazy"' : ""} decoding="async">`;
// One picture in a card, or a grey box with a note until there is one.
const caseBox = (v, kind) => (v && v.image ? `<div class="case-visual case-visual--image">${casePicture(v)}</div>` : `<div class="case-visual case-visual--${kind}">${escapeHtml(v.placeholder)}</div>`);
const caseCaption = (text) => (text ? `<figcaption class="case-caption">${escapeHtml(text)}</figcaption>` : "");
const caseSupporting = (list) =>
  `<div class="case-supporting">
          ${list.map((s) => (typeof s === "string" ? `<div class="case-visual case-visual--supporting">${escapeHtml(s)}</div>` : `<div class="case-visual case-visual--supporting case-visual--image">${casePicture(s, true)}</div>`)).join("\n          ")}
        </div>`;
const NEXT_ARROW = `<img src="/icons/icon-chevron-right.svg" width="16" height="16" alt="">`;

/* The picture side of a section. One picture stands alone. Two or more become a gallery: on desktop
   an arrow steps through them, on tablets and phones they are simply stacked. */
function sectionPictures(section) {
  const pictures = section.pictures || [];
  const parts = [];
  if (pictures.length === 1) {
    parts.push(`<figure class="case-gallery">
          <div class="case-gallery__frame case-gallery__frame--plain"><div class="case-gallery__slide case-gallery__slide--image">${casePicture(pictures[0], true)}</div></div>
          ${caseCaption(pictures[0].caption)}
        </figure>`);
  } else if (pictures.length > 1) {
    const slides = pictures
      .map(
        (p, index) =>
          `<div class="case-gallery__slide case-gallery__slide--image${index === 0 ? " is-current" : ""}" data-caption="${escapeHtml(p.caption || "")}">${casePicture(p, true)}${p.caption ? `<p class="case-caption case-gallery__slide-caption">${escapeHtml(p.caption)}</p>` : ""}</div>`
      )
      .join("\n            ");
    parts.push(`<figure class="case-gallery" data-gallery>
          <div class="case-gallery__frame"><span class="case-gallery__spacer"></span><div class="case-gallery__slides">
            ${slides}
          </div><button class="case-gallery__next" type="button" aria-label="Show the next picture" data-gallery-next>${NEXT_ARROW}</button></div>
          <figcaption class="case-caption"><span class="case-gallery__count" data-gallery-count>1 / ${pictures.length}</span><span data-gallery-caption>${escapeHtml(pictures[0].caption || "")}</span></figcaption>
        </figure>`);
  }
  if ((section.supporting || []).length) parts.push(caseSupporting(section.supporting));
  return parts.join("\n        ");
}

function caseSection(section) {
  const text = [];
  if (section.heading) text.push(`<p class="case-heading">${escapeHtml(section.heading)}</p>`);
  if ((section.items || []).length) text.push(`<ol class="case-goals">\n          ${section.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("\n          ")}\n        </ol>`);
  for (const paragraph of (section.copy || []).flatMap(paragraphsIn)) text.push(`<p class="case-copy">${escapeHtml(paragraph)}</p>`);
  const metrics = section.metrics || [];
  const visual =
    section.visualHtml !== undefined
      ? section.visualHtml
      : metrics.length
        ? `<div class="case-metrics">
          ${metrics.map((m) => `<div class="case-metric"><p class="case-metric__value">${escapeHtml(m.value || "")}</p><p class="case-metric__label">${escapeHtml(m.label || "")}</p></div>`).join("\n          ")}
        </div>`
        : sectionPictures(section);
  return `<section class="case-row" id="${section.id}">
      <div class="case-row__text">
        <h2 class="case-eyebrow">${escapeHtml(section.label)}</h2>
        ${text.join("\n        ")}
      </div>${visual ? `\n      <div class="case-row__visual">\n        ${visual}\n      </div>` : ""}
    </section>`;
}

/* The confidential case study is still a file in this folder, written in the older fixed shape
   (goals, process, solution, result, reflection). This turns that shape into the same list of
   sections, keeping its grey "Add … visual" boxes. */
function sectionsFromFile(study) {
  const framed = (frameClass, next, caption) =>
    `<figure class="case-gallery">
          <div class="case-gallery__frame${frameClass}">${next ? `<span class="case-gallery__spacer"></span>` : ""}<div class="case-gallery__slide"></div>${next ? `<span class="case-gallery__next">${NEXT_ARROW}</span>` : ""}</div>
          ${caseCaption(caption)}
        </figure>`;
  return [
    { label: "Goals", heading: study.goals.heading, items: study.goals.items, visualHtml: caseBox(study.goals.visual, "section") },
    { label: "Process", heading: study.process.heading, copy: study.process.copy, visualHtml: framed("", true, study.process.caption) },
    { label: "Solution", heading: study.solution.heading, copy: study.solution.copy, visualHtml: framed(" case-gallery__frame--plain", false, study.solution.caption) + "\n        " + caseSupporting(study.solution.supporting || []) },
    { label: "Result", heading: study.result.heading, copy: study.result.copy, metrics: study.result.metrics },
    { label: "Reflection", heading: study.reflection.heading, copy: study.reflection.copy, visualHtml: caseBox(study.reflection.visual, "section") },
  ];
}

function caseStudyPage(study) {
  const p = project(study.id);
  const next = PROJECTS.find((item) => item.id === study.next) || projectAfter(study.id);

  // Give every section that has something in it a short address for the contents list ("first-draft").
  const taken = new Set(["overview", "main", "contact", "next-project-heading", "case-contents-list"]);
  const address = (label) => {
    const base = String(label).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "section";
    let id = base;
    for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
    taken.add(id);
    return id;
  };
  const hasContent = (s) => Boolean(s.heading || s.visualHtml || [s.copy, s.items, s.metrics, s.pictures, s.supporting].some((list) => (list || []).length));
  const sections = (study.sections || sectionsFromFile(study)).filter(hasContent).map((s) => ({ ...s, id: address(s.label) }));

  const links = (study.links || [])
    .map((l) => {
      // The small mark before a link: Stigdata's three bars, a globe for a live product or any other website, or else Figma's logo.
      const globe = `<svg class="case-link__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`;
      const icon =
        l.icon === "stigdata" ? `<span class="stigdata-mark" aria-hidden="true"><i></i><i></i><i></i></span>` : l.icon === "website" ? globe : `<img src="/icons/logo-figma.svg" width="18" height="18" alt="">`;
      return l.url
        ? `<a class="case-link" href="${escapeHtml(l.url)}" target="_blank" rel="noopener">${icon}${escapeHtml(l.label)}</a>`
        : `<span class="case-link" title="Link coming soon">${icon}${escapeHtml(l.label)}</span>`;
    })
    .join("\n              ");
  const facts = (study.facts || []).map((f) => `<div class="case-fact"><dt>${escapeHtml(f.label)}</dt><dd>${escapeHtml(f.value)}</dd></div>`).join("\n            ");
  const contents = [{ id: "overview", label: "Overview" }, ...sections];

  const content = `<div class="case-phone-header">${renderHeader("work", "#contact")}</div>
  <main id="main" class="case-study">
    <div class="case-rail">
      <div class="case-rail__inner">
        <div class="case-rail__top">
          <a class="back-button" href="/work/"><img src="/icons/icon-arrow-left.svg" width="20" height="20" alt=""><span>Back</span></a>
          <button class="sound-toggle" type="button" aria-pressed="false" aria-label="Turn sound on" data-sound-toggle>
            <img class="sound-toggle__on" src="/icons/icon-volume-on.svg" width="20" height="20" alt="">
            <img class="sound-toggle__off" src="/icons/icon-volume-off.svg" width="20" height="20" alt="">
          </button>
        </div>
        <nav class="case-contents" aria-label="Sections of this case study">
          <button class="case-contents__toggle" type="button" aria-expanded="true" aria-controls="case-contents-list" data-contents-toggle>
            <span class="case-contents__toggle-label when-open"><img src="/icons/icon-close.svg" width="20" height="20" alt=""><span>Close</span></span>
            <span class="case-contents__toggle-label when-closed"><img src="/icons/icon-index.svg" width="20" height="20" alt=""><span>Index</span></span>
            <span class="case-contents__progress" data-reading-progress>0%</span>
          </button>
          <ul class="case-contents__list" id="case-contents-list">
            ${contents.map((s) => `<li><a href="#${s.id}">${escapeHtml(s.label)}</a></li>`).join("\n            ")}
          </ul>
        </nav>
      </div>
    </div>

    <div class="case-rows">
    <section class="case-row case-row--overview" id="overview">
      <div class="case-row__text">
        ${study.confidential ? `<p class="case-notice"><img src="/icons/icon-lock.svg" width="20" height="20" alt="">Confidential. Shared under NDA, so please don’t share this page.</p>` : ""}
        <h1 class="case-title">${escapeHtml(study.title)}</h1>
        <div class="case-overview">
          <p class="case-eyebrow case-eyebrow--phone-only">Overview</p>
          ${paragraphsIn(study.lead).map((text) => `<p class="case-lead">${escapeHtml(text)}</p>`).join("\n          ")}
          ${paragraphsIn(study.intro).map((text) => `<p class="case-copy">${escapeHtml(text)}</p>`).join("\n          ")}
        </div>
        <dl class="case-facts">
            ${facts}${links ? `\n            <div class="case-fact"><dt>Links</dt><dd class="case-links">\n              ${links}\n            </dd></div>` : ""}
        </dl>
      </div>
      <div class="case-row__visual">${caseBox(study.heroVisual, "hero")}</div>
    </section>

    ${sections.map(caseSection).join("\n\n    ")}
    </div>
  </main>

  <section class="next-project" aria-labelledby="next-project-heading" data-nosnippet>
    <h2 class="heading-4" id="next-project-heading">Next project</h2>
    ${projectRow(next)}
  </section>
  {{> contact-box}}
  {{> site-footer}}`;

  return {
    meta: {
      path: p.url,
      title: `${study.pageTitle || study.title} | David Okunlola`,
      description: study.description,
      noindex: Boolean(study.confidential),
      readyForSearch: Boolean(study.readyForSearch),
      previewPicture: study.previewPicture || "",
      previewAlt: study.previewAlt || "",
      article: study.fromSanity ? { headline: study.title, updated: study.updated || "" } : null,
      bareShell: true,
    },
    content,
  };
}

/* ---------- Content from Sanity ----------
   David writes case studies in Sanity (the editor in the "sanity-studio" folder). When the build
   runs it asks Sanity for every published case study and turns each one into the same shape the
   files in site-source/content use, so the rest of this script does not care where one came from.
   The field names here match sanity-studio/schemaTypes/case-study.js.
   The project is named in site-details.json ("sanityProjectId"). Leave that empty to switch Sanity off. */

const SANITY = { projectId: String(SITE.sanityProjectId || "").trim(), dataset: String(SITE.sanityDataset || "production").trim() };

// Ask Sanity a question (in its query language) and get the published answers back.
async function askSanity(question) {
  if (!SANITY.projectId) return [];
  const address = `https://${SANITY.projectId}.api.sanity.io/v2025-02-19/data/query/${SANITY.dataset}?perspective=published&query=${encodeURIComponent(question)}`;
  const reply = await fetch(address, { signal: AbortSignal.timeout(20000) });
  if (!reply.ok) throw new Error(`Sanity answered ${reply.status}`);
  return (await reply.json()).result || [];
}

const readSanityCaseStudies = () => askSanity('*[_type == "caseStudy" && defined(slug.current)] | order(order asc, name asc)');
const readSanityExplorations = () => askSanity('*[_type == "exploration" && defined(name)] | order(order asc, _createdAt asc)');

/* A picture uploaded in Sanity, as addresses on Sanity's picture service at the sizes the page needs.
   "shape" (width divided by height) crops it to a fixed shape; without it the picture keeps its own. */
function sanityPicture(picture, { widths, shape }) {
  const ref = picture && picture.asset && picture.asset._ref; // looks like image-<code>-<width>x<height>-<type>
  const parts = ref ? ref.match(/^image-([A-Za-z0-9]+)-(\d+)x(\d+)-([a-z0-9]+)$/) : null;
  if (!parts) return null;
  const [, code, fullWidth, fullHeight, type] = parts;
  const base = `https://cdn.sanity.io/images/${SANITY.projectId}/${SANITY.dataset}/${code}-${fullWidth}x${fullHeight}.${type}`;
  const height = (width) => Math.round(shape ? width / shape : (width * fullHeight) / fullWidth);
  const address = (width) => `${base}?w=${width}${shape ? `&amp;h=${height(width)}&amp;fit=crop` : "&amp;fit=max"}&amp;auto=format&amp;q=82`; // fit=max: never enlarge a small picture
  const usable = widths.filter((width) => width <= Number(fullWidth));
  const offered = usable.length ? usable : [widths[0]];
  return {
    image: address(offered[0]),
    srcset: offered.map((width) => `${address(width)} ${width}w`).join(", "),
    width: offered[0],
    height: height(offered[0]),
    alt: picture.alt || "",
  };
}

/* A video uploaded in Sanity. Its reference looks like file-<code>-<type>, for example file-abc123-mp4. */
function sanityVideo(file) {
  const ref = file && file.asset && file.asset._ref;
  const parts = ref ? ref.match(/^file-([A-Za-z0-9]+)-([a-z0-9]+)$/) : null;
  if (!parts || !["mp4", "webm", "m4v"].includes(parts[2])) return null;
  return { video: `https://cdn.sanity.io/files/${SANITY.projectId}/${SANITY.dataset}/${parts[1]}.${parts[2]}`, alt: file.alt || "" };
}

function fromSanity(doc, local) {
  const id = doc.slug.current;
  const list = (value) => (Array.isArray(value) ? value.filter(Boolean) : []);
  const sectionPicture = (picture) => sanityPicture(picture, { widths: [592, 800, 1184, 1600, 2400] });

  const project = {
    ...(local || {}),
    id,
    name: doc.name || id,
    category: doc.category || "",
    summary: doc.summary || "",
    role: doc.role || "",
    outcome: doc.outcome || "",
    url: `/work/${id}/`,
    lists: [doc.showInProduct !== false && "product", doc.showInBrand && "brand"].filter(Boolean),
    order: typeof doc.order === "number" ? doc.order : 500,
    home: doc.showOnHome !== false,
    homeOrder: typeof doc.homeOrder === "number" ? doc.homeOrder : typeof doc.order === "number" ? doc.order : 500,
    tileMeta: [doc.category, doc.tileResult || doc.outcome].filter(Boolean).join(" · "),
    cover: sanityPicture(doc.cover, { widths: [680, 1360], shape: 680 / 420 }),
    tilePicture: sanityPicture(doc.tilePicture, { widths: [480, 960] }),
    // For a project on the home page with no tile picture of its own: the middle of its cover, cut to
    // the tall shape of a tile. The cover's description may not fit the cut, and the tile's caption
    // already names the project, so it carries no description.
    coverAsTile: doc.cover ? { ...sanityPicture(doc.cover, { widths: [480, 960], shape: 10 / 13 }), alt: "" } : null,
  };
  if (doc.showInBrand) project.brand = Object.fromEntries(Object.entries({ summary: doc.brandSummary, role: doc.brandRole }).filter(([, value]) => value));
  else delete project.brand;
  if (!project.art) Object.assign(project, { art: "placeholder", artPlaceholder: "Add project visual" });

  // The three kinds of section in the editor (textSection, listSection, numbersSection) all end up in this one shape.
  const sections = list(doc.sections).map((section) => ({
    label: section.label || section.heading || "Details",
    heading: section.heading || "",
    copy: list(section.copy),
    items: list(section.items),
    metrics: list(section.metrics).filter((metric) => metric.value || metric.label),
    pictures: list(section.pictures)
      .map((picture) => {
        const ready = picture._type === "video" || picture._type === "file" ? sanityVideo(picture) : sectionPicture(picture);
        return ready ? { ...ready, caption: picture.caption || "" } : null;
      })
      .filter(Boolean),
    supporting: list(section.supporting).map(sectionPicture).filter(Boolean),
  }));

  const study = {
    id,
    title: doc.title || doc.name || id,
    pageTitle: doc.searchTitle || "",
    description: doc.searchDescription || doc.summary || "",
    lead: doc.lead || "",
    intro: doc.intro || "",
    facts: list(doc.facts).filter((fact) => fact.label || fact.value).map((fact) => ({ label: fact.label || "", value: fact.value || "" })),
    links: list(doc.links).filter((link) => link.label).map((link) => ({ label: link.label, url: link.url || "", icon: link.icon || "figma" })),
    heroVisual: sectionPicture(doc.heroPicture) || { placeholder: "Add hero visual" },
    sections,
    fromSanity: true,
    updated: doc._updatedAt || "",
  };
  // The picture shown when the link is shared, and to Google: the main picture, or else the cover, cut to 1200 x 630.
  const preview = sanityPicture(doc.heroPicture, { widths: [1200], shape: 1200 / 630 }) || sanityPicture(doc.cover, { widths: [1200], shape: 1200 / 630 });
  if (preview) Object.assign(study, { previewPicture: preview.image, previewAlt: (doc.heroPicture && doc.heroPicture.alt) || (doc.cover && doc.cover.alt) || "" });
  // A case study is offered to search engines once it has real content: no square-bracket placeholder
  // text anywhere, a search description, and "Hide from search engines" not ticked in Sanity.
  const hasPlaceholderText = /\[[A-Z][^\]"]{2,}\]/.test(JSON.stringify(doc));
  study.readyForSearch = !hasPlaceholderText && Boolean(doc.searchDescription) && doc.hideFromSearch !== true;
  return { project, study };
}

/* ---------- Explorations from Sanity ----------
   David adds explorations in Sanity too (sanity-studio/schemaTypes/exploration.js). Each one becomes
   a block in the list on the Exploration page, which the board is made from ("Exploration page" in
   site.js), and, if ticked, a row in the Explorations list on the home page. */

let EXPLORATIONS = [];

function explorationFromSanity(doc, taken) {
  const name = String(doc.name || "").trim();
  let id = "exploration-" + (name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "untitled");
  while (taken.has(id)) id += "-2"; // two explorations with the same name still get their own address
  taken.add(id);
  const link = String(doc.link || "").trim();
  return {
    id,
    name,
    about: String(doc.about || "").trim(),
    link: /^https?:\/\//i.test(link) ? link : "",
    picture: sanityPicture(doc.picture, { widths: [504, 1008, 1600] }), // 504 is the widest a tile gets
    video: sanityVideo(doc.video),
    home: doc.showOnHome !== false,
    homeNote: String(doc.homeNote || "").trim(),
  };
}

function explorationTiles() {
  if (!EXPLORATIONS.length) return '      <p>[No explorations to show yet. Add one in Sanity.]</p>';
  const tile = (e) => {
    const alt = e.picture ? escapeHtml(e.picture.alt) : "";
    let media = "Add exploration visual";
    if (e.video) {
      media = `<video src="${e.video.video}"${e.picture ? ` poster="${e.picture.image}"` : ""} muted loop playsinline preload="metadata"${alt ? ` aria-label="${alt}"` : ""}></video>`;
    } else if (e.picture) {
      media = `<img src="${e.picture.image}" srcset="${e.picture.srcset}" sizes="(max-width: 800px) 280px, (max-width: 1440px) 35vw, 504px" width="${e.picture.width}" height="${e.picture.height}" alt="${alt}" loading="lazy" decoding="async">`;
    }
    const name = e.link
      ? `<a class="exploration-tile__link" href="${escapeHtml(e.link)}" target="_blank" rel="noopener">${escapeHtml(e.name)}</a>`
      : `<span class="exploration-tile__link">${escapeHtml(e.name)}</span>`;
    return `      <figure class="exploration-tile" id="${e.id}">
        <div class="exploration-tile__media">${media}</div>
        <figcaption class="exploration-tile__caption">
          <h2 class="exploration-tile__name">${name}${part("arrow-up-right").trim()}</h2>
          ${e.about ? `<p class="exploration-tile__about">${escapeHtml(e.about)}</p>` : ""}
        </figcaption>
      </figure>`;
  };
  return EXPLORATIONS.map(tile).join("\n\n");
}

// The rows of the Explorations list on the home page. Each one opens the board centred on its tile.
function explorationShortlist() {
  return EXPLORATIONS.filter((e) => e.home)
    .map((e) => `        <li><a class="shortlist__row" href="/exploration/#${e.id}"><span class="shortlist__name">${escapeHtml(e.name)}</span><span class="shortlist__about">${escapeHtml(e.homeNote)}</span></a></li>`)
    .join("\n");
}

/* ---------- Music on the About page ----------
   Two small things under the "Playlists" heading, both filled in by site.js from Spotify
   (cloudflare-worker/now-playing.js) and both hidden when Spotify is not connected:
     - a "Now playing" row: a record that spins, and the song David is playing right now (or the last
       one he played). It follows shatermt.com, which David asked for.
     - the list of playlists he chose to show: a small cover, the name and the number of songs. Four
       are in view and the rest are reached by scrolling inside the list. David asked for this layout
       after trying larger cards. Which playlists, and their order, is cloudflare-worker/playlists-to-show.js;
       the name, cover and number of songs come from Spotify. */

function aboutPlaylists() {
  return `        <a class="now-playing" href="https://open.spotify.com/" target="_blank" rel="noopener" title="Open on Spotify" data-track="Now playing: opened in Spotify" data-now-playing hidden>
          <span class="now-playing__record"><img width="22" height="22" alt="" data-song-cover><span class="now-playing__hole"></span></span>
          <span class="now-playing__lines">
            <span class="now-playing__state" data-song-status>Now playing</span>
            <span class="now-playing__song"><strong data-song-name></strong><span class="now-playing__by"> by </span><strong data-song-artists></strong></span>
          </span>
        </a>
        <div class="playlist-rows" data-playlists hidden>
          <ul class="playlist-rows__list" tabindex="0" aria-labelledby="playlists-heading" data-playlist-list></ul>
        </div>
        <p class="playlist-rows__empty" data-playlists-empty hidden>[Add playlists to show]</p>`;
}

/* ---------- Kind words (home page) and Books (About page) ----------
   Both are lists David fills in when he has the real thing:
     content/kind-words.json   [{ "quote": "...", "name": "...", "role": "Role, company", "photo": "/images/....jpg" }]
     content/books.json        [{ "title": "...", "author": "...", "pages": 220 }]
   An entry still written as a [placeholder] is ignored, and while a list has nothing real in it the
   whole section (and the Books tab) is left out, so visitors never see sample text. */

const listFrom = (file) => JSON.parse(read("content", file));
const KIND_WORDS = listFrom("kind-words.json").filter((n) => realWriting(n.quote) && realText(n.name));
const BOOKS = listFrom("books.json").filter((b) => realWriting(b.title));

function kindWords() {
  if (!KIND_WORDS.length) return "";
  const twoDigits = (n) => String(n).padStart(2, "0");
  const note = (n, index) => `          <figure class="kind-note${index === 0 ? " is-active" : ""}">
            <blockquote class="kind-note__quote">“${escapeHtml(realWriting(n.quote).replace(/^["“”'‘’\s]+|["“”'‘’\s]+$/g, ""))}”</blockquote>
            <figcaption>
              <span class="kind-note__name" tabindex="0">${escapeHtml(realText(n.name))}<img class="kind-note__photo" src="${escapeHtml(realText(n.photo) || "/icons/avatar-empty.svg")}" width="44" height="52" alt=""></span>${realText(n.role) ? `, <span class="kind-note__role">${escapeHtml(realText(n.role))}</span>` : ""}
            </figcaption>
          </figure>`;
  return `    <section class="kind-words-section" aria-labelledby="kind-words-heading">
      <div class="kind-words">
        <div class="kind-words__header">
          <h2 class="kind-words__title" id="kind-words-heading">Kind words</h2>
          <p class="kind-words__count"><span data-note-number>01</span> / <span data-note-total>${twoDigits(KIND_WORDS.length)}</span></p>
        </div>

        <div class="kind-notes" data-kind-notes aria-live="polite">
${KIND_WORDS.map(note).join("\n")}
        </div>

        <button class="kind-words__next" type="button" data-next-note>Next note <span aria-hidden="true">→</span></button>
      </div>
    </section>`;
}

function aboutBooksTab() {
  if (!BOOKS.length) return "";
  return `      <a class="about-tab" href="#books"><img src="/icons/icon-book-open.svg" width="20" height="20" alt=""><span>Books</span><span class="about-tab__count">${String(BOOKS.length).padStart(2, "0")}</span></a>`;
}

function aboutBooks() {
  if (!BOOKS.length) return "";
  // A number of pages however it was written: 220, "220" or "1,200".
  const pageCount = (b) => Math.round(Number(String(b.pages == null ? "" : b.pages).replace(/[^\d.]/g, "")) || 0);
  const pages = BOOKS.reduce((sum, b) => sum + pageCount(b), 0);
  // The author sits on the left and the pages on the right; an empty left side keeps the pages on the right.
  const book = (b) =>
    `          <li class="book"><div class="book__body"><p class="book__meta"><span>${realText(b.author) ? `Author: ${escapeHtml(realText(b.author))}` : ""}</span>${pageCount(b) ? `<span>Page: ${pageCount(b)}</span>` : ""}</p><p class="book__title">${escapeHtml(realWriting(b.title))}</p></div></li>`;
  return `      <section id="books" aria-labelledby="books-heading">
        <div class="about-section-header">
          <h2 class="about-section-title" id="books-heading">Books</h2>
          ${pages ? `<dl class="about-stat"><dt>Total No. of Pages</dt><dd>${pages.toLocaleString("en-US")}</dd></dl>` : ""}
          <dl class="about-stat"><dt>Total no. of books</dt><dd>${BOOKS.length}</dd></dl>
        </div>
        <ul class="book-list">
${BOOKS.map(book).join("\n")}
        </ul>
      </section>`;
}

/* ---------- Putting a page together ---------- */

function fill(template, values) {
  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (whole, key) => (key in values ? values[key] : whole));
}

function expandParts(html, context) {
  return html.replace(/\{\{>\s*([\w-]+)\s*\}\}/g, (whole, name) => {
    if (name === "site-header") return renderHeader(context.active, context.contactHref);
    if (GENERATED_PARTS[name]) return GENERATED_PARTS[name]();
    return expandParts(fill(part(name), SITE), context);
  });
}

/* Visitor statistics are only added once an ID is filled in site-details.json. See static/scripts/site-analytics.js. */
function analyticsTag() {
  const cloudflare = String(SITE.cloudflareAnalyticsToken || "").trim();
  const clarity = String(SITE.clarityProjectId || "").trim();
  if (!cloudflare && !clarity) return "";
  const attributes = [cloudflare && `data-cloudflare-token="${escapeHtml(cloudflare)}"`, clarity && `data-clarity-project="${escapeHtml(clarity)}"`].filter(Boolean).join(" ");
  return `<script src="/scripts/site-analytics.js" defer ${attributes}></script>`;
}

/* May search engines list this page?
   - Pages marked "noindex" (the confidential case study, the not-found page) never.
   - When "showInSearchEngines" in site-details.json is true, every other page.
   - While it is false, only pages that are ready: a Sanity case study with real content (see
     fromSanity), or a page whose address is in "pagesShownInSearchEngines" in site-details.json. */
function listedInSearch(meta) {
  if (meta.noindex) return false;
  if (SITE.showInSearchEngines) return true;
  return meta.readyForSearch === true || (SITE.pagesShownInSearchEngines || []).includes(meta.path);
}

function buildPage({ meta, content }) {
  const context = { active: meta.active || "", contactHref: meta.contactHref || "#contact" };
  const canonical = SITE.address + (meta.path === "/404.html" ? "/" : meta.path);
  const html = fill(part("page-shell"), {
    ...SITE,
    title: escapeHtml(meta.title),
    description: escapeHtml(meta.description),
    canonical,
    robots: listedInSearch(meta) ? "" : '<meta name="robots" content="noindex">',
    // The picture shown when a link is shared (Facebook, WhatsApp, LinkedIn, X). From Figma node 428:7695,
    // 1200 x 630. Those services remember a picture by its address, so give a new version a new file name.
    previewPicture: meta.previewPicture || `${SITE.address}/images/link-preview-v3.png`,
    previewAlt: escapeHtml(meta.previewAlt || `${SITE.ownerName}, Product Designer/Builder: I design intuitive experiences, and build scalable products.`), // the words on the picture
    // A short description of the page in the form Google reads directly ("structured data").
    structuredData: meta.article
      ? `<script type="application/ld+json">${JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Article",
          headline: meta.article.headline,
          description: meta.description,
          ...(meta.previewPicture ? { image: [meta.previewPicture.replace(/&amp;/g, "&")] } : {}),
          ...(meta.article.updated ? { dateModified: meta.article.updated } : {}),
          author: { "@type": "Person", name: SITE.ownerName, url: SITE.address },
          mainEntityOfPage: canonical,
        }).replace(/</g, "\\u003c")}</script>`
      : "",
    analytics: analyticsTag(),
    content: expandParts(fill(content, SITE), context),
  });
  const leftover = html.match(/\{\{[^}]*\}\}/);
  if (leftover) throw new Error(`Unfilled placeholder ${leftover[0]} in page ${meta.path}`);
  const file = meta.path.endsWith(".html") ? meta.path : path.join(meta.path, "index.html");
  const target = path.join(OUTPUT, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, html.replace(/\n\s*\n\s*\n/g, "\n\n"));
  meta.listed = listedInSearch(meta);
  return meta;
}

function readPageFile(fileName) {
  const raw = read("pages", fileName);
  const match = raw.match(/^<!--page\s*([\s\S]*?)-->\s*/);
  if (!match) throw new Error(`${fileName} must start with a <!--page { ... } --> block`);
  return { meta: JSON.parse(match[1]), content: raw.slice(match[0].length) };
}

/* ---------- Run ---------- */

async function main() {
// Case studies kept as files in this folder.
const studies = new Map();
for (const fileName of fs.readdirSync(path.join(SOURCE, "content", "case-studies")).filter((f) => f.endsWith(".json"))) {
  const study = JSON.parse(read("content", "case-studies", fileName));
  studies.set(study.id, study);
}

// Case studies written in Sanity. Each one replaces a file with the same name, or is added as new.
// The explorations are read in the same go.
let fromSanityCount = 0;
try {
  const taken = new Set();
  EXPLORATIONS = (await readSanityExplorations()).map((doc) => explorationFromSanity(doc, taken));
  for (const doc of await readSanityCaseStudies()) {
    const { project: fresh, study } = fromSanity(doc, PROJECTS.find((p) => p.id === doc.slug.current));
    PROJECTS = [...PROJECTS.filter((p) => p.id !== fresh.id), fresh];
    studies.set(study.id, study);
    fromSanityCount++;
  }
} catch (error) {
  // When Cloudflare is publishing, stop here so the site that is already live stays as it is.
  // On your own computer, carry on with the files in this folder so the preview still works offline.
  if (process.env.CI || process.env.WORKERS_CI) throw new Error(`Could not read case studies and explorations from Sanity, so nothing was published: ${error.message}`);
  console.warn(`Could not reach Sanity (${error.message}). Using the case study files in this folder instead; the Exploration page will be empty.`);
}

fs.rmSync(OUTPUT, { recursive: true, force: true });
fs.cpSync(path.join(SOURCE, "static"), OUTPUT, { recursive: true });

const built = [];
for (const fileName of fs.readdirSync(path.join(SOURCE, "pages")).filter((f) => f.endsWith(".html"))) {
  built.push(buildPage(readPageFile(fileName)));
}
for (const study of studies.values()) {
  built.push(buildPage(caseStudyPage(study)));
}

/* Search engines.
   Each page decides for itself whether it may be listed (see listedInSearch above).
   - A page that may NOT be listed carries a "noindex" tag, and a _headers file repeats the request
     for that page's address. (Search engines are still allowed to visit; they have to, to see it.)
   - Pages that may be listed are named in sitemap.xml, which robots.txt points to.
   - While the whole-site switch is off, the site's own images are also kept out of image search. */
const listed = built.filter((m) => m.listed && !m.path.endsWith(".html")).map((m) => m.path).sort();
const hidden = built.filter((m) => !m.listed).map((m) => m.path).sort();
if (listed.length) {
  fs.writeFileSync(
    path.join(OUTPUT, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${listed.map((p) => `  <url><loc>${SITE.address}${p}</loc></url>`).join("\n")}\n</urlset>\n`
  );
}
fs.writeFileSync(path.join(OUTPUT, "robots.txt"), `User-agent: *\nAllow: /\n${listed.length ? `\nSitemap: ${SITE.address}/sitemap.xml\n` : ""}`);
const noindexFor = [...hidden, ...(SITE.showInSearchEngines ? [] : ["/images/*", "/photos/*"])];
if (noindexFor.length) fs.writeFileSync(path.join(OUTPUT, "_headers"), noindexFor.map((p) => `${p}\n  X-Robots-Tag: noindex\n`).join("\n"));

/* Pages that changed address.
   "movedPages" in site-details.json maps an old address to the new one. Anyone (or any search engine)
   arriving at the old address is sent on to the new page, instead of seeing "page not found".
   A move is left out, with a warning, when the new address is not a page on this site. */
const moved = Object.entries(SITE.movedPages || {}).filter(([from, to]) => {
  const fine = from !== to && built.some((m) => m.path === to) && !built.some((m) => m.path === from);
  if (!fine) console.warn(`Moved page skipped: ${from} -> ${to} (the new address is not a page here, or the old one still is)`);
  return fine;
});
if (moved.length) fs.writeFileSync(path.join(OUTPUT, "_redirects"), moved.map(([from, to]) => `${from} ${to} 301\n${from.replace(/\/$/, "")} ${to} 301\n`).join(""));

console.log(`Built ${built.length} pages into site-output. Search engines may list ${listed.length}:`);
for (const m of built.sort((a, b) => a.path.localeCompare(b.path))) console.log(`  ${m.listed ? "listed " : "hidden "} ${m.path}`);
if (SANITY.projectId) console.log(`From Sanity: ${fromSanityCount} case studies, ${EXPLORATIONS.length} explorations`);
}

main().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
