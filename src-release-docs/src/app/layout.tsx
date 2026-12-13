import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { Search } from "../components/Search";
import { DOCS, hrefFor } from "../constants/docs";
import "./globals.css";
import { REPO } from "@/constants/site";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Documentation | OmniConvert", template: "%s | OmniConvert" },
  description: "Download OmniConvert and learn how to convert images, data and text files on your own computer.",
};

const SEARCH_ENTRIES = DOCS.flatMap((d) => [
  { href: hrefFor(d.slug), title: d.title, page: d.group },
  ...d.sections.map((s) => ({ href: `${hrefFor(d.slug)}#${s.id}`, title: s.title, page: d.title })),
]);

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <header className="header">
          <Link href="/" className="brand">
            <Image src="/logo.png" alt="" width={28} height={28} priority />
            OmniConvert
            <span>Docs</span>
          </Link>
          <Search entries={SEARCH_ENTRIES} />
          <Link
            href={REPO}
            className="icon-link"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="OmniConvert on GitHub"
            title="GitHub"
          >
            <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
            </svg>
          </Link>
          <Link href="/download" className="button">Download</Link>
        </header>
        {children}
      </body>
    </html>
  );
}
