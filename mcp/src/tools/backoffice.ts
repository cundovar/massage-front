import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { api, apiUpload, revalidate } from "../api";
import { getPublicPagePath } from "@/lib/page-paths";
import { addTool } from "./helpers";

const slug = z.string().min(1).describe("Identifiant de la page dans l'URL, par exemple « soins ». La page d'accueil est « home ».");
const json = z.record(z.unknown());

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

function path(...parts: Array<string | number>): string {
  return parts.map((part) => encodeURIComponent(String(part))).join("/");
}

async function refresh(...slugs: string[]): Promise<void> {
  await revalidate(slugs.map(getPublicPagePath));
}

function isPrivateAddress(address: string): boolean {
  if (isIP(address) === 6) {
    const lower = address.toLowerCase();
    return lower === "::1" || lower.startsWith("fc") || lower.startsWith("fd") || lower.startsWith("fe80") || lower.startsWith("::ffff:");
  }
  const [a, b] = address.split(".").map(Number);
  return a === 10 || a === 127 || a === 0 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 169 && b === 254);
}

/** Downloads an image for the media library. Only public https addresses: the server must not reach its own network. */
async function downloadImage(url: string): Promise<{ bytes: Uint8Array; type: string }> {
  const parsed = new URL(url);
  if (parsed.protocol !== "https:") {
    throw new Error("L'image doit être à une adresse https.");
  }
  const addresses = await lookup(parsed.hostname, { all: true });
  if (addresses.length === 0 || addresses.some(({ address }) => isPrivateAddress(address))) {
    throw new Error("Cette adresse n'est pas accessible depuis le serveur.");
  }

  const response = await fetch(parsed, { redirect: "error", signal: AbortSignal.timeout(20_000) });
  if (!response.ok) {
    throw new Error(`Téléchargement impossible (${response.status}).`);
  }
  const type = (response.headers.get("content-type") ?? "").split(";")[0].trim();
  const bytes = new Uint8Array(await response.arrayBuffer());

  return { bytes, type };
}

