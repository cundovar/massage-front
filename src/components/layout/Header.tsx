"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FALLBACK_SETTINGS } from "@/lib/defaultContent";
import { isActivePath, splitBookingItem } from "@/lib/navigation";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { NavLink } from "@/components/layout/NavLink";
import { SiteLogo } from "@/components/layout/SiteLogo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import type { NavItem } from "@/types/navigation";
import type { PublicSettings } from "@/types/settings";

interface HeaderProps {
  initialNavItems?: NavItem[];
  initialSettings?: PublicSettings;
}

const MOBILE_MENU_ID = "mobile-menu";

export function Header({ initialNavItems, initialSettings }: HeaderProps) {
  const pathname = usePathname();
  const [settings, setSettings] = useState<PublicSettings>(initialSettings ?? FALLBACK_SETTINGS);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const { menuItems, bookingItem } = useMemo(() => splitBookingItem(initialNavItems ?? []), [initialNavItems]);

  useEffect(() => {
    let cancelled = false;
    const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

    async function refreshSettings() {
      try {
        const response = await fetch(`${baseUrl}/api/settings`, { cache: "no-store" });
        if (!response.ok) return;
        const data = (await response.json()) as PublicSettings;
        if (!cancelled && data?.general?.siteName) {
          setSettings(data);
        }
      } catch {
        // Keep fallback settings
      }
    }

    void refreshSettings();

    return () => {
      cancelled = true;
    };
  }, []);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  // « transparent » : barre flottante translucide posée sur la bannière. Sinon : barre pleine qui reste en haut.
  const headerClass =
    settings.appearance.headerStyle === "transparent"
      ? "fixed inset-x-0 border-transparent bg-[var(--background-alt)]/75 backdrop-blur-md"
      : "sticky border-[var(--card-border)] bg-[var(--background-alt)]";

  return (
    <>
      <header className={`top-0 z-50 h-[var(--nav-h)] border-b ${headerClass}`}>
        <div className="mx-auto flex h-full max-w-[1440px] items-center gap-3 pr-[13px] pl-6 md:gap-7 md:pr-8 md:pl-10 xl:gap-10 xl:pr-[60px] xl:pl-[84px]">
          <SiteLogo general={settings.general} />

          <nav className="hidden gap-[18px] min-[1101px]:flex xl:gap-7" aria-label="Navigation principale">
            {menuItems.map((item) => (
              <NavLink
                key={item.slug}
                item={item}
                active={!item.isExternal && isActivePath(pathname, item.path)}
                className="site-menu-link"
              />
            ))}
          </nav>

          <div className="flex items-center gap-3 min-[1101px]:gap-6">
            {settings.appearance.showDarkModeToggle ? <ThemeToggle /> : null}

            <span className="hidden min-[1101px]:inline-flex">
              {bookingItem ? (
                <NavLink item={bookingItem} className="site-btn site-btn--gold site-btn--sm" />
              ) : (
                <TransitionLink href="/contact" className="site-btn site-btn--gold site-btn--sm">
                  Réserver
                </TransitionLink>
              )}
            </span>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-controls={MOBILE_MENU_ID}
              aria-expanded={menuOpen}
              aria-label="Ouvrir le menu"
              className="flex h-11 w-11 flex-col items-center justify-center gap-[5px] min-[1101px]:hidden"
            >
              <span className="h-0.5 w-[22px] bg-[var(--text-primary)]" />
              <span className="h-0.5 w-[22px] bg-[var(--text-primary)]" />
              <span className="h-0.5 w-[22px] bg-[var(--text-primary)]" />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu
        id={MOBILE_MENU_ID}
        open={menuOpen}
        onClose={closeMenu}
        pathname={pathname}
        menuItems={menuItems}
        bookingItem={bookingItem}
        settings={settings}
      />
    </>
  );
}
