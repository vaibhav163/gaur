import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import EnquiryForm from "../components/EnquiryForm.jsx";
import { PhoneIcon } from "../components/AmenIcon.jsx";
import Seo, { PAGE_SEO } from "../components/Seo.jsx";
import { CITIES, SITE } from "../config.js";
import { PROJECTS, projectsByCity, waLink } from "../data/projects.js";
import { projectLocLine } from "../components/ProjectCard.jsx";
import { cardPhoto } from "../lib/images.js";
import { openLeadPopup } from "../lib/popup.js";
import { track } from "../lib/tracking.js";
import "../styles/premium.css";

// Featured set: ongoing projects with real photography on file.
const FEATURED = [
  "gaur-alaris",
  "legacy-by-gaurs",
  "gaur-nyc-residences",
  "gaur-city-14th-avenue",
  "aspire-centurian-park-by-gaurs",
  "gaur-city-7th-avenue",
];

const HERO_IMG = "/images/projects/gaur-alaris/hero.webp";

const inLoc = (needle) =>
  PROJECTS.filter((p) => (p.location || "").toLowerCase().includes(needle)).length;

// Area buckets are computed from the data's own city + location fields
// so the cards always sum to the real project total (49):
// Noida 1 · Greater Noida West 11 · Yamuna Expressway 15 ·
// Greater Noida 3 · Ghaziabad 19.
const isWest = (p) => {
  const l = (p.location || "").toLowerCase();
  return (
    l.includes("gaur city") || l.includes("techzone") || l.includes("greater noida west") || l.includes("gaur chowk")
  );
};
const westCount = () => PROJECTS.filter((p) => p.city === "greater-noida" && isWest(p)).length;
const yamunaCount = () => inLoc("yamuna");
const gnProperCount = () =>
  PROJECTS.filter((p) => p.city === "greater-noida" && !isWest(p) && !(p.location || "").toLowerCase().includes("yamuna")).length;

const AREAS = [
  {
    name: "Noida",
    tag: "Sector 150 & the expressway corridor",
    img: "/images/projects/legacy-by-gaurs/hero.webp",
    count: () => projectsByCity("noida").length,
    to: "/projects-in-noida",
  },
  {
    name: "Greater Noida West",
    tag: "Gaur City, Gaur Chowk & Techzone 4",
    img: "/images/projects/aspire-centurian-park-by-gaurs/gallery-1.webp",
    count: westCount,
    to: "/projects-in-greater-noida",
  },
  {
    name: "Yamuna Expressway",
    tag: "Gaur Yamuna City & Sector 22D launches",
    img: "/images/projects/gaur-alaris/hero.webp",
    count: yamunaCount,
    to: "/projects-in-greater-noida",
  },
  {
    name: "Greater Noida",
    tag: "Pari Chowk & the Jaypee Greens corridor",
    img: "/images/projects/legacy-by-gaurs/gallery-1.webp",
    count: gnProperCount,
    to: "/projects-in-greater-noida",
  },
  {
    name: "Ghaziabad",
    tag: "Wave City, Raj Nagar Extn. & NH-9",
    img: "/images/projects/gaur-nyc-residences/hero.webp",
    count: () => projectsByCity("ghaziabad").length,
    to: "/projects-in-ghaziabad",
  },
];

