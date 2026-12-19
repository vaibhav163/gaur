import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { SITE } from "../config.js";
import { PROJECTS, projectBySlug } from "../data/projects.js";
import { cardPhoto } from "../lib/images.js";
import { submitLead, validName, validPhone } from "../lib/lead.js";
import { OPEN_LEAD_EVENT } from "../lib/popup.js";
import { useToast } from "./Toast.jsx";

// Lead-capture popup — appears once per session, ~6 seconds after landing
// on the home page or a city page, and ~25 seconds after landing on a
// project page (project pages have a hero enquiry form, so the popup
// waits and lets that form show first). Submits through the
// same lead pipeline as every other form on the site (EmailJS first,
// WhatsApp fallback), preselecting the project on project pages.
// Design v2 (2026-11-30, per user's reference): project photo header,
// project name as the heading, two-column fields (name / mobile with
// +91 chip, email / message), pre-ticked consent line, rust Submit.
const SEEN_KEY = "leadpop-seen";

function eligible(pathname) {
  if (pathname === "/") return true;
  if (/^\/projects\/[a-z0-9-]+$/.test(pathname)) return true;
  if (/^\/projects-in-[a-z-]+$/.test(pathname)) return true;
  return false;
}

// Projects whose hero is the branded "photo coming soon" graphic — the popup
// skips the photo header for them (the graphic repeats the project name).
const PLACEHOLDER_SLUGS = new Set(["16th-parkview-independent-floor", "32nd-parkview", "7th-parkview", "gaur-aero-mall", "gaur-chrysalis", "gaur-city", "gaur-city-arcade", "gaur-city-center", "gaur-city-galleria", "gaur-city-plaza", "gaur-lakeshore-villas-1st-a-parkview", "gaur-waterfront-plots-1st-b-parkview", "gaur-yamuna-city", "gaur-yamuna-city-krishnvilas", "gyc-galleria-at-gaur-yamuna-city", "lpw", "victorian-villas-6th-parkview"]);

