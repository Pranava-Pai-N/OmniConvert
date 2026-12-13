import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocPage } from "../../components/DocPage";
import { DOCS } from "../../constants/docs";

export const instant = false;

export function generateStaticParams() {
  return DOCS.filter((d) => d.slug).map((d) => ({ slug: d.slug }));
}

async function findDoc(params: Promise<{ slug: string }>) {
  const { slug } = await params;
  return DOCS.find((d) => d.slug === slug);
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const doc = await findDoc(params);
  return { title: doc?.title, description: doc?.summary };
}

export default async function Page({ params }: PageProps<"/[slug]">) {
  const doc = await findDoc(params);
  if (!doc) notFound();
  return <DocPage doc={doc} />;
}
