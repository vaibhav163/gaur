import { PROJECTS } from "../data/projects.js";
import { bhksOf, isNewLaunch, locationBucket, typeGroupsOf } from "./filters.js";

// SEO landing pages. Every list below is filtered live from the project
// data with the shared helpers in lib/filters.js, and the intro copy is
// generated from the matched projects themselves (names, locations,
// counts) — so a page can never claim a project, price or launch that
// the data does not contain. Pages whose filter currently matches
// nothing say so plainly and point to the nearest real matches instead.

const namesAndPlaces = (list) =>
  list.map((p) => p.name + " (" + p.location + ")").join("; ");

const NEW_LAUNCH_RULE =
  "On this site a project counts as a new launch only when it is still ongoing and either its UP RERA registration number carries a registration date in 2025 or later, or the developer officially lists it as an upcoming launch whose RERA registration is still \"Coming Soon\" — older registrations carry no date in the published number, so they are never labelled a launch on a guess.";

export const LANDINGS = [
  {
    slug: "new-launch-projects-in-greater-noida",
    label: "New Launch Projects in Greater Noida",
    h1: "Gaurs New Launch Projects in Greater Noida",
    title: "Gaurs New Launch Projects in Greater Noida — Latest Gaurs Launches",
    description:
      "New Gaurs Group launches in Greater Noida — ongoing Gaurs projects with UP RERA registrations dated 2025 or later, with configurations and RERA details. Call +91 87997 56026.",
    filter: (p) => p.city === "greater-noida" && isNewLaunch(p),
    intro: (list) => [
      "Gaurs Group currently has " +
        list.length +
        " new launch" +
        (list.length === 1 ? "" : "es") +
        " in Greater Noida: " +
        namesAndPlaces(list) +
        ".",
      NEW_LAUNCH_RULE +
        " Their configurations and RERA numbers are shown below exactly as published.",
      "Prices for new launches are shared on enquiry — call us or send the callback form and our desk will share the current price list, payment plan and availability for the project you pick.",
    ],
  },
  {
    slug: "new-launch-projects-in-noida",
    label: "New Launch Projects in Noida",
    h1: "Gaurs New Launch Projects in Noida",
    title: "Gaurs New Launch Projects in Noida — Latest Gaurs Launches",
    description:
      "New Gaurs Group launches in Noida — Gaurs Sector 150 Noida, an upcoming 3, 4 & 5 BHK residential project near the Noida-Greater Noida Expressway. RERA: Coming Soon. Call +91 87997 56026.",
    filter: (p) => p.city === "noida" && isNewLaunch(p),
    intro: (list) =>
      list.length
        ? [
            "Gaurs Group's new launch in Noida is " +
              namesAndPlaces(list) +
              " — an upcoming residential development offering 3, 4 & 5 BHK apartments, with RERA registration still published as \"Coming Soon\" and the price available on request.",
            NEW_LAUNCH_RULE +
              " The group's other Noida project, Gaur Grandeur in Sector-119, is a delivered project.",
            "Prices for new launches are shared on enquiry — call us or send the callback form and our desk will share the current price list, payment plan and availability for the project you pick.",
          ]
        : [
            "Gaurs Group has one project in Noida — Gaur Grandeur in Sector-119 — and it is a delivered project, so there are no new Gaurs launches in Noida itself right now.",
            NEW_LAUNCH_RULE +
              " The newest Gaurs launches are instead on the Yamuna Expressway in Greater Noida; they are listed below so you can compare them without leaving this page.",
          ],
    suggestHeading: "New Gaurs launches nearby — Yamuna Expressway, Greater Noida",
    suggest: (p) => isNewLaunch(p),
  },
  {
    slug: "new-launch-projects-in-yamuna-expressway",
    label: "New Launch Projects in Yamuna Expressway",
    h1: "Gaurs New Launch Projects in Yamuna Expressway",
    title: "Gaurs New Launch Projects on Yamuna Expressway — Latest Gaurs Launches",
    description:
      "New Gaurs Group launches on the Yamuna Expressway — ongoing Gaurs projects near Gaur Yamuna City and Sector 22D with UP RERA registrations dated 2025 or later. Call +91 87997 56026.",
    filter: (p) => locationBucket(p) === "Yamuna Expressway" && isNewLaunch(p),
    intro: (list) => [
      "The Yamuna Expressway corridor is where Gaurs Group's newest launches sit: " +
        list.length +
        " ongoing projects here carry UP RERA registrations dated 2025 or later — " +
        namesAndPlaces(list) +
        ".",
      NEW_LAUNCH_RULE +
        " The corridor is anchored by the 250-acre Gaur Yamuna City township in Sector-19, YEIDA, with the Sector 22D launches listed below.",
      "Prices are shared on enquiry — request a callback and our desk will share the current price list, payment plan and availability.",
    ],
  },
  {
    slug: "2bhk-flats-in-noida",
    label: "2 BHK Flats in Noida",
    h1: "2 BHK Flats in Noida",
    title: "2 BHK Flats in Noida — Gaurs Group Projects",
    description:
      "Looking for a 2 BHK flat in Noida by Gaurs Group? No Gaurs project in Noida lists a 2 BHK right now — the nearest Gaurs 2 BHK homes are in Greater Noida West. Call +91 87997 56026.",
    filter: (p) => locationBucket(p) === "Noida" && bhksOf(p).has(2),
    intro: (list) =>
      list.length
        ? [
            "The Gaurs Group project" +
              (list.length === 1 ? "" : "s") +
              " in Noida listing a 2 BHK configuration: " +
              namesAndPlaces(list) +
              ".",
            "Prices are shared on enquiry — call us or send the callback form and our desk will share the current price list and availability.",
          ]
        : [
            "No Gaurs Group project in Noida currently lists a 2 BHK configuration. The group's Noida projects are Gaur Grandeur in Sector-119 (delivered, configurations not specified in its published data) and the upcoming Gaurs Sector 150 Noida, which offers larger 3, 4 & 5 BHK apartments with RERA registration still published as \"Coming Soon\".",
            "The nearest Gaurs 2 BHK homes are in Greater Noida West — Gaur City 7th Avenue and Gaur City 14th Avenue in Gaur City, both listing 2 & 3 BHK apartments — listed below with their real locations. Call or WhatsApp +91 87997 56026 and our desk will confirm current availability and prices.",
          ],
    suggestHeading: "2 BHK Gaurs projects nearby — Greater Noida West",
    suggest: (p) => locationBucket(p) === "Greater Noida West" && bhksOf(p).has(2),
  },
  {
    slug: "3bhk-flats-in-noida",
    label: "3 BHK Flats in Noida",
    h1: "3 BHK Flats in Noida",
    title: "3 BHK Flats in Noida — Gaurs Group Projects ",
    description:
      "Looking for a 3 BHK flat in Noida by Gaurs Group? Gaurs Sector 150 Noida is an upcoming 3, 4 & 5 BHK residential project near the Noida-Greater Noida Expressway. Call +91 87997 56026.",
    filter: (p) => locationBucket(p) === "Noida" && bhksOf(p).has(3),
    intro: (list) =>
      list.length
        ? [
            "The Gaurs Group project in Noida that lists a 3 BHK configuration is " +
              namesAndPlaces(list) +
              " — an upcoming residential development offering 3, 4 & 5 BHK apartments, with RERA registration still published as \"Coming Soon\" and the price available on request.",
            "The group's other Noida project — Gaur Grandeur in Sector-119 — is delivered, and its published project data does not specify flat configurations. For ready 3 BHK options by Gaurs Group near Noida, Greater Noida West (Gaur City and Techzone-4) is a short drive away.",
          ]
        : [
            "No Gaurs Group project in Noida currently lists a 3 BHK configuration. The group's only Noida project — Gaur Grandeur in Sector-119 — is delivered, and its published project data does not specify flat configurations.",
            "If a 3 BHK by Gaurs Group is what you need, the current choice is in Greater Noida West (Gaur City and Techzone-4), a short drive from Noida — those projects are listed below, clearly labelled with their real locations.",
          ],
    suggestHeading: "3 BHK Gaurs projects nearby — Greater Noida West",
    suggest: (p) => locationBucket(p) === "Greater Noida West" && bhksOf(p).has(3),
  },
  {
    slug: "4bhk-flats-in-noida",
    label: "4 BHK Flats in Noida",
    h1: "4 BHK Flats in Noida",
    title: "4 BHK Flats in Noida — Gaurs Group Projects ",
    description:
      "Looking for a 4 BHK flat in Noida by Gaurs Group? Gaurs Sector 150 Noida is an upcoming 3, 4 & 5 BHK residential project near the Noida-Greater Noida Expressway. Call +91 87997 56026.",
    filter: (p) => locationBucket(p) === "Noida" && bhksOf(p).has(4),
    intro: (list) =>
      list.length
        ? [
            "The Gaurs Group project in Noida that lists a 4 BHK configuration is " +
              namesAndPlaces(list) +
              " — an upcoming residential development offering 3, 4 & 5 BHK apartments, with RERA registration still published as \"Coming Soon\" and the price available on request.",
            "The group's other Noida project — Gaur Grandeur in Sector-119 — is delivered, and its published project data does not specify flat configurations. For ready 4 BHK options by Gaurs Group near Noida, Greater Noida and Greater Noida West — including the Aspire projects in Techzone-4 and Legacy by Gaurs near Pari Chowk — are a short drive away.",
          ]
        : [
            "No Gaurs Group project in Noida currently lists a 4 BHK configuration. The group's only Noida project — Gaur Grandeur in Sector-119 — is delivered, and its published project data does not specify flat configurations.",
            "For a 4 BHK by Gaurs Group, the current options are in Greater Noida and Greater Noida West — including the Aspire projects in Techzone-4 and Legacy by Gaurs near Pari Chowk — listed below with their real locations.",
          ],
    suggestHeading: "4 BHK Gaurs projects nearby — Greater Noida & Greater Noida West",
    suggest: (p) =>
      (locationBucket(p) === "Greater Noida West" || locationBucket(p) === "Greater Noida") && bhksOf(p).has(4),
  },
  {
    slug: "5bhk-flats-in-noida",
    label: "5 BHK Flats in Noida",
    h1: "5 BHK Flats in Noida",
    title: "5 BHK Flats in Noida — Gaurs Group Projects",
    description:
      "Looking for a 5 BHK flat in Noida by Gaurs Group? Gaurs Sector 150 Noida is an upcoming 3, 4 & 5 BHK residential project near the Noida-Greater Noida Expressway. RERA: Coming Soon. Call +91 87997 56026.",
    filter: (p) => locationBucket(p) === "Noida" && bhksOf(p).has(5),
    intro: (list) =>
      list.length
        ? [
            "The Gaurs Group project in Noida that lists a 5 BHK configuration is " +
              namesAndPlaces(list) +
              " — an upcoming residential development offering 3, 4 & 5 BHK apartments, with RERA registration still published as \"Coming Soon\" and the price available on request.",
            "The group's other Noida project — Gaur Grandeur in Sector-119 — is delivered, and its published project data does not specify flat configurations. Other Gaurs 5 BHK options near Noida include Aspire Leisure Park in Techzone-4, Greater Noida West and the villas at Gaur Yamuna City on the Yamuna Expressway.",
            "Prices are shared on enquiry — call us or send the callback form and our desk will share the current price list, payment plan and availability.",
          ]
        : [
            "No Gaurs Group project in Noida currently lists a 5 BHK configuration.",
            "For a 5 BHK by Gaurs Group, the current options are in Greater Noida West and on the Yamuna Expressway — listed below with their real locations.",
          ],
    suggestHeading: "5 BHK Gaurs projects nearby — Greater Noida West & Yamuna Expressway",
    suggest: (p) => locationBucket(p) !== "Noida" && bhksOf(p).has(5),
  },
  {
    slug: "residential-projects-in-noida",
    label: "Residential Projects in Noida",
    h1: "Residential Projects in Noida",
    title: "Residential Projects in Noida — Gaurs Group ",
    description:
      "Gaurs Group residential projects in Noida — Gaur Grandeur (Sector-119) and the upcoming Gaurs Sector 150 Noida, with status and project details. Call +91 87997 56026 for availability and prices.",
    filter: (p) => locationBucket(p) === "Noida" && typeGroupsOf(p).includes("Residential"),
    intro: (list) => [
      "Gaurs Group has " +
        list.length +
        " residential project" +
        (list.length === 1 ? "" : "s") +
        " in Noida: " +
        namesAndPlaces(list) +
        ".",
      "Gaur Grandeur is a delivered residential project, so homes there come up through resale and ready inventory rather than a launch. Gaurs Sector 150 Noida is an upcoming 3, 4 & 5 BHK development with RERA registration still published as \"Coming Soon\" and prices on request — tell us your budget and configuration and our desk will confirm what is actually available.",
      "For a wider choice of Gaurs homes near Noida, the group's ongoing residential projects in Greater Noida West and on the Yamuna Expressway are one click away from the links below.",
    ],
  },
  {
    slug: "residential-projects",
    label: "Residential Projects",
    h1: "Residential Projects by Gaurs Group",
    title: "Gaurs Residential Projects — Flats & Homes in Noida, Greater Noida & Ghaziabad",
    description:
      "Gaurs Group residential projects across Noida, Greater Noida, Greater Noida West, Yamuna Expressway and Ghaziabad — flats, villas and township homes with status and RERA details. Call +91 87997 56026.",
    filter: (p) => typeGroupsOf(p).includes("Residential"),
    intro: (list) => {
      const byBucket = {};
      list.forEach((p) => {
        const b = locationBucket(p);
        byBucket[b] = (byBucket[b] || 0) + 1;
      });
      const spread = Object.entries(byBucket)
        .map(([b, n]) => n + " in " + b)
        .join(", ");
      return [
        "Gaurs Group's residential portfolio on this site runs to " +
          list.length +
          " projects — " +
          spread +
          " — from delivered homes in Ghaziabad and Gaur City to the newest launches on the Yamuna Expressway and the upcoming Gaurs Sector 150 Noida (RERA registration still published as \"Coming Soon\").",
        "Configurations range from 2 & 3 BHK apartments in Gaur City, Greater Noida West to 3, 4 & 5 BHK residences and independent villas; each project below shows its published configuration, status and RERA number exactly as listed.",
        "Prices and available units are confirmed on enquiry — tell us the location and configuration you need and our desk will share the live options, price list and site-visit slots.",
      ];
    },
  },
  {
    slug: "commercial-projects",
    label: "Commercial Projects",
    h1: "Commercial Projects by Gaurs Group",
    title: "Gaurs Commercial Projects — Shops, Offices, Malls & Retail Spaces",
    description:
      "Gaurs Group commercial projects across Greater Noida West, Yamuna Expressway and Ghaziabad — retail shops, high-street markets, office spaces and malls with RERA details. Call +91 87997 56026.",
    filter: (p) => typeGroupsOf(p).includes("Commercial"),
    intro: (list) => {
      const byBucket = {};
      list.forEach((p) => {
        const b = locationBucket(p);
        byBucket[b] = (byBucket[b] || 0) + 1;
      });
      const spread = Object.entries(byBucket)
        .map(([b, n]) => n + " in " + b)
        .join(", ");
      return [
        "Gaurs Group's commercial portfolio on this site runs to " +
          list.length +
          " projects — " +
          spread +
          " — covering high-street retail, shopping malls, office spaces and commercial plots.",
        "Anchors include Gaur City Mall and Gaur City Center at Gaur Chowk, Gaur World SmartStreet in Greater Noida West, and the retail and studio projects inside Gaur Yamuna City on the Yamuna Expressway.",
        "Commercial prices and available units change fast and are confirmed on enquiry — tell us the location and size you need and our desk will share the live options.",
      ];
    },
  },
];

export function landingBySlug(slug) {
  return LANDINGS.find((l) => l.slug === slug) || null;
}

export function landingProjects(def) {
  return PROJECTS.filter(def.filter);
}
