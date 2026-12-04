import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBundleBySlug } from "@/lib/data/bundles";
import { CollectionDetailClient } from "@/components/collections/CollectionDetailClient";
import { siteConfig } from "@/config/site";

export const dynamic = "force-dynamic";

interface PageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const bundle = await getBundleBySlug(params.slug);
  if (!bundle) return {};

  return {
    title: `${bundle.name} — คอลเลกชัน`,
    description: bundle.description,
    openGraph: {
      title: `${bundle.name} | ${siteConfig.name}`,
      description: bundle.description,
      images: bundle.cover_url ? [{ url: bundle.cover_url, alt: bundle.name }] : undefined,
    },
  };
}

export default async function CollectionDetailPage({ params }: PageProps) {
  const bundle = await getBundleBySlug(params.slug);
  if (!bundle) notFound();

  return <CollectionDetailClient bundle={bundle} />;
}