export default function LeadPopup() {
  const { pathname } = useLocation();
  const toast = useToast();
  // Mobile (≤860px) gets the compact popup: photo header, project name,
  // name + mobile only (plus consent and Submit). Email, message and the
  // project dropdown stay desktop-only; the project itself still comes
  // from the page / programmatic opener exactly as on desktop.
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 860px)").matches
  );
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 860px)");
    const onChange = (e) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(true);
  const [project, setProject] = useState("");
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [intent, setIntent] = useState("");
  const [brochureReady, setBrochureReady] = useState("");

  const slugMatch = pathname.match(/^\/projects\/([a-z0-9-]+)$/);
  const urlProject = slugMatch ? projectBySlug(slugMatch[1]) : null;
  const sel = projectBySlug(project);
  const heroImg = sel && !PLACEHOLDER_SLUGS.has(sel.slug) ? cardPhoto(sel) : "";
  const heading = sel ? sel.name : "Gaurs Group Projects";

  useEffect(() => {
    if (!eligible(pathname)) return;
    let seen = false;
    try {
      seen = !!sessionStorage.getItem(SEEN_KEY);
    } catch (e) {}
    if (seen) return;
    const delay = /^\/projects\/[a-z0-9-]+$/.test(pathname) ? 25000 : 6000;
    const t = setTimeout(() => {
      setProject(urlProject ? urlProject.slug : (PROJECTS[0] && PROJECTS[0].slug) || "general");
      setOpen(true);
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch (e) {}
    }, delay);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open ]);

  // Programmatic open — "Get price list" / "Get floor plans" /
  // "Download brochure" buttons anywhere on the site dispatch
  // OPEN_LEAD_EVENT with the project slug and the visitor's intent.
  useEffect(() => {
    const handler = (e) => {
      const { slug, intent: newIntent } = e.detail || {};
      const target = projectBySlug(slug);
      setProject(target ? target.slug : slug || "general");
      setIntent(newIntent || "");
      setBrochureReady("");
      setErrors({});
      setOpen(true);
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch (err) {}
    };
    window.addEventListener(OPEN_LEAD_EVENT, handler);
    return () => window.removeEventListener(OPEN_LEAD_EVENT, handler);
  }, []);

  if (!open) return null;

  async function onSubmit(ev) {
    ev.preventDefault();
    const errs = {};
    if (!validName(name)) errs.name = "Please enter your name.";
    if (!validPhone(phone)) errs.phone = "Enter a valid 10-digit mobile number.";
    if (!isMobile && email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      errs.email = "Enter a valid email address.";
    if (!consent) errs.consent = "Please tick the consent box so we can contact you.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast("Please fix the highlighted fields and try again.", "err");
      return;
    }
    const projectName = (projectBySlug(project) || {}).name || "General enquiry";
    const source =
      pathname === "/" ? "homepage popup" : urlProject ? "project page popup (" + urlProject.name + ")" : "city page popup";
    const bits = ["Enquiry via " + source + "."];
    if (intent) {
      bits.push("Intent: " + intent + " for " + projectName + ".");
      if (!message.trim()) {
        if (intent === "Price List") bits.push("Please share the current price list.");
        else if (intent === "Floor Plans") bits.push("Please share the floor plans.");
        else if (intent === "Brochure") bits.push("Please share the project brochure.");
      }
    }
    if (message.trim()) bits.push(message.trim());
    if (email.trim()) bits.push("Email: " + email.trim());
    bits.push("Consent: Yes — call/SMS/email/WhatsApp.");
    const payload = {
      name: name.trim(),
      phone: phone.trim(),
      project: projectName,
      message: bits.join(" "),
      _subject: "New enquiry (popup) — " + projectName,
      _template: "table",
    };
    setSending(true);
    const sent = await submitLead(payload, project, toast);
    setSending(false);
    if (sent) {
      // Brochure intent: keep the popup open and offer the info-sheet
      // download now that the lead has been captured.
      if (intent === "Brochure" && projectBySlug(project)) setBrochureReady(project);
      else setOpen(false);
    }
  }

  return (
    <div className="leadpop-overlay" onClick={() => setOpen(false)} role="presentation">
      <div className={"leadpop-wrap leadpop-v2" + (isMobile ? " leadpop-compact" : "")}>
        <button type="button" className="leadpop-close" aria-label="Close popup" onClick={() => setOpen(false)}>
          ×
        </button>
        {heroImg && (
          <div className="leadpop-media" aria-hidden="true">
            <img src={heroImg} alt="" />
          </div>
        )}
        {brochureReady ? (
          <div className="leadpop-form leadpop-done" role="dialog" aria-modal="true" aria-label="Brochure ready">
            <h2 className="serif">{heading}</h2>
            <p className="leadpop-sub">
              Thank you — your enquiry is with our desk. Your project info sheet is ready:
            </p>
            <a
              className="leadpop-submit leadpop-download"
              href={"/brochures/" + brochureReady + ".pdf"}
              download
              onClick={(e) => e.stopPropagation()}
            >
              Download brochure (PDF)
            </a>
            <button type="button" className="leadpop-submit leadpop-done-close" onClick={() => setOpen(false)}>
              Done
            </button>
            <p className="fineprint">
              Prefer talking? Call{" "}
              <a href={"tel:+" + SITE.phoneIntl} data-track="call_click">
                {SITE.phoneDisplay}
              </a>
              . No spam, ever.
            </p>
          </div>
        ) : (
        <form
          className="enquiry leadpop-form"
          noValidate
          onSubmit={onSubmit}
          role="dialog"
          aria-modal="true"
          aria-label="Enquire now"
          onClick={(e) => e.stopPropagation()}
        >
          <h2 className="serif">{heading}</h2>
          <p className="leadpop-sub">
            {intent === "Price List"
              ? "Get the current price list for this project — our desk will call you back."
              : intent === "Floor Plans"
                ? "Get the floor plans for this project — our desk will call you back."
                : intent === "Brochure"
                  ? "Tell us where to reach you — the brochure download opens right after."
                  : "Find your dream home today with our expert assistance."}
          </p>
          {!isMobile && (
            <label>
              Project of Interest
              <select name="project" value={project} onChange={(e) => setProject(e.target.value)}>
                {PROJECTS.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.name} — {p.location}
                  </option>
                ))}
                <option value="general">General enquiry — help me choose</option>
              </select>
            </label>
          )}
          <div className="leadpop-grid">
            <label>
              Your Name
              <input
                type="text"
                name="name"
                autoComplete="name"
                placeholder="Your name"
                value={name}
                aria-invalid={String(!!errors.name)}
                onChange={(e) => setName(e.target.value)}
              />
              {errors.name && (
                <span className="field-err" data-err="name">
                  {errors.name}
                </span>
              )}
            </label>
            <label>
              Your Mobile Number
              <span className="leadpop-phone">
                <span className="leadpop-cc">+91</span>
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
              </span>
              {errors.phone && (
                <span className="field-err" data-err="phone">
                  {errors.phone}
                </span>
              )}
            </label>
            {!isMobile && (
              <label>
                Your Email Address
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  aria-invalid={String(!!errors.email)}
                  onChange={(e) => setEmail(e.target.value)}
                />
                {errors.email && (
                  <span className="field-err" data-err="email">
                    {errors.email}
                  </span>
                )}
              </label>
            )}
            {!isMobile && (
              <label>
                Message
                <input
                  type="text"
                  name="message"
                  placeholder="I am interested in…"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </label>
            )}
          </div>
          <label className="leadpop-consent">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>
              I authorize company representatives to Call, SMS, Email or WhatsApp me about its products and offers.
              This consent overrides any registration for DNC/NDNC.
            </span>
          </label>
          {errors.consent && (
            <span className="field-err" data-err="consent">
              {errors.consent}
            </span>
          )}
          <button className="leadpop-submit" type="submit" disabled={sending}>
            {sending ? "Sending…" : "Submit"}
          </button>
          <p className="fineprint">
            Prefer talking? Call{" "}
            <a href={"tel:+" + SITE.phoneIntl} data-track="call_click">
              {SITE.phoneDisplay}
            </a>
            . No spam, ever.
          </p>
        </form>
        )}
      </div>
    </div>
  );
}
