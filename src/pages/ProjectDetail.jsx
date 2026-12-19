import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AmenIcon, { PhoneIcon, iconNameFor } from "../components/AmenIcon.jsx";
import { projectLocLine } from "../components/ProjectCard.jsx";
import Seo from "../components/Seo.jsx";
import { useToast } from "../components/Toast.jsx";
import { SITE } from "../config.js";
import { PROJECTS, projectBySlug, relatedProjects, waLink } from "../data/projects.js";
import { cardPhoto, displayHero, hasOwnPhoto, ownPhotos } from "../lib/images.js";
import { submitLead, validName, validPhone } from "../lib/lead.js";
import { openLeadPopup } from "../lib/popup.js";
import { track } from "../lib/tracking.js";
import NotFound from "./NotFound.jsx";
import "../styles/project-ref.css";

/* Reference-design project page (user's 13 Gaur Yamuna City design
   images, 2026-12-19): sections rebuilt in real code, data-adapted
   per project. Own project photos first; generated representative
   set in /images/gen fills amenity/lifestyle areas, captioned so. */
const GEN = {
  lake: "/images/gen/lake-township.webp",
  pool: "/images/gen/pool-clubhouse.webp",
  gym: "/images/gen/gym.webp",
  sports: "/images/gen/sports-kids.webp",
};
const short = (s, n) => {
  const t = String(s || "").replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n - 1).trimEnd() + "…" : t;
};
function Eyebrow({ children }) {
  return <p className="pr-eyebrow"><span aria-hidden="true" />{children}</p>;
}
function Strip({ items, dark }) {
  return (
    <div className={"pr-strip" + (dark ? " dark" : "")}>
      {items.map(([icon, title, sub], i) => (
        <div className="pr-strip-item" key={i}>
          <AmenIcon name={icon} size={30} />
          <span><b>{title}</b>{sub ? <small>{sub}</small> : null}</span>
        </div>
      ))}
    </div>
  );
}
function EnquireCard({ p, loc, interests }) {
  const toast = useToast();
  const [f, setF] = useState({ name: "", phone: "", email: "", interest: "", query: "" });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function onSubmit(ev) {
    ev.preventDefault();
    const errs = {};
    if (!validName(f.name)) errs.name = "Please enter your name.";
    if (!validPhone(f.phone)) errs.phone = "Enter a valid 10-digit mobile number.";
    if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) errs.email = "Enter a valid email address.";
    setErrors(errs);
    if (Object.keys(errs).length) { toast("Please fix the highlighted fields and try again.", "err"); return; }
    setSending(true);
    const sent = await submitLead({
      name: f.name.trim(), phone: f.phone.trim(), email: f.email.trim(), project: p.name,
      message: [f.interest ? "Interest: " + f.interest : "", f.query.trim(),
        "Enquiry from the " + p.name + " project page (" + loc + ") — please share price, availability and site-visit details."]
        .filter(Boolean).join(" "),
      _subject: "New Gaurs enquiry — " + p.name, _template: "table",
    }, p.slug, toast);
    if (sent) { setF({ name: "", phone: "", email: "", interest: "", query: "" }); setErrors({}); }
    setSending(false);
  }
  return (
    <form className="pr-form" noValidate onSubmit={onSubmit}>
      <h2>Enquire Now</h2>
      <p>Get price, availability and site visit details for {p.name}.</p>
      <label className="pr-field"><span className="sr-only">Your name</span>
        <input type="text" name="name" autoComplete="name" placeholder="Your Name" value={f.name}
          aria-invalid={String(!!errors.name)} onChange={set("name")} />
        {errors.name && <span className="field-err">{errors.name}</span>}</label>
      <label className="pr-field"><span className="sr-only">Mobile number</span>
        <input type="tel" name="phone" autoComplete="tel" inputMode="tel" placeholder="Mobile Number" value={f.phone}
          aria-invalid={String(!!errors.phone)} onChange={set("phone")} />
        {errors.phone && <span className="field-err">{errors.phone}</span>}</label>
      <label className="pr-field"><span className="sr-only">Email address</span>
        <input type="email" name="email" autoComplete="email" placeholder="Email Address" value={f.email}
          aria-invalid={String(!!errors.email)} onChange={set("email")} />
        {errors.email && <span className="field-err">{errors.email}</span>}</label>
      {interests ? (
        <label className="pr-field"><span className="sr-only">Select interest</span>
          <select name="interest" value={f.interest} onChange={set("interest")}>
            <option value="">Select Interest</option>
            {interests.map((x) => <option key={x} value={x}>{x}</option>)}
          </select></label>
      ) : (
        <label className="pr-field"><span className="sr-only">Your query</span>
          <textarea name="query" rows="3" placeholder="Your Query" value={f.query} onChange={set("query")} /></label>
      )}
      <button className="pr-btn solid" type="submit" disabled={sending}>
        {sending ? "Sending…" : interests ? "Request Callback →" : "Submit Enquiry →"}
      </button>
      <p className="pr-form-wa">Or WhatsApp Us:{" "}
        <a href={waLink("Hi, I'm interested in " + p.name + " (" + loc + "). Please share details.")}
          target="_blank" rel="noopener" data-track="whatsapp_click"
          onClick={() => track("whatsapp_click", { project: p.slug })}>{SITE.phoneDisplay}</a></p>
    </form>
  );
}
function Lightbox({ lb, onClose, onNav }) {
  useEffect(() => {
    if (!lb) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNav(1);
      if (e.key === "ArrowLeft") onNav(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [lb, onClose, onNav]);
  if (!lb) return null;
  return (
    <div className="lbx" role="dialog" aria-modal="true" aria-label="Image viewer" onClick={onClose}>
      <button type="button" className="lbx-close" aria-label="Close viewer" onClick={onClose}>×</button>
      {lb.list.length > 1 && (<>
        <button type="button" className="lbx-btn prev" aria-label="Previous image"
          onClick={(e) => { e.stopPropagation(); onNav(-1); }}>‹</button>
        <button type="button" className="lbx-btn next" aria-label="Next image"
          onClick={(e) => { e.stopPropagation(); onNav(1); }}>›</button>
      </>)}
      <img src={lb.list[lb.i]} alt="" onClick={(e) => e.stopPropagation()} />
      <span className="lbx-count">{lb.i + 1} / {lb.list.length}</span>
    </div>
  );
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const p = projectBySlug(slug);
  const [lb, setLb] = useState(null);
  const [planTab, setPlanTab] = useState(0);
  useEffect(() => {
    if (p) { track("page_view", { view: "project", project: p.slug }); track("view_project", { project: p.slug, city: p.city }); }
  }, [p]);
  useEffect(() => { setLb(null); setPlanTab(0); }, [slug]);
  if (!p) return <NotFound />;

  const loc = projectLocLine(p);
  const configLabel = short(((p.config || "").match(/\d[\d&,\/\s]*BHK(?:\s+(?:Luxury|Independent|Commercial))?\s*(?:Residences|Apartments|Villas|Units|Homes|Flats)?/i) ||
    [(p.config || p.type).split(/—|;/)[0]])[0].trim(), 42);
  const isYamuna = p.slug === "gaur-yamuna-city";
  const heroImg = isYamuna ? GEN.lake : displayHero(p);
  const ownGallery = ownPhotos(p);
  const related = relatedProjects(p, 3);
  const cityCount = PROJECTS.filter((x) => x.city === p.city).length;
  const reraLabel = p.rera || p.reraNote || "Verify before booking";
  const priceLabel = p.startingPrice || "On Request";
  const popup = (intent) => () => openLeadPopup(p.slug, intent);
  const openLb = (list, i) => setLb({ list, i });
  const navLb = (d) => setLb((cur) => (cur ? { list: cur.list, i: (cur.i + d + cur.list.length) % cur.list.length } : cur));

  const hlPool = [...(p.highlights || []), ...(p.amenities || [])].filter((v, i, a) => a.indexOf(v) === i);
  const hlCards = hlPool.slice(0, 6).map((h) => {
    const [head, ...rest] = h.split(/—| - |:/);
    return { icon: iconNameFor(h), title: short(head, 42), sub: short(rest.join(" ").trim() || h, 90) };
  });
  const hlFill = [
    { icon: "pin", title: "Prime Location", sub: loc },
    { icon: "building", title: configLabel, sub: [p.type, p.status].filter(Boolean).join(" · ") + " by Gaurs Group" },
    { icon: "shield", title: "RERA Transparency", sub: p.rera ? "RERA " + p.rera : "Registration status shared plainly — verify before booking" },
    { icon: "leaf", title: "Green Surroundings", sub: "Landscaped, family-friendly community living" },
    { icon: "key", title: "Guided Site Visit", sub: "Free visit assistance from our channel-partner desk" },
    { icon: "tag", title: "Price on Request", sub: "Latest price list on call or WhatsApp" },
  ];
  for (const f of hlFill) { if (hlCards.length >= 6) break; hlCards.push(f); }

  const sizeMatch = (p.highlights || []).join(" ").match(/[\d,]+\s*(?:sq\.?\s*ft|sq\.?\s*yd)[^.]*/i);
  const priceRows = isYamuna
    ? [["Apartments", "Residential Apartments"], ["Villas", "Independent Villas"],
       ["Plots", "Residential Plots"], ["Commercial", "Shops & Retail"]]
        .map(([t, c]) => ({ type: t, config: c, size: "On Request" }))
    : [{ type: p.type, config: configLabel, size: sizeMatch ? short(sizeMatch[0], 44) : "On Request" }];

  const amen = (p.amenities || []).slice(0, 8);
  const amenCards = amen.length ? amen : hlFill.slice(0, 4).map((x) => x.title);
  const amenPhotos = [
    { src: GEN.pool, label: "Swimming Pool & Clubhouse" },
    { src: GEN.sports, label: "Sports Courts & Kids' Play Area" },
    { src: GEN.lake, label: "Landscaped Parks" },
    { src: GEN.gym, label: "Modern Gymnasium" },
  ];
  const galFill = [GEN.lake, "/images/home-new/hero-towers.webp", GEN.pool, GEN.sports, "/images/home-new/bg-villa.webp"];
  const gallery = [...(isYamuna ? [GEN.lake] : ownGallery), ...galFill].filter((v, i, a) => a.indexOf(v) === i).slice(0, 5);
  const ownCount = isYamuna || !hasOwnPhoto(p) ? 0 : Math.min(ownGallery.length, gallery.length);

  const locCards = (p.locationAdvantages || []).slice(0, 6).map((l) => {
    const m = l.match(/([\d.]+\s*(?:km|mins?|minutes?))/i);
    return { icon: iconNameFor(l), title: short(l.replace(m ? m[0] : "", "").replace(/[-–:]\s*$/, ""), 52), dist: m ? m[0] : "Nearby" };
  });
  if (!locCards.length) {
    locCards.push(
      { icon: "pin", title: loc, dist: "Location" },
      { icon: "building", title: p.cityName + " — " + cityCount + " Gaurs projects listed", dist: "Explore" },
      { icon: "key", title: "Site visit assistance from our desk", dist: "Free" },
      { icon: "phone", title: "Exact plot location confirmed on enquiry", dist: "Call" },
    );
  }

  const faqs = [
    { q: "Where is " + p.name + " located?",
      a: p.name + " is located at " + loc + "." + (p.locationAdvantages[0] ? " " + p.locationAdvantages[0] + "." : "") },
    ...(p.config ? [{ q: "What types of residential options are available?",
      a: p.name + " offers " + p.config + ". Enquire for the full configuration, sizes and availability sheet." }] : []),
    { q: "What is the price of " + p.name + "?",
      a: p.startingPrice
        ? p.name + " prices start from " + p.startingPrice.replace(/\*$/, "") + " as published by the developer (indicative; final pricing is confirmed on enquiry). Call " + SITE.phoneDisplay + " for the current price list."
        : p.name + " is priced on request. Call " + SITE.phoneDisplay + " or send an enquiry for the current price list." },
    { q: "Is " + p.name + " RERA registered?",
      a: p.rera
        ? "Yes — the project RERA number published for " + p.name + " is " + p.rera + ". Please verify the current registration on the state RERA portal before booking."
        : "No RERA number has been published for " + p.name + " yet" + (p.reraNote ? " — the project page states: " + p.reraNote : "") + ". Please verify registration status on the state RERA portal before booking." },
    { q: "How can I get the latest project updates and price details?",
      a: "Call or WhatsApp " + SITE.phoneDisplay + ", or send the enquiry form on this page — our desk will share the price list, floor plans and site-visit slots for " + p.name + "." },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE.url + "/" },
        { "@type": "ListItem", position: 2, name: "Projects", item: SITE.url + "/projects" },
        { "@type": "ListItem", position: 3, name: "Gaurs Projects in " + p.cityName, item: SITE.url + "/projects-in-" + p.city },
        { "@type": "ListItem", position: 4, name: p.name, item: SITE.url + "/projects/" + p.slug },
      ]},
      { "@type": "Product", name: p.name, description: p.metaDesc,
        image: gallery.map((g) => SITE.url + g),
        brand: { "@type": "Organization", name: "Gaurs Group" }, category: p.type,
        ...(p.rera ? { identifier: p.rera } : {}) },
      { "@type": "Residence", name: p.name, description: p.metaDesc,
        address: { "@type": "PostalAddress", streetAddress: p.location || undefined,
          addressLocality: p.cityName, addressRegion: "Uttar Pradesh", addressCountry: "IN" } },
      { "@type": "FAQPage", mainEntity: faqs.map((f) => ({
        "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ],
  };
  const title = p.metaTitle || p.name + " — " + loc + " | Gaurs Projects";
  const interests = priceRows.map((r) => r.type).concat(["Site Visit", "Price List", "Brochure"]);
  const heroChips = isYamuna
    ? [["building", "~250 Acres", "Township"], ["leaf", "9 Acre", "Yamuna Lake Park"], ["book", "Gaurs International", "School"]]
    : [["building", configLabel, p.type], ["key", p.status || p.type, "Status"],
       ["shield", p.rera ? "RERA Registered" : "RERA", p.rera || "Verify before booking"]];
  const planRow = priceRows[Math.min(planTab, priceRows.length - 1)];

  return (
    <div className="prx">
      <Seo title={title} description={p.metaDesc} path={"projects/" + p.slug} image={heroImg || undefined} jsonLd={jsonLd} />

      <section className="pr-hero">
        <img className="pr-hero-bg" src={heroImg} alt={p.name + " — " + loc} fetchPriority="high" width="1920" height="1080" />
        <div className="pr-hero-fade" aria-hidden="true" />
        <div className="wrap pr-hero-in">
          <div className="pr-hero-copy">
            <nav className="pr-crumbs" aria-label="Breadcrumb">
              <Link to="/">Home</Link><span aria-hidden="true">›</span>
              <Link to="/projects">Projects</Link><span aria-hidden="true">›</span>
              <Link to={"/projects-in-" + p.city}>{p.cityName}</Link><span aria-hidden="true">›</span>
              <span aria-current="page">{p.name}</span>
            </nav>
            <h1>{p.name}</h1>
            <p className="pr-hero-loc"><AmenIcon name="pin" size={18} /> {loc}</p>
            <p className="pr-hero-desc">{short(p.overview, 190)}</p>
            <div className="pr-hero-chips">
              {heroChips.map(([icon, big, small], i) => (
                <div className="pr-chip" key={i}><AmenIcon name={icon} size={26} /><b>{big}</b><span>{small}</span></div>
              ))}
            </div>
            <div className="pr-hero-ctas">
              <button type="button" className="pr-btn solid" onClick={popup("Price List")}>Get Price List →</button>
              <button type="button" className="pr-btn outline" onClick={popup("Brochure")}>Download Brochure</button>
            </div>
          </div>
          <div className="pr-hero-form"><EnquireCard p={p} loc={loc} interests={interests} /></div>
        </div>
      </section>

      <div className="wrap">
        <section className="pr-sec" id="highlights">
          <Eyebrow>Project Highlights</Eyebrow>
          <h2>{p.name} – Key Highlights</h2>
          <p className="pr-lead">{short(p.overview, 220)}</p>
          <div className="pr-hl-grid">
            <div className="pr-hl-cards">
              {hlCards.map((c, i) => (
                <div className="pr-hl-card" key={i}>
                  <span className="pr-ic"><AmenIcon name={c.icon} size={24} /></span>
                  <span><b>{c.title}</b><small>{c.sub}</small></span>
                </div>
              ))}
            </div>
            <figure className="pr-hl-photo">
              <img src={isYamuna ? GEN.lake : (ownGallery[1] || heroImg)} alt={p.name + ", " + loc} loading="eager" width="1100" height="820" />
            </figure>
          </div>
          <div className="pr-facts-strip">
            <div><AmenIcon name="pin" size={26} /><span><small>Location</small><b>{loc}</b></span></div>
            <div><AmenIcon name="grid" size={26} /><span><small>Configuration</small><b>{configLabel}</b></span></div>
            <div><AmenIcon name="building" size={26} /><span><small>Property Options</small><b>{priceRows.map((r) => r.type).join(", ")}</b></span></div>
            <div><AmenIcon name="shield" size={26} /><span><small>RERA Status</small><b>{reraLabel}</b></span></div>
            <button type="button" className="pr-btn solid" onClick={popup("Price List")}>Get Project Details →</button>
          </div>
        </section>

        <section className="pr-sec" id="price-list">
          <Eyebrow>Price &amp; Configuration</Eyebrow>
          <h2>Price List &amp; Configuration</h2>
          <p className="pr-lead">Explore available options at {p.name}. Get the latest price, sizes and availability on enquiry.</p>
          <div className="pr-price-grid">
            <div className="pr-table-wrap">
              <table className="pr-table">
                <thead><tr><th>Property Type</th><th>Configuration</th><th>Size (Approx.)</th><th>Price (Starting From)</th><th><span className="sr-only">Enquire</span></th></tr></thead>
                <tbody>
                  {priceRows.map((r, i) => (
                    <tr key={i}>
                      <td><span className="pr-td-type"><AmenIcon name="building" size={20} /><b>{r.type}</b></span></td>
                      <td>{r.config}</td><td>{r.size}</td>
                      <td><button type="button" className="pr-price-link" onClick={popup("Price List")}>{priceLabel}</button></td>
                      <td><button type="button" className="pr-enquire-btn" onClick={popup("Price List")}>Enquire Now →</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <figure className="pr-side-photo">
              <img src={ownGallery[2] || "/images/home-new/hero-towers.webp"} alt={p.name + " residences, " + loc} loading="eager" width="900" height="760" />
            </figure>
          </div>
          <div className="pr-trust-row">
            <Strip items={[
              ["tag", "Price on Request", "Latest list on enquiry"],
              ["shield", p.rera ? "RERA Registered" : "RERA Status", reraLabel],
              ["grid", "Multiple", "Configuration Options"],
              ["key", "Guided", "Site Visit Assistance"],
            ]} />
            <button type="button" className="pr-btn solid" onClick={popup("Price List")}>Get Latest Price List</button>
          </div>
        </section>

        <section className="pr-sec" id="amenities">
          <div className="pr-amen-head">
            <div>
              <Eyebrow>Amenities &amp; Lifestyle</Eyebrow>
              <h2>World-Class Amenities at {p.name}</h2>
              <p className="pr-lead">A well-rounded lifestyle with modern amenities, green spaces and recreational facilities for all age groups.</p>
            </div>
            <div className="pr-amen-icons">
              {amenCards.slice(0, 6).map((a, i) => (
                <div className="pr-amen-icon" key={i}>
                  <AmenIcon name={iconNameFor(a)} size={28} /><span>{short(a.split(/—|:/)[0], 30)}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="pr-amen-collage">
            {amenPhotos.map((ph, i) => (
              <figure key={i} className={i === 0 ? "big" : ""}>
                <img src={ph.src} alt={ph.label + " (representative photograph)"} loading="eager" width="1000" height="700" />
                <figcaption><AmenIcon name={iconNameFor(ph.label)} size={16} /> {ph.label}</figcaption>
              </figure>
            ))}
          </div>
          <p className="pr-cap">Amenity photographs are representative of Gaurs community lifestyle. Amenities listed above are as published for {p.name}.</p>
        </section>

        <section className="pr-sec" id="floor-plans">
          <Eyebrow>Floor Plans &amp; Master Plan</Eyebrow>
          <h2>Floor Plans &amp; Master Plan</h2>
          <p className="pr-lead">Thoughtfully designed layouts with spacious living areas. Detailed floor plans and the master plan of {p.name} are shared by our desk on request.</p>
          <div className="pr-plan-grid">
            <div>
              <div className="pr-tabs" role="tablist" aria-label="Plan types">
                {priceRows.map((r, i) => (
                  <button key={r.type} type="button" role="tab" aria-selected={planTab === i}
                    className={planTab === i ? "active" : ""} onClick={() => setPlanTab(i)}>
                    <AmenIcon name="building" size={18} /> {r.type}
                  </button>
                ))}
              </div>
              <div className="pr-plan-cards">
                {(p.plans && p.plans.length ? p.plans.slice(0, 2) : [null, null]).map((src, i) => (
                  <div className="pr-plan-card" key={i}>
                    {src ? (
                      <button type="button" className="pr-plan-img" onClick={() => openLb(p.plans, i)}
                        aria-label={"View floor plan " + (i + 1) + " larger"}>
                        <img src={src} alt={p.name + " floor plan " + (i + 1)} loading="eager" width="700" height="520" />
                      </button>
                    ) : (
                      <div className="pr-plan-img pr-plan-req"><AmenIcon name="grid" size={44} /><span>Plan shared on request</span></div>
                    )}
                    <h3>{planRow.config}</h3>
                    <ul>
                      <li><AmenIcon name="grid" size={15} /> {planRow.size === "On Request" ? "Size on request" : planRow.size}</li>
                      <li><AmenIcon name="pin" size={15} /> {loc}</li>
                      <li><AmenIcon name="tag" size={15} /> Price {priceLabel}</li>
                      <li><AmenIcon name="key" size={15} /> {p.status || "Enquire for status"}</li>
                    </ul>
                  </div>
                ))}
              </div>
              <div className="pr-cta-row">
                <button type="button" className="pr-btn solid" onClick={popup("Floor Plans")}>Download Floor Plans</button>
                <button type="button" className="pr-btn outline" onClick={popup("Brochure")}>Download Master Plan</button>
              </div>
            </div>
            <figure className="pr-master">
              <img src={isYamuna ? GEN.lake : (ownGallery[1] || heroImg)} alt={p.name + " master plan view, " + loc} loading="eager" width="1000" height="900" />
              <figcaption><AmenIcon name="pin" size={16} /> Master Plan</figcaption>
            </figure>
          </div>
        </section>

        <section className="pr-sec" id="gallery">
          <Eyebrow>Project Gallery</Eyebrow>
          <h2>Project Gallery</h2>
          <p className="pr-lead">A glimpse of the residences, lifestyle amenities and key developments at {p.name}.</p>
          <div className="pr-gallery">
            {gallery.map((src, i) => (
              <button type="button" key={i} className={i === 0 ? "big" : ""}
                onClick={() => openLb(gallery, i)} aria-label={"View gallery image " + (i + 1) + " larger"}>
                <img src={src} loading="eager" width="1000" height="700"
                  alt={i < ownCount ? p.name + ", " + loc + " — gallery image " + (i + 1) : "Gaurs community lifestyle (representative photograph)"} />
              </button>
            ))}
          </div>
          {ownCount > 0 && ownCount < gallery.length && (
            <p className="pr-cap">First {ownCount} photograph{ownCount === 1 ? " is" : "s are"} of {p.name}; remaining images are representative Gaurs lifestyle photographs.</p>
          )}
        </section>

        <section className="pr-sec" id="location">
          <Eyebrow>Location &amp; Connectivity</Eyebrow>
          <h2>Strategic Location — {loc}</h2>
          <p className="pr-lead">{p.name} enjoys a prime location at {loc}, with connectivity to business hubs, educational institutions and daily conveniences in {p.cityName}.</p>
          <div className="pr-loc-grid">
            <div>
              <h3 className="pr-subh">Nearby Landmarks</h3>
              <div className="pr-loc-cards">
                {locCards.map((c, i) => (
                  <div className="pr-loc-card" key={i}>
                    <span className="pr-ic"><AmenIcon name={c.icon} size={22} /></span>
                    <b>{c.title}</b><span className="pr-dist">{c.dist}</span>
                  </div>
                ))}
              </div>
            </div>
            <figure className="pr-loc-photo">
              <img src="/images/home-new/loc-yamuna.webp" alt={"Connectivity near " + p.name + ", " + loc} loading="eager" width="1100" height="760" />
              <figcaption className="pr-pin-badge"><AmenIcon name="pin" size={18} /> {p.name}</figcaption>
            </figure>
          </div>
          <Strip items={[
            ["pin", loc, "Project location"],
            ["building", p.cityName, cityCount + " Gaurs projects listed"],
            ["key", "Site Visit", "Assistance from our desk"],
            ["phone", SITE.phoneDisplay, "Call for directions"],
          ]} />
          <div className="pr-map">
            <iframe title={"Map — " + p.name + ", " + loc} loading="lazy"
              src={"https://www.google.com/maps?q=" + encodeURIComponent(p.name + ", " + loc) + "&output=embed"}
              referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
          </div>
        </section>

        <section className="pr-sec pr-split-sec">
          <figure className="pr-split-photo">
            <img src={isYamuna ? GEN.lake : (ownGallery[1] || GEN.lake)} alt={p.name + ", " + loc} loading="eager" width="1000" height="900" />
          </figure>
          <div>
            <Eyebrow>Project Highlights</Eyebrow>
            <h2>Key Highlights of the Project</h2>
            <p className="pr-lead">Thoughtfully planned {p.type.toLowerCase()} spaces with modern specifications, green landscapes and a well-rounded lifestyle at {p.name}.</p>
            <div className="pr-hl8">
              {[...hlCards, ...hlFill].filter((v, i, a) => a.findIndex((x) => x.title === v.title) === i).slice(0, 8).map((c, i) => (
                <div className="pr-hl8-card" key={i}><AmenIcon name={c.icon} size={30} /><b>{c.title}</b></div>
              ))}
            </div>
          </div>
        </section>
        <Strip dark items={[
          ["building", "Premium " + p.type + " Living", ""],
          ["leaf", "Green & Sustainable", "Environment"],
          ["pin", "Strategic", "Location"],
          ["tag", "Price " + priceLabel, "Latest list on enquiry"],
        ]} />

        <section className="pr-sec pr-center">
          <Eyebrow>Why Choose This Project</Eyebrow>
          <h2>Top Reasons to Invest</h2>
          <p className="pr-lead center">A well-planned {p.type.toLowerCase()} project at {loc} that brings together lifestyle, connectivity and long-term value.</p>
          <div className="pr-why-grid">
            <figure className="pr-why-photo">
              <img src={ownGallery[2] || GEN.lake} alt={p.name + ", " + loc} loading="eager" width="1100" height="760" />
            </figure>
            <div className="pr-why-rows">
              {[
                ["pin", "Prime Location", "Strategic advantage at " + loc + "."],
                ["building", configLabel, "Configurations as published" + (p.status ? " — currently " + p.status.toLowerCase() : "") + "."],
                ["leaf", "Modern Lifestyle", "Thoughtful amenities for comfortable, active living."],
                ["shield", "RERA Transparency", p.rera ? "RERA " + p.rera + " — verify on the state portal." : "Registration status shared plainly — verify before booking."],
              ].map(([icon, t, s], i) => (
                <div className="pr-why-row" key={i}>
                  <span className="pr-ic solid"><AmenIcon name={icon} size={22} /></span>
                  <span><b>{t}</b><small>{s}</small></span>
                </div>
              ))}
            </div>
          </div>
          <Strip dark items={[
            ["pin", "Excellent", "Connectivity"],
            ["book", "Reputed Institutions", "Nearby"],
            ["tag", "Daily", "Conveniences"],
            ["building", "Well-Planned", "Community"],
          ]} />
        </section>

        <section className="pr-sec">
          <div className="pr-amen8-grid">
            <div>
              <Eyebrow>Project Amenities</Eyebrow>
              <h2>World-Class Amenities for a Better Lifestyle</h2>
              <p className="pr-lead">Modern amenities designed for relaxation, wellness, recreation and active community living at {p.name}.</p>
              <div className="pr-amen8">
                {amenCards.slice(0, 8).map((a, i) => (
                  <div className="pr-amen-icon" key={i}>
                    <AmenIcon name={iconNameFor(a)} size={28} /><span>{short(a.split(/—|:/)[0], 34)}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="pr-amen8-photos">
              <figure className="wide"><img src={GEN.pool} alt="Swimming pool and clubhouse (representative photograph)" loading="eager" width="1100" height="620" /></figure>
              <figure><img src={GEN.sports} alt="Sports courts (representative photograph)" loading="eager" width="800" height="560" /></figure>
              <figure><img src={GEN.gym} alt="Modern gymnasium (representative photograph)" loading="eager" width="800" height="560" /></figure>
            </div>
          </div>
          <Strip dark items={[
            ["pin", p.name, loc],
            ["leaf", "Recreational", "Spaces"],
            ["building", "Community", "Living"],
            ["shield", "Secure & Peaceful", "Environment"],
          ]} />
        </section>

        <section className="pr-sec" id="overview">
          <Eyebrow>About the Location</Eyebrow>
          <div className="pr-about-grid">
            <div>
              <h2>{p.name} — {p.type} Living at {loc}</h2>
              <p className="pr-lead">{p.overview}</p>
              <p className="pr-lead"><b>RERA:</b> {p.rera
                ? p.rera + " — as published for this project; please verify on the state RERA portal before booking."
                : "No RERA number has been published yet" + (p.reraNote ? " (" + p.reraNote + ")" : "") + " — please verify registration status before booking."}</p>
            </div>
            <figure className="pr-about-photo">
              <img src={heroImg} alt={p.name + ", " + loc} loading="eager" width="1100" height="720" />
            </figure>
          </div>
          <div className="pr-about-cards">
            {[
              ["pin", "Prime Location", loc],
              ["building", "Excellent Connectivity", "To " + p.cityName + " and beyond"],
              ["leaf", "Green Environment", "Landscaped areas and open spaces"],
              ["key", "Guided Assistance", "Site visit, price list and booking support"],
            ].map(([icon, t, s], i) => (
              <div className="pr-about-card" key={i}>
                <span className="pr-ic solid"><AmenIcon name={icon} size={22} /></span>
                <span><b>{t}</b><small>{s}</small></span>
              </div>
            ))}
          </div>
          <Strip dark items={[
            ["building", "Modern", p.type + " Living"],
            ["tag", "Daily", "Conveniences"],
            ["book", "Reputed Institutions", "Nearby"],
            ["key", "Long-Term", "Value & Growth"],
          ]} />
        </section>

        <section className="pr-sec">
          <Eyebrow>Explore More</Eyebrow>
          <h2>Related Projects in {p.cityName}</h2>
          <p className="pr-lead">Discover other Gaurs projects in and around {p.cityName}.</p>
          <div className="pr-related">
            {related.map((r) => (
              <article className="pr-rel-card" key={r.slug}>
                <Link to={"/projects/" + r.slug} className="pr-rel-img">
                  <img src={cardPhoto(r)} alt={r.name + ", " + projectLocLine(r)} loading="eager" width="640" height="440" />
                </Link>
                <div>
                  <h3><Link to={"/projects/" + r.slug}>{r.name}</Link></h3>
                  <p>{[r.config, projectLocLine(r)].filter(Boolean).join(" · ")}</p>
                  <Link className="pr-explore" to={"/projects/" + r.slug}>Explore Projects →</Link>
                </div>
              </article>
            ))}
          </div>
          <div className="pr-faq-grid" id="faq">
            <figure className="pr-faq-photo">
              <img src={ownGallery[1] || "/images/home-new/bg-find.webp"} alt={p.name + ", " + loc} loading="eager" width="900" height="900" />
            </figure>
            <div className="pr-faq-panel">
              <Eyebrow>FAQs</Eyebrow>
              <h2>Frequently Asked Questions</h2>
              <p className="pr-lead">Quick answers about {p.name} and {loc}.</p>
              {faqs.map((f, i) => (
                <details key={i} className="pr-faq-item">
                  <summary>{f.q}<span aria-hidden="true">+</span></summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="pr-sec pr-enquire-sec" id="enquire">
          <figure className="pr-enquire-photo" aria-hidden="true">
            <img src={ownGallery[2] || GEN.lake} alt="" loading="eager" width="900" height="1000" />
          </figure>
          <div className="pr-enquire-copy">
            <Eyebrow>Get in Touch</Eyebrow>
            <h2>Enquire Now &amp; Book a Site Visit</h2>
            <p className="pr-lead">Want to know more about {p.name} at {loc}? Share your details and our team will get in touch with the latest updates, availability and site visit assistance.</p>
            <div className="pr-enquire-feats">
              {[["phone", "Expert Assistance"], ["key", "Site Visit Support"], ["tag", "Latest Project Updates"]].map(([icon, t], i) => (
                <div key={i}><AmenIcon name={icon} size={30} /><b>{t}</b></div>
              ))}
            </div>
            <div className="pr-cta-row">
              <a className="pr-btn solid" href={"tel:+" + SITE.phoneIntl} data-track="call_click"
                onClick={() => track("call_click", { project: p.slug, where: "enquire" })}>
                <PhoneIcon size={16} /> {SITE.phoneDisplay}
              </a>
              <button type="button" className="pr-btn outline" onClick={popup("Site Visit")}>Book a Site Visit</button>
            </div>
          </div>
          <div className="pr-enquire-form"><EnquireCard p={p} loc={loc} /></div>
        </section>
        <Strip dark items={[
          ["shield", "Verified Project", "Information"],
          ["building", "Dedicated", "Consultation"],
          ["pin", "Site Visit", "Coordination"],
          ["key", "End-to-End", "Support"],
        ]} />
        <p className="pr-disclaimer">
          Authorized Channel Partner disclaimer: This website is operated by an authorized channel partner of
          Gaurs Group and is not the official website of Gaurs Group. Project details, prices and availability
          are subject to change — please verify RERA registration and all details before booking.
        </p>
      </div>

      <Lightbox lb={lb} onClose={() => setLb(null)} onNav={navLb} />
    </div>
  );
}

export { PROJECTS };
