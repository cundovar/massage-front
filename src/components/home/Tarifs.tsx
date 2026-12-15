import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { ServiceCard } from "@/components/shared/ServiceCard";
import { parsePrice } from "@/lib/servicePrice";
import type { TarifsContent } from "@/types";
import { RichText } from "@/components/dynamic/RichText";
import { hasRichText } from "@/lib/richText";
import { getBlockLayout, getCardGrid, type GridColumnCount } from "@/components/dynamic/responsiveLayout";

interface TarifsProps {
  content: TarifsContent;
  bookingUrl?: string;
}

export function Tarifs({ content, bookingUrl = "/reservation" }: TarifsProps) {
  const hasBookingLinkField = Object.prototype.hasOwnProperty.call(content, "bookingLink");
  const customBookingLink = content.bookingLink?.trim() || "";
  const resolvedBookingUrl = customBookingLink || bookingUrl;
  const showBookingButton = hasBookingLinkField ? customBookingLink.length > 0 : true;
  const bookingLinkNewTab = String(content.bookingLinkNewTab ?? "false") === "true";
  // Une offre sans nom ni description n'est pas affichee.
  const offers = (content.offers ?? []).filter((offer) => hasRichText(offer.title) || hasRichText(offer.description));
  // Grille adaptative : 1, 2 ou 3 colonnes selon le nombre d'offres, ajustable dans « Apparence ».
  const maxColumns: GridColumnCount = offers.length <= 1 ? 1 : offers.length === 2 ? 2 : 3;
  const grid = getCardGrid(getBlockLayout(content), {
    defaultTablet: Math.min(maxColumns, 2) as GridColumnCount,
    defaultDesktop: maxColumns,
    max: maxColumns,
    desktopBreakpoint: "xl",
  });
  const widestColumns = Math.max(grid.tabletColumns, grid.desktopColumns);
  const gridWidth = widestColumns === 1 ? "max-w-xl" : widestColumns === 2 ? "max-w-3xl" : "max-w-6xl";

  return (
    <section id="tarifs" className="band-base py-16 text-center md:py-[90px]" data-animate="section">
      <div className="site-container">
        <ScrollReveal>
          <div className="js-tarifs-header mx-auto max-w-3xl">
            {hasRichText(content.title) ? (
              <h2 data-animate="title" className="block-title">
                <RichText value={content.title} />
              </h2>
            ) : null}
            {hasRichText(content.subtitle) ? (
              <p data-animate="text" className="block-body mt-10 italic md:mt-16">
                <RichText value={content.subtitle} />
              </p>
            ) : null}
            <span className="gold-rule mx-auto mt-3.5" aria-hidden="true" />
          </div>
        </ScrollReveal>

        <div className={`js-offers-grid mx-auto mt-8 grid gap-x-12 gap-y-10 ${gridWidth} ${grid.className}`}>
          {offers.map((offer, index) => (
            <ScrollReveal key={`${index}-${offer.title.slice(0, 24)}`} className="h-full">
              <div className="js-offer-card h-full">
                <ServiceCard
                  title={offer.title}
                  description={offer.description}
                  prices={(offer.prices ?? []).filter((price) => price.trim() !== "").map(parsePrice)}
                  bookingUrl={resolvedBookingUrl}
                  bookingLinkNewTab={bookingLinkNewTab}
                  showBookingButton={showBookingButton}
                  className="h-full"
                />
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
