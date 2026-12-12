import { useEffect } from "react";
import { Link } from "react-router-dom";
import Seo from "../components/Seo.jsx";
import { SITE } from "../config.js";
import { BLOGS } from "../data/blogs.js";
import { track } from "../lib/tracking.js";

export default function Blogs() {
  useEffect(() => {
    track("page_view", { view: "blogs" });
  }, []);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Gaurs Projects Blog",
    url: SITE.url + "/blogs",
    blogPost: BLOGS.map((b) => ({
      "@type": "BlogPosting",
      headline: b.title,
      url: SITE.url + "/blogs/" + b.slug,
      datePublished: b.date,
      image: SITE.url + b.image,
    })),
  };
  return (
    <div className="wrap">
      <Seo
        title="Blogs — Gaurs Group Project Updates & Guides"
        description="Project updates, launch news and home-buying guides for Gaurs Group projects in Noida, Greater Noida and Ghaziabad. Call +91 87997 56026."
        path="blogs"
        jsonLd={jsonLd}
      />
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">›</span>
        <span aria-current="page">Blogs</span>
      </nav>
      <section className="block" style={{ paddingTop: 18 }} aria-labelledby="blogs-h">
        <div className="sec-head">
          <h1 className="sec-title" id="blogs-h">
            Blogs
          </h1>
          <p>Project updates, launch news and home-buying guides from the channel partner desk.</p>
        </div>
        <div className="blog-grid">
          {BLOGS.map((b) => (
            <article className="blog-card" key={b.slug}>
              <Link to={"/blogs/" + b.slug} className="blog-card-img">
                <img src={b.image} alt={b.imageAlt} loading="lazy" decoding="async" width="1280" height="720" />
              </Link>
              <div className="blog-card-body">
                <p className="blog-meta">
                  {b.category} · {b.dateLabel}
                </p>
                <h2>
                  <Link to={"/blogs/" + b.slug}>{b.title}</Link>
                </h2>
                <p>{b.excerpt}</p>
                <Link className="btn small" to={"/blogs/" + b.slug}>
                  Read more
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
