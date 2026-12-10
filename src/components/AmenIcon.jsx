// One consistent inline-SVG icon set (Lucide-style: 24x24, stroke
// currentColor, no fill) for amenities, highlights, location advantages
// and the quick-facts ribbon — replaces the old mixed emoji icons.
const PATHS = {
  pool: (
    <>
      <path d="M2 17c2-1.4 4-1.4 6 0s4 1.4 6 0 4-1.4 6 0" />
      <path d="M2 21c2-1.4 4-1.4 6 0s4 1.4 6 0 4-1.4 6 0" />
      <path d="M8 3v10M16 3v10M8 7h8" />
    </>
  ),
  gym: (
    <>
      <path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11" />
    </>
  ),
  club: (
    <>
      <path d="M3 21h18M5 18h14" />
      <path d="M6 18v-7M10 18v-7M14 18v-7M18 18v-7" />
      <path d="M2 11l10-6 10 6z" />
    </>
  ),
  ball: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18M3.5 9h17M3.5 15h17" />
    </>
  ),
  leaf: (
    <>
      <path d="M11 20A7 7 0 0 1 4 13c0-4.2 3-8.2 8.5-9C17 3.2 20 3 20 3s.2 3.5-1 7.5C17.8 14.8 15 20 11 20z" />
      <path d="M4 21c4-6.5 8-9.5 12-11" />
    </>
  ),
  play: (
    <>
      <circle cx="8" cy="8" r="3.2" />
      <path d="M13.5 13.5h7v7h-7z" />
      <path d="M4 21l3.5-6L11 21z" />
    </>
  ),
  lotus: (
    <>
      <path d="M12 20.5c-4.2 0-7.4-2.6-8.5-6.5 3 0 5.2 1.1 6.7 3.2-.9-2.3-.4-4.9 1.8-7.2 2.2 2.3 2.7 4.9 1.8 7.2 1.5-2.1 3.7-3.2 6.7-3.2-1.1 3.9-4.3 6.5-8.5 6.5z" />
    </>
  ),
  book: (
    <>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4a2 2 0 0 0-2-2H6.5A2.5 2.5 0 0 0 4 4.5v15z" />
      <path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" />
    </>
  ),
  shield: (
    <>
      <path d="M12 22s8-3.6 8-10V5l-8-3-8 3v7c0 6.4 8 10 8 10z" />
      <path d="M9 11.5l2 2 4-4.5" />
    </>
  ),
  activity: <path d="M22 12h-4l-3 8L9 4l-3 8H2" />,
  droplet: (
    <path d="M12 21.5a7 7 0 0 0 7-7c0-2-1-3.9-2.9-5.4C14.4 7.7 13 5.6 12 3c-1 2.6-2.4 4.7-4.1 6.1C6 10.6 5 12.5 5 14.5a7 7 0 0 0 7 7z" />
  ),
  briefcase: (
    <>
      <rect x="2.5" y="7" width="19" height="13" rx="2" />
      <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2M2.5 13h19" />
    </>
  ),
  heart: (
    <path d="M19.3 13.4c1.4-1.4 2.2-3 2.2-4.9A5.4 5.4 0 0 0 16.1 3c-1.7 0-3 .6-4.1 1.7C10.9 3.6 9.6 3 7.9 3a5.4 5.4 0 0 0-5.4 5.5c0 1.9.8 3.5 2.2 4.9l7.3 7.3z" />
  ),
  paw: (
    <>
      <circle cx="6.5" cy="9" r="1.8" />
      <circle cx="10" cy="5.8" r="1.8" />
      <circle cx="14.5" cy="5.8" r="1.8" />
      <circle cx="18" cy="9" r="1.8" />
      <path d="M12.2 11.2c3 0 5.8 2.5 5.8 5 0 1.8-1.3 2.9-3 2.5-1-.2-1.9-.4-2.8-.4s-1.8.2-2.8.4c-1.7.4-3-.7-3-2.5 0-2.5 2.8-5 5.8-5z" />
    </>
  ),
  pin: (
    <>
      <path d="M20 10.5c0 5.7-8 11.5-8 11.5s-8-5.8-8-11.5a8 8 0 0 1 16 0z" />
      <circle cx="12" cy="10.5" r="3" />
    </>
  ),
  building: (
    <>
      <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18M2 22h20" />
      <path d="M9.5 6h1.5M13 6h1.5M9.5 10h1.5M13 10h1.5M9.5 14h1.5M13 14h1.5M10 22v-3h4v3" />
    </>
  ),
  key: (
    <>
      <circle cx="8" cy="15.5" r="4.5" />
      <path d="M11.2 12.3L20.5 3M16 7.5l3 3M13.5 10l2 2" />
    </>
  ),
  tag: (
    <>
      <path d="M20.6 13.4L11 3.8A2 2 0 0 0 9.6 3.2H4v5.6c0 .5.2 1 .6 1.4l9.6 9.6a2 2 0 0 0 2.8 0l3.6-3.6a2 2 0 0 0 0-2.8z" />
      <circle cx="8" cy="7.5" r="1.3" />
    </>
  ),
  grid: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1" />
    </>
  ),
  phone: (
    <path d="M21 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 2.1 5.2 2 2 0 0 1 4.1 3h3a2 2 0 0 1 2 1.7c.13.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.1L8.1 10.9a16 16 0 0 0 5 5l1.3-1.25a2 2 0 0 1 2.1-.45c.9.34 1.84.57 2.8.7A2 2 0 0 1 21 16.9z" />
  ),
  train: (
    <>
      <rect x="5" y="3" width="14" height="13" rx="2.5" />
      <path d="M5 10h14M9.5 20L7 22.5M14.5 20L17 22.5" />
      <circle cx="9" cy="13" r="0.6" />
      <circle cx="15" cy="13" r="0.6" />
    </>
  ),
  road: (
    <>
      <path d="M6 21L10 3M18 21L14 3M12 6v2.5M12 11v2.5M12 16v2.5" />
    </>
  ),
  sparkle: <path d="M12 3l1.9 5.7L19.5 10l-5.6 1.3L12 17l-1.9-5.7L4.5 10l5.6-1.3z" />,
};

