import { RichText } from "@/components/dynamic/RichText";
import { hasRichText } from "@/lib/richText";
import type { BlockAppearance } from "@/components/dynamic/BlockAppearanceFrame";
import { getCardGrid } from "@/components/dynamic/responsiveLayout";

export interface GoogleReviewItem {
  name?: string;
  rating?: number | string;
  text?: string;
  date?: string;
}

export interface GoogleReviewsContent {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  averageRating?: number | string;
  totalReviews?: number | string;
  googleUrl?: string;
  buttonText?: string;
  reviews?: GoogleReviewItem[];
  _appearance?: BlockAppearance;
}

function normalizeRating(value: number | string | undefined, fallback = 5): number {
  const rating = Number(value ?? fallback);
  return Number.isFinite(rating) ? Math.min(5, Math.max(0, rating)) : fallback;
}

/** Étoiles en caractères dorés (pleines puis vides), lues comme une seule image par les lecteurs d'écran. */
function Stars({ rating, label, className = "" }: { rating: number; label: string; className?: string }) {
  const filled = Math.round(rating);
  return (
    <span
      role="img"
      aria-label={label}
      className={`font-[family-name:var(--font-caps)] text-sm font-medium leading-none tracking-[4px] text-[var(--accent-text)] ${className}`}
    >
      {"★".repeat(filled)}
      {"☆".repeat(5 - filled)}
    </span>
  );
}

export function GoogleReviewsSection({ content }: { content: GoogleReviewsContent }) {
  const averageRating = normalizeRating(content.averageRating, 5);
  // Un avis sans texte n'est pas affiche aux visiteurs.
  const reviews = (Array.isArray(content.reviews) ? content.reviews : []).filter((review) => hasRichText(review.text));
  const eyebrow = content.eyebrow ?? "Avis Google";
  const title = content.title ?? "Elles partagent leur expérience";
  const reviewGrid = getCardGrid(content._appearance?.layout, { defaultTablet: 3, defaultDesktop: 3 });

  return (
    <section className="band-soft py-16 text-center md:py-24">
      <div className="site-container">
        {hasRichText(eyebrow) ? (
          <p className="block-eyebrow">
            <RichText value={eyebrow} />
          </p>
        ) : null}
        {hasRichText(title) ? (
          <h2 className="block-title mx-auto mt-3.5 max-w-[820px]">
            <RichText value={title} />
          </h2>
        ) : null}
        {hasRichText(content.subtitle) ? (
          <p className="block-body mx-auto mt-4 max-w-[640px]">
            <RichText value={content.subtitle} />
          </p>
        ) : null}

        <p className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 font-[family-name:var(--font-caps)] text-[0.8125rem] font-medium uppercase leading-[1.2] tracking-[2px] text-[var(--accent-text)]">
          <Stars rating={averageRating} label={`Note moyenne ${averageRating.toFixed(1)} sur 5`} />
          <span>
            {averageRating.toFixed(1)} · {content.totalReviews ? `${content.totalReviews} avis sur Google` : "Avis publiés sur Google"}
          </span>
        </p>

        {reviews.length > 0 ? (
          <div className={`mt-8 grid gap-4 text-left md:mt-12 md:gap-[30px] ${reviewGrid.className}`}>
            {reviews.map((review, index) => {
              const rating = normalizeRating(review.rating);
              return (
                <article
                  key={`${review.name || "avis"}-${index}`}
                  className="band-card flex flex-col rounded-[var(--card-radius)] px-6 py-7 md:px-8 md:pb-8 md:pt-9"
                >
                  <Stars rating={rating} label={`${rating} étoiles sur 5`} />
                  <blockquote className="block-quote mt-4 flex-1 text-[1.3125rem]">
                    <RichText value={review.text} />
                  </blockquote>
                  <footer className="mt-5">
                    <p className="block-caps tracking-[3px] text-[var(--text-primary)]">{review.name || "Cliente Google"}</p>
                    {review.date ? <p className="mt-1 text-[0.8125rem] leading-[1.4] text-[var(--text-secondary)]">{review.date}</p> : null}
                  </footer>
                </article>
              );
            })}
          </div>
        ) : null}

        {content.googleUrl ? (
          <a
            href={content.googleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="site-btn site-btn--sage-line mt-9 w-full md:mt-14 md:w-auto"
          >
            {content.buttonText || "Voir tous les avis Google"}
          </a>
        ) : null}
      </div>
    </section>
  );
}
