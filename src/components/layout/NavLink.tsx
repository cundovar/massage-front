"use client";

import { TransitionLink } from "@/components/transitions/TransitionLink";
import type { NavItem } from "@/types/navigation";

interface NavLinkProps {
  item: NavItem;
  className: string;
  active?: boolean;
  onClick?: () => void;
  children?: React.ReactNode;
}

/** Lien de navigation : interne (transition de page) ou externe (nouvel onglet si demandé). */
export function NavLink({ item, className, active = false, onClick, children }: NavLinkProps) {
  if (item.isExternal) {
    return (
      <a
        href={item.path}
        target={item.openInNewTab ? "_blank" : undefined}
        rel={item.openInNewTab ? "noopener noreferrer" : undefined}
        onClick={onClick}
        className={className}
      >
        {children ?? item.title}
      </a>
    );
  }

  return (
    <TransitionLink href={item.path} onClick={onClick} aria-current={active ? "page" : undefined} className={className}>
      {children ?? item.title}
    </TransitionLink>
  );
}
