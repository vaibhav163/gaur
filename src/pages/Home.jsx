import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Seo, { PAGE_SEO } from "../components/Seo.jsx";
import { CITIES, SITE } from "../config.js";
import { BLOGS } from "../data/blogs.js";
import { PROJECTS, projectBySlug } from "../data/projects.js";
import { projectLocLine } from "../components/ProjectCard.jsx";
import { isNewLaunch, locationBucket, typeGroupsOf } from "../lib/filters.js";
import { cardPhoto } from "../lib/images.js";
import { openLeadPopup } from "../lib/popup.js";
import { track } from "../lib/tracking.js";
import "../styles/home.css";

/* Homepage rebuilt 2026-12-19 from the user's design references as real
   coded sections. Stats verified on gaursonsindia.com (official):
   75,000 delivered units, 75 delivered projects, 31 years, 3,00,000
   happy customers. The references' "100+ Projects Delivered" and
   "Lakh+ Happy Families" were corrected to those official figures. */

const FEATURED_SLUGS = ["gaur-alaris","legacy-by-gaurs","gaur-nyc-residences","gaur-city-14th-avenue","aspire-leisure-park-by-gaurs","aspire-centurian-park-by-gaurs","gaur-city-7th-avenue","gaurs-sector-150-noida"];
const RESIDENTIAL_SLUGS = ["gaur-alaris","legacy-by-gaurs","gaur-nyc-residences","gaur-city-14th-avenue"];
const COMMERCIAL_SLUGS = ["gaur-world-smartstreet","gaur-city-center","gaur-aero-mall"];
const bySlugs = (slugs) => slugs.map((s) => projectBySlug(s)).filter(Boolean);
const badgeOf = (p) => (isNewLaunch(p) ? "New Launch" : p.status || p.type);

function HomeCard({ p }) {
  const img = cardPhoto(p);
  return (
    <article className="gh-card">
      <Link className="gh-card-media" to={"/projects/" + p.slug} aria-label={p.name}>
        {img ? <img src={img} alt={p.name + " — " + projectLocLine(p)} loading="eager" decoding="sync" width="800" height="520" /> : null}
        <span className="gh-badge">{badgeOf(p)}</span>
      </Link>
      <div className="gh-card-body">
        <h3><Link to={"/projects/" + p.slug}>{p.name}</Link></h3>
        <p className="gh-card-loc"><span aria-hidden="true">◎</span> {projectLocLine(p)}</p>
        {p.config ? <p className="gh-card-conf">{p.config}</p> : null}
        <div className="gh-card-actions">
          <button type="button" className="gh-btn" onClick={() => openLeadPopup(p.slug, "Price List")}>Get Price List →</button>
          <Link className="gh-btn ghost" to={"/projects/" + p.slug}>View Details</Link>
        </div>
      </div>
    </article>
  );
}

function SectionHead({ kicker, title, accent, sub, linkTo, linkLabel, center }) {
  return (
    <div className={"gh-sec-head" + (center ? " center" : "")}>
      <div>
        <p className="gh-kicker">{kicker}</p>
        <h2>{title} {accent ? <em>{accent}</em> : null}</h2>
        {sub ? <p className="gh-sec-sub">{sub}</p> : null}
      </div>
      {linkTo ? <Link className="gh-sec-link" to={linkTo}>{linkLabel} →</Link> : null}
    </div>
  );
}

const TABS = [
  { id: "all", label: "All Projects" },
  { id: "new", label: "New Launch" },
  { id: "residential", label: "Residential" },
  { id: "commercial", label: "Commercial" },
  { id: "township", label: "Township" },
];

