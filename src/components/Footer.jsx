import { Link } from "react-router-dom";
import { CITIES, SITE } from "../config.js";
import { PROJECTS, waLink } from "../data/projects.js";
import { LANDINGS } from "../lib/landings.js";
import { openLeadPopup } from "../lib/popup.js";
import { track } from "../lib/tracking.js";
import { PhoneIcon } from "./AmenIcon.jsx";

export default function Footer() {
  return (
    <>
      <footer className="gh-footer">
        <div className="wrap">
          <div className="foot-grid">
            <div>
              <img className="gh-foot-logo" src={SITE.logo} alt="Gaurs — your own world" width="258" height="111" />
              <p className="gh-foot-brand">
                Gaur Project<em>.in</em>
              </p>
              <p style={{ maxWidth: "40ch" }}>
                   for Gaurs Group projects across Noida, Greater Noida,
                Ghaziabad and the Yamuna Expressway — residential, commercial and township
                developments with price lists and site-visit support.
              </p>
            </div>
            <nav aria-label="Quick links">
              <h3>Quick Links</h3>
              <ul>
                <li><Link to="/">› Home</Link></li>
                <li><Link to="/about">› About Us</Link></li>
                <li><Link to="/projects">› Projects ({PROJECTS.length})</Link></li>
                <li><Link to="/blogs">› Blogs</Link></li>
                <li><Link to="/contact">› Contact Us</Link></li>
              </ul>
            </nav>
            <nav aria-label="Explore projects">
              <h3>Explore Projects</h3>
              <ul>
                <li><Link to="/residential-projects">› Residential Projects</Link></li>
                <li><Link to="/commercial-projects">› Commercial Projects</Link></li>
                <li><Link to="/projects?type=Plots">› Plots</Link></li>
                <li><Link to="/2bhk-flats-in-noida">› 2 BHK Flats in Noida</Link></li>
                <li><Link to="/3bhk-flats-in-noida">› 3 BHK Flats in Noida</Link></li>
                <li><Link to="/4bhk-flats-in-noida">› 4 BHK Flats in Noida</Link></li>
                <li><Link to="/5bhk-flats-in-noida">› 5 BHK Flats in Noida</Link></li>
                {LANDINGS.slice(0, 3).map((l) => (
                  <li key={l.slug}><Link to={"/" + l.slug}>› {l.label}</Link></li>
                ))}
              </ul>
            </nav>
            <nav aria-label="Top locations">
              <h3>Top Locations</h3>
              <ul>
                {CITIES.map((c) => (
                  <li key={c.slug}><Link to={"/projects-in-" + c.slug}>› {c.name}</Link></li>
                ))}
                <li><Link to="/projects?loc=Yamuna%20Expressway">› Yamuna Expressway</Link></li>
                <li><Link to="/projects?loc=Greater%20Noida%20West">› Greater Noida West</Link></li>
              </ul>
            </nav>
            <div>
              <h3>Get in Touch</h3>
              <ul>
                <li>
                  <a href={"tel:+" + SITE.phoneIntl} data-track="call_click" onClick={() => track("call_click")}>
                    {SITE.phoneDisplay}
                  </a>
                </li>
                <li>NCR (Noida, Greater Noida, Ghaziabad &amp; Nearby)</li>
              </ul>
              <button type="button" className="gh-foot-enquire" onClick={() => openLeadPopup("", "Footer Enquiry")}>
                Enquire Now →
              </button>
            </div>
          </div>
          <div className="disclaimer">
            <p>
              <b>Disclaimer:</b> — this is not the official Gaurs Group website.
              This website is owned and operated by an <b>  </b> of Gaurs Group and
              is <b>not</b> the official website of Gaurs Group. Project names,
              images and details are shown for information only; images are representative renders and may
              differ from the actual project. Prices and availability change without notice and are
              confirmed on enquiry. RERA numbers, where shown, are as printed in project sources — please
              verify the current registration on the respective state RERA portal (e.g. up-rera.in,
              haryanarera.gov.in) and on the developer’s official website before booking. Projects shown
              without a RERA number are upcoming/coming-soon and may not yet be registered.
            </p>
          </div>
        </div>
        <img className="gh-foot-skyline" src="/images/home-new/footer-skyline.webp" alt="" loading="eager" decoding="sync" />
        <div className="gh-foot-bottom">
          <span>© 2026 gaurproject.in. All Rights Reserved.</span>
          <Link to="/contact">Privacy &amp; Terms</Link>
          <a href="/sitemap.xml">Sitemap</a>
          <a href="/robots.txt">robots.txt</a>
        </div>
      </footer>

      {/* Sticky mobile actions */}
      <div className="action-bar">
        <a className="btn small" href={"tel:+" + SITE.phoneIntl} data-track="call_click" onClick={() => track("call_click")}>
          <PhoneIcon size={15} /> Call
        </a>
        <a
          className="btn small wa"
          target="_blank"
          rel="noopener"
          data-track="whatsapp_click"
          onClick={() => track("whatsapp_click")}
          href={waLink("Hi, I'm interested in a Gaurs Group project.")}
        >
          WhatsApp
        </a>
        <Link className="btn small on-dark" to="/contact">Enquire</Link>
      </div>
    </>
  );
}
