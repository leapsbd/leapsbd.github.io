export const CATEGORIES = [
  { id: "all", key: "catAll" },
  { id: "desktop", key: "catDesktop" },
  { id: "files", key: "catFiles" },
  { id: "system", key: "catSystem" },
  { id: "phone-media", key: "catPhoneMedia" },
  { id: "office", key: "catOffice" }
];

/** Allow only http/https links from catalog entries to prevent unsafe URL schemes. */
export function safeExternalUrl(raw) {
  if (typeof raw !== "string" || !raw.trim()) return "";
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.href;
    }
  } catch {
    return "";
  }
  return "";
}

/** Filter catalog items by tab, category, and search query, then sort cleanly. */
export function filterAndSortItems(items, { tab = "verified", category = "all", query = "", sortBy = "ram" } = {}) {
  const q = String(query || "").trim().toLowerCase();

  const filtered = items.filter((item) => {
    if (item.status !== tab) return false;
    if (tab === "verified" && category !== "all" && item.category !== category) return false;
    if (!q) return true;

    const haystack = [
      item.name,
      item.license,
      item.ramLabel,
      item.category,
      item.summary?.en,
      item.summary?.bn,
      item.replaces?.en,
      item.replaces?.bn,
      item.privacy?.en,
      item.privacy?.bn
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return haystack.includes(q);
  });

  return filtered.slice().sort((a, b) => {
    if (sortBy === "name") {
      return a.name.localeCompare(b.name);
    }
    if (sortBy === "category") {
      const cmp = (a.category || "").localeCompare(b.category || "");
      return cmp !== 0 ? cmp : a.name.localeCompare(b.name);
    }
    const ramA = typeof a.ramSortMb === "number" ? a.ramSortMb : 9999;
    const ramB = typeof b.ramSortMb === "number" ? b.ramSortMb : 9999;
    return ramA !== ramB ? ramA - ramB : a.name.localeCompare(b.name);
  });
}
