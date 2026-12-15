"use client";

import { getImageUrl } from "@/lib/api";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import type { PublicSettings } from "@/types/settings";

interface SiteLogoProps {
  general: PublicSettings["general"];
  onClick?: () => void;
}

/** Logo de l'en-tête et du menu mobile : image éventuelle + nom du site en serif. */
export function SiteLogo({ general, onClick }: SiteLogoProps) {
  const siteName = general.siteName || "Hélène";

  return (
    <TransitionLink
      href="/"
      onClick={onClick}
      aria-label={`${siteName}, retour à l'accueil`}
      className="mr-auto flex min-w-0 items-center gap-3 text-[var(--text-primary)]"
    >
      {general.logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={getImageUrl(general.logo) ?? general.logo} alt="" className="h-9 w-auto rounded-sm" />
      ) : null}
      <span className="truncate font-[family-name:var(--font-heading)] text-[22px] leading-[1.2] font-medium md:text-2xl">
        {siteName}
      </span>
    </TransitionLink>
  );
}
