// Image selection helpers — keep graphic/banner "hero" images out of
// hero bands, cards and related-project thumbnails.
//
// Many projects' `hero` file is not a photograph: it is the branded
// "photo coming soon" graphic, a project logo on white, a cutout
// creative, or a promotional banner/infographic with text baked in.
// For those, the project's own gallery photo is used when it is a real
// photograph; otherwise a photorealistic representative photo
// (generated 2026-12-19 at the user's order, or a real Gaurs photo)
// matched to the project kind. Captions on the project page say which
// images are representative.

// Slugs whose hero is a graphic/logo/banner, not a photograph.
// Audited visually against every hero file 2026-12-19.
export const GRAPHIC_HERO_SLUGS = new Set([
  // Branded "photo coming soon" graphic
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
  // Project logo on white / text art
  "gaur-cascades",
  "gaur-galaxy",
  "gaur-ganga",
  "gaur-ganga-1",
  "gaur-ganga-2",
  "gaur-global-village",
  "gaur-grandeur",
  "gaur-green-avenue",
  "gaur-green-city",
  "gaur-green-vista",
  "gaur-heights",
  "gaur-homes",
  "gaur-homes-elegante",
  "gaur-residency",
  "gaur-saundaryam-phase-1",
  "gaur-valerio",
  "gaur-yamuna-city-aero-city",
  // Banner / infographic / cutout creative with baked text
  "aero-heights",
  "aspire-centurian-park-by-gaurs",
  "gaur-aero-suites",
  "gaur-airocity",
  "gaur-city-7th-avenue",
  "gaur-city-14th-avenue",
  "gaur-yamuna-city-gaurs-runway-suites",
  "gaur-yamuna-city-the-hub-gaurs-runway-suites",
]);

// Slugs whose gallery files are also graphics (location map, airport /
// film-city artwork), not photographs of the project.
export const GRAPHIC_GALLERY_SLUGS = new Set([
  "gaur-airocity",
  "gaur-yamuna-city-aero-city",
  "gaur-yamuna-city-krishnvilas",
]);

// Clean photo crops prepared from the project's own banner photo
// (text/logo panel cropped out) — used wherever a card-sized photo
// is needed for these two projects.
export const CARD_PHOTO_OVERRIDES = {
  "gaur-city-7th-avenue": "/images/projects/gaur-city-7th-avenue/card.webp",
  "gaur-city-14th-avenue": "/images/projects/gaur-city-14th-avenue/card.webp",
};

// True when the project has at least one real photograph of its own
// in the bundle (real hero, real gallery, or prepared card crop).
export function hasOwnPhoto(p) {
  if (!p) return false;
  if (p.hero && !GRAPHIC_HERO_SLUGS.has(p.slug)) return true;
  if (CARD_PHOTO_OVERRIDES[p.slug]) return true;
  return !!(p.gallery && p.gallery.length && !GRAPHIC_GALLERY_SLUGS.has(p.slug));
}

// Best real photograph for a project: its hero when the hero is a real
// photo, otherwise its first real gallery photo, otherwise the
// prepared card crop, otherwise a representative photo.
export function displayHero(p) {
  if (!p) return "";
  if (p.hero && !GRAPHIC_HERO_SLUGS.has(p.slug)) return p.hero;
  if (p.gallery && p.gallery.length && !GRAPHIC_GALLERY_SLUGS.has(p.slug)) return p.gallery[0];
  if (CARD_PHOTO_OVERRIDES[p.slug]) return CARD_PHOTO_OVERRIDES[p.slug];
  return fallbackPhoto(p);
}

// The project's own photographs, hero first, graphics excluded.
// Falls back to a single representative photo when it has none.
export function ownPhotos(p) {
  if (!p) return [];
  const gallery = GRAPHIC_GALLERY_SLUGS.has(p.slug) ? [] : p.gallery || [];
  return [displayHero(p), ...gallery].filter(Boolean)
    .filter((v, i, a) => a.indexOf(v) === i);
}

// Representative photorealistic photos for projects without their own
// (generated 2026-12-19, no text/logo in frame), matched by kind.
export function fallbackPhoto(p) {
  const n = ((p && p.name) || "").toLowerCase();
  if (n.includes("villa")) return "/images/home-new/bg-villa.webp";
  if (n.includes("plot")) return "/images/home-new/plots.webp";
  if (n.includes("suite") || n.includes("studio")) return "/images/gen/studio-tower.webp";
  if (p && p.type === "Township") return "/images/gen/lake-township.webp";
  if (p && p.type === "Commercial") return "/images/gen/commercial.webp";
  // Alternate the two residential photos so cards do not all match.
  const slug = (p && p.slug) || "";
  let h = 0;
  for (let i = 0; i < slug.length; i++) h += slug.charCodeAt(i);
  return h % 2 ? "/images/gen/residential-day.webp" : "/images/gen/residential-evening.webp";
}

// Card / thumbnail image — same logic, preferring the prepared clean
// crops for the two banner-hero projects.
export function cardPhoto(p) {
  if (!p) return "";
  if (CARD_PHOTO_OVERRIDES[p.slug]) return CARD_PHOTO_OVERRIDES[p.slug];
  return displayHero(p);
}
