import Image from "next/image";
import type { ServiceItem } from "@/types";
import { AnimatedSection } from "@/components/ui/AnimatedSection";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { RichText } from "@/components/dynamic/RichText";
import { getImageUrl } from "@/lib/api";
import { hasRichText } from "@/lib/richText";
import type { BlockAppearance } from "@/components/dynamic/BlockAppearanceFrame";
import { getCardGrid, type GridColumnCount } from "@/components/dynamic/responsiveLayout";

interface ImageValueObject {
  path?: string | null;
  url?: string | null;
}

export interface ServicePreviewItem {
  name?: string;
  category?: string;
  description?: string;
  price?: string;
  image?: string | ImageValueObject | null;
  link?: string;
}

export interface ServicesPreviewContent {
  subtitle?: string;
  title?: string;
  buttonText?: string;
  buttonLink?: string;
  items?: ServicePreviewItem[];
  _appearance?: BlockAppearance;
}

interface ServicesPreviewProps {
  services?: ServiceItem[];
  content?: ServicesPreviewContent;
}

export function ServicesPreview({ services = [], content }: ServicesPreviewProps) {
  const subtitle = content?.subtitle ?? "Mes soins";
  const title = content?.title ?? "Une gamme de soins pour votre bien-être";

  // Utiliser les items manuels s'ils existent et ont du contenu, sinon utiliser les services API
  const manualItems = content?.items?.filter((item) => hasRichText(item.name)) || [];
  const useManualItems = manualItems.length > 0;

  // Adapter le nombre de colonnes selon le nombre d'items
  const itemCount = useManualItems ? manualItems.length : services.length;
  const defaultColumns: GridColumnCount = itemCount === 1 ? 1 : itemCount === 2 ? 2 : 3;
  const grid = getCardGrid(content?._appearance?.layout, {
    defaultTablet: defaultColumns,
    defaultDesktop: defaultColumns,
    max: defaultColumns,
  });
  const widestColumns = Math.max(grid.tabletColumns, grid.desktopColumns);
  const gridCols = `${grid.className} ${widestColumns === 1 ? "max-w-md mx-auto" : widestColumns === 2 ? "max-w-3xl mx-auto" : ""}`;

  return (
    <section className="band-soft py-14 md:py-24" data-animate="section">
      <div className="site-container">
        <AnimatedSection>
          {hasRichText(subtitle) ? (
            <p className="block-eyebrow">
              <RichText value={subtitle} />
            </p>
          ) : null}
          {hasRichText(title) ? (
            <h2 data-animate="title" className="block-title mt-3.5 max-w-[720px]">
              <RichText value={title} />
            </h2>
          ) : null}
        </AnimatedSection>

        <div className={`mt-8 grid gap-4 md:mt-14 md:gap-6 ${gridCols}`}>
          {useManualItems
            ? manualItems.map((item, index) => (
                <ServiceCard
                  key={`manual-${index}`}
                  index={index}
                  name={item.name || ""}
                  category={item.category}
                  description={item.description}
                  price={item.price}
                  image={item.image}
                  link={item.link || "/soins"}
                />
              ))
            : services.map((service, index) => {
                const firstPrice = service.prices[0];
                const priceDisplay = firstPrice ? `${firstPrice.price}€` : "Sur devis";

                return (
                  <ServiceCard
                    key={service.id}
                    index={index}
                    name={service.name}
                    category={service.category}
                    description={service.description}
                    price={priceDisplay}
                    image={null}
                    link="/soins"
                  />
                );
              })}
        </div>
      </div>
    </section>
  );
}

interface ServiceCardProps {
  index: number;
  name: string;
  category?: string;
  description?: string;
  price?: string;
  image?: string | ImageValueObject | null;
  link: string;
}

function resolveImageValue(image?: string | ImageValueObject | null): string | null {
  if (!image) return null;
  if (typeof image === "string") return image;
  if (typeof image.path === "string" && image.path.trim().length > 0) return image.path;
  if (typeof image.url === "string" && image.url.trim().length > 0) return image.url;
  return null;
}

function ServiceCard({ index, name, category, description, price, image, link }: ServiceCardProps) {
  const imageUrl = getImageUrl(resolveImageValue(image));

  return (
    <AnimatedSection delay={index * 150}>
      <article>
        {/* Carte photo entièrement cliquable : photo plein cadre, voile sombre en bas, texte clair. */}
        <TransitionLink
          href={link}
          className="group relative flex h-[420px] flex-col justify-between overflow-hidden rounded-[var(--card-radius)] bg-[var(--band-strong)] px-6 pb-[26px] pt-6 text-[var(--on-photo)] md:h-[500px] md:px-8 md:pb-8 md:pt-7"
        >
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover"
            />
          ) : null}
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(180deg,rgba(var(--photo-shade),0.05)_0%,rgba(var(--photo-shade),0.15)_40%,rgba(var(--photo-shade),0.88)_100%)]"
          />

          <span
            aria-hidden="true"
            className="relative font-[family-name:var(--font-heading)] text-2xl font-light leading-[1.15] text-[color-mix(in_srgb,var(--on-photo)_80%,transparent)]"
          >
            {String(index + 1).padStart(2, "0")}
          </span>

          <div className="relative">
            {hasRichText(category) ? (
              <p className="block-eyebrow text-[var(--primary-start)]">
                <RichText value={category} />
              </p>
            ) : null}
            <h3 className="mt-2 font-[family-name:var(--font-heading)] text-[1.875rem] font-light leading-[1.15] md:text-[2.125rem]">
              <RichText value={name} />
            </h3>
            {hasRichText(description) ? (
              <p className="mt-2 line-clamp-2 text-[0.9375rem] leading-[1.6] text-[var(--on-photo-muted)]">
                <RichText value={description} />
              </p>
            ) : null}
            <div className="mt-2 flex items-center justify-between gap-4">
              <span className="text-[0.9375rem] text-[var(--on-photo-muted)]">{price?.trim() ? price : ""}</span>
              <span
                aria-hidden="true"
                className="grid h-11 w-11 flex-none place-items-center rounded-full border border-[color-mix(in_srgb,var(--on-photo)_60%,transparent)] font-[family-name:var(--font-caps)] text-base font-medium transition-colors group-hover:bg-[color-mix(in_srgb,var(--on-photo)_15%,transparent)]"
              >
                →
              </span>
            </div>
          </div>
        </TransitionLink>
      </article>
    </AnimatedSection>
  );
}