export function registerBackofficeTools(server: McpServer): void {
  // --- Pages et blocs de l'ancien éditeur ---

  addTool(server, {
    name: "lister_pages",
    title: "Lister les pages",
    description: "Liste les pages du site : titre, URL, référencement, présence dans le menu, et si la page est rendue par le page builder (publishedInBuilder).",
    input: {},
    readOnly: true,
    run: () => api("GET", "/api/admin/pages"),
  });

  addTool(server, {
    name: "voir_page",
    title: "Voir une page",
    description:
      "Détail d'une page et de ses blocs (sections) de l'ancien éditeur. Si publishedInBuilder est vrai, le site affiche la version du page builder : modifiez-la avec les outils builder_*, les sections ne sont plus affichées.",
    input: { slug },
    readOnly: true,
    run: ({ slug }) => api("GET", `/api/admin/pages/${path(slug)}`),
  });

  addTool(server, {
    name: "creer_page",
    title: "Créer une page",
    description: "Crée une page, ajoutée au menu. Elle démarre avec un bloc d'en-tête ; composez-la ensuite avec builder_modifier.",
    input: {
      slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Minuscules, chiffres et tirets uniquement.").max(100),
      title: z.string().min(1),
      metaTitle: z.string().optional(),
      metaDescription: z.string().optional(),
    },
    run: (input) => api("POST", "/api/admin/pages", input),
  });

  addTool(server, {
    name: "modifier_page",
    title: "Modifier une page",
    description:
      "Modifie le titre, l'URL, le référencement ou la place dans le menu d'une page. Seuls les champs fournis changent. Changer l'URL redirige l'ancienne adresse ; les pages système (home, about, contact, mentions-legales) gardent la leur.",
    input: {
      slug,
      title: z.string().min(1).optional(),
      nouveauSlug: z.string().optional().describe("Nouvelle URL de la page."),
      metaTitle: z.string().nullable().optional(),
      metaDescription: z.string().nullable().optional(),
      showInNav: z.boolean().optional().describe("Afficher la page dans le menu."),
      navOrder: z.number().int().optional().describe("Position dans le menu, à partir de 0."),
      navTitle: z.string().nullable().optional().describe("Libellé dans le menu, s'il diffère du titre."),
    },
    run: async ({ slug, nouveauSlug, ...fields }) => {
      const page = await api<{ slug: string }>("PUT", `/api/admin/pages/${path(slug)}`, {
        ...fields,
        ...(nouveauSlug === undefined ? {} : { slug: nouveauSlug }),
      });
      await refresh(slug, page.slug);
      return page;
    },
  });

  addTool(server, {
    name: "supprimer_page",
    title: "Supprimer une page",
    description: "Supprime définitivement une page et ses blocs. Les pages home, contact et mentions-legales ne peuvent pas être supprimées. À n'utiliser que sur demande explicite.",
    input: { slug },
    destructive: true,
    run: async ({ slug }) => {
      const result = await api("DELETE", `/api/admin/pages/${path(slug)}`);
      await refresh(slug);
      return result;
    },
  });

  addTool(server, {
    name: "lister_types_sections",
    title: "Types de blocs",
    description: "Types de blocs et d'animations disponibles dans l'ancien éditeur par sections.",
    input: {},
    readOnly: true,
    run: () => api("GET", "/api/admin/pages/section-types"),
  });

  addTool(server, {
    name: "creer_section",
    title: "Ajouter un bloc",
    description: "Ajoute un bloc (section) à une page de l'ancien éditeur. Sans « content », le bloc reçoit le contenu vide de son type : lisez-le dans la réponse avant de le remplir avec modifier_section.",
    input: {
      slug,
      key: z.string().min(1).describe("Identifiant du bloc, unique dans la page."),
      type: z.string().min(1).describe("Un type de lister_types_sections."),
      title: z.string().optional(),
      content: json.optional(),
      sortOrder: z.number().int().optional(),
      visible: z.boolean().optional(),
    },
    run: async ({ slug, ...section }) => {
      const result = await api("POST", `/api/admin/pages/${path(slug)}/sections`, section);
      await refresh(slug);
      return result;
    },
  });

  addTool(server, {
    name: "modifier_section",
    title: "Modifier un bloc",
    description: "Modifie un bloc d'une page. « content » remplace tout le contenu du bloc : partez du contenu lu avec voir_page et renvoyez-le en entier.",
    input: {
      slug,
      key: z.string().min(1),
      title: z.string().nullable().optional(),
      content: json.optional(),
      sortOrder: z.number().int().optional(),
      visible: z.boolean().optional(),
    },
    run: async ({ slug, key, ...section }) => {
      const result = await api("PUT", `/api/admin/pages/${path(slug)}/sections/${path(key)}`, section);
      await refresh(slug);
      return result;
    },
  });

  addTool(server, {
    name: "supprimer_section",
    title: "Supprimer un bloc",
    description: "Supprime définitivement un bloc d'une page.",
    input: { slug, key: z.string().min(1) },
    destructive: true,
    run: async ({ slug, key }) => {
      const result = await api("DELETE", `/api/admin/pages/${path(slug)}/sections/${path(key)}`);
      await refresh(slug);
      return result;
    },
  });

  // --- Soins et tarifs ---

  const prices = z.array(z.object({ label: z.string().describe("Par exemple « 1 h »."), price: z.number().describe("Prix en euros.") }));

  addTool(server, {
    name: "lister_soins",
    title: "Lister les soins",
    description: "Liste les soins avec leur catégorie, description et tarifs.",
    input: {},
    readOnly: true,
    run: () => api("GET", "/api/admin/services"),
  });

  addTool(server, {
    name: "creer_soin",
    title: "Créer un soin",
    description: "Ajoute un soin à la carte.",
    input: {
      category: z.string().min(1),
      name: z.string().min(1),
      description: z.string().min(1),
      prices,
      highlight: z.boolean().optional().describe("Mettre le soin en avant."),
      sortOrder: z.number().int().optional(),
    },
    run: async (input) => {
      const result = await api("POST", "/api/admin/services", input);
      await refresh("soins", "home");
      return result;
    },
  });

  addTool(server, {
    name: "modifier_soin",
    title: "Modifier un soin",
    description: "Modifie un soin. Seuls les champs fournis changent ; « prices » remplace toute la liste des tarifs.",
    input: {
      id: z.number().int(),
      category: z.string().min(1).optional(),
      name: z.string().min(1).optional(),
      description: z.string().min(1).optional(),
      prices: prices.optional(),
      highlight: z.boolean().optional(),
      sortOrder: z.number().int().optional(),
    },
    run: async ({ id, ...fields }) => {
      const result = await api("PUT", `/api/admin/services/${path(id)}`, fields);
      await refresh("soins", "home");
      return result;
    },
  });

  addTool(server, {
    name: "supprimer_soin",
    title: "Supprimer un soin",
    description: "Supprime définitivement un soin de la carte.",
    input: { id: z.number().int() },
    destructive: true,
    run: async ({ id }) => {
      const result = await api("DELETE", `/api/admin/services/${path(id)}`);
      await refresh("soins", "home");
      return result;
    },
  });

  // --- Réglages du site ---

  addTool(server, {
    name: "voir_reglages",
    title: "Voir les réglages",
    description: "Réglages du site : général (nom, logo), contact et adresses, horaires, réseaux sociaux, réservation, apparence (thème, couleur), pied de page.",
    input: {},
    readOnly: true,
    run: () => api("GET", "/api/admin/settings"),
  });

  addTool(server, {
    name: "modifier_reglages",
    title: "Modifier les réglages",
    description:
      "Modifie les réglages du site. Envoyez seulement les groupes et champs à changer, avec la même forme que voir_reglages, par exemple {\"contact\": {\"phone\": \"06…\"}} ou {\"hours\": {\"schedule\": [{\"days\": \"Lundi\", \"hours\": \"9h-18h\"}]}}. Une liste (horaires, adresses, liens du pied de page) est remplacée en entier.",
    input: { reglages: json.describe("Groupes parmi general, contact, hours, social, booking, appearance, footer.") },
    run: async ({ reglages }) => {
      const result = await api("PUT", "/api/admin/settings", reglages);
      await revalidate(["/"]);
      return result;
    },
  });

  // --- Médiathèque ---

  addTool(server, {
    name: "lister_medias",
    title: "Lister les images",
    description: "Images de la médiathèque. Le champ « path » est l'adresse à utiliser dans les pages, les blocs et les réglages.",
    input: {},
    readOnly: true,
    run: () => api("GET", "/api/admin/media"),
  });

  addTool(server, {
    name: "importer_media",
    title: "Importer une image",
    description: "Ajoute une image (JPEG, PNG ou WebP, 8 Mo au plus) à la médiathèque, depuis une adresse https publique ou depuis son contenu en base64. N'importez que des images que la personne a le droit d'utiliser.",
    input: {
      url: z.string().url().optional(),
      base64: z.string().optional().describe("Contenu du fichier en base64, si aucune adresse."),
      type: z.enum(["image/jpeg", "image/png", "image/webp"]).optional().describe("Obligatoire avec base64."),
      nom: z.string().min(1).describe("Nom du fichier, sans extension."),
      alt: z.string().optional().describe("Texte alternatif décrivant l'image."),
    },
    run: async ({ url, base64, type, nom, alt }) => {
      let image: { bytes: Uint8Array; type: string };
      if (url) {
        image = await downloadImage(url);
      } else if (base64 && type) {
        image = { bytes: new Uint8Array(Buffer.from(base64, "base64")), type };
      } else {
        throw new Error("Indiquez « url », ou « base64 » avec « type ».");
      }

      const extension = IMAGE_TYPES[image.type];
      if (!extension) {
        throw new Error("Format non accepté : seulement JPEG, PNG ou WebP.");
      }
      if (image.bytes.byteLength > MAX_IMAGE_BYTES) {
        throw new Error("Image trop lourde : 8 Mo au plus.");
      }

      const form = new FormData();
      form.append("file", new Blob([image.bytes as BlobPart], { type: image.type }), `${nom.replace(/[^\p{L}\p{N}_-]+/gu, "-")}.${extension}`);
      if (alt) {
        form.append("alt", alt);
      }
      return apiUpload("/api/admin/media", form);
    },
  });

  addTool(server, {
    name: "modifier_media",
    title: "Modifier le texte alternatif",
    description: "Modifie le texte alternatif d'une image de la médiathèque.",
    input: { id: z.number().int(), alt: z.string().nullable() },
    run: ({ id, alt }) => api("PUT", `/api/admin/media/${path(id)}`, { alt }),
  });

  addTool(server, {
    name: "supprimer_media",
    title: "Supprimer une image",
    description: "Supprime définitivement une image de la médiathèque. Les pages qui l'utilisent afficheront une image manquante : vérifiez d'abord qu'elle ne sert plus.",
    input: { id: z.number().int() },
    destructive: true,
    run: ({ id }) => api("DELETE", `/api/admin/media/${path(id)}`),
  });

  // --- Demandes de réservation ---

  addTool(server, {
    name: "lister_reservations",
    title: "Lister les demandes",
    description: "Demandes de réservation reçues par le site. Elles contiennent des données personnelles de clients : ne les recopiez pas hors de la conversation.",
    input: {},
    readOnly: true,
    run: () => api("GET", "/api/admin/reservation-requests"),
  });

  addTool(server, {
    name: "voir_reservation",
    title: "Voir une demande",
    description: "Détail d'une demande de réservation.",
    input: { id: z.number().int() },
    readOnly: true,
    run: ({ id }) => api("GET", `/api/admin/reservation-requests/${path(id)}`),
  });

  addTool(server, {
    name: "modifier_reservation",
    title: "Changer le statut d'une demande",
    description: "Change le statut d'une demande : new (nouvelle), read (lue), replied (répondue), archived (archivée).",
    input: { id: z.number().int(), status: z.enum(["new", "read", "replied", "archived"]) },
    run: ({ id, status }) => api("PUT", `/api/admin/reservation-requests/${path(id)}`, { status }),
  });
}
