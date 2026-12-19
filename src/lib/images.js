// Image selection helpers — keep graphic/banner "hero" images out of
// hero bands, cards and related-project thumbnails.
//
// Some projects' `hero` file is not a photograph: it is the branded
// "photo coming soon" graphic, a cutout creative (Aspire Centurian Park's
// woman-in-white), or a promotional banner with text baked in (Gaur City
// 7th / 14th Avenue). For those, the project's own gallery photo — or a
// clean photo crop prepared from its own banner — is the honest visual.

// Slugs whose hero is the branded "photo coming soon" graphic
// (same set the lead popup uses to skip its photo header).
export const GRAPHIC_HERO_SLUGS = new Set([
  "16th-parkview-independent-floor",
  "32nd-parkview",
  "7th-parkview",
  "gaur-aero-mall",
  "gaur-chrysalis",
  "gaur-city",
  "gaur-city-arcade",
  "gaur-city-center",
  "gaur-city-galleria",
  "gaur-city-plaza",
  "gaur-lakeshore-villas-1st-a-parkview",
  "gaur-waterfront-plots-1st-b-parkview",
  "gaur-yamuna-city",
  "gaur-yamuna-city-krishnvilas",
  "gyc-galleria-at-gaur-yamuna-city",
  "lpw",
  "victorian-villas-6th-parkview",
  // Cutout creative (woman + towers on black), not a photograph.
  "aspire-centurian-park-by-gaurs",
  // Promotional banners with text/logo baked into the hero frame.
  "gaur-city-7th-avenue",
  "gaur-city-14th-avenue",
]);

// Clean photo crops prepared from the project's own banner photo
// (text/logo panel cropped out) — used wherever a card-sized photo
// is needed for these two projects.
export const CARD_PHOTO_OVERRIDES = {
  "gaur-city-7th-avenue": "/images/projects/gaur-city-7th-avenue/card.webp",
  "gaur-city-14th-avenue": "/images/projects/gaur-city-14th-avenue/card.webp",
};

// Best real photograph for a project: its hero when the hero is a real
// photo, otherwise its first gallery photo, otherwise the prepared card
// crop, otherwise the hero (nothing better exists in the bundle).
export function displayHero(p) {
  if (!p) return "";
  if (p.hero && !GRAPHIC_HERO_SLUGS.has(p.slug)) return p.hero;
  if (p.gallery && p.gallery.length) return p.gallery[0];
  if (CARD_PHOTO_OVERRIDES[p.slug]) return CARD_PHOTO_OVERRIDES[p.slug];
  // No photograph of its own in the bundle (graphic "photo coming soon"
  // hero, no gallery) — use a real Gaurs photo matched to the project
  // kind instead of the placeholder graphic.
  return fallbackPhoto(p);
}

// Real Gaurs photographs (homepage set) for projects without their own.
export function fallbackPhoto(p) {
  const n = ((p && p.name) || "").toLowerCase();
  if (n.includes("villa")) return "/images/home-new/bg-villa.webp";
  if (n.includes("plot")) return "/images/home-new/plots.webp";
  if (p && p.type === "Township") return "/images/home-new/township.webp";
  if (p && p.type === "Commercial") return "/images/home-new/hero-towers.webp";
  return "/images/home-new/bg-hero.webp";
}

// Card / thumbnail image — same logic, preferring the prepared clean
// crops for the two banner-hero projects.
export function cardPhoto(p) {
  if (!p) return "";
  if (CARD_PHOTO_OVERRIDES[p.slug]) return CARD_PHOTO_OVERRIDES[p.slug];
  return displayHero(p);
}
