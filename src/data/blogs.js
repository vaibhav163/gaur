// Blog posts for gaurproject.in. Content lives in pages/BlogPost.jsx;
// this file holds the listing/SEO metadata for each post.
export const BLOGS = [
  {
    slug: "new-year-new-home-2027-buying-guide-noida",
    title: "Planning to Buy a Home in 2027? Explore the Most Promising Residential Locations in Noida and Beyond",
    metaTitle: "New Year, New Home 2027 — Buying Guide for Noida & Beyond",
    description:
      "Planning to buy a home in 2027? Compare promising residential locations in Noida, Greater Noida, Greater Noida West and Yamuna Expressway, and learn how to compare builders, cost sheets and RERA details.",
    date: "2026-12-22",
    dateLabel: "22 December 2026",
    category: "Home Buying Guide",
    image: "/images/blogs/new-year-new-home-2027-cover.webp",
    imageAlt: "New Year, New Home — family with new home keys, guide to buying a dream home in 2027",
    excerpt:
      "Start with the date you want the keys, count what an extra bedroom costs in commute time, and compare Noida, Greater Noida and Yamuna Expressway locations on the same terms before your first site visit.",
    projectSlug: "aspire-centurian-park-by-gaurs",
  },
  {
    slug: "gaurs-sector-150-noida-launch-updates",
    title: "Gaurs Sector 150 Noida: Upcoming Luxury Project and Launch Updates",
    metaTitle: "Gaurs Sector 150 Noida — Upcoming Project & Launch Updates",
    description:
      "Gaurs Sector 150 Noida is an upcoming 3, 4 & 5 BHK residential project near the Noida–Greater Noida Expressway. Price on Request, RERA: Coming Soon. Read what is confirmed and what to verify.",
    date: "2026-12-12",
    dateLabel: "12 December 2026",
    category: "Upcoming Residential Projects",
    image: "/images/projects/gaurs-sector-150-noida/hero.webp",
    imageAlt: "Gaurs Sector 150 Noida artistic impression",
    excerpt:
      "Sector 150 is one of Noida's most closely watched residential locations. Here is what is confirmed about the upcoming Gaurs development there, what is still awaited, and what buyers should verify before booking.",
    projectSlug: "gaurs-sector-150-noida",
  },
];

export const blogBySlug = (slug) => BLOGS.find((b) => b.slug === slug);
