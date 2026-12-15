import Image from "next/image";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { getImageUrl } from "@/lib/api";
import type { PresentationContent } from "@/lib/api";
import { hasRichText } from "@/lib/richText";
import { RichText } from "@/components/dynamic/RichText";
import { getBlockLayout, getSplitLayout } from "@/components/dynamic/responsiveLayout";

interface PresentationProps {
  content: PresentationContent;
}

export function Presentation({ content }: PresentationProps) {
  const imageUrl = getImageUrl(content.image);
  const title = content.title ?? "Presentation";
  const paragraphs = (content.paragraphs ?? []).filter((paragraph) => hasRichText(paragraph));
  const split = getSplitLayout(getBlockLayout(content), {
    tabletColumns: "md:grid-cols-[3fr_2fr]",
    desktopColumns: "lg:grid-cols-[minmax(0,1fr)_minmax(0,480px)]",
    defaultTablet: "two-columns",
    defaultDesktop: "two-columns",
    mediaFirstByDefault: false,
  });

  return (
    <section id="bienvenue" className="band-base py-14 md:py-[110px]">
      <div className={`site-container grid items-start gap-16 lg:gap-[100px] ${split.container}`}>
        <ScrollReveal className={`min-w-0 ${split.text}`}>
          <div className="js-section-left md:pt-7">
            {hasRichText(title) ? (
              <h2 className="block-title">
                <RichText value={title} />
              </h2>
            ) : null}
            <div className="mt-6 space-y-[18px]">
              {paragraphs.map((paragraph, index) => (
                <p key={`${index}-${paragraph.slice(0, 24)}`} className={index === 0 ? "block-lead" : "block-body"}>
                  <RichText value={paragraph} />
                </p>
              ))}
            </div>
            {hasRichText(content.quote) ? (
              <blockquote className="block-quote band-card mt-8 border-l-2 border-[var(--primary-start)] px-[22px] py-[22px] md:px-8 md:py-7">
                <RichText value={content.quote} />
              </blockquote>
            ) : null}
          </div>
        </ScrollReveal>

        <ScrollReveal className={`min-w-0 ${split.media}`}>
          <div className="js-section-right portrait-frame mx-auto aspect-[4/5] w-[calc(100%-14px)] max-w-[480px] md:w-full">
            <div className="relative h-full w-full overflow-hidden rounded-[2px]">
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt="Presentation"
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 480px"
                />
              ) : (
                <div className="band-soft absolute inset-0" />
              )}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
