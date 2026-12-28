import { I18N } from "./i18n.js";
import { CATEGORIES, safeExternalUrl, filterAndSortItems } from "./catalog-utils.js";

const STORAGE_LANG = "leapsbd.lang";
const STORAGE_THEME = "leapsbd.theme";

const state = {
  items: [],
  lang: "en",
  theme: "dark",
  tab: "verified",
  category: "all",
  query: "",
  sortBy: "ram"
};

function t(key) {
  return I18N[state.lang]?.[key] ?? I18N.en[key] ?? key;
}

function setText(el, text) {
  if (el) el.textContent = text;
}

function applyTranslations() {
  document.documentElement.dataset.lang = state.lang;
  document.documentElement.lang = state.lang;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (key) el.textContent = t(key);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (key) el.setAttribute("placeholder", t(key));
  });

  document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
    const active = btn.getAttribute("data-lang-btn") === state.lang;
    btn.setAttribute("aria-pressed", active ? "true" : "false");
  });

  updateThemeLabel();
}

function updateThemeLabel() {
  const themeLabel = document.getElementById("themeLabel");
  if (!themeLabel) return;
  themeLabel.textContent = state.theme === "dark" ? t("themeLight") : t("themeDark");
}

function setTheme(nextTheme) {
  state.theme = nextTheme === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = state.theme;
  try {
    localStorage.setItem(STORAGE_THEME, state.theme);
  } catch {}
  updateThemeLabel();
}

function setLang(nextLang) {
  state.lang = nextLang === "bn" ? "bn" : "en";
  try {
    localStorage.setItem(STORAGE_LANG, state.lang);
  } catch {}
  applyTranslations();
  renderCategoryPills();
  renderCatalog();
}

function renderCategoryPills() {
  const host = document.getElementById("categoryPills");
  if (!host) return;
  host.innerHTML = "";

  if (state.tab === "avoid") {
    host.classList.add("hidden");
    return;
  }
  host.classList.remove("hidden");

  for (const cat of CATEGORIES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `cat-pill${state.category === cat.id ? " active" : ""}`;
    btn.textContent = t(cat.key);
    btn.addEventListener("click", () => {
      state.category = cat.id;
      renderCategoryPills();
      renderCatalog();
    });
    host.appendChild(btn);
  }
}

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function buildAppCard(item) {
  const isAvoid = item.status === "avoid";
  const card = createEl("article", `app-card${isAvoid ? " card-avoid" : ""}`);

  const top = createEl("div", "card-top");
  const titleWrap = createEl("div", "card-title-wrap");
  titleWrap.appendChild(createEl("h3", "", item.name));
  if (item.version) {
    titleWrap.appendChild(createEl("span", "card-version", item.version));
  }

  const chipClass = isAvoid
    ? "ram-chip chip-danger"
    : item.ramSortMb >= 120
      ? "ram-chip chip-warn"
      : "ram-chip";
  const ramChip = createEl("span", chipClass, item.ramLabel);

  top.appendChild(titleWrap);
  top.appendChild(ramChip);

  const summary = createEl("p", "card-summary", item.summary[state.lang] || item.summary.en);

  const badgeRow = createEl("div", "badge-row");
  if (item.license) {
    badgeRow.appendChild(createEl("span", `badge${isAvoid ? " badge-danger" : " badge-info"}`, item.license));
  }
  if (item.verificationBadge) {
    const badgeLabel = item.verificationBadge[state.lang] || item.verificationBadge.en;
    badgeRow.appendChild(createEl("span", `badge${isAvoid ? " badge-danger" : " badge-safe"}`, badgeLabel));
  }

  const vsBox = createEl("div", "card-vs");
  const vsLabel = createEl("strong", "", `${isAvoid ? t("avoidInsteadLabel") : t("replacesLabel")} `);
  const vsText = document.createTextNode(item.replaces[state.lang] || item.replaces.en);
  vsBox.appendChild(vsLabel);
  vsBox.appendChild(vsText);

  const actions = createEl("div", "card-actions");
  const cleanHref = safeExternalUrl(item.officialUrl);
  if (cleanHref && !isAvoid) {
    const link = createEl("a", "btn-primary", t("officialSource"));
    link.href = cleanHref;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    actions.appendChild(link);
  } else {
    const infoBtn = createEl("button", isAvoid ? "btn-secondary" : "btn-secondary", t("detailsBtn"));
    infoBtn.type = "button";
    infoBtn.addEventListener("click", () => openDetails(item));
    actions.appendChild(infoBtn);
  }

  if (cleanHref && !isAvoid) {
    const detailBtn = createEl("button", "btn-secondary", t("detailsBtn"));
    detailBtn.type = "button";
    detailBtn.addEventListener("click", () => openDetails(item));
    actions.appendChild(detailBtn);
  }

  const bodyTop = createEl("div");
  bodyTop.style.display = "flex";
  bodyTop.style.flexDirection = "column";
  bodyTop.style.gap = "10px";
  bodyTop.appendChild(top);
  bodyTop.appendChild(summary);
  bodyTop.appendChild(badgeRow);

  const bodyBottom = createEl("div");
  bodyBottom.style.display = "flex";
  bodyBottom.style.flexDirection = "column";
  bodyBottom.style.gap = "10px";
  bodyBottom.appendChild(vsBox);
  bodyBottom.appendChild(actions);

  card.appendChild(bodyTop);
  card.appendChild(bodyBottom);
  return card;
}

