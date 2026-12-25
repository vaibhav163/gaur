import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { SITE } from "../config.js";
import { PROJECTS, projectBySlug } from "../data/projects.js";
import { cardPhoto } from "../lib/images.js";
import { submitLead, validName, validPhone } from "../lib/lead.js";
import { OPEN_LEAD_EVENT } from "../lib/popup.js";
import { LANDINGS } from "../lib/landings.js";
import { useToast } from "./Toast.jsx";

// Minimalist lead popup (Arihant-style, user's order 2026-12-19):
// photo header + Project + Name + Mobile + one button. Appears once
// per session, ~6s on home/city pages, ~25s on project pages (hero
// form shows first). Project preselected on project pages, selectable
// elsewhere; project name goes in the enquiry email subject/body.
const SEEN_KEY = "leadpop-seen";

function eligible(pathname) {
  if (pathname === "/") return true;
  if (/^\/projects\/[a-z0-9-]+$/.test(pathname)) return true;
  if (/^\/projects-in-[a-z-]+$/.test(pathname)) return true;
  if (LANDINGS.some((l) => pathname === "/" + l.slug)) return true;
  return false;
}

export default function LeadPopup() {
  const { pathname } = useLocation();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [project, setProject] = useState("");
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [intent, setIntent] = useState("");
  const [brochureReady, setBrochureReady] = useState("");

  const slugMatch = pathname.match(/^\/projects\/([a-z0-9-]+)$/);
  const urlProject = slugMatch ? projectBySlug(slugMatch[1]) : null;
  const sel = projectBySlug(project);
  const heroImg = sel ? cardPhoto(sel) : "";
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
  }, [open]);

  // Programmatic open — "Get price list" / floor-plan preview /
  // "Download brochure" buttons dispatch OPEN_LEAD_EVENT with the
  // project slug and the visitor's intent.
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
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast("Please fix the highlighted fields and try again.", "err");
      return;
    }
    const projectName = (projectBySlug(project) || {}).name || "General enquiry";
    const source =
      pathname === "/" ? "homepage popup" : urlProject ? "project page popup (" + urlProject.name + ")" : "city page popup";
    const bits = ["Enquiry via " + source + ".", "Project: " + projectName + "."];
    if (intent) {
      bits.push("Intent: " + intent + " for " + projectName + ".");
      if (intent === "Price List") bits.push("Please share the current price list.");
      else if (intent === "Floor Plans") bits.push("Please share the floor plans.");
      else if (intent === "Brochure") bits.push("Please share the project brochure.");
      else if (intent === "Site Visit") bits.push("Please book a site visit.");
      else if (intent === "Location") bits.push("Please share the exact project location and directions.");
    }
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
      if (intent === "Brochure" && projectBySlug(project)) setBrochureReady(project);
      else setOpen(false);
    }
  }

  const sub =
    intent === "Floor Plans"
      ? "Share your details — we'll send the floor plans of " + heading + "."
      : intent === "Price List"
        ? "Share your details — we'll send the price list of " + heading + "."
        : intent === "Brochure"
          ? "Share your details — the brochure opens right after."
          : "Get price, floor plans and site-visit details.";

  return (
    <div className="leadpop-overlay" onClick={() => setOpen(false)} role="presentation">
      <div className="leadpop-wrap leadpop-min">
        <button type="button" className="leadpop-close" aria-label="Close popup" onClick={() => setOpen(false)}>
          ×
        </button>
        {heroImg && (
          <div className="leadpop-media" aria-hidden="true">
            <img src={heroImg} alt="" />
          </div>
        )}
        {brochureReady ? (
          <div className="leadpop-form leadpop-done" role="dialog" aria-modal="true" aria-label="Brochure ready"
            onClick={(e) => e.stopPropagation()}>
            <h2 className="serif">{heading}</h2>
            <p className="leadpop-sub">Thank you — your project info sheet is ready:</p>
            <a className="leadpop-submit leadpop-download" href={"/brochures/" + brochureReady + ".pdf"} download>
              Download brochure (PDF)
            </a>
            <button type="button" className="leadpop-submit leadpop-done-close" onClick={() => setOpen(false)}>
              Done
            </button>
          </div>
        ) : (
          <form className="enquiry leadpop-form" noValidate onSubmit={onSubmit} role="dialog"
            aria-modal="true" aria-label="Enquire now" onClick={(e) => e.stopPropagation()}>
            <h2 className="serif">{heading}</h2>
            <p className="leadpop-sub">{sub}</p>
            <label>
              Project
              <select name="project" value={project} onChange={(e) => setProject(e.target.value)}>
                {PROJECTS.map((p) => (
                  <option key={p.slug} value={p.slug}>{p.name}</option>
                ))}
                <option value="general">General enquiry — help me choose</option>
              </select>
            </label>
            <label>
              Your Name
              <input type="text" name="name" autoComplete="name" placeholder="Your name" value={name}
                aria-invalid={String(!!errors.name)} onChange={(e) => setName(e.target.value)} />
              {errors.name && <span className="field-err" data-err="name">{errors.name}</span>}
            </label>
            <label>
              Mobile Number
              <span className="leadpop-phone">
                <span className="leadpop-cc">+91</span>
                <input type="tel" name="phone" autoComplete="tel" inputMode="tel"
                  placeholder="10-digit mobile number" value={phone}
                  aria-invalid={String(!!errors.phone)} onChange={(e) => setPhone(e.target.value)} />
              </span>
              {errors.phone && <span className="field-err" data-err="phone">{errors.phone}</span>}
            </label>
            <button className="leadpop-submit" type="submit" disabled={sending}>
              {sending ? "Sending…" : intent === "Floor Plans" ? "Send Me Floor Plans" : intent === "Location" ? "Send Location Details" : "Request Callback"}
            </button>
            <p className="fineprint">
              Prefer talking? Call{" "}
              <a href={"tel:+" + SITE.phoneIntl} data-track="call_click">{SITE.phoneDisplay}</a>. No spam, ever.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
