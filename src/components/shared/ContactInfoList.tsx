import type { ReactNode } from "react";

/** Champs de coordonnées communs aux blocs de contact (tous facultatifs). */
export interface ContactInfoListContent {
  address?: { street?: string; city?: string };
  addresses?: Array<{ label?: string; street?: string; city?: string }>;
  phone?: string;
  email?: string;
  hours?: Array<{ days: string; hours: string }>;
}

interface ContactInfoRowProps {
  /** Lettre ou signe affiché dans la pastille ronde (décoratif). */
  mark: string;
  label: string;
  children: ReactNode;
}

/** Ligne « pastille ronde + libellé + valeur », à poser sur une bande forte (band-strong). */
export function ContactInfoRow({ mark, label, children }: ContactInfoRowProps) {
  return (
    <li className="flex items-start gap-4">
      <span
        aria-hidden="true"
        className="grid h-10 w-10 flex-none place-items-center rounded-full border border-[color-mix(in_srgb,var(--band-strong-muted)_60%,transparent)] font-[family-name:var(--font-heading)] text-base font-medium leading-none text-[var(--primary-start)]"
      >
        {mark}
      </span>
      <div className="min-w-0">
        <span className="block font-[family-name:var(--font-caps)] text-[0.6875rem] font-medium uppercase leading-[1.2] tracking-[2.2px] text-[var(--band-strong-muted)]">
          {label}
        </span>
        <div className="mt-1.5 break-words text-[0.9375rem] leading-[1.5] text-[var(--on-band-strong)]">{children}</div>
      </div>
    </li>
  );
}

const linkClass = "underline-offset-4 hover:underline";

/** Liste des coordonnées (adresses, téléphone, e-mail, horaires) façon maquette « contact ». */
export function ContactInfoList({ content, className = "" }: { content?: ContactInfoListContent | null; className?: string }) {
  const fallbackAddress: NonNullable<ContactInfoListContent["addresses"]>[number] = {
    street: content?.address?.street ?? "",
    city: content?.address?.city ?? "",
  };
  const addresses = (content?.addresses?.length ? content.addresses : [fallbackAddress]).filter(
    (address) => address.street || address.city,
  );
  const phone = content?.phone ?? "";
  const email = content?.email ?? "";
  const hours = content?.hours ?? [];

  if (addresses.length === 0 && !phone && !email && hours.length === 0) return null;

  return (
    <ul className={`grid gap-6 ${className}`}>
      {addresses.length > 0 ? (
        <ContactInfoRow mark="A" label={addresses.length > 1 ? "Lieux de massage" : "Adresse"}>
          <div className="space-y-3">
            {addresses.map((address, index) => (
              <div key={`${address.street}-${index}`}>
                {address.label ? <p className="font-normal">{address.label}</p> : null}
                {address.street ? <p>{address.street}</p> : null}
                {address.city ? <p>{address.city}</p> : null}
              </div>
            ))}
          </div>
        </ContactInfoRow>
      ) : null}

      {phone ? (
        <ContactInfoRow mark="T" label="Téléphone">
          <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className={linkClass}>
            {phone}
          </a>
        </ContactInfoRow>
      ) : null}

      {email ? (
        <ContactInfoRow mark="@" label="E-mail">
          <a href={`mailto:${email}`} className={linkClass}>
            {email}
          </a>
        </ContactInfoRow>
      ) : null}

      {hours.length > 0 ? (
        <ContactInfoRow mark="H" label="Horaires">
          <ul className="space-y-1">
            {hours.map((row) => (
              <li key={row.days} className="flex flex-wrap gap-x-2">
                <span>{row.days}</span>
                <span>{row.hours}</span>
              </li>
            ))}
          </ul>
        </ContactInfoRow>
      ) : null}
    </ul>
  );
}