export function iconNameFor(text) {
  const t = String(text || "").toLowerCase();
  if (t.includes("pool") || t.includes("swim") || t.includes("jacuzzi")) return "pool";
  if (t.includes("gym") || t.includes("fitness") || t.includes("workout")) return "gym";
  if (t.includes("club")) return "club";
  if (
    t.includes("tennis") || t.includes("cricket") || t.includes("basketball") ||
    t.includes("badminton") || t.includes("volleyball") || t.includes("skating") ||
    t.includes("billiards") || t.includes("sport") || t.includes("squash")
  ) return "ball";
  if (t.includes("yoga") || t.includes("meditation") || t.includes("zumba")) return "lotus";
  if (t.includes("library") || t.includes("reading")) return "book";
  if (t.includes("security") || t.includes("cctv") || t.includes("guard")) return "shield";
  if (t.includes("jogging") || t.includes("track") || t.includes("cycling") || t.includes("walk")) return "activity";
  if (t.includes("spa") || t.includes("sauna") || t.includes("steam")) return "droplet";
  if (t.includes("co-working") || t.includes("coworking") || t.includes("office") || t.includes("business")) return "briefcase";
  if (t.includes("senior")) return "heart";
  if (t.includes("pet")) return "paw";
  if (t.includes("kid") || t.includes("children") || t.includes("play") || t.includes("toddler")) return "play";
  if (t.includes("garden") || t.includes("green") || t.includes("park") || t.includes("reflexology") || t.includes("butterfly") || t.includes("bird")) return "leaf";
  if (t.includes("metro") || t.includes("rail")) return "train";
  if (t.includes("expressway") || t.includes("highway") || t.includes("nh-") || t.includes("road")) return "road";
  if (t.includes("configuration") || t.includes("bhk")) return "grid";
  return "sparkle";
}

export default function AmenIcon({ name, size = 22, className }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name] || PATHS.sparkle}
    </svg>
  );
}

export function PhoneIcon({ size = 16, className }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS.phone}
    </svg>
  );
}
