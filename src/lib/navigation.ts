import type { NavItem } from "@/types/navigation";

/** Vrai si `path` est la page courante ou l'une de ses pages parentes. */
export function isActivePath(pathname: string | null | undefined, path: string): boolean {
  if (!pathname) return false;
  if (path === "/") return pathname === "/";
  return pathname === path || pathname.startsWith(`${path}/`);
}

const BOOKING_TITLE = /r[ée]serv/i;

/**
 * Sépare le lien de réservation du reste du menu : il est affiché comme bouton
 * principal dans l'en-tête et le menu mobile, pas comme un lien ordinaire.
 */
export function splitBookingItem(items: NavItem[]): { menuItems: NavItem[]; bookingItem: NavItem | null } {
  const bookingItem = items.find((item) => BOOKING_TITLE.test(item.title)) ?? null;
  return {
    menuItems: bookingItem ? items.filter((item) => item !== bookingItem) : items,
    bookingItem,
  };
}
