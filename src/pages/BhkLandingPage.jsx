import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Seo from "../components/Seo.jsx";
import { useToast } from "../components/Toast.jsx";
import { SITE } from "../config.js";
import { PROJECTS, projectBySlug, waLink } from "../data/projects.js";
import { isNewLaunch, locationBucket, statusGroup } from "../lib/filters.js";
import { LANDINGS } from "../lib/landings.js";
import { submitLead, validName, validPhone } from "../lib/lead.js";
import { openLeadPopup } from "../lib/popup.js";
import { track } from "../lib/tracking.js";

// BHK landing pages (2/3/4/5 BHK) — reference redesign 2026-12-27.
// Every project, location, status and RERA line comes from the site
// data; prices/sizes/carpet areas are not in the data, so they stay
// "on request" and are never invented. Photos cropped from the
// reference are labelled Illustrative Image.
const BHK_OF = { "2bhk-flats": 2, "3bhk-flats": 3, "4bhk-flats": 4, "5bhk-flats": 5 };
const LOC_IMG = {
  "Greater Noida West": "/images/bhk/loc-gnw.webp",
  Ghaziabad: "/images/bhk/loc-gzb.webp",
  Noida: "/images/bhk/loc-gzb.webp",
  "Greater Noida": "/images/city/projects-in-greater-noida.webp",
  "Yamuna Expressway": "/images/bhk/road.webp",
};
const WHY = {
  2: [
    ["Flexible second bedroom", "Use the extra room as a nursery, guest room or quiet home office."],
    ["Two bathrooms", "Check whether the layout you pick has two bathrooms — it makes busy mornings easier."],
    ["Shared living space", "Many 2 BHK plans combine living and dining in one room; measure it against your furniture."],
    ["Balcony check", "Count the balconies in the plan — one for plants, one for seating, if the layout allows."],
    ["Terrace options", "Some towers offer terrace units; ask which floors and towers have them."],
    ["A choice of sizes", "Compare carpet area, not just the headline size, before you shortlist."],
  ],
  3: [
    ["Room for everyone", "A third bedroom works as a kids' room, guest room or dedicated home office."],
    ["Bathroom count", "Check how many bathrooms the plan carries and whether the master has an attached one."],
    ["Living + dining", "See whether living and dining are combined or separate, and how the kitchen connects."],
    ["Balconies & utility", "Count balconies and look for a utility area off the kitchen for washing and storage."],
    ["Study corners", "Some 3 BHK plans add a study; check if that space is inside the quoted area."],
    ["Compare carpet area", "Two 3 BHK flats can differ a lot inside — compare carpet area tower by tower."],
  ],
  4: [
    ["Space to spread out", "Four bedrooms let family, guests and a home office each keep their own room."],
    ["Bathrooms & dressing", "Check attached bathrooms and dressing space in the master and second bedroom."],
    ["Formal + family living", "Larger plans often split formal and family living — see how your routine fits."],
    ["Kitchen & utility", "Look for a utility balcony and store space; they decide daily convenience."],
    ["Deck & views", "Check deck size, facing and floor height — they change light, air and price."],
    ["Compare carpet area", "Compare carpet area and loading across projects before comparing prices."],
  ],
  5: [
    ["Multi-generation living", "Five bedrooms suit joint families, live-in help or a full guest suite."],
    ["Duplex & villa options", "Check whether the plan is a duplex, villa or single-floor residence."],
    ["Bathrooms & dressing", "Count attached bathrooms and dressing areas room by room."],
    ["Terrace & open space", "Terrace, lawn or deck size matters as much as the rooms — measure it."],
    ["Privacy between floors", "In duplexes, check which rooms sit on each floor and where guests stay."],
    ["Compare carpet area", "At this size, carpet area and plot/terrace rights decide real value — verify both."],
  ],
};

