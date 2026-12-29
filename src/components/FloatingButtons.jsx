import { SITE } from "../config.js";
import { waLink } from "../data/projects.js";
import { track } from "../lib/tracking.js";
import { PhoneIcon } from "./AmenIcon.jsx";
import "../styles/floating.css";

// Floating Call + WhatsApp — bottom-right stack (Call above WhatsApp),
// compact pills on desktop, circles on mobile. z-index 90 sits below the
// lead popup (110) and toasts (120); on mobile it clears the sticky
// action bar. Preview 2026-12-28 — not pushed.
export default function FloatingButtons() {
  return (
    <div className="float-actions" aria-label="Quick contact">
      <a
        className="float-btn float-call"
        href={"tel:+" + SITE.phoneIntl}
        aria-label={"Call " + SITE.phoneDisplay}
        data-track="call_click"
        onClick={() => track("call_click", { location: "float" })}
      >
        <PhoneIcon size={20} className="float-icon" />
        <span className="float-label">Call</span>
      </a>
      <a
        className="float-btn float-wa"
        href={waLink("Hi, I'm interested in a Gaurs Group project. Please share details.")}
        target="_blank"
        rel="noopener"
        aria-label={"Chat on WhatsApp " + SITE.phoneDisplay}
        data-track="whatsapp_click"
        onClick={() => track("whatsapp_click", { location: "float" })}
      >
        <svg className="float-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
          <path d="M12.04 2a9.9 9.9 0 0 0-8.4 15.2L2 22l4.9-1.6A10 10 0 1 0 12.04 2Zm5.8 14.1c-.2.7-1.4 1.3-2 1.4-.5.1-1.2.2-3.9-.8-3.3-1.3-5.4-4.7-5.6-4.9-.1-.2-1.3-1.8-1.3-3.4 0-1.6.8-2.4 1.1-2.7.3-.3.7-.4.9-.4h.7c.2 0 .5 0 .8.6l1 2.3c.1.2.1.4 0 .6l-.5.7-.5.6c-.2.2-.3.4-.1.7.2.3.9 1.5 2 2.4 1.4 1.2 2.5 1.6 2.9 1.7.3.2.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.3 1.1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.3Z" />
        </svg>
        <span className="float-label">WhatsApp</span>
      </a>
    </div>
  );
}
