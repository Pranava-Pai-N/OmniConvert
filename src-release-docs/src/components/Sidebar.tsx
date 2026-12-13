import Link from "next/link";
import { DOCS, hrefFor } from "../constants/docs";

export function Sidebar({ current }: { current: string }) {
  const groups = [...new Set(DOCS.map((d) => d.group))];
  return (
    <nav aria-label="Documentation">
      {groups.map((group) => (
        <div key={group} className="group">
          <p>{group}</p>
          <ul>
            {DOCS.filter((d) => d.group === group).map((d) => (
              <li key={d.slug}>
                <Link href={hrefFor(d.slug)} aria-current={d.slug === current ? "page" : undefined}>
                  {d.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