const I = {
  pin: <path d="M12 21s-7-5.5-7-11a7 7 0 1 1 14 0c0 5.5-7 11-7 11z" />,
  bed: <path d="M3 18v-8m0 5h18v3m0-3v-2a2 2 0 0 0-2-2H9v4M3 15h18" />,
  bath: <path d="M5 12a7 7 0 0 1 14 0M12 5V3m-6 12v.01M12 15v.01M18 15v.01M6 19v.01M12 19v.01M18 19v.01" />,
  sofa: <path d="M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3m-16 0a2 2 0 0 0-2 2v4h2m14-6a2 2 0 0 1 2 2v4h-2M5 17h14v2H5z" />,
  balcony: <path d="M4 21V10m4 11V10m4 11V10m4 11V10m4 11V10M2 10h20M12 10V4m0 0c-2 0-3-1.5-3-3 2 0 3 1.5 3 3zm0 0c2 0 3-1.5 3-3-2 0-3 1.5-3 3z" />,
  terrace: <path d="M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9zm0 9v6m-4 3h8" />,
  size: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  school: <path d="M3 21h18M5 21V10l7-5 7 5v11M12 21v-5m-3 5v-3h6v3M12 5V2m0 0h4l-1 1.5L16 5" />,
  bag: <path d="M5 8h14l-1 13H6L5 8zm4 0V6a3 3 0 0 1 6 0v2" />,
  sport: <path d="M14 4a6 6 0 1 0 6 6M14 4l6 6M5 21l4-4" />,
  road: <path d="M6 21L10 3m8 18L14 3M12 18v-2m0-4V9m0-4V3" />,
  metro: <path d="M6 20V6a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v14M4 20h16M6 12h12m-9 5v.01m6 0v.01" />,
  doc: <path d="M7 3h7l4 4v14H7zM14 3v4h4M10 13h5m-5 4h5" />,
  phone: <path d="M5 4h4l2 5-3 2a13 13 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  filter: <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />,
};
const Icon = ({ d, size = 30 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);
const WHY_ICONS = [I.bed, I.bath, I.sofa, I.balcony, I.terrace, I.size];
const Illus = () => <span className="bhk-illus">Illustrative Image</span>;

export default function BhkLandingPage({ def, list }) {
  const bhk = BHK_OF[def.slug];
  const toast = useToast();
  const sorted = useMemo(
    () => [...list].sort((a, b) => (isNewLaunch(b) ? 1 : 0) - (isNewLaunch(a) ? 1 : 0) || a.name.localeCompare(b.name)),
    [list]
  );
  const bucketCount = {};
  sorted.forEach((p) => { const b = locationBucket(p); bucketCount[b] = (bucketCount[b] || 0) + 1; });
  const byMainBucket = [...sorted].sort((a, b) =>
    (bucketCount[locationBucket(b)] - bucketCount[locationBucket(a)]) ||
    (isNewLaunch(b) ? 1 : 0) - (isNewLaunch(a) ? 1 : 0) || a.name.localeCompare(b.name));
  const featured = byMainBucket.slice(0, 2);
  const shortConfig = (p) => (p.config && p.config.length <= 55 ? p.config : bhk + " BHK — details on project page");
  const buckets = useMemo(() => {
    const m = new Map();
    sorted.forEach((p) => {
      const b = locationBucket(p);
      if (!m.has(b)) m.set(b, []);
      m.get(b).push(p);
    });
    return [...m.entries()].sort((a, b) => b[1].length - a[1].length);
  }, [sorted]);
  const [locFilter, setLocFilter] = useState("All");
  const [sort, setSort] = useState("launch");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const dirRef = useRef(null);
  const shown = sorted
    .filter((p) => locFilter === "All" || locationBucket(p) === locFilter)
    .sort((a, b) => (sort === "az" ? a.name.localeCompare(b.name) : 0));
  const mainBucket = buckets.length ? buckets.reduce((a, b) => (b[1].length > a[1].length ? b : a))[0] : "";
  const names = sorted.map((p) => p.name).join(", ");

  useEffect(() => { track("page_view", { view: "landing", slug: def.slug }); }, [def.slug]);

  const faqs = [
    ["Which Gaurs projects offer " + bhk + " BHK flats?",
     sorted.length + " Gaurs project" + (sorted.length === 1 ? "" : "s") + " on this site list a " + bhk + " BHK configuration: " + names + ". Check availability for the tower and floor you prefer — it changes often."],
    ["What is the price of a " + bhk + " BHK flat?",
     "Prices are shared on request because they vary by tower, floor, facing and current offers. Request a callback or call " + SITE.phoneDisplay + " and our desk will share the current price list for the project you pick."],
    ["How do I compare two price quotes?",
     "Ask for an itemised quote for each flat. Compare the total cost, carpet area, parking charges and monthly maintenance — not just the headline price."],
    ["How much carpet area do I get?",
     "Carpet area differs by project and tower, and it is not published for every layout here. Ask us for the floor plan of the exact unit and compare carpet area before booking."],
    ["Can I check the floor plans online?",
     "Tap “View Floor Plan” on any project above and share your number — we will send the current layout for that project, or open the project page for its full details."],
    ["Are these flats ready to move into?",
     "Status is shown on every project card above exactly as published (" + [...new Set(sorted.map((p) => statusGroup(p)))].join(" / ") + "). Confirm possession and ready inventory for your chosen tower on enquiry."],
    ["Which amenities are included?",
     "Amenities differ by project — each project page lists what that project publishes. Township amenities and access fees may vary by project, so confirm membership terms before booking."],
    ["What should I check during a site visit?",
     "Walk the route to school, shops and metro from the actual tower, check light and ventilation in a sample unit, and confirm parking, maintenance and total cost in writing."],
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE.url + "/" },
        { "@type": "ListItem", position: 2, name: "Projects", item: SITE.url + "/projects" },
        { "@type": "ListItem", position: 3, name: def.h1, item: SITE.url + "/" + def.slug } ] },
      { "@type": "ItemList", name: def.h1, itemListElement: sorted.map((p, i) => ({
        "@type": "ListItem", position: i + 1, name: p.name + " — " + (p.location || p.cityName),
        url: SITE.url + "/projects/" + p.slug })) },
      { "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({
        "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ],
  };

  const [form, setForm] = useState({ name: "", phone: "", location: "", budget: "", project: featured[0] ? featured[0].slug : "general", consent: false });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  async function onSubmit(ev) {
    ev.preventDefault();
    const errs = {};
    if (!validName(form.name)) errs.name = "Please enter your name.";
    if (!validPhone(form.phone)) errs.phone = "Enter a valid 10-digit mobile number.";
    if (!form.consent) errs.consent = "Please agree to be contacted about this enquiry.";
    setErrors(errs);
    if (Object.keys(errs).length) { toast("Please fix the highlighted fields and try again.", "err"); return; }
    const projectName = (projectBySlug(form.project) || {}).name || "General enquiry";
    setSending(true);
    const sent = await submitLead({
      name: form.name.trim(), phone: form.phone.trim(), project: projectName,
      message: bhk + " BHK enquiry from " + def.slug + ". Preferred location: " + (form.location || "—") + ". Budget: " + (form.budget || "—") + ".",
      _subject: "New Gaurs enquiry — " + projectName,
    }, form.project, toast);
    if (sent) setForm({ name: "", phone: "", location: "", budget: "", project: form.project, consent: false });
    setSending(false);
  }
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  const exploreLoc = (b) => { setLocFilter(b); setFiltersOpen(true); dirRef.current && dirRef.current.scrollIntoView({ behavior: "smooth" }); };
  const others = LANDINGS.filter((l) => l.slug !== def.slug);

  return (
    <div className="bhk-page">
      <Seo title={def.title} description={def.description} path={def.slug} image={def.image} jsonLd={jsonLd} />

      <section className="bhk-hero">
        <div className="bhk-hero-text">
          <nav className="bhk-crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link> <span aria-hidden="true">›</span>
            <Link to="/projects">Projects</Link> <span aria-hidden="true">›</span>
            <span aria-current="page">{def.label}</span>
          </nav>
          <p className="bhk-eyebrow"><span className="bhk-rule" /> DELHI NCR</p>
          <h1>{def.h1}</h1>
          <p className="bhk-lede">
            Compare <strong>{bhk} BHK flats</strong>
            {mainBucket && featured.every((p) => locationBucket(p) === mainBucket) ? <> in <strong>{mainBucket}</strong></> : null}
            {featured.length ? <> at {featured.map((p, i) => (
              <span key={p.slug}>{i > 0 ? " and " : ""}<Link className="bhk-link" to={"/projects/" + p.slug}>{p.name}</Link></span>
            ))}</> : null}
            {sorted.length > 2 ? <> and {sorted.length - 2} more Gaurs project{sorted.length - 2 === 1 ? "" : "s"}</> : null}.
            Check floor plans, prices and availability.
          </p>
          <div className="bhk-hero-cta">
            <button className="bhk-btn" onClick={() => dirRef.current && dirRef.current.scrollIntoView({ behavior: "smooth" })}>
              View Projects ↓
            </button>
            <button className="bhk-btn ghost" onClick={() => openLeadPopup(featured[0] ? featured[0].slug : "general", bhk + " BHK price list request")}>
              <Icon d={I.doc} size={20} /> Request Price List
            </button>
          </div>
        </div>
        <div className="bhk-hero-photo">
          <img src="/images/bhk/hero-living.webp" alt={bhk + " BHK living room opening to a balcony"} />
          <Illus />
        </div>
      </section>

      <section className="bhk-sec">
        <p className="bhk-eyebrow center"><span className="bhk-rule" /> DELHI NCR <span className="bhk-rule" /></p>
        <h2 className="bhk-h2 center">Explore {bhk} BHK Flats by Location</h2>
        <div className="bhk-loc-grid">
          {buckets.map(([b, ps]) => (
            <article className="bhk-card" key={b}>
              <div className="bhk-card-photo"><img src={LOC_IMG[b] || LOC_IMG["Greater Noida"]} alt={b} loading="lazy" /><Illus /></div>
              <div className="bhk-card-body">
                <h3><span className="bhk-gold"><Icon d={I.pin} size={26} /></span> {b}</h3>
                <p>{ps.length} project{ps.length === 1 ? "" : "s"} list{ps.length === 1 ? "s" : ""} <strong>{bhk} BHK flats in {b}</strong> — {ps.map((p) => p.name).join(", ")}.</p>
                <button className="bhk-explore" onClick={() => exploreLoc(b)}>Explore {b} →</button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="bhk-sec" ref={dirRef} id="projects">
        <p className="bhk-eyebrow"><span className="bhk-rule" /> PROJECT DIRECTORY</p>
        <div className="bhk-dir-head">
          <div>
            <h2 className="bhk-h2">{bhk} BHK Projects by Gaurs Group</h2>
            <p className="bhk-sub">Compare <strong>{bhk} BHK apartments</strong>{mainBucket ? <> in <strong>{mainBucket}</strong></> : null} by layout and price.</p>
          </div>
          <div className="bhk-dir-tools">
            <button className="bhk-filter-btn" aria-expanded={String(filtersOpen)} onClick={() => setFiltersOpen((o) => !o)}>
              <Icon d={I.filter} size={20} /> Filters
            </button>
            <span className="bhk-count">{shown.length} project{shown.length === 1 ? "" : "s"}</span>
          </div>
        </div>
        {filtersOpen && (
          <div className="bhk-filters" role="group" aria-label="Filter projects">
            {["All", ...buckets.map(([b]) => b)].map((b) => (
              <button key={b} className={"bhk-chip" + (locFilter === b ? " on" : "")} onClick={() => setLocFilter(b)}>{b}</button>
            ))}
            <label className="bhk-sort">Sort
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="launch">New Launch first</option>
                <option value="az">Name A–Z</option>
              </select>
            </label>
          </div>
        )}
        <div className="bhk-proj-grid">
          {shown.map((p) => (
            <article className="bhk-card" key={p.slug}>
              <div className="bhk-card-photo tall">
                <img src={p.hero} alt={p.name} loading="lazy" />
                <span className="bhk-badge">{bhk} BHK</span>
                {isNewLaunch(p) && <span className="bhk-badge launch">New Launch</span>}
                <Illus />
              </div>
              <div className="bhk-card-body">
                <h3>{p.name}</h3>
                <p className="bhk-loc"><span className="bhk-gold"><Icon d={I.pin} size={18} /></span> {p.location}</p>
                <p className="bhk-meta">{shortConfig(p)} · {statusGroup(p)}{p.rera ? " · RERA " + p.rera : " · RERA Coming Soon"}</p>
                <div className="bhk-card-foot">
                  <button className="bhk-price" onClick={() => openLeadPopup(p.slug, bhk + " BHK price request")}>Price on Request</button>
                  <Link className="bhk-btn small" to={"/projects/" + p.slug}>View Project →</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
        {!shown.length && <p className="bhk-sub">No {bhk} BHK projects in {locFilter} right now — try All locations above.</p>}
        <div className="bhk-intro">
          {def.intro(list).map((para, i) => <p key={i}>{para}</p>)}
        </div>
      </section>

      <section className="bhk-sec">
        <p className="bhk-eyebrow gold">{(mainBucket || "DELHI NCR").toUpperCase()}</p>
        <h2 className="bhk-h2">Explore {bhk} BHK Floor Plans{mainBucket ? " in " + mainBucket : ""}</h2>
        <p className="bhk-sub wide">When comparing <strong>{bhk} BHK floor plans</strong>, start with the carpet area. Then check how the bedrooms connect to the living space and whether you prefer balconies, a deck or a terrace. Layouts and carpet areas are shared on request for the exact tower and unit.</p>
        <div className="bhk-plan-grid">
          {featured.map((p, i) => (
            <article className="bhk-plan" key={p.slug}>
              <div className="bhk-card-photo"><img src={i === 0 ? "/images/bhk/balcony.webp" : "/images/bhk/terrace.webp"} alt={p.name + " balcony"} loading="lazy" /><Illus /></div>
              <h3><Link className="bhk-link" to={"/projects/" + p.slug}>{p.name}</Link></h3>
              <p className="bhk-plan-meta">{shortConfig(p).toUpperCase()} · {statusGroup(p).toUpperCase()}</p>
              <p>{p.location}. Ask for the current {bhk} BHK layout, carpet area and available towers before you compare prices.</p>
              <button className="bhk-plan-link" onClick={() => openLeadPopup(p.slug, bhk + " BHK floor plan request")}>
                <Icon d={I.doc} size={20} /> View {p.name} Floor Plan ↗
              </button>
            </article>
          ))}
        </div>
        <p className="bhk-note">Sample layouts are shared by our desk on request. Unit availability may vary.</p>
      </section>

      <section className="bhk-sec">
        <p className="bhk-eyebrow gold">LIVING IN {(mainBucket || "DELHI NCR").toUpperCase()} <span className="bhk-rule long" /></p>
        <h2 className="bhk-h2">Why Choose a {bhk} BHK Flat by Gaurs Group?</h2>
        <p className="bhk-sub wide">If you’re comparing <strong>{bhk} BHK flats{mainBucket ? " in " + mainBucket : ""}</strong>, start with how your family uses each room.
          {featured.length ? <> Plans at {featured.map((p, i) => (
            <span key={p.slug}>{i > 0 ? " and " : ""}<Link className="bhk-link" to={"/projects/" + p.slug}>{p.name}</Link></span>
          ))} show how {bhk} bedrooms can fit different routines.</> : null}</p>
        <div className="bhk-why">
          <div className="bhk-why-photo"><img src="/images/bhk/family.webp" alt="Family reading together at home" loading="lazy" /><Illus /></div>
          <div className="bhk-why-grid">
            {WHY[bhk].map(([t, d], i) => (
              <div className="bhk-why-item" key={t}>
                <span className="bhk-gold"><Icon d={WHY_ICONS[i]} size={38} /></span>
                <div><h3>{t}</h3><p>{d}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bhk-sec bhk-life">
        <div>
          <p className="bhk-eyebrow"><span className="bhk-rule" /> LIFE IN {(mainBucket || "DELHI NCR").toUpperCase()}</p>
          <h2 className="bhk-h2">Lifestyle &amp; Amenities{mainBucket ? " at " + mainBucket : ""}</h2>
          <p className="bhk-sub">When comparing <strong>{bhk} BHK flats</strong>, think about your daily routine — how far would you walk to school, the shops or the gym from the tower you pick?</p>
          {[["School & childcare", "Walk the route from your tower to the school or crèche and check the road crossings.", I.school],
            ["Everyday shopping", "Find the nearest grocery store and check its opening hours.", I.bag],
            ["Sports & fitness", "Ask which sports facilities and gym sessions your membership covers.", I.sport]].map(([t, d, ic]) => (
            <div className="bhk-row" key={t}><span className="bhk-gold"><Icon d={ic} size={42} /></span><div><h3>{t}</h3><p>{d}</p></div></div>
          ))}
          <p className="bhk-note left">Township amenities and access fees may vary by project.</p>
        </div>
        <div className="bhk-collage">
          <div className="bhk-card-photo big"><img src="/images/bhk/cricket.webp" alt="Green sports field in a township" loading="lazy" /><Illus /></div>
          <div className="bhk-card-photo"><img src="/images/bhk/gym.webp" alt="Gymnasium" loading="lazy" /><Illus /></div>
          <div className="bhk-card-photo"><img src="/images/bhk/grocery.webp" alt="Everyday shopping near home" loading="lazy" /><Illus /></div>
        </div>
      </section>

      <section className="bhk-sec">
        <p className="bhk-eyebrow gold">{(mainBucket || "DELHI NCR").toUpperCase()} <span className="bhk-rule long" /></p>
        <h2 className="bhk-h2">{mainBucket || "Delhi NCR"} Location &amp; Connectivity</h2>
        <p className="bhk-sub wide">Comparing <strong>{bhk} BHK flats</strong>? Start your commute from the entrance of
          {featured.map((p, i) => (
            <span key={p.slug}>{i > 0 ? " or " : " "}<Link className="bhk-link" to={"/projects/" + p.slug}>{p.name}</Link></span>
          ))}. The gate you use can change your route to work, the metro or the shops.</p>
        <div className="bhk-connect">
          <div>
            <div className="bhk-card-photo tall"><img src="/images/bhk/road.webp" alt="Wide road with residential towers" loading="lazy" /><Illus /></div>
            <div className="bhk-dir-btns">
              {featured.map((p) => (
                <a key={p.slug} className="bhk-btn" target="_blank" rel="noreferrer"
                   href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(p.name + ", " + p.location)}>
                  {p.name.replace(/^Gaurs? /, "")} Directions →
                </a>
              ))}
            </div>
          </div>
          <div>
            {[["Main road access", "Compare the drive towards Delhi, Noida and Ghaziabad during your usual office hours.", I.road],
              ["Metro & public transport", "Check the route to the nearest metro station and include the time you spend waiting for an auto or cab.", I.metro],
              ["Markets & daily needs", "Check the walking route from each gate, including road crossings and pedestrian access.", I.bag]].map(([t, d, ic]) => (
              <div className="bhk-row" key={t}><span className="bhk-gold"><Icon d={ic} size={42} /></span><div><h3>{t}</h3><p>{d}</p></div></div>
            ))}
          </div>
        </div>
      </section>

      <section className="bhk-sec">
        <p className="bhk-eyebrow center"><span className="bhk-rule" /> HOMEBUYER GUIDE <span className="bhk-rule" /></p>
        <h2 className="bhk-h2 center">{bhk} BHK Flats – FAQs</h2>
        <p className="bhk-sub center">Compare layouts, costs and everyday conveniences{mainBucket ? " in " + mainBucket : ""}.</p>
        <div className="bhk-faq-grid">
          {faqs.map(([q, a], i) => (
            <div className={"bhk-faq" + (openFaq === i ? " open" : "")} key={q}>
              <button aria-expanded={String(openFaq === i)} onClick={() => setOpenFaq(openFaq === i ? -1 : i)}>
                <span>{q}</span><span aria-hidden="true">{openFaq === i ? "−" : "+"}</span>
              </button>
              {openFaq === i && <p>{a}</p>}
            </div>
          ))}
        </div>
        <div className="bhk-more">
          <h2>More Gaurs project searches</h2>
          <div className="bhk-chip-row">
            {others.map((l) => <Link key={l.slug} className="bhk-chip link" to={"/" + l.slug}>{l.label}</Link>)}
            <Link className="bhk-chip link" to="/projects-in-noida">Projects in Noida</Link>
            <Link className="bhk-chip link" to="/projects-in-greater-noida">Projects in Greater Noida</Link>
            <Link className="bhk-chip link" to="/projects-in-ghaziabad">Projects in Ghaziabad</Link>
          </div>
        </div>
      </section>

      <section className="bhk-callback">
        <div className="bhk-cb-text">
          <p className="bhk-eyebrow light"><span className="bhk-rule" /> GAUR PROJECT</p>
          <h2>Find Your Ideal<br />{bhk} BHK Home</h2>
          <p>Looking for <strong>{bhk} BHK flats{mainBucket ? " in " + mainBucket : ""}</strong>? Share your budget and preferred location. We’ll help you compare floor plans, check current prices and arrange a site visit.</p>
          <div className="bhk-cb-links">
            {featured.map((p) => <Link key={p.slug} to={"/projects/" + p.slug}>{p.name} ↗</Link>)}
          </div>
          <div className="bhk-cb-cta">
            <a className="bhk-call" href={"tel:+" + SITE.phoneIntl} data-track="call_click" onClick={() => track("call_click")}>
              <Icon d={I.phone} size={20} /> {SITE.phoneDisplay}
            </a>
            <a className="bhk-wa" target="_blank" rel="noreferrer"
               href={waLink("Hi, I'm looking for a " + bhk + " BHK flat by Gaurs Group. Please share available options and prices.")}>
              WhatsApp
            </a>
          </div>
        </div>
        <form className="bhk-form" noValidate onSubmit={onSubmit}>
          <h2>Request a Callback</h2>
          <div className="bhk-form-grid">
            <label>Full Name *
              <input type="text" name="name" autoComplete="name" placeholder="Your name" value={form.name} aria-invalid={String(!!errors.name)} onChange={set("name")} />
              {errors.name && <span className="bhk-err">{errors.name}</span>}
            </label>
            <label>Mobile Number *
              <input type="tel" name="phone" autoComplete="tel" inputMode="tel" placeholder="10-digit number" value={form.phone} aria-invalid={String(!!errors.phone)} onChange={set("phone")} />
              {errors.phone && <span className="bhk-err">{errors.phone}</span>}
            </label>
            <label>Preferred Location
              <select name="location" value={form.location} onChange={set("location")}>
                <option value="">Select location</option>
                {buckets.map(([b]) => <option key={b} value={b}>{b}</option>)}
              </select>
            </label>
            <label>Budget
              <select name="budget" value={form.budget} onChange={set("budget")}>
                <option value="">Select budget</option>
                <option>Under ₹75 Lakh</option><option>₹75 Lakh – ₹1 Cr</option>
                <option>₹1 – 1.5 Cr</option><option>₹1.5 – 2.5 Cr</option><option>₹2.5 Cr+</option>
              </select>
            </label>
            <label className="wide">Preferred Project
              <select name="project" value={form.project} onChange={set("project")}>
                {sorted.map((p) => <option key={p.slug} value={p.slug}>{p.name} — {p.location}</option>)}
                <option value="general">General enquiry — help me choose</option>
              </select>
            </label>
          </div>
          <label className="bhk-consent">
            <input type="checkbox" checked={form.consent} onChange={set("consent")} />
            I agree to be contacted about this enquiry.
          </label>
          {errors.consent && <span className="bhk-err">{errors.consent}</span>}
          <button className="bhk-btn submit" type="submit" disabled={sending}>{sending ? "Sending…" : "Request Callback →"}</button>
        </form>
        <p className="bhk-disclaimer">Gaur Project is not the official Gaurs Group website. Prices and availability are subject to confirmation.</p>
      </section>
    </div>
  );
}