export default function Home() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("all");
  const [loc, setLoc] = useState("");
  const [type, setType] = useState("");
  const [bhk, setBhk] = useState("");
  useEffect(() => { track("page_view", { view: "home" }); }, []);

  const featuredAll = bySlugs(FEATURED_SLUGS);
  const tabProjects = (() => {
    if (tab === "all") return featuredAll.slice(0, 4);
    if (tab === "new") return PROJECTS.filter(isNewLaunch).slice(0, 4);
    if (tab === "township") return PROJECTS.filter((p) => p.type === "Township");
    const group = tab === "residential" ? "Residential" : "Commercial";
    const picked = featuredAll.filter((p) => typeGroupsOf(p).includes(group));
    const rest = PROJECTS.filter((p) => typeGroupsOf(p).includes(group) && p.status === "Ongoing" && !picked.includes(p));
    return [...picked, ...rest].slice(0, 4);
  })();

  const onSearch = (ev) => {
    ev.preventDefault();
    const params = new URLSearchParams();
    if (loc) params.set("loc", loc);
    if (type) params.set("type", type);
    if (bhk) params.set("bhk", bhk);
    const qs = params.toString();
    navigate("/projects" + (qs ? "?" + qs : ""));
  };
  const locCount = (bucket) => bucket === "Greater Noida" ? PROJECTS.filter((p) => p.city === "greater-noida").length : PROJECTS.filter((p) => locationBucket(p) === bucket).length;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "RealEstateAgent",
        "@id": SITE.url + "/#business",
        name: SITE.name,
        description: "Authorized channel partner for Gaurs Group (Gaursons India) projects across Noida, Greater Noida and Ghaziabad.",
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
          "@type": "ListItem", position: i + 1,
          name: p.name + " — " + (p.location || p.cityName),
          url: SITE.url + "/projects/" + p.slug,
        })),
      },
    ],
  };

  return (
    <div className="gh">
      <Seo title={PAGE_SEO.home.t} description={PAGE_SEO.home.d} path="" jsonLd={jsonLd} />

      <section className="gh-hero">
        <img className="gh-hero-bg" src="/images/home-new/bg-hero.webp" alt="" fetchPriority="high" decoding="sync" />
        <div className="gh-wrap gh-hero-grid">
          <div className="gh-hero-copy">
            <p className="gh-kicker">Gaurs Group Projects — Authorized Channel Partner</p>
            <h1>Premium Homes in <em>Noida &amp; Greater Noida</em></h1>
            <p className="gh-hero-sub">
              Explore 2, 3 &amp; 4 BHK apartments, luxury residences, integrated townships and commercial
              properties by Gaurs Group across prime locations in Delhi NCR.
            </p>
            <div className="gh-hero-actions">
              <Link className="gh-btn big" to="/projects">Explore Projects →</Link>
              <button type="button" className="gh-btn big ghost" onClick={() => openLeadPopup("", "Site Visit")}>Book a Site Visit</button>
            </div>
          </div>
        </div>
        <div className="gh-wrap">
          <form className="gh-search" onSubmit={onSearch} role="search" aria-label="Search Gaurs projects">
            <label><span>Location</span>
              <select value={loc} onChange={(e) => setLoc(e.target.value)}>
                <option value="">Select Location</option>
                <option value="Noida">Noida</option>
                <option value="Greater Noida">Greater Noida</option>
                <option value="Greater Noida West">Greater Noida West</option>
                <option value="Yamuna Expressway">Yamuna Expressway</option>
                <option value="Ghaziabad">Ghaziabad</option>
              </select>
            </label>
            <label><span>Property Type</span>
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option value="">All Types</option>
                <option value="Residential">Residential</option>
                <option value="Commercial">Commercial</option>
                <option value="Plots">Plots</option>
              </select>
            </label>
            <label><span>Configuration</span>
              <select value={bhk} onChange={(e) => setBhk(e.target.value)}>
                <option value="">2 BHK / 3 BHK / 4 BHK</option>
                <option value="2">2 BHK</option>
                <option value="3">3 BHK</option>
                <option value="4">4 BHK</option>
                <option value="5">5 BHK</option>
              </select>
            </label>
            <button className="gh-btn big" type="submit">Search Projects</button>
          </form>
          <div className="gh-stats">
            <div><b>{PROJECTS.length}</b><span>Gaurs Projects Listed</span></div>
            <div><b>75,000+</b><span>Homes Delivered by Gaurs</span></div>
            <div><b>30+ Years</b><span>of Real Estate Legacy</span></div>
            <div><b>Noida | Greater Noida | Ghaziabad</b><span>and Yamuna Expressway</span></div>
          </div>
        </div>
      </section>

      <section className="gh-section">
        <div className="gh-wrap">
          <SectionHead kicker="Featured Projects" title="Explore Our Featured" accent="Gaurs Projects"
            sub="Discover premium residential and commercial projects by Gaurs Group in Noida, Greater Noida, Ghaziabad & Yamuna Expressway."
            linkTo="/projects" linkLabel="View All Projects" />
          <div className="gh-tabs" role="tablist" aria-label="Filter featured projects">
            {TABS.map((t) => (
              <button key={t.id} type="button" role="tab" aria-selected={tab === t.id}
                className={tab === t.id ? "active" : ""} onClick={() => setTab(t.id)}>{t.label}</button>
            ))}
          </div>
          <div className="gh-grid">{tabProjects.map((p) => <HomeCard key={p.slug} p={p} />)}</div>
        </div>
      </section>

      <section className="gh-section tint gh-decor">
        <img className="gh-leaves tr" src="/images/home-new/leaves-tr.webp" alt="" loading="eager" decoding="sync" />
        <div className="gh-wrap">
          <SectionHead center kicker="Find Your Ideal Home" title="Explore by" accent="Configuration"
            sub="Choose from a wide range of thoughtfully designed homes by Gaurs Group to match your lifestyle and space needs." />
          <div className="gh-grid">
            {[
              { img: "config-2bhk", t: "2 BHK Flats", d: "Well-planned homes with modern comforts, ideal for nuclear families and smart investors.", to: "/projects?bhk=2", cta: "Explore 2 BHK" },
              { img: "config-3bhk", t: "3 BHK Flats", d: "Spacious and contemporary homes designed for growing families with a perfect balance of space and functionality.", to: "/projects?bhk=3", cta: "Explore 3 BHK" },
              { img: "config-4bhk", t: "4 BHK Flats", d: "Expansive residences with premium finishes, larger layouts and a lifestyle of greater comfort and privacy.", to: "/projects?bhk=4", cta: "Explore 4 BHK" },
              { img: "config-luxury", t: "Luxury Residences", d: "Exclusive, upscale homes with premium amenities, elegant design and a refined living experience by Gaurs Group.", to: "/projects?bhk=4,5", cta: "Explore Luxury" },
            ].map((c) => (
              <article className="gh-card" key={c.t}>
                <div className="gh-card-media"><img src={"/images/home-new/" + c.img + ".webp"} alt={c.t + " by Gaurs Group"} loading="eager" decoding="sync" width="800" height="520" /></div>
                <div className="gh-card-body">
                  <h3>{c.t}</h3>
                  <p className="gh-card-desc">{c.d}</p>
                  <Link className="gh-btn block" to={c.to}>{c.cta} →</Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="gh-section gh-why-sec">
        <img className="gh-why-bg" src="/images/home-new/bg-why.webp" alt="Gaurs Group residential towers with landscaped greens" loading="eager" decoding="sync" />
        <div className="gh-wrap gh-split">
          <div className="gh-why-copy">
            <SectionHead kicker="The Gaurs Advantage" title="Why Choose" accent="Gaurs Group"
              sub="A trusted name in real estate for over 30 years, Gaurs Group has redefined urban living with quality construction, timely delivery and large-scale townships across Delhi NCR." />
            <div className="gh-why-grid">
              {[
                ["30+ Years", "of Real Estate Excellence"],
                ["75,000+", "Homes Delivered"],
                ["75+", "Projects Delivered Across NCR"],
                ["Integrated Townships", "With Schools, Retail & Green Spaces"],
                ["Quality Construction", "Built for Long-Term Value"],
                ["Trusted & Compliant", "RERA Registered Projects"],
              ].map(([b, s]) => (
                <div className="gh-why-card" key={b}><b>{b}</b><span>{s}</span></div>
              ))}
            </div>
            <Link className="gh-btn big" to="/about">Know More About Gaurs Group →</Link>
          </div>
        </div>
      </section>

      <section className="gh-section">
        <div className="gh-wrap">
          <SectionHead kicker="Residential Projects" title="Premium Residential Projects" accent="by Gaurs"
            sub="Discover thoughtfully planned residential developments with modern amenities, green surroundings and an upgraded lifestyle across Noida, Greater Noida and Ghaziabad."
            linkTo="/projects?type=Residential" linkLabel="View All Residential Projects" />
          <div className="gh-grid">{bySlugs(RESIDENTIAL_SLUGS).map((p) => <HomeCard key={p.slug} p={p} />)}</div>
        </div>
      </section>

      <section className="gh-section tint">
        <div className="gh-wrap">
          <SectionHead kicker="Commercial Projects" title="High-Growth Commercial Spaces" accent="by Gaurs"
            sub="Retail shops, high-street avenues, office spaces and commercial studios at prime locations in Noida, Greater Noida and Ghaziabad." />
          <div className="gh-commercial">
            <div className="gh-grid three">{bySlugs(COMMERCIAL_SLUGS).map((p) => <HomeCard key={p.slug} p={p} />)}</div>
            <aside className="gh-side-panel">
              {[
                ["Prime Locations", "High footfall & excellent connectivity"],
                ["Strong Investment Potential", "Ideal for long-term returns"],
                ["Modern Infrastructure", "Planned, well-designed commercial spaces"],
                ["Growing Business Hub", "Part of established Gaurs townships"],
              ].map(([b, s]) => (<div key={b}><b>{b}</b><span>{s}</span></div>))}
              <Link className="gh-btn block" to="/commercial-projects">View Commercial Projects →</Link>
            </aside>
          </div>
        </div>
      </section>

      <section className="gh-section">
        <div className="gh-wrap">
          <SectionHead kicker="Explore by Location" title="Discover Gaur Projects" accent="by Location"
            sub="Find Gaur residential and commercial projects in prime locations across Noida, Greater Noida, Ghaziabad and Yamuna Expressway." />
          <div className="gh-grid">
            {[
              { name: "Noida", bucket: "Noida", img: "/images/home-new/loc-noida.webp", d: "Well-connected sectors, modern lifestyle & high investment value", to: "/projects-in-noida" },
              { name: "Greater Noida", bucket: "Greater Noida", img: "/images/home-new/loc-greater-noida.webp", d: "Rapidly developing hub with large townships & green spaces", to: "/projects-in-greater-noida" },
              { name: "Ghaziabad", bucket: "Ghaziabad", img: "/images/home-new/loc-ghaziabad.webp", d: "A growing real estate destination with excellent connectivity", to: "/projects-in-ghaziabad" },
              { name: "Yamuna Expressway", bucket: "Yamuna Expressway", img: "/images/home-new/loc-yamuna.webp", d: "Emerging location with high growth and future-ready infrastructure", to: "/projects?loc=Yamuna%20Expressway" },
            ].map((c) => (
              <article className="gh-card" key={c.name}>
                <div className="gh-card-media"><img src={c.img} alt={"Gaurs projects in " + c.name} loading="eager" decoding="sync" width="800" height="520" /></div>
                <div className="gh-card-body">
                  <h3>◎ {c.name}</h3>
                  <p className="gh-card-desc">{c.d}</p>
                  <p className="gh-card-conf">{locCount(c.bucket)} projects listed</p>
                  <Link className="gh-btn ghost block" to={c.to}>Explore Projects →</Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="gh-section tint gh-town-sec">
        <img className="gh-villa-bg" src="/images/home-new/bg-villa.webp" alt="Luxury villa by Gaurs Group" loading="eager" decoding="sync" />
        <div className="gh-wrap gh-town-wrap">
          <SectionHead kicker="Townships, Villas & Plots" title="Integrated Townships, Luxury Villas & Prime Plots" accent="by Gaurs"
            sub="Choose from well-planned townships, premium villas and investment-ready plots designed for a modern, secure and connected lifestyle." />
          <div className="gh-township">
            <div className="gh-grid three">
              {[
                { img: "/images/home-new/township.webp", t: "Integrated Townships", d: "Self-sustained communities with residential, commercial & recreational spaces", to: "/projects/gaur-city", cta: "Explore Townships" },
                { img: "/images/home-new/villa-side.webp", t: "Luxury Villas", d: "Spacious, premium villas with modern design and private living", to: "/projects/gaur-lakeshore-villas-1st-a-parkview", cta: "Explore Villas" },
                { img: "/images/home-new/plots.webp", t: "Residential Plots", d: "Prime land parcels in fast-growing locations with strong investment potential", to: "/projects?type=Plots", cta: "Explore Plots" },
              ].map((c) => (
                <article className="gh-card" key={c.t}>
                  <div className="gh-card-media"><img src={c.img} alt={c.t + " by Gaurs Group"} loading="eager" decoding="sync" width="800" height="520" /></div>
                  <div className="gh-card-body">
                    <h3>{c.t}</h3>
                    <p className="gh-card-desc">{c.d}</p>
                    <Link className="gh-btn ghost block" to={c.to}>{c.cta} →</Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
          <div className="gh-advantage">
            <b className="gh-advantage-label">The Gaurs Advantage</b>
            {["Strategic Locations","Planned Infrastructure","Green & Open Spaces","Secure & Gated Communities","Strong Appreciation Potential"].map((s) => <span key={s}>{s}</span>)}
          </div>
        </div>
      </section>

      <section className="gh-section gh-about-sec">
        <img className="gh-about-bg" src="/images/home-new/bg-about.webp" alt="Gaurs Group towers and landscaped gardens" loading="eager" decoding="sync" />
        <div className="gh-wrap gh-split">
          <div className="gh-about-copy">
            <SectionHead kicker="About Gaurs Group" title="A Trusted Name in Real Estate" accent="Development"
              sub="Gaurs Group is one of the leading real estate developers in NCR, known for delivering high-quality residential, commercial and township projects with a focus on modern living, strong construction and timely delivery." />
            <div className="gh-about-points">
              {["Decades of Experience","Quality Construction","3,00,000 Happy Customers","Consistent Growth"].map((s) => <span key={s}>{s}</span>)}
            </div>
            <Link className="gh-btn big" to="/about">Know More About Gaurs Group →</Link>
          </div>
        </div>
        <div className="gh-wrap">
          <div className="gh-stats band">
            <div><b>30+</b><span>Years of Expertise</span></div>
            <div><b>75+</b><span>Projects Delivered</span></div>
            <div><b>3,00,000</b><span>Happy Customers</span></div>
            <div><b>NCR</b><span>Key Locations</span></div>
          </div>
        </div>
      </section>

      <section className="gh-section tint gh-find-sec">
        <div className="gh-find-grid">
          <div className="gh-find-photo">
            <img src="/images/home-new/bg-find.webp" alt="Gaurs Group residential project with gardens" loading="eager" decoding="sync" width="800" height="520" />
          </div>
          <div>
            <SectionHead kicker="Real Estate in NCR" title="Find Your Next Home with" accent="Gaurs"
              sub="Explore a wide range of residential, commercial and mixed-use developments by Gaurs Group. Whether you're looking for a modern apartment, a spacious villa or a long-term investment, discover options that match your lifestyle and goals in Noida, Greater Noida, Ghaziabad and nearby locations." />
            <div className="gh-about-points">
              {["Wide Range of Options","Prime Locations","Investment Opportunities","Modern Living"].map((s) => <span key={s}>{s}</span>)}
            </div>
            <Link className="gh-btn big" to="/projects">Explore Gaurs Projects →</Link>
          </div>
        </div>
      </section>

      <section className="gh-section">
        <div className="gh-wrap">
          <SectionHead kicker="Insights & Updates" title="Latest Blogs & Updates" accent="from Gaurs"
            sub="Explore expert insights, project updates, buying guides and real estate trends for Noida, Greater Noida and Ghaziabad."
            linkTo="/blogs" linkLabel="View All Blogs" />
          <div className="gh-grid three">
            <article className="gh-card">
              <Link className="gh-card-media" to={"/blogs/" + BLOGS[0].slug}>
                <img src={BLOGS[0].image} alt={BLOGS[0].imageAlt} loading="eager" decoding="sync" width="800" height="520" />
              </Link>
              <div className="gh-card-body">
                <h3><Link to={"/blogs/" + BLOGS[0].slug}>{BLOGS[0].title}</Link></h3>
                <p className="gh-card-desc">{BLOGS[0].dateLabel}</p>
              </div>
            </article>
            {[
              { img: "/images/home-new/blog-balcony.webp", t: "Why Invest in Noida & Greater Noida Real Estate?" },
              { img: "/images/home-new/config-luxury.webp", t: "Key Features to Look for in a Modern Apartment" },
            ].map((b) => (
              <article className="gh-card" key={b.t}>
                <Link className="gh-card-media" to="/blogs"><img src={b.img} alt="" loading="eager" decoding="sync" width="800" height="520" /></Link>
                <div className="gh-card-body">
                  <h3><Link to="/blogs">{b.t}</Link></h3>
                  <p className="gh-card-desc">Buying guides &amp; updates</p>
                </div>
              </article>
            ))}
          </div>

          <div className="gh-faq">
            <div>
              <p className="gh-kicker">Frequently Asked Questions</p>
              <h2>Your Questions, <em>Answered</em></h2>
              <p className="gh-sec-sub">Find quick answers to common queries about Gaurs projects, locations, booking and more.</p>
            </div>
            <div className="gh-faq-list">
              {[
                ["Where are Gaurs Group projects located?",
                 "Gaurs projects listed here are across Noida, Greater Noida (including Greater Noida West and the Yamuna Expressway) and Ghaziabad. Use the location cards above to browse by area."],
                ["What types of properties does Gaurs Group offer?",
                 "Apartments in 2, 3, 4 and 5 BHK configurations, luxury residences, integrated townships, villas, residential and commercial plots, retail shops and office spaces."],
                ["Are Gaurs projects a good investment?",
                 "That depends on the project, location and your goals. Compare RERA status, possession timeline and price on enquiry for each project, and verify details on the UP RERA portal before booking."],
                ["How can I schedule a site visit?",
                 "Tap Book a Site Visit or call " + SITE.phoneDisplay + " — our channel-partner desk will confirm a slot for the project you choose."],
              ].map(([q, a]) => (
                <details key={q}><summary>{q}</summary><p>{a}</p></details>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
