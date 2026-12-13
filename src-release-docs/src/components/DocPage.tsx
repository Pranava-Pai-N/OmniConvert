import Link from "next/link";
import { DOCS, hrefFor } from "../constants/docs";
import type { DocDetails } from "../types/docs"
import { Footer } from "./Footer";
import { Sidebar } from "./Sidebar";

export function DocPage({ doc }: { doc: DocDetails }) {
  const index = DOCS.indexOf(doc);
  const previous = DOCS[index - 1];
  const next = DOCS[index + 1];

  return (
    <div className="layout">
      <aside className="sidebar">
        <Sidebar current={doc.slug} />
      </aside>
      <details className="mobile-menu" key={doc.slug}>
        <summary>Menu</summary>
        <Sidebar current={doc.slug} />
      </details>

      <main>
        <p className="breadcrumbs">{doc.group} / {doc.title}</p>
        <h1>{doc.title}</h1>
        <p className="lead">{doc.summary}</p>

        {doc.sections.map((s) => (
          <section key={s.id} id={s.id}>
            <h2>{s.title}</h2>
            {s.body}
          </section>
        ))}

        <div className="pager">
          {previous && (
            <Link href={hrefFor(previous.slug)}>
              <span>Previous</span>
              {previous.title}
            </Link>
          )}
          {next && (
            <Link href={hrefFor(next.slug)} className="next">
              <span>Next</span>
              {next.title}
            </Link>
          )}
        </div>

        <Footer />
      </main>

      <aside className="toc">
        <p>On this page</p>
        <ul>
          {doc.sections.map((s) => (
            <li key={s.id}><a href={`#${s.id}`}>{s.title}</a></li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