function openDetails(item) {
  const dialog = document.getElementById("detailDialog");
  if (!dialog) return;

  const isAvoid = item.status === "avoid";
  const statusBadge = document.getElementById("dialogStatusBadge");
  statusBadge.className = `badge ${isAvoid ? "badge-danger" : "badge-safe"}`;
  statusBadge.textContent = item.verificationBadge[state.lang] || item.verificationBadge.en;

  setText(document.getElementById("dialogTitle"), item.name);
  setText(document.getElementById("dialogSubtitle"), item.version || item.category);

  const body = document.getElementById("dialogBody");
  body.innerHTML = "";

  const desc = createEl("p", "", item.summary[state.lang] || item.summary.en);
  desc.style.margin = "0";
  body.appendChild(desc);

  const grid = createEl("div", "detail-grid");
  const cells = [
    [t("footprintLabel"), item.ramLabel],
    [t("licenseLabel"), item.license || "N/A"],
    [t("privacyLabel"), item.privacy[state.lang] || item.privacy.en],
    [isAvoid ? t("avoidInsteadLabel") : t("replacesLabel"), item.replaces[state.lang] || item.replaces.en]
  ];
  for (const [label, val] of cells) {
    const cell = createEl("div", "detail-cell");
    cell.appendChild(createEl("span", "", label));
    cell.appendChild(createEl("strong", "", val));
    grid.appendChild(cell);
  }
  body.appendChild(grid);

  const auditTitle = createEl("strong", "", isAvoid ? t("dialogWhyAvoid") : t("dialogWhySafe"));
  auditTitle.style.color = "var(--text-primary)";
  const auditNote = createEl("p", "", item.auditNote[state.lang] || item.auditNote.en);
  auditNote.style.margin = "0";
  body.appendChild(auditTitle);
  body.appendChild(auditNote);

  const actions = document.getElementById("dialogActions");
  actions.innerHTML = "";
  const cleanHref = safeExternalUrl(item.officialUrl);
  if (cleanHref && !isAvoid) {
    const link = createEl("a", "btn-primary", t("officialSource"));
    link.href = cleanHref;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    actions.appendChild(link);
  } else if (cleanHref && isAvoid) {
    const refNote = createEl("span", "badge badge-danger", item.officialUrl);
    actions.appendChild(refNote);
  }

  dialog.showModal();
}

