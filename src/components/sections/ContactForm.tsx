"use client";

import { useState } from "react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

interface ContactFormData {
  name: string;
  email: string;
  phone: string;
  message: string;
}

interface ContactFormProps {
  /** Vrai quand le formulaire est posé dans une bande existante (ContactLayout) : pas de bande ni de conteneur propres. */
  embedded?: boolean;
}

const fieldClass =
  "w-full rounded-none border-0 border-b border-[var(--band-strong-muted)] bg-transparent px-0 pb-3 pt-1 text-sm leading-[1.4] text-[var(--on-band-strong)] placeholder:text-[var(--band-strong-muted)] placeholder:opacity-100 focus:border-[var(--primary-start)]";

export function ContactForm({ embedded = false }: ContactFormProps) {
  const Heading = embedded ? "h3" : "h2";

  const [formData, setFormData] = useState<ContactFormData>({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setErrorMessage(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
          errors?: Record<string, string>;
        } | null;
        if (data?.errors) {
          setErrorMessage(Object.values(data.errors).join(", "));
        } else if (data?.error) {
          setErrorMessage(data.error);
        } else {
          setErrorMessage("Une erreur est survenue.");
        }
        setStatus("error");
        return;
      }

      setStatus("success");
      setFormData({ name: "", email: "", phone: "", message: "" });
    } catch {
      setErrorMessage("Impossible d'envoyer le message.");
      setStatus("error");
    }
  }

  const body =
    status === "success" ? (
      <div role="status">
        <Heading className="block-card-title block-card-title--on-accent">Message envoye !</Heading>
        <span className="gold-rule mt-4" aria-hidden="true" />
        <p className="block-body block-body--on-accent mt-4">
          Merci pour votre message. Je vous repondrai dans les plus brefs delais.
        </p>
        <button type="button" onClick={() => setStatus("idle")} className="site-btn site-btn--light-line site-btn--sm mt-7">
          Envoyer un autre message
        </button>
      </div>
    ) : (
      <>
        <Heading className="block-card-title block-card-title--on-accent">Envoyer un message</Heading>

        {status === "error" && errorMessage ? (
          <p role="alert" className="mt-5 border-l-2 border-[var(--primary-start)] pl-4 text-sm text-[var(--on-band-strong)]">
            {errorMessage}
          </p>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-7 grid gap-7">
          <div>
            <label className="sr-only" htmlFor="name">
              Nom *
            </label>
            <input
              id="name"
              name="name"
              required
              autoComplete="name"
              placeholder="Nom *"
              value={formData.name}
              onChange={(event) => setFormData((prev) => ({ ...prev, name: event.target.value }))}
              className={fieldClass}
            />
          </div>

          <div>
            <label className="sr-only" htmlFor="email">
              Email *
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="Email *"
              value={formData.email}
              onChange={(event) => setFormData((prev) => ({ ...prev, email: event.target.value }))}
              className={fieldClass}
            />
          </div>

          <div>
            <label className="sr-only" htmlFor="phone">
              Telephone
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="Telephone"
              value={formData.phone}
              onChange={(event) => setFormData((prev) => ({ ...prev, phone: event.target.value }))}
              className={fieldClass}
            />
          </div>

          <div>
            <label className="sr-only" htmlFor="message">
              Message *
            </label>
            <textarea
              id="message"
              name="message"
              rows={4}
              required
              placeholder="Message *"
              value={formData.message}
              onChange={(event) => setFormData((prev) => ({ ...prev, message: event.target.value }))}
              className={`${fieldClass} resize-none`}
            />
          </div>

          <button
            type="submit"
            disabled={status === "loading"}
            className="site-btn site-btn--gold w-full disabled:opacity-50 md:w-[200px] md:justify-self-end"
          >
            {status === "loading" ? "Envoi en cours..." : "Envoyer"}
          </button>
        </form>
      </>
    );

  if (embedded) return <div>{body}</div>;

  return (
    <section className="band-strong py-14 md:py-24">
      <div className="site-container">
        <div className="mx-auto max-w-[560px]">{body}</div>
      </div>
    </section>
  );
}
