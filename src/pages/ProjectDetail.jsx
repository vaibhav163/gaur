import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import EnquiryForm from "../components/EnquiryForm.jsx";
import AmenIcon, { PhoneIcon, iconNameFor } from "../components/AmenIcon.jsx";
import ProjectCard, { projectLocLine } from "../components/ProjectCard.jsx";
import Seo from "../components/Seo.jsx";
import { useToast } from "../components/Toast.jsx";
import { SITE } from "../config.js";
import { PROJECTS, projectBySlug, relatedProjects, waLink } from "../data/projects.js";
import { displayHero } from "../lib/images.js";
import { submitLead, validName, validPhone } from "../lib/lead.js";
import { openLeadPopup } from "../lib/popup.js";
import { track } from "../lib/tracking.js";
import NotFound from "./NotFound.jsx";
import "../styles/premium.css";
import "../styles/project.css";

function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
}

const norm = (s) => String(s || "").toLowerCase().replace(/\s+/g, " ").trim();

// Highlights must not repeat amenities (e.g. "Swimming Pool, Kids Pool
// and Jacuzzi" listed in both) — drop any highlight that matches an
// amenity, exactly or by containment, case-insensitively.
function dedupeHighlights(highlights, amenities) {
  const amen = (amenities || []).map(norm);
  return (highlights || []).filter((h) => {
    const n = norm(h);
    return !amen.some((a) => a === n || a.includes(n) || n.includes(a));
  });
}

