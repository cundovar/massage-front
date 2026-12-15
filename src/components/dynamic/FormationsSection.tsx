import Image from "next/image";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { RichText } from "@/components/dynamic/RichText";
import { getImageUrl } from "@/lib/api";
import { hasRichText } from "@/lib/richText";
import type { FormationsContent } from "@/types";

interface FormationsSectionProps {
  content: FormationsContent;
}

export function FormationsSection({ content }: FormationsSectionProps) {
  const images = content.images ?? [];
  // Titre vide = titre par defaut (le titre etait fixe avant d'etre modifiable).
  const title = hasRichText(content.title) ? content.title : "Formations";
  const items = (content.items ?? []).filter((item) => hasRichText(item.title) || item.year?.trim());

  return (
    <section className="band-card py-14 md:py-24">
      <div className="site-container">
        <ScrollReveal>
          <div className="min-w-0 text-center">
            {hasRichText(title) ? (
              <h2 className="block-title break-words">
                <RichText value={title} />
              </h2>
            ) : null}

            {images.length > 0 ? (
              <div className="mt-8 flex flex-wrap justify-center gap-6">
                {images.map((img, index) => {
                  const url = getImageUrl(img);
                  if (!url) {
                    return null;
                  }

                  return (
                    <div key={`${img}-${index}`} className="relative h-20 w-20">
                      <Image src={url} alt={`Certification ${index + 1}`} fill sizes="80px" className="object-contain" />
                    </div>
                  );
                })}
              </div>
            ) : null}

            {items.length > 0 ? (
              <ul className="mt-10 grid gap-y-10 md:mt-12 md:grid-cols-2 md:gap-y-12 lg:grid-cols-4">
                {items.map((item, index) => (
                  <li key={`${item.year}-${index}`} className="min-w-0">
                    <p className="min-h-[2.1rem] font-[family-name:var(--font-heading)] text-[1.75rem] font-normal leading-[1.2] text-[var(--accent-text)]">
                      {item.year?.trim() ? item.year : null}
                    </p>
                    {/* Pastille dorée posée sur un filet qui relie les colonnes. */}
                    <div className="relative mt-4 flex justify-center" aria-hidden="true">
                      <span className="absolute inset-x-0 top-1/2 hidden h-px bg-[var(--card-border)] md:block" />
                      <span className="relative h-3.5 w-3.5 rounded-full bg-[var(--primary-start)]" />
                    </div>
                    <p className="mx-auto mt-5 max-w-[270px] break-words px-3 font-normal leading-[1.4] text-[var(--text-primary)]">
                      <RichText value={item.title} />
                    </p>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
