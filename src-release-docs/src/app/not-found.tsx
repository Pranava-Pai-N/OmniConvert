import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "../components/Footer";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="layout not-found">
      <main>
        <div className="not-found-body">
          <h1>Page not found</h1>
          <p className="lead">This page does not exist or has moved. Check the address, or search with the bar above.</p>
          <p className="not-found-actions">
            <Link href="/" className="button">Go to the documentation</Link>
            <Link href="/download">Download OmniConvert</Link>
          </p>
        </div>
        <Footer />
      </main>
    </div>
  );
}
