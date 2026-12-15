"use client";

import { RichText } from "@/components/dynamic/RichText";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { hasRichText } from "@/lib/richText";
import { formatPrice, type ServicePrice } from "@/lib/servicePrice";

export interface ServiceCardProps {
  category?: string;
  title: string;
  description: string;
  prices: ServicePrice[];
  bookingUrl?: string;
  bookingLinkNewTab?: boolean;
  showBookingButton?: boolean;
  className?: string;
}

export function ServiceCard({
  category,
  title,
  description,
  prices,
  bookingUrl = "/reservation",
  bookingLinkNewTab = false,
  showBookingButton = true,
  className = "",
}: ServiceCardProps) {
  return (
    <article className={`flex flex-col items-center text-center ${className}`}>
      {hasRichText(category) ? (
        <p className="block-eyebrow mb-3">
          <RichText value={category} />
        </p>
      ) : null}

      <h3 className="block-card-title">
        <RichText value={title} />
      </h3>

      <span className="gold-rule my-3" aria-hidden="true" />

      {hasRichText(description) ? (
        <p className="block-body flex-grow">
          <RichText value={description} />
        </p>
      ) : (
        <div className="flex-grow" />
      )}

      {prices.length > 0 ? (
        <ul className="mt-3 space-y-1.5">
          {prices.map((price, index) => (
            <li
              key={`${price.label}-${index}`}
              className="font-[family-name:var(--font-caps)] text-[15px] leading-[1.5] text-[var(--accent-text)]"
            >
              {[price.label, typeof price.price === "number" ? formatPrice(price.price) : null]
                .filter(Boolean)
                .join(" · ")}
              {price.unit ? ` / ${price.unit}` : null}
            </li>
          ))}
        </ul>
      ) : null}

      {showBookingButton ? (
        <TransitionLink
          href={bookingUrl}
          target={bookingLinkNewTab ? "_blank" : undefined}
          rel={bookingLinkNewTab ? "noopener noreferrer" : undefined}
          className="site-btn site-btn--gold-line site-btn--sm mt-6"
        >
          Réserver ce soin
        </TransitionLink>
      ) : null}
    </article>
  );
}
