"use client";

import { useEffect, useRef } from "react";
import { NavLink } from "@/components/layout/NavLink";
import { SiteLogo } from "@/components/layout/SiteLogo";
import { TransitionLink } from "@/components/transitions/TransitionLink";
import { isActivePath } from "@/lib/navigation";
import type { NavItem } from "@/types/navigation";
import type { PublicSettings } from "@/types/settings";

interface MobileMenuProps {
  id: string;
  open: boolean;
  onClose: () => void;
  pathname: string | null;
  menuItems: NavItem[];
  bookingItem: NavItem | null;
  settings: PublicSettings;
}

/** Menu plein écran ouvert par le bouton « burger » de l'en-tête (téléphone et tablette). */
export function MobileMenu({ id, open, onClose, pathname, menuItems, bookingItem, settings }: MobileMenuProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const { street, city } = settings.contact.address;
  const info = [settings.contact.phone, [street, city].filter(Boolean).join(", ")].filter(Boolean).join(" · ");

  return (
    <div
      id={id}
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      className={`fixed inset-0 z-[60] overflow-y-auto bg-[var(--background)] transition-[transform,visibility] duration-300 ease-out min-[1101px]:hidden ${
        open ? "visible translate-x-0" : "invisible translate-x-full"
      }`}
    >
      <div className="flex h-16 items-center justify-between border-b border-[var(--card-border)] pr-4 pl-6">
        <SiteLogo general={settings.general} onClick={onClose} />
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Fermer le menu"
          className="flex h-11 w-11 items-center justify-center text-4xl leading-none font-light text-[var(--text-primary)]"
        >
          ×
        </button>
      </div>

      <nav className="grid gap-7 pt-[52px] text-center" aria-label="Navigation mobile">
        {menuItems.map((item) => (
          <NavLink
            key={item.slug}
            item={item}
            onClick={onClose}
            active={!item.isExternal && isActivePath(pathname, item.path)}
            className="font-[family-name:var(--font-heading)] text-3xl leading-[1.2] font-light text-[var(--text-primary)] aria-[current=page]:text-[var(--accent-text)]"
          />
        ))}
      </nav>

      <span className="gold-rule mx-auto mt-[58px]" aria-hidden="true" />

      <div className="grid gap-10 px-6 pt-[70px] pb-10 text-center">
        {bookingItem ? (
          <NavLink item={bookingItem} onClick={onClose} className="site-btn site-btn--gold" />
        ) : (
          <TransitionLink href="/contact" onClick={onClose} className="site-btn site-btn--gold">
            Réserver
          </TransitionLink>
        )}
        {info ? <p className="text-sm leading-[1.4] text-[var(--text-secondary)]">{info}</p> : null}
      </div>
    </div>
  );
}
