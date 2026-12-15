import Image from "next/image";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { RichText } from "@/components/dynamic/RichText";
import { getImageUrl } from "@/lib/api";
import { hasRichText } from "@/lib/richText";
import type { ParcoursContent } from "@/types";
import { getBlockLayout, getSplitLayout } from "@/components/dynamic/responsiveLayout";

interface ParcoursSectionProps {
  content: ParcoursContent;
}

export function ParcoursSection({ content }: ParcoursSectionProps) {
  const imageUrl = getImageUrl(content.image);
  // Titre vide = titre par defaut (le titre etait fixe avant d'etre modifiable).
  const title = hasRichText(content.title) ? content.title : "Mon parcours";
  const paragraphs = (content.paragraphs ?? []).filter((paragraph) => hasRichText(paragraph));
  const split = getSplitLayout(getBlockLayout(content), {
    tabletColumns: "md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]",
    desktopColumns: "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]",
    defaultTablet: "two-columns",
    defaultDesktop: "two-columns",
    mediaFirstByDefault: true,
  });

  return (
    <section className="band-base py-10 md:py-16">
      <div className="site-container">
        <ScrollReveal>
          <div className={`grid min-w-0 items-center gap-10 md:gap-16 xl:gap-24 ${split.container}`}>
            {imageUrl ? (
              <div className={`relative h-[420px] overflow-hidden rounded-[var(--card-radius)] md:aspect-[23/27] md:h-auto ${split.media}`}>
                <Image src={imageUrl} alt="Parcours" fill sizes="(max-width: 767px) 100vw, 42vw" className="object-cover" />
              </div>
            ) : null}

            <div className={`min-w-0 ${split.text}`}>
              {hasRichText(title) ? (
                <>
                  <h2 className="block-title break-words">
                    <RichText value={title} />
                  </h2>
                  <span className="gold-rule mt-5" aria-hidden="true" />
                </>
              ) : null}
              {paragraphs.map((paragraph, index) => (
                <p key={`${index}-${paragraph.slice(0, 24)}`} className="block-body mt-5 break-words">
                  <RichText value={paragraph} />
                </p>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
