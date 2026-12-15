import Image from "next/image";
import { getImageUrl } from "@/lib/api";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { RichText } from "@/components/dynamic/RichText";
import { hasRichText } from "@/lib/richText";
import type { BlockAppearance } from "@/components/dynamic/BlockAppearanceFrame";
import { getCardGrid } from "@/components/dynamic/responsiveLayout";

interface GenericGalleryContent {
  title?: string;
  images?: string[];
  _appearance?: BlockAppearance;
}

export function GenericGallerySection({ content }: { content: GenericGalleryContent }) {
  const images = content.images ?? [];
  const grid = getCardGrid(content._appearance?.layout, { defaultTablet: 2, defaultDesktop: 3 });

  return (
    <section className="band-base py-14 md:py-24">
      <div className="site-container">
        {hasRichText(content.title) ? (
          <ScrollReveal>
            <h2 className="block-title text-center">
              <RichText value={content.title} />
            </h2>
            <span className="gold-rule mx-auto mb-10 mt-5 md:mb-14" aria-hidden="true" />
          </ScrollReveal>
        ) : null}

        <div className={`grid gap-4 md:gap-6 ${grid.className}`}>
          {images.map((image, index) => {
            const url = getImageUrl(image);
            if (!url) return null;
            return (
              <ScrollReveal key={`gallery-${index}`} delay={index * 0.1}>
                <div className="relative aspect-square overflow-hidden rounded-[var(--card-radius)] bg-[var(--card-bg)]">
                  <Image
                    src={url}
                    alt=""
                    fill
                    className="object-cover"
                  />
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
