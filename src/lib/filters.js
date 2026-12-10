// Shared project classification helpers — used by the /projects filter
// sidebar and the SEO landing pages so both always agree.
//
// Everything here is derived from the project's own published fields
// (city, location, status, type, config, rera). Nothing is hand-assigned.

// Location buckets. The data's `city` field only knows Noida / Greater
// Noida / Ghaziabad; the Greater Noida West and Yamuna Expressway buckets
// are split out of the `location` string — the same derivation the
// homepage area cards use, so the buckets sum to the real total:
// Noida 2 · Greater Noida 3 · Greater Noida West 11 ·
// Yamuna Expressway 15 · Ghaziabad 19.
export const LOCATION_BUCKETS = [
  "Noida",
  "Greater Noida",
  "Greater Noida West",
  "Yamuna Expressway",
  "Ghaziabad",
];

const isWest = (p) => {
  const l = (p.location || "").toLowerCase();
  return (
    l.includes("gaur city") ||
    l.includes("techzone") ||
    l.includes("greater noida west") ||
    l.includes("gaur chowk")
  );
};

export function locationBucket(p) {
  if (p.city === "noida") return "Noida";
  if (p.city === "ghaziabad") return "Ghaziabad";
  if ((p.location || "").toLowerCase().includes("yamuna")) return "Yamuna Expressway";
  if (isWest(p)) return "Greater Noida West";
  return "Greater Noida";
}

// UP RERA numbers for newer registrations carry a "/MM/YYYY" suffix
// (e.g. UPRERAPRJ950965/07/2026). Older registrations are bare numbers
// with no date — those return null rather than a guessed year.
export function reraYear(p) {
  const m = (p.rera || "").match(/\/(\d{2})\/(\d{4})/);
  return m ? parseInt(m[2], 10) : null;
}

// "New Launch" rule (stated openly, applied uniformly): a project counts
// as a new launch when it is still Ongoing AND either its UP RERA
// registration date — where the published RERA number carries one —
// falls in 2025 or later, or the developer officially lists it as an
// upcoming launch whose RERA registration is still "Coming Soon"
// (flagged `upcoming: true` in the data, sourced from the official
// project page — currently only Gaurs Sector 150 Noida). Older projects
// whose RERA number carries no date are never labelled new launch on a
// guess.
export const NEW_LAUNCH_MIN_RERA_YEAR = 2025;

export function isNewLaunch(p) {
  if (p.upcoming) return true;
  const y = reraYear(p);
  return p.status === "Ongoing" && y !== null && y >= NEW_LAUNCH_MIN_RERA_YEAR;
}

// Status groups for filters. The data's own statuses are Ongoing /
// Delivered / Ready to Move: Delivered and Ready to Move both mean the
// project is complete; Ongoing means under construction. New Launch is
// the RERA-date subset of Ongoing defined above.
export const STATUS_GROUPS = ["New Launch", "Under Construction", "Ready to Move"];

export function statusGroup(p) {
  return p.status === "Ongoing" ? "Under Construction" : "Ready to Move";
}

export function matchesStatus(p, group) {
  if (group === "New Launch") return isNewLaunch(p);
  return statusGroup(p) === group;
}

// Type groups. The data's types are Residential / Commercial / Retail /
// Township: retail (shops, malls) is commercial property, so Commercial
// covers Commercial + Retail. "Plots" is not a type value in the data —
// plotted projects declare it in their configuration ("Residential
// Plots", "Commercial Plots", "Villas & Residential Plots"), so the
// Plots group is derived from the config field.
export const TYPE_GROUPS = ["Residential", "Commercial", "Plots"];

export function typeGroupsOf(p) {
  const out = [];
  if (p.type === "Residential") out.push("Residential");
  if (p.type === "Commercial" || p.type === "Retail") out.push("Commercial");
  if (/plots/i.test(p.config || "")) out.push("Plots");
  return out;
}

// BHK configurations declared in the config field. Configs list them
// as digit runs in front of BHK/Bedroom — "2 & 3 BHK Apartments",
// "3, 4 & 5 BHK Independent Villas", "1 Bedroom Studio Apartments",
// "3 & 4 BHK + Study Residences", "…& 5 Bedroom Duplexes" — so every
// digit in the run before BHK/Bedroom counts. Returns a Set of ints.
export function bhksOf(p) {
  const out = new Set();
  const re = /(\d[\d\s,&/-]*?)\s*(?:BHK|Bedroom)/gi;
  let m;
  while ((m = re.exec(p.config || "")) !== null) {
    for (const d of m[1].match(/\d/g) || []) out.add(parseInt(d, 10));
  }
  return out;
}

export const BHK_OPTIONS = [1, 2, 3, 4];
