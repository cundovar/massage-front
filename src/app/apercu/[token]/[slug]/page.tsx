import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SectionRenderer } from "@/components/dynamic/SectionRenderer";
import { GrapesPage } from "@/components/grapes/GrapesPage";
import { getPreviewPage } from "@/lib/api";

// Aperçu d'une version du page builder (brouillon ou archive), rendu par le même moteur que le site public.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Aperçu",
  robots: { index: false, follow: false },
};

interface PreviewPageProps {
  params: Promise<{ token: string; slug: string }>;
}

export default async function PreviewPage({ params }: PreviewPageProps) {
  const { token, slug } = await params;
  const page = await getPreviewPage(token, slug);
  if (!page) {
    notFound();
  }

  if (page.html != null) {
    return (
      <main className="page-transition ">
        <GrapesPage html={page.html} css={page.css ?? ""} />
      </main>
    );
  }

  const sections = Object.entries(page.sections)
    .map(([key, section]) => ({
      sectionKey: key,
      type: section.type,
      title: section.title,
      content: section.content,
      sortOrder: section.sortOrder ?? 0,
    }))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <main className="page-transition ">
      <SectionRenderer sections={sections} />
    </main>
  );
}
