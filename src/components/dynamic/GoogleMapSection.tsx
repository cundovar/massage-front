"use client";

import { Map as MapIcon } from "lucide-react";
import { EmptyBlockPlaceholder } from "@/components/dynamic/EmptyBlockPlaceholder";
import { RichText } from "@/components/dynamic/RichText";
import { hasRichText, toPlainText } from "@/lib/richText";

interface GoogleMapContent {
  embedUrl?: string;
  title?: string;
}

interface GoogleMapSectionProps {
  content: GoogleMapContent;
}

export function GoogleMapSection({ content }: GoogleMapSectionProps) {
  const embedUrl = content.embedUrl || "";

  if (!embedUrl.trim()) {
    return (
      <EmptyBlockPlaceholder
        icon={MapIcon}
        title="Carte"
        hint="Collez l'URL d'intégration Google Maps (ou Google My Maps) dans la section « Textes » du bloc."
      />
    );
  }

  return (
    <section className="band-base" data-animate="section">
      {hasRichText(content.title) ? (
        <div className="site-container py-10 text-center md:py-14">
          <h2 className="block-title">
            <RichText value={content.title} />
          </h2>
          <span className="gold-rule mx-auto mt-5" aria-hidden="true" />
        </div>
      ) : null}
      {/* Carte pleine largeur, comme la maquette : 240px mobile, 340px au-delà. */}
      <div className="h-[240px] w-full overflow-hidden bg-[var(--background-alt)] md:h-[340px]">
        <iframe
          title={toPlainText(content.title) || "Carte Google Maps"}
          className="h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          src={embedUrl}
        />
      </div>
    </section>
  );
}
