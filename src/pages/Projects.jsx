import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ProjectCard, { SkeletonCards } from "../components/ProjectCard.jsx";
import Seo from "../components/Seo.jsx";
import { CITIES, SITE } from "../config.js";
import { PROJECTS } from "../data/projects.js";
import {
  BHK_OPTIONS,
  LOCATION_BUCKETS,
  STATUS_GROUPS,
  TYPE_GROUPS,
  bhksOf,
  locationBucket,
  matchesStatus,
  typeGroupsOf,
} from "../lib/filters.js";
import { track } from "../lib/tracking.js";

// Filter sidebar (2026-12-10): location buckets, status groups, type
// groups, configuration and a RERA toggle — all derived from the data
// by lib/filters.js. State lives in the URL (loc, status, type, bhk,
// rera, q) so filtered views are shareable; the legacy ?city= and
// ?type= params from the homepage search strip are still understood.
const CITY_TO_BUCKETS = {
  noida: ["Noida"],
  "greater-noida": ["Greater Noida", "Greater Noida West", "Yamuna Expressway"],
  ghaziabad: ["Ghaziabad"],
};

function parseList(params, key) {
  const v = params.get(key);
  return v ? v.split(",").filter(Boolean) : [];
}

export default function Projects() {
  const [params, setParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [sideOpen, setSideOpen] = useState(false);

  const q = params.get("q") || "";
  const legacyCity = params.get("city") || "";
  const locs = params.has("loc")
    ? parseList(params, "loc")
    : legacyCity
      ? CITY_TO_BUCKETS[legacyCity] || []
      : [];
  const statuses = parseList(params, "status");
  const types = parseList(params, "type");
  const bhks = parseList(params, "bhk").map(Number);
  const reraOnly = params.get("rera") === "1";

  useEffect(() => {
    track("page_view", { view: "projects" });
    const t = setTimeout(() => setLoading(false), 350);
    return () => clearTimeout(t);
  }, []);

  const write = (next) => {
    // Any sidebar interaction rewrites the canonical param set and
    // drops the legacy city param (its meaning is folded into loc).
    next.delete("city");
    setParams(next, { replace: true });
  };
  const setQ = (v) => {
    const next = new URLSearchParams(params);
    if (v) next.set("q", v);
    else next.delete("q");
    write(next);
  };
  const toggle = (key, value) => {
    const next = new URLSearchParams(params);
    // For loc, the effective selection includes the legacy ?city=
    // buckets, so toggling from a homepage-search landing keeps the
    // rest of the city selection intact when ?city= is dropped.
    const cur = key === "loc" ? locs.map(String) : parseList(params, key);
    const v = String(value);
    const updated = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v];
    if (updated.length) next.set(key, updated.join(","));
    else next.delete(key);
    write(next);
  };
  const toggleRera = () => {
    const next = new URLSearchParams(params);
    if (reraOnly) next.delete("rera");
    else next.set("rera", "1");
    write(next);
  };
  const clearAll = () => setParams({}, { replace: true });

  const activeCount =
    locs.length + statuses.length + types.length + bhks.length + (reraOnly ? 1 : 0) + (q ? 1 : 0);

  const counts = useMemo(() => {
    const c = { loc: {}, status: {}, type: {}, bhk: {}, rera: 0 };
    for (const p of PROJECTS) {
      c.loc[locationBucket(p)] = (c.loc[locationBucket(p)] || 0) + 1;
      for (const s of STATUS_GROUPS) if (matchesStatus(p, s)) c.status[s] = (c.status[s] || 0) + 1;
      for (const t of typeGroupsOf(p)) c.type[t] = (c.type[t] || 0) + 1;
      for (const b of bhksOf(p)) c.bhk[b] = (c.bhk[b] || 0) + 1;
      if (p.rera) c.rera += 1;
    }
    return c;
  }, []);

  const results = useMemo(() => {
    return PROJECTS.filter((p) => {
      if (locs.length && !locs.includes(locationBucket(p))) return false;
      if (statuses.length && !statuses.some((s) => matchesStatus(p, s))) return false;
      if (types.length && !types.some((t) => typeGroupsOf(p).includes(t))) return false;
      if (bhks.length && !bhks.some((b) => bhksOf(p).has(b))) return false;
      if (reraOnly && !p.rera) return false;
      if (q) {
        const hay = (p.name + " " + p.location + " " + p.cityName + " " + p.config + " " + p.type).toLowerCase();
        if (!hay.includes(q.toLowerCase())) return false;
      }
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, locs.join(","), statuses.join(","), types.join(","), bhks.join(","), reraOnly]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "All Gaurs Group Projects",
    itemListElement: PROJECTS.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.name + " — " + (p.location || p.cityName),
      url: SITE.url + "/projects/" + p.slug,
    })),
  };

  const group = (title, options, selected, key, countFor) => (
    <fieldset className="fgroup">
      <legend>{title}</legend>
      {options.map((opt) => {
        const val = String(opt);
        const n = countFor(opt);
        return (
          <label key={val} className={"fopt" + (n === 0 ? " fopt-zero" : "")}>
            <input
              type="checkbox"
              checked={selected.includes(opt) || selected.includes(val)}
              disabled={n === 0}
              onChange={() => toggle(key, val)}
            />
            <span className="fopt-name">{key === "bhk" ? val + " BHK" : opt}</span>
            <span className="fopt-count">{n}</span>
          </label>
        );
      })}
    </fieldset>
  );

  return (
    <div className="wrap">
      <Seo
        title={"All Gaurs Group Projects (" + PROJECTS.length + ") — Noida, Greater Noida & Ghaziabad"}
        description={
          "Browse all " +
          PROJECTS.length +
          " Gaurs Group projects with prices, floor plans, galleries and RERA details across " +
          CITIES.length +
          " cities. Filter by location, status, type or configuration, or call +91 87997 56026."
        }
        path="projects"
        jsonLd={jsonLd}
      />
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link> <span aria-hidden="true">›</span>
        <span aria-current="page">Projects</span>
      </nav>
      <div className="sec-head" style={{ marginTop: 10 }}>
        <h1 className="sec-title">All Gaurs projects</h1>
      </div>

      <div className="search-row" role="search">
        <label className="hidden" htmlFor="pq">
          Search projects
        </label>
        <input
          id="pq"
          type="search"
          placeholder="Search by project, sector or city…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      <button
        type="button"
        className="filters-toggle"
        aria-expanded={sideOpen}
        onClick={() => setSideOpen((v) => !v)}
      >
        Filters{activeCount ? " (" + activeCount + " active)" : ""} {sideOpen ? "▲" : "▼"}
      </button>

      <div className="projects-layout">
        <aside className={"filter-side" + (sideOpen ? " open" : "")} aria-label="Project filters">
          <div className="filter-side-head">
            <h2>Filters</h2>
            {activeCount > 0 && (
              <button type="button" className="filter-clear" onClick={clearAll}>
                Clear all
              </button>
            )}
          </div>
          {group("Location", LOCATION_BUCKETS, locs, "loc", (b) => counts.loc[b] || 0)}
          {group("Status", STATUS_GROUPS, statuses, "status", (s) => counts.status[s] || 0)}
          {group("Type", TYPE_GROUPS, types, "type", (t) => counts.type[t] || 0)}
          {group("Configuration", BHK_OPTIONS, bhks, "bhk", (b) => counts.bhk[b] || 0)}
          <fieldset className="fgroup">
            <legend>RERA</legend>
            <label className="fopt">
              <input type="checkbox" checked={reraOnly} onChange={toggleRera} />
              <span className="fopt-name">RERA registered only</span>
              <span className="fopt-count">{counts.rera}</span>
            </label>
          </fieldset>
          <p className="filter-note">
            “New Launch” = ongoing projects whose UP RERA registration is dated 2025 or later.
          </p>
        </aside>

        <div className="projects-main">
          <p className="result-count" role="status">
            {results.length} of {PROJECTS.length} projects
            {activeCount > 0 && (
              <>
                {" · "}
                <button type="button" className="filter-clear inline" onClick={clearAll}>
                  Clear all filters
                </button>
              </>
            )}
          </p>
          {loading ? (
            <div className="grid" aria-busy="true">
              <SkeletonCards n={6} />
            </div>
          ) : results.length ? (
            <div className="grid">
              {results.map((p, i) => (
                <ProjectCard key={p.slug} p={p} eager={i < 3} />
              ))}
            </div>
          ) : (
            <div className="empty">
              <h2>No projects match those filters</h2>
              <p>Try removing a filter or two — or ask us on WhatsApp and we’ll suggest options.</p>
              <button type="button" className="btn ghost" onClick={clearAll}>
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