function MiniForm({ p }) {
  const toast = useToast();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  async function onSubmit(ev) {
    ev.preventDefault();
    const errs = {};
    if (!validName(name)) errs.name = "Please enter your name.";
    if (!validPhone(phone)) errs.phone = "Enter a valid 10-digit mobile number.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast("Please fix the highlighted fields and try again.", "err");
      return;
    }
    const payload = {
      name: name.trim(),
      phone: phone.trim(),
      project: p.name,
      message:
        "Express Your Interest form on the " +
        p.name +
        " page — please share the price list, availability and site-visit options.",
      _subject: "New Gaurs enquiry — " + p.name,
      _template: "table",
    };
    setSending(true);
    const sent = await submitLead(payload, p.slug, toast);
    if (sent) {
      setName("");
      setPhone("");
      setErrors({});
    }
    setSending(false);
  }

  return (
    <form className="mini" noValidate onSubmit={onSubmit}>
      <h2 className="serif">Express your interest</h2>
      <p>Get the price list, availability and a site-visit slot for {p.name}.</p>
      <label>
        Your name
        <input
          type="text"
          name="name"
          autoComplete="name"
          placeholder="e.g. Rohit Sharma"
          value={name}
          aria-invalid={String(!!errors.name)}
          onChange={(e) => setName(e.target.value)}
        />
        {errors.name && <span className="field-err">{errors.name}</span>}
      </label>
      <label>
        Mobile number
        <input
          type="tel"
          name="phone"
          autoComplete="tel"
          inputMode="tel"
          placeholder="10-digit mobile number"
          value={phone}
          aria-invalid={String(!!errors.phone)}
          onChange={(e) => setPhone(e.target.value)}
        />
        {errors.phone && <span className="field-err">{errors.phone}</span>}
      </label>
      <button className="btn" type="submit" disabled={sending}>
        {sending ? "Sending…" : "Request callback"}
      </button>
      <p className="fineprint">
        Or call{" "}
        <a href={"tel:+" + SITE.phoneIntl} data-track="call_click" onClick={() => track("call_click")}>
          {SITE.phoneDisplay}
        </a>{" "}
        ·{" "}
        <a
          href={waLink("Hi, I'm interested in " + p.name + " (" + projectLocLine(p) + "). Please share details.")}
          target="_blank"
          rel="noopener"
          data-track="whatsapp_click"
          onClick={() => track("whatsapp_click", { project: p.slug })}
        >
          WhatsApp
        </a>
      </p>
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
  const src = lb.list[lb.i];
  return (
    <div className="lbx" role="dialog" aria-modal="true" aria-label="Image viewer" onClick={onClose}>
      <button type="button" className="lbx-close" aria-label="Close viewer" onClick={onClose}>
        ×
      </button>
      {lb.list.length > 1 && (
        <>
          <button
            type="button"
            className="lbx-btn prev"
            aria-label="Previous image"
            onClick={(e) => {
              e.stopPropagation();
              onNav(-1);
            }}
          >
            ‹
          </button>
          <button
            type="button"
            className="lbx-btn next"
            aria-label="Next image"
            onClick={(e) => {
              e.stopPropagation();
              onNav(1);
            }}
          >
            ›
          </button>
        </>
      )}
      <img src={src} alt="" onClick={(e) => e.stopPropagation()} />
      <span className="lbx-count">
        {lb.i + 1} / {lb.list.length}
      </span>
    </div>
  );
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const p = projectBySlug(slug);
  const [lb, setLb] = useState(null);
  useEffect(() => {
    if (p) {
      track("page_view", { view: "project", project: p.slug });
      track("view_project", { project: p.slug, city: p.city });
    }
  }, [p]);
  useEffect(() => setLb(null), [slug]);
  if (!p) return <NotFound />;

  const loc = projectLocLine(p);
  const heroImg = displayHero(p);
  const gallery = [heroImg, ...(p.gallery || [])].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i);
  const related = relatedProjects(p, 3);
  const highlights = dedupeHighlights(p.highlights, p.amenities);
  const mapSrc =
    "https://www.google.com/maps?q=" + encodeURIComponent(p.name + ", " + loc) + "&output=embed";

  const openLb = (list, i) => setLb({ list, i });
  const navLb = (d) =>
    setLb((cur) => (cur ? { list: cur.list, i: (cur.i + d + cur.list.length) % cur.list.length } : cur));

  const faqs = [];
  faqs.push({
    q: "Where is " + p.name + " located?",
    a: p.name + " is located at " + loc + "." + (p.locationAdvantages[0] ? " " + p.locationAdvantages[0] + "." : ""),
  });
  if (p.config)
    faqs.push({
      q: "What configurations does " + p.name + " offer?",
      a: p.name + " offers " + p.config + ". See the price list section on this page for sizes, or enquire for the full configuration and availability sheet.",
    });
  faqs.push({
    q: "What is the price of " + p.name + "?",
    a: p.startingPrice
      ? p.name + " prices start from " + p.startingPrice.replace(/\*$/, "") + " as published by the developer (indicative; final pricing is confirmed on enquiry). Call " + SITE.phoneDisplay + " for the current price list."
      : p.name + " is priced on request. Call " + SITE.phoneDisplay + " or send an enquiry for the current price list and offers.",
  });
  faqs.push({
    q: "Is " + p.name + " RERA registered?",
    a: p.rera
      ? "Yes — the project RERA number published for " + p.name + " is " + p.rera + ". Please verify the current registration on the state RERA portal before booking."
      : p.reraNote
        ? "No RERA number has been published for " + p.name + " yet — the project page states: " + p.reraNote + ". Please verify registration status on the state RERA portal before booking."
        : p.name + " is an upcoming/coming-soon project and no RERA number has been published for it yet. Please verify registration status on the state RERA portal before booking.",
  });

  const anchors = [
    ["overview", "Overview"],
    ...(highlights.length ? [["highlights", "Highlights"]] : []),
    ...(p.amenities.length ? [["amenities", "Amenities"]] : []),
    ["price-list", "Price List"],
    ["floor-plans", "Floor Plans"],
    ...(gallery.length ? [["gallery", "Gallery"]] : []),
    ["location", "Location"],
    ["enquire", "Enquire"],
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE.url + "/" },
          { "@type": "ListItem", position: 2, name: "Projects", item: SITE.url + "/projects" },
          { "@type": "ListItem", position: 3, name: "Gaurs Projects in " + p.cityName, item: SITE.url + "/projects-in-" + p.city },
          { "@type": "ListItem", position: 4, name: p.name, item: SITE.url + "/projects/" + p.slug },
        ],
      },
      {
        "@type": "Product",
        name: p.name,
        description: p.metaDesc,
        image: gallery.map((g) => SITE.url + g),
        brand: { "@type": "Organization", name: "Gaurs Group" },
        category: p.type,
        ...(p.rera ? { identifier: p.rera } : {}),
      },
      {
        "@type": "Residence",
        name: p.name,
        description: p.metaDesc,
        address: { "@type": "PostalAddress", streetAddress: p.location || undefined, addressLocality: p.cityName, addressRegion: "Uttar Pradesh", addressCountry: "IN" },
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  const title = p.metaTitle || p.name + " — " + loc + " | Gaurs Projects";
  const facts = [
    ...(p.config ? [["grid", p.config, "Configuration"]] : []),
    ["pin", loc, "Location"],
    ["building", p.type, "Project type"],
    ...(p.status ? [["key", p.status, "Status"]] : []),
    ...(p.rera ? [["shield", p.rera, "RERA number"]] : [["shield", p.reraNote || "Coming Soon", "RERA status"]]),
    ["tag", p.startingPrice || "On Request", "Starting price"],
  ];

  return (
    <div className="pdx">
      <div className="wrap">
        <Seo title={title} description={p.metaDesc} path={"projects/" + p.slug} image={heroImg || undefined} jsonLd={jsonLd} />

        <nav className="crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link> <span aria-hidden="true">›</span>
          <Link to="/projects">Projects</Link> <span aria-hidden="true">›</span>
          <Link to={"/projects-in-" + p.city}>{p.cityName}</Link> <span aria-hidden="true">›</span>
          <span aria-current="page">{p.name}</span>
        </nav>

        <section className="pd-hero">
          {heroImg ? <img src={heroImg} alt={p.name + " — " + loc} fetchPriority="high" width="1680" height="720" /> : null}
          <div className="pd-hero-in">
            <div className="offer-badges">
              <span className="offer-badge">{p.type}</span>
              {p.status ? <span className="offer-badge alt">{p.status}</span> : null}
              {p.rera ? <span className="offer-badge alt">RERA: {p.rera}</span> : null}
            </div>
            <h1>{p.name}</h1>
            <p className="pd-loc">
              <AmenIcon name="pin" size={17} /> {loc}
              {p.config ? " · " + p.config : ""}
            </p>
            {p.startingPrice ? <p className="pd-tagline">Starting from {p.startingPrice}</p> : null}
          </div>
        </section>

        <div className="pd-actions">
          <button type="button" className="pd-act gold" onClick={() => openLeadPopup(p.slug, "Price List")}>
            Get price list
          </button>
          <button type="button" className="pd-act" onClick={() => openLeadPopup(p.slug, "Floor Plans")}>
            Get floor plans
          </button>
          <button type="button" className="pd-act" onClick={() => openLeadPopup(p.slug, "Brochure")}>
            Download brochure
          </button>
          <button type="button" className="pd-act" onClick={() => openLeadPopup(p.slug, "Site Visit")}>
            Book a Site Visit
          </button>
          <a
            className="pd-act ghost"
            href={"tel:+" + SITE.phoneIntl}
            data-track="call_click"
            onClick={() => track("call_click", { project: p.slug, where: "pd-actions" })}
          >
            <PhoneIcon size={15} /> {SITE.phoneDisplay}
          </a>
        </div>

        <div className="anchor-nav">
          <nav aria-label="On this page">
            {anchors.map(([id, label]) => (
              <a
                key={id}
                href={"#" + id}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId(id);
                }}
              >
                {label}
              </a>
            ))}
          </nav>
          <a className="anchor-cta" href={"tel:+" + SITE.phoneIntl} onClick={() => track("call_click", { project: p.slug })}>
            <PhoneIcon size={15} /> {SITE.phoneDisplay}
          </a>
        </div>

        <div className="ribbon" aria-label="Quick facts">
          {facts.map(([icon, label, sub], i) => (
            <div className="ribbon-item" key={i}>
              <span className="ric" aria-hidden="true">
                <AmenIcon name={icon} size={20} />
              </span>
              <b>{label}</b>
              <span className="rsub">{sub}</span>
            </div>
          ))}
        </div>

        <div className="detail-grid">
          <div className="detail-main">
            <section id="overview" className="sec-anchor pd-panel">
              <h2 className="pd-h2">Overview</h2>
              <p className="detail-desc">{p.overview}</p>
              {p.rera ? (
                <p className="detail-desc">
                  <b>RERA:</b> {p.rera} — as published for this project; please verify on the state RERA portal
                  before booking.
                </p>
              ) : (
                <p className="detail-desc">
                  <b>RERA:</b> {p.reraNote ? "Status as published: " + p.reraNote + " — no RERA number published yet. " : "No RERA number has been published for this upcoming project yet — "}
                  please verify registration status before booking.
                </p>
              )}
            </section>

            {highlights.length ? (
              <section id="highlights" className="sec-anchor pd-panel">
                <h2 className="pd-h2">Project highlights</h2>
                <ul className="pd-highlights">
                  {highlights.map((h, i) => (
                    <li key={i}>
                      <span className="pd-ic" aria-hidden="true">
                        <AmenIcon name={iconNameFor(h)} size={19} />
                      </span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {p.amenities.length ? (
              <section id="amenities" className="sec-anchor pd-panel">
                <h2 className="pd-h2">Amenities</h2>
                <div className="pd-amen-grid">
                  {p.amenities.map((a, i) => (
                    <div className="pd-amen" key={i}>
                      <span className="pd-ic" aria-hidden="true">
                        <AmenIcon name={iconNameFor(a)} size={21} />
                      </span>
                      <b>{a}</b>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            <section id="price-list" className="sec-anchor pd-panel">
              <h2 className="pd-h2">Price list</h2>
              {p.priceRows.length ? (
                <>
                  <div className="price-wrap">
                    <table className="price">
                      <thead>
                        <tr>
                          {p.priceHeader.map((h, i) => (
                            <th key={i}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {p.priceRows.map((row, i) => (
                          <tr key={i}>
                            {row.map((c, j) => (
                              <td key={j} className={j === row.length - 1 ? "price" : j === 1 ? "type" : undefined}>
                                {j === row.length - 1 ? (
                                  <button type="button" className="price-cell-btn" onClick={() => openLeadPopup(p.slug, "Price List")}>
                                    {c}
                                  </button>
                                ) : (
                                  c
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="fineprint">
                    Prices as published on the project page; “On Request” units are priced on enquiry. Final
                    pricing, payment plans and availability are confirmed by our desk — call {SITE.phoneDisplay}.
                  </p>
                </>
              ) : (
                <>
                  <p className="detail-desc">
                    {p.startingPrice
                      ? "Prices start from " + p.startingPrice + " as published by the developer. The full price list — every configuration, floor and payment plan — is available on request."
                      : "This project is priced on request. The full price list — every configuration, floor and payment plan — is available from our desk."}
                  </p>
                  <div className="pd-cta-row">
                    <button type="button" className="pd-act gold" onClick={() => openLeadPopup(p.slug, "Price List")}>
                      Get price list
                    </button>
                    <a
                      className="pd-act"
                      target="_blank"
                      rel="noopener"
                      href={waLink("Hi, please share the price list for " + p.name + " (" + loc + ").")}
                      data-track="whatsapp_click"
                      onClick={() => track("whatsapp_click", { project: p.slug, where: "price" })}
                    >
                      Ask on WhatsApp
                    </a>
                  </div>
                </>
              )}
            </section>

            <section id="floor-plans" className="sec-anchor pd-panel">
              <h2 className="pd-h2">Floor plans</h2>
              {p.plans.length ? (
                <div className="pd-plan-grid">
                  {p.plans.map((src, i) => (
                    <figure className="pd-plan" key={i}>
                      <button type="button" onClick={() => openLb(p.plans, i)} aria-label={"View floor plan " + (i + 1) + " larger"}>
                        <img src={src} alt={p.name + ", " + loc + " — floor plan " + (i + 1)} loading="lazy" decoding="async" width="900" height="640" />
                      </button>
                      <figcaption>
                        {p.name} — Plan {i + 1}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              ) : (
                <>
                  <p className="detail-desc">
                    Detailed floor plans and the master plan for {p.name} are shared by our desk on request —
                    tell us the configuration you are considering and we will send the matching plans.
                  </p>
                  <div className="pd-cta-row">
                    <button type="button" className="pd-act gold" onClick={() => openLeadPopup(p.slug, "Floor Plans")}>
                      Get floor plans
                    </button>
                    <button type="button" className="pd-act" onClick={() => openLeadPopup(p.slug, "Brochure")}>
                      Download brochure
                    </button>
                  </div>
                </>
              )}
            </section>

            {gallery.length ? (
              <section id="gallery" className="sec-anchor pd-panel">
                <h2 className="pd-h2">Gallery</h2>
                <p className="pd-gal-cap">
                  {p.name} — {loc}
                </p>
                <div className="pd-gallery">
                  {gallery.map((src, i) => (
                    <button
                      type="button"
                      key={i}
                      className={"pd-tile" + (i % 5 === 0 ? " tall" : "")}
                      onClick={() => openLb(gallery, i)}
                      aria-label={"View gallery image " + (i + 1) + " of " + p.name + " larger"}
                    >
                      <img
                        src={src}
                        alt={(p.galleryAlts && p.galleryAlts[i - 1]) || p.name + ", " + loc + " — gallery image " + (i + 1)}
                        loading="lazy"
                        decoding="async"
                        width="900"
                        height="640"
                      />
                    </button>
                  ))}
                </div>
              </section>
            ) : null}

            <section id="location" className="sec-anchor pd-panel">
              <h2 className="pd-h2">Location</h2>
              {p.locationAdvantages.length ? (
                <div className="pd-loc-grid">
                  {p.locationAdvantages.map((l, i) => (
                    <div className="pd-loc-card" key={i}>
                      <span className="pd-ic" aria-hidden="true">
                        <AmenIcon name={iconNameFor(l)} size={19} />
                      </span>
                      <b>{l}</b>
                    </div>
                  ))}
                </div>
              ) : null}
              <div className="pd-map">
                <iframe
                  title={"Map — " + p.name + ", " + loc}
                  src={mapSrc}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
              <p className="fineprint">
                Map shows the project locality — {loc}. Exact plot location is confirmed by our desk on enquiry.
              </p>
            </section>

            <section className="sec-anchor pd-panel" aria-labelledby="faq-h">
              <h2 className="pd-h2" id="faq-h">
                Frequently asked questions
              </h2>
              {faqs.map((f, i) => (
                <details key={i} className="faq-item">
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </section>
          </div>

          <aside className="sticky-side">
            <MiniForm p={p} />
            <div className="facts">
              <h3>Quick facts</h3>
              <dl>
                <div className="row">
                  <dt>Location</dt>
                  <dd>{loc}</dd>
                </div>
                <div className="row">
                  <dt>Type</dt>
                  <dd>{p.type}</dd>
                </div>
                {p.config ? (
                  <div className="row">
                    <dt>Configuration</dt>
                    <dd>{p.config}</dd>
                  </div>
                ) : null}
                {p.status ? (
                  <div className="row">
                    <dt>Status</dt>
                    <dd>{p.status}</dd>
                  </div>
                ) : null}
                <div className="row">
                  <dt>RERA</dt>
                  <dd>{p.rera || p.reraNote || "Coming Soon"}</dd>
                </div>
                <div className="row">
                  <dt>Price</dt>
                  <dd>{p.startingPrice || "On Request"}</dd>
                </div>
              </dl>
              <div className="cta-stack">
                <button type="button" className="btn" onClick={() => openLeadPopup(p.slug, "Price List")}>
                  Get price list
                </button>
                <button type="button" className="btn ghost" onClick={() => openLeadPopup(p.slug, "Brochure")}>
                  Download brochure
                </button>
              </div>
            </div>
          </aside>
        </div>

        {related.length ? (
          <section aria-labelledby="rel-h" style={{ marginTop: 44 }}>
            <div className="sec-head">
              <h2 className="pd-h2" id="rel-h">
                Related projects
              </h2>
              <Link className="sec-link" to={"/projects-in-" + p.city}>
                All Gaurs projects in {p.cityName} →
              </Link>
            </div>
            <div className="grid">
              {related.map((r) => (
                <ProjectCard key={r.slug} p={r} />
              ))}
            </div>
          </section>
        ) : null}

        <section id="enquire" className="sec-anchor" style={{ marginTop: 44 }}>
          <EnquiryForm defaultProject={p.slug} heading={"Enquire about " + p.name} />
        </section>
      </div>

      <Lightbox lb={lb} onClose={() => setLb(null)} onNav={navLb} />
    </div>
  );
}

export { PROJECTS };
