import type { ReactNode } from "react";
import { RichText } from "@/components/dynamic/RichText";
import { hasRichText } from "@/lib/richText";

interface BenefitColumnProps {
  subtitle?: string;
  title?: string;
  items: string[];
  className?: string;
}

/** Colonne « titre serif + filet doré + liste centrée » (maquette : .two-cols). */
export function BenefitColumn({ subtitle, title, items, className = "" }: BenefitColumnProps) {
  const visibleItems = items.filter((item) => hasRichText(item));

  if (!hasRichText(subtitle) && !hasRichText(title) && visibleItems.length === 0) return null;

  return (
    <div className={`min-w-0 text-center ${className}`}>
      {hasRichText(subtitle) ? (
        <p className="block-eyebrow mb-3">
          <RichText value={subtitle} />
        </p>
      ) : null}
      {hasRichText(title) ? (
        <h3 className="block-card-title">
          <RichText value={title} />
        </h3>
      ) : null}
      <span className="gold-rule mx-auto mt-4" aria-hidden="true" />
      {visibleItems.length > 0 ? (
        <ul className="block-body mt-6 space-y-4 leading-[1.4]">
          {visibleItems.map((item, index) => (
            <li key={`${index}-${item.slice(0, 24)}`}>
              <RichText value={item} />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/** Classe du séparateur vertical entre deux colonnes côte à côte (à poser sur la seconde). */
export const BENEFIT_COLUMN_DIVIDER = "md:border-l md:border-[var(--card-border)]";

interface RoundFeatureProps {
  /** Contenu de la pastille ronde (icône ou signe), décoratif. */
  icon: ReactNode;
  children: ReactNode;
}

/** Pastille ronde à filet doré + libellé en petites capitales (maquette : .features). */
export function RoundFeature({ icon, children }: RoundFeatureProps) {
  return (
    <>
      <span
        aria-hidden="true"
        className="grid h-[72px] w-[72px] flex-none place-items-center rounded-full border border-[var(--primary-start)] font-[family-name:var(--font-heading)] text-[1.625rem] leading-none text-[var(--accent-text)]"
      >
        {icon}
      </span>
      <span className="block-caps text-[var(--text-primary)]">{children}</span>
    </>
  );
}
