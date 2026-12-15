import Image from "next/image";
import { getBlockLayout, getSplitLayout } from "@/components/dynamic/responsiveLayout";
import { RichText } from "@/components/dynamic/RichText";
import { getImageUrl } from "@/lib/api";
import { hasRichText } from "@/lib/richText";

interface TextSectionProps {
  content: {
    title?: string;
    paragraphs?: string[];
    image?: string | null;
  };
}

export function TextSection({ content }: TextSectionProps) {
  const imageUrl = content.image ? getImageUrl(content.image) : null;
  const paragraphs = (content.paragraphs ?? []).filter((paragraph) => hasRichText(paragraph));
  const split = getSplitLayout(getBlockLayout(content), {
    tabletColumns: "md:grid-cols-2",
    desktopColumns: "lg:grid-cols-2",
    defaultTablet: "two-columns",
    defaultDesktop: "two-columns",
    mediaFirstByDefault: true,
  });

  // Avec photo : bloc « soin » de la maquette (photo + texte sur bande carte). Sans photo : texte centré étroit.
  return (
    <section className={`${imageUrl ? "band-card" : "band-base"} py-14 md:py-20`}>
      <div className={`site-container ${imageUrl ? `grid items-center gap-8 lg:gap-20 ${split.container}` : "max-w-[calc(800px+2*var(--gutter))] text-center"}`}>
        {imageUrl ? (
          <div className={`relative aspect-[4/3] overflow-hidden rounded-[var(--card-radius)] ${split.media}`}>
            <Image src={imageUrl} alt="" fill className="object-cover" sizes="(max-width: 768px) 100vw, 560px" />
          </div>
        ) : null}
        <div className={imageUrl ? split.text : ""}>
          {hasRichText(content.title) ? (
            <>
              <h2 className="block-title">
                <RichText value={content.title} />
              </h2>
              <span className={`gold-rule mt-4 ${imageUrl ? "" : "mx-auto"}`} aria-hidden="true" />
            </>
          ) : null}
          {paragraphs.length > 0 ? (
            <div className="block-body mt-4 space-y-4">
              {paragraphs.map((paragraph, index) => (
                <p key={`${index}-${paragraph.slice(0, 24)}`}>
                  <RichText value={paragraph} />
                </p>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