function renderCatalog() {
  const verifiedTotal = state.items.filter((i) => i.status === "verified").length;
  const avoidTotal = state.items.filter((i) => i.status === "avoid").length;
  setText(document.getElementById("countVerified"), String(verifiedTotal));
  setText(document.getElementById("countAvoid"), String(avoidTotal));

  const matches = filterAndSortItems(state.items, {
    tab: state.tab,
    category: state.category,
    query: state.query,
    sortBy: state.sortBy
  });

  const totalInTab = state.tab === "verified" ? verifiedTotal : avoidTotal;
  const countText = t("showingCount")
    .replace("{shown}", String(matches.length))
    .replace("{total}", String(totalInTab));
  setText(document.getElementById("resultsCount"), countText);

  const hasFilters = Boolean(state.query.trim()) || (state.tab === "verified" && state.category !== "all");
  const resetBtn = document.getElementById("resetFiltersBtn");
  if (resetBtn) resetBtn.classList.toggle("hidden", !hasFilters);

  const grid = document.getElementById("catalogGrid");
  const empty = document.getElementById("emptyState");
  grid.innerHTML = "";

  if (matches.length === 0) {
    grid.classList.add("hidden");
    empty.classList.remove("hidden");
    return;
  }

  empty.classList.add("hidden");
  grid.classList.remove("hidden");
  for (const item of matches) {
    grid.appendChild(buildAppCard(item));
  }
}

function resetAllFilters() {
  state.category = "all";
  state.query = "";
  const searchInput = document.getElementById("searchInput");
  if (searchInput) searchInput.value = "";
  renderCategoryPills();
  renderCatalog();
}

function bindEvents() {
  document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setLang(btn.getAttribute("data-lang-btn"));
    });
  });

  document.getElementById("themeToggle")?.addEventListener("click", () => {
    setTheme(state.theme === "dark" ? "light" : "dark");
  });

  document.querySelectorAll(".mode-tab").forEach((tabBtn) => {
    tabBtn.addEventListener("click", () => {
      const nextTab = tabBtn.getAttribute("data-tab") === "avoid" ? "avoid" : "verified";
      state.tab = nextTab;
      document.querySelectorAll(".mode-tab").forEach((b) => {
        const active = b.getAttribute("data-tab") === nextTab;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });
      renderCategoryPills();
      renderCatalog();
    });
  });

  document.getElementById("searchInput")?.addEventListener("input", (e) => {
    state.query = e.target.value;
    renderCatalog();
  });

  document.getElementById("sortSelect")?.addEventListener("change", (e) => {
    state.sortBy = e.target.value;
    renderCatalog();
  });

  document.getElementById("resetFiltersBtn")?.addEventListener("click", resetAllFilters);
  document.getElementById("emptyResetBtn")?.addEventListener("click", resetAllFilters);

  document.getElementById("openVerifyBtn")?.addEventListener("click", () => {
    document.getElementById("verifySection")?.scrollIntoView({ behavior: "smooth" });
  });

  document.getElementById("closeDialogBtn")?.addEventListener("click", () => {
    document.getElementById("detailDialog")?.close();
  });

  document.getElementById("detailDialog")?.addEventListener("click", (e) => {
    if (e.target === e.currentTarget) e.currentTarget.close();
  });

  document.querySelectorAll("[data-copy-target]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const targetId = btn.getAttribute("data-copy-target");
      const codeEl = targetId ? document.getElementById(targetId) : null;
      if (!codeEl) return;
      try {
        await navigator.clipboard.writeText(codeEl.textContent || "");
        btn.textContent = t("copiedBtn");
        setTimeout(() => {
          btn.textContent = t("copyBtn");
        }, 1600);
      } catch {
        // Clipboard permission unavailable in restricted contexts
      }
    });
  });
}

async function init() {
  state.theme = document.documentElement.dataset.theme === "light" ? "light" : "dark";
  state.lang = document.documentElement.dataset.lang === "bn" ? "bn" : "en";

  applyTranslations();
  bindEvents();
  renderCategoryPills();

  try {
    const res = await fetch("./data/apps.json", { cache: "no-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    state.items = Array.isArray(data.items) ? data.items : [];
  } catch {
    state.items = [];
  }

  renderCatalog();
}

if (typeof document !== "undefined") {
  init();
}
