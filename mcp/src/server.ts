import { timingSafeEqual } from "node:crypto";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import express, { type Request, type Response } from "express";
import { closeBrowser } from "./capture";
import { config } from "./config";
import { registerBackofficeTools } from "./tools/backoffice";
import { registerBuilderTools } from "./tools/builder";

const INSTRUCTIONS = `Back-office du site de massages d'Hélène (API Symfony, site public Next.js).

Contenu courant : pages et menu (lister_pages, modifier_page…), soins et tarifs (lister_soins…), réglages du site — contact, horaires, apparence, pied de page — (voir_reglages, modifier_reglages), images (lister_medias, importer_media), demandes de réservation. Ces outils modifient le site tout de suite : lisez l'état actuel avant d'écrire, et ne supprimez que sur demande explicite.

Mise en page des pages (page builder GrapesJS), toujours dans cet ordre :
1. builder_ouvrir pour lire la structure de la page ; builder_blocs pour les blocs disponibles.
2. builder_modifier : les changements vont dans un brouillon, invisible des visiteurs. Gardez son versionId pour la suite.
3. builder_capturer avec ce versionId, sur ordinateur et sur telephone : regardez la capture et le contrôle, corrigez avec builder_modifier jusqu'à un rendu propre.
4. Donnez l'adresse d'aperçu à la personne. builder_publier met le brouillon en ligne : seulement quand elle le demande.

Utilisez les classes hm-* et les variables CSS du thème (var(--text-primary), var(--primary-start), var(--card-bg), var(--font-heading)…) plutôt que des couleurs ou polices fixes : la page suit alors les réglages et le mode sombre. Les images viennent de la médiathèque (champ « path »). Une page dont publishedInBuilder est faux affiche encore ses blocs de l'ancien éditeur (creer_section, modifier_section) jusqu'à la publication d'une version du page builder.`;

function createServer(): McpServer {
  const server = new McpServer({ name: "massage-backoffice", version: "0.1.0" }, { instructions: INSTRUCTIONS });
  registerBackofficeTools(server);
  registerBuilderTools(server);
  return server;
}

function sameSecret(candidate: string | undefined): boolean {
  const expected = Buffer.from(config.mcpSecret);
  const received = Buffer.from(candidate ?? "");
  return received.length === expected.length && timingSafeEqual(received, expected);
}

function isAuthorized(request: Request): boolean {
  const header = request.headers.authorization;
  const secret = request.params.secret;
  return sameSecret(typeof secret === "string" ? secret : undefined) || (header?.startsWith("Bearer ") === true && sameSecret(header.slice(7)));
}

/** Sans état : chaque requête reçoit son serveur, ce qui supporte les redémarrages et plusieurs clients. */
async function handle(request: Request, response: Response): Promise<void> {
  if (!isAuthorized(request)) {
    response.status(401).json({ jsonrpc: "2.0", error: { code: -32001, message: "Non autorisé." }, id: null });
    return;
  }

  const server = createServer();
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  response.on("close", () => {
    void transport.close();
    void server.close();
  });

  try {
    await server.connect(transport);
    await transport.handleRequest(request, response, request.body);
  } catch (error) {
    console.error("Erreur MCP :", error);
    if (!response.headersSent) {
      response.status(500).json({ jsonrpc: "2.0", error: { code: -32603, message: "Erreur interne." }, id: null });
    }
  }
}

function methodNotAllowed(_request: Request, response: Response): void {
  response.status(405).json({ jsonrpc: "2.0", error: { code: -32000, message: "Méthode non autorisée." }, id: null });
}

const app = express();
app.disable("x-powered-by");
// Un projet GrapesJS ne transite jamais par le client MCP : les requêtes restent petites, sauf une image en base64.
app.use(express.json({ limit: "12mb" }));

app.get("/health", (_request, response) => {
  response.json({ ok: true });
});

for (const route of ["/mcp", "/:secret/mcp"]) {
  app.post(route, handle);
  app.get(route, methodNotAllowed);
  app.delete(route, methodNotAllowed);
}

const listener = app.listen(config.port, () => {
  console.log(`Serveur MCP massage à l'écoute sur le port ${config.port}.`);
});

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    listener.close();
    void closeBrowser().finally(() => process.exit(0));
  });
}