function LuxCard({ p }) {
  const img = cardPhoto(p);
  return (
    <article className="lux-card">
      <div className="lux-card-media">
        {img ? (
          <img src={img} alt={p.name + " — " + projectLocLine(p)} loading="lazy" decoding="async" width="960" height="640" />
        ) : (
          <span className="lux-card-noimg">{p.name}</span>
        )}
        <span className="lux-badge">{p.status || p.type}</span>
        <span className="lux-badge-type">{p.type}</span>
      </div>
      <div className="lux-card-body">
        <h3>
          <Link className="lux-card-link" to={"/projects/" + p.slug}>
            {p.name}
          </Link>
        </h3>
        <p className="lux-card-loc">📍 {projectLocLine(p)}</p>
        {p.config ? <p className="lux-card-conf">{p.config}</p> : null}
        {p.rera ? <p className="lux-card-rera">RERA: {p.rera}</p> : null}
        <div className="lux-card-foot">
          {p.startingPrice ? (
            <>
              <span className="lux-price">From {p.startingPrice}</span>
              <button
                type="button"
                className="lux-foot-btn ghost"
                onClick={() => openLeadPopup(p.slug, "Price List")}
              >
                Enquire
              </button>
            </>
          ) : (
            <button
              type="button"
              className="lux-foot-btn"
              onClick={() => openLeadPopup(p.slug, "Price List")}
            >
              Get price list
            </button>
          )}
          <span className="lux-details">View Details →</span>
        </div>
      </div>
    </article>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const [type, setType] = useState("");
  useEffect(() => {
    track("page_view", { view: "home" });
  }, []);
  const featured = FEATURED.map((s) => PROJECTS.find((p) => p.slug === s)).filter(Boolean);
  const ongoing = PROJECTS.filter((p) => p.status === "Ongoing").length;

  const onSearch = (ev) => {
    ev.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (city) params.set("city", city);
    if (type) params.set("type", type);
    const qs = params.toString();
    navigate("/projects" + (qs ? "?" + qs : ""));
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "RealEstateAgent",
        "@id": SITE.url + "/#business",
        name: SITE.name,
        description:
          "Authorized channel partner for Gaurs Group (Gaursons India) projects across Noida, Greater Noida and Ghaziabad.",
        url: SITE.url + "/",
        logo: SITE.url + SITE.logo,
        telephone: "+91-8799756026",
        image: SITE.url + SITE.ogImage,
        areaServed: CITIES.map((c) => c.name),
        address: { "@type": "PostalAddress", addressLocality: "Noida", addressRegion: "Uttar Pradesh", addressCountry: "IN" },
      },
      { "@type": "WebSite", name: SITE.name, url: SITE.url + "/", publisher: { "@id": SITE.url + "/#business" } },
      {
        "@type": "ItemList",
        name: "Gaurs Group Projects",
        itemListElement: PROJECTS.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: p.name + " — " + (p.location || p.cityName),
          url: SITE.url + "/projects/" + p.slug,
        })),
      },
    ],
  };

  return (
    <div className="lux">
      <Seo title={PAGE_SEO.home.t} description={PAGE_SEO.home.d} path="" jsonLd={jsonLd} />

      {/* ---------- HERO ---------- */}
      <section className="lux-hero">
        <img className="lux-hero-bg" src={HERO_IMG} alt="" fetchPriority="high" width="1600" height="1600" />
        <div className="lux-hero-shade" aria-hidden="true" />
        <div className="wrap lux-hero-in">
          <p className="lux-eyebrow">Gaurs Group · Authorized Channel Partner</p>
          <h1 className="lux-h1">
            Homes that carry
            <br />
            <em>a legacy.</em>
          </h1>
          <p className="lux-hero-sub">
            Every Gaurs address in Noida, Greater Noida and Ghaziabad — with galleries and RERA details on
            one trusted desk.
          </p>

          <form className="lux-search" onSubmit={onSearch} role="search" aria-label="Find a project">
            <label className="lux-search-field lux-search-q">
              <span>Search</span>
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Project, sector or landmark…"
              />
            </label>
            <label className="lux-search-field">
              <span>City</span>
              <select value={city} onChange={(e) => setCity(e.target.value)}>
                <option value="">All cities</option>
                {CITIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="lux-search-field">
              <span>Type</span>
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option value="">All types</option>
                <option value="Residential">Residential</option>
                <option value="Commercial">Commercial</option>
                <option value="Plots">Plots</option>
              </select>
            </label>
            <button className="lux-search-btn" type="submit">
              Search Projects
            </button>
          </form>

          <div className="lux-hero-actions">
            <Link className="lux-btn-gold" to="/projects">
              Browse all {PROJECTS.length} projects
            </Link>
            <a
              className="lux-btn-ghost"
              href={"tel:+" + SITE.phoneIntl}
              data-track="call_click"
              onClick={() => track("call_click", { where: "hero" })}
            >
              <PhoneIcon size={16} /> {SITE.phoneDisplay}
            </a>
          </div>

          <div className="lux-stats">
            <div>
              <b>{PROJECTS.length}</b>
              <span>Projects listed</span>
            </div>
            <div>
              <b>{ongoing}</b>
              <span>Ongoing launches</span>
            </div>
            <div>
              <b>{CITIES.length}</b>
              <span>Cities covered</span>
            </div>
            <div>
              <b>75,000+</b>
              <span>Homes delivered by Gaurs</span>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- LEGACY STRIP ---------- */}
      <div className="lux-strip" aria-hidden="true">
        <div className="lux-strip-in">
          <span>Since 1995</span>
          <i>◆</i>
          <span>75+ Projects Delivered</span>
          <i>◆</i>
          <span>100M+ Sq. Ft. Developed</span>
          <i>◆</i>
          <span>Gaur City · Gaur Yamuna City</span>
          <i>◆</i>
          <span>RERA Details on Every Page</span>
        </div>
      </div>

      {/* ---------- FEATURED ---------- */}
      <section className="lux-section lux-dark" aria-labelledby="feat-h">
        <div className="wrap">
          <div className="lux-sec-head">
            <div>
              <p className="lux-kicker">The Signature Collection</p>
              <h2 className="lux-h2" id="feat-h">
                Featured Gaurs projects
              </h2>
            </div>
            <Link className="lux-sec-link" to="/projects">
              All {PROJECTS.length} projects →
            </Link>
          </div>
          <div className="lux-grid">
            {featured.map((p) => (
              <LuxCard key={p.slug} p={p} />
            ))}
          </div>
        </div>
      </section>

      {/* ---------- AREAS ---------- */}
      <section className="lux-section" aria-labelledby="areas-h">
        <div className="wrap">
          <div className="lux-sec-head">
            <div>
              <p className="lux-kicker dark">Where We Sell</p>
              <h2 className="lux-h2 dark" id="areas-h">
                Explore by area
              </h2>
            </div>
            <Link className="lux-sec-link dark" to="/projects">
              View all projects →
            </Link>
          </div>
          <div className="lux-areas">
            {AREAS.map((a) => (
              <Link key={a.name} className="lux-area" to={a.to}>
                <img src={a.img} alt={"Gaurs projects in " + a.name} loading="lazy" decoding="async" width="960" height="640" />
                <span className="lux-area-shade" aria-hidden="true" />
                <span className="lux-area-in">
                  <b>{a.name}</b>
                  <span className="lux-area-tag">{a.tag}</span>
                  <span className="lux-area-count">
                    {a.count()} project{a.count() === 1 ? "" : "s"} →
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- WHY + ENQUIRY ---------- */}
      <section className="lux-section lux-why" aria-labelledby="why-h">
        <div className="wrap lux-why-grid">
          <div>
            <p className="lux-kicker">The Gaurs Legacy</p>
            <h2 className="lux-h2" id="why-h">
              Why buyers choose Gaurs
            </h2>
            <p className="lux-why-copy">
              Founded in 1995 by Shri Banwari Lal Gaur, Gaurs Group (Gaursons India) has delivered 75
              projects and more than 75,000 homes across Delhi NCR — over 100 million sq. ft. of
              development, including the integrated townships Gaur City in Greater Noida West and Gaur
              Yamuna City on the Yamuna Expressway. Every project on this site shows its gallery and
              RERA registration exactly as published by the group, where available.
            </p>
            <ul className="lux-points">
              <li>
                <b>Integrated townships</b>
                <span>Gaur City and the 250-acre Gaur Yamuna City — homes, schools, retail and lakes in one address.</span>
              </li>
              <li>
                <b>A delivery record since 1995</b>
                <span>75,000+ homes delivered and 45,000+ possessions given since 2014.</span>
              </li>
              <li>
                <b>RERA, shown straight</b>
                <span>Registration numbers printed per project, exactly as published — verify before you book.</span>
              </li>
              <li>
                <b>One desk, every project</b>
                <span>Price lists, site visits and booking support for all {PROJECTS.length} projects on a single call.</span>
              </li>
            </ul>
          </div>
          <div className="lux-form-card">
            <EnquiryForm heading="Request a callback" />
            <a
              className="lux-wa"
              target="_blank"
              rel="noopener"
              href={waLink("Hi, I'm interested in a Gaurs Group project. Please share options.")}
              data-track="whatsapp_click"
              onClick={() => track("whatsapp_click", { where: "home-why" })}
            >
              Or chat on WhatsApp →
            </a>
          </div>
        </div>
      </section>

      {/* ---------- CTA BAND ---------- */}
      <section className="lux-cta">
        <div className="wrap lux-cta-in">
          <div>
            <h2 className="lux-h2">Talk to our Gaurs desk today</h2>
            <p>Site visits, price lists and booking support — one call covers every project on this site.</p>
          </div>
          <div className="lux-cta-actions">
            <a
              className="lux-btn-gold"
              href={"tel:+" + SITE.phoneIntl}
              data-track="call_click"
              onClick={() => track("call_click", { where: "cta-band" })}
            >
              <PhoneIcon size={16} /> Call {SITE.phoneDisplay}
            </a>
            <Link className="lux-btn-ghost" to="/contact">
              Enquire online
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
