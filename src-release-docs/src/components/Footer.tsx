import { REPO } from "@/constants/site";
import { cacheLife } from "next/cache";
import Link from "next/link";


async function Year() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export function Footer() {
  return (
    <footer className="footer">
      <p>&copy; <Year /> OmniConvert</p>
      <nav aria-label="Footer">
        <Link href="/download">Download</Link>
        <Link href="/developers">Developers</Link>
        <Link href="/privacy">Privacy</Link>
        <Link href={REPO} target="_blank" rel="noopener noreferrer">GitHub</Link>
        <Link href={`${REPO}/blob/main/CHANGELOG.md`} target="_blank" rel="noopener noreferrer">CHANGELOG</Link>
        <Link href={`${REPO}/issues`} target="_blank" rel="noopener noreferrer">Report an issue</Link>
      </nav>
    </footer>
  );
}
