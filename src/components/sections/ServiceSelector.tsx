"use client";

import { useEffect, useMemo, useState } from "react";
import type { TarifsContent } from "@/types";
import { RichText } from "@/components/dynamic/RichText";
import { hasRichText, toPlainText } from "@/lib/richText";

interface ServiceSelectorProps {
  content: TarifsContent;
}

export function ServiceSelector({ content }: ServiceSelectorProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const offers = useMemo(() => (content.offers ?? []).filter((offer) => hasRichText(offer.title)), [content.offers]);
  const activeOffer = offers[activeIndex] ?? offers[0];

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace("#", "").toLowerCase();
      if (!hash) return;
      const index = offers.findIndex((offer) =>
        toPlainText(offer.title).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").includes(hash),
      );
      if (index >= 0) {
        setActiveIndex(index);
      }
    };

    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [offers]);

  return (
    <section className="band-base py-14 md:py-24" id="soins">
      <div className="site-container">
        <div className="mb-10 md:mb-14">
          {hasRichText(content.title) ? (
            <h2 className="block-title">
              <RichText value={content.title} />
            </h2>
          ) : null}
          <span className="gold-rule mt-4" aria-hidden="true" />
          {hasRichText(content.subtitle) ? (
            <p className="block-body mt-4 max-w-[640px]">
              <RichText value={content.subtitle} />
            </p>
          ) : null}
        </div>

        <div className="grid gap-6 md:grid-cols-[240px_1fr] md:gap-10 lg:grid-cols-[260px_1fr]">
          <aside className="w-full flex-shrink-0 border-b border-[var(--card-border)] pb-4 md:w-60 md:border-b-0 md:border-r md:pb-0 md:pr-6 lg:w-64">
            <div className="scrollbar-hide flex gap-2 overflow-x-auto whitespace-nowrap p-1 md:flex-col md:overflow-visible md:whitespace-normal md:p-0">
              {offers.map((offer, index) => {
                const isActive = index === activeIndex;
                return (
                  <button
                    key={`${index}-${offer.title.slice(0, 24)}`}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveIndex(index)}
                    className={`block-caps inline-flex min-h-[44px] w-auto flex-none items-center rounded-full border px-5 py-2 text-left md:w-full ${
                      isActive
                        ? "border-[var(--primary-start)] text-[var(--accent-text)]"
                        : "border-[var(--card-border)] text-[var(--text-secondary)] hover:border-[var(--primary-start)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <RichText value={offer.title} />
                  </button>
                );
              })}
            </div>
          </aside>

          <div className="band-card rounded-[var(--card-radius)] p-7 md:p-10">
            <h3 className="block-card-title">
              <RichText value={activeOffer?.title} />
            </h3>
            <span className="gold-rule mt-4" aria-hidden="true" />
            {hasRichText(activeOffer?.description) ? (
              <p className="block-body mt-4">
                <RichText value={activeOffer?.description} />
              </p>
            ) : null}
            <div className="mt-6 space-y-2">
              {(activeOffer?.prices ?? []).filter((price) => price.trim() !== "").map((price, index) => (
                <p
                  key={`${index}-${price}`}
                  className="font-[family-name:var(--font-caps)] text-[0.9375rem] leading-[1.4] text-[var(--accent-text)]"
                >
                  {price}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
