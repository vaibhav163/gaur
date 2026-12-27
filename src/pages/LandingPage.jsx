import { useEffect } from "react";
import { Link } from "react-router-dom";
import EnquiryForm from "../components/EnquiryForm.jsx";
import ProjectCard from "../components/ProjectCard.jsx";
import Seo from "../components/Seo.jsx";
import { SITE } from "../config.js";
import { PROJECTS, waLink } from "../data/projects.js";
import { LANDINGS, landingProjects } from "../lib/landings.js";
import { track } from "../lib/tracking.js";
import NotFound from "./NotFound.jsx";
import BhkLandingPage from "./BhkLandingPage.jsx";

// SEO landing page (new launches by corridor, BHK searches, residential
// / commercial collections). The project list and the intro copy are
// both generated from the live data — see lib/landings.js. A page whose
// filter matches nothing says so and shows clearly-labelled nearby
// matches instead of padding the list.
export default function LandingPage({ slug }) {
  const def = LANDINGS.find((l) => l.slug === slug);
  const list = def ? landingProjects(def) : [];
  const suggestions = def && !list.length && def.suggest ? PROJECTS.filter(def.suggest) : [];
  useEffect(() => {
    if (def) track("page_view", { view: "landing", slug });
  }, [def, slug]);
  if (!def) return <NotFound />;
  if (/^[2-5]bhk-flats$/.test(slug)) return <BhkLandingPage def={def} list={list} />;

  const shown = list.length ? list : suggestions;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE.url + "/" },
          { "@type": "ListItem", position: 2, name: "Projects", item: SITE.url + "/projects" },
          { "@type": "ListItem", position: 3, name: def.h1, item: SITE.url + "/" + def.slug },
        ],
      },
      {
        "@type": "ItemList",
        name: def.h1,
        itemListElement: shown.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: p.name + " — " + (p.location || p.cityName),
          url: SITE.url + "/projects/" + p.slug,
        })),
      },
    ],
  };

  const others = LANDINGS.filter((l) => l.slug !== def.slug);

  return (
    <div className="wrap">
      <Seo title={def.title} description={def.description} path={def.slug} jsonLd={jsonLd} />
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link> <span aria-hidden="true">›</span>
        <Link to="/projects">Projects</Link> <span aria-hidden="true">›</span>
        <span aria-current="page">{def.label}</span>
      </nav>
      <div className="sec-head" style={{ marginTop: 10 }}>
        <h1 className="sec-title">{def.h1}</h1>
        <span className="result-count">
          {list.length} project{list.length === 1 ? "" : "s"}
        </span>
      </div>

      <div className="landing-intro">
        {def.intro(list).map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>

      {list.length ? (
        <div className="grid" style={{ marginTop: 22 }}>
          {list.map((p, i) => (
            <ProjectCard key={p.slug} p={p} eager={i < 3} />
          ))}
        </div>
      ) : (
        <>
          <div className="empty" style={{ marginTop: 22 }}>
            <h2>No matching Gaurs projects right now</h2>
            <p>
              Nothing in the current Gaurs portfolio matches this search exactly. The closest real
              options are below — or ask us on WhatsApp and we’ll confirm what is available.
            </p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
              <Link className="btn" to="/projects">
                Browse all {PROJECTS.length} projects
              </Link>
              <a className="btn" href={"tel:+" + SITE.phoneIntl} data-track="call_click" onClick={() => track("call_click")}>
                Call {SITE.phoneDisplay}
              </a>
              <a
                className="btn"
                href={waLink("Hi, I'm looking for " + def.label + " by Gaurs Group. Please share available options.")}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp us
              </a>
            </div>
          </div>
          {suggestions.length ? (
            <section aria-labelledby="nearby-matches" style={{ marginTop: 34 }}>
              <h2 className="sec-title" id="nearby-matches" style={{ fontSize: "1.4rem" }}>
                {def.suggestHeading}
              </h2>
              <div className="grid" style={{ marginTop: 16 }}>
                {suggestions.map((p, i) => (
                  <ProjectCard key={p.slug} p={p} eager={i < 3} />
                ))}
              </div>
            </section>
          ) : null}
        </>
      )}

      <section aria-labelledby="more-searches" style={{ marginTop: 40 }}>
        <h2 className="sec-title" id="more-searches" style={{ fontSize: "1.4rem" }}>
          More Gaurs project searches
        </h2>
        <div className="chip-row" style={{ marginTop: 12 }}>
          {others.map((l) => (
            <Link key={l.slug} className="chip" to={"/" + l.slug}>
              {l.label}
            </Link>
          ))}
          <Link className="chip" to="/projects-in-noida">
            Projects in Noida
          </Link>
          <Link className="chip" to="/projects-in-greater-noida">
            Projects in Greater Noida
          </Link>
          <Link className="chip" to="/projects-in-ghaziabad">
            Projects in Ghaziabad
          </Link>
        </div>
      </section>

      <div style={{ marginTop: 36 }}>
        <EnquiryForm heading={"Enquire — " + def.label} />
      </div>
    </div>
  );
}
