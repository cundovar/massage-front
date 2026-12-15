function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Variable d'environnement manquante : ${name}`);
  }
  return value;
}

function withoutTrailingSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

export const config = {
  /** API Symfony, par exemple https://api.helene-massage.fr */
  apiUrl: withoutTrailingSlash(required("MASSAGE_API_URL")),
  /** Site Next.js, utilisé pour l'aperçu, les captures et la revalidation. */
  frontendUrl: withoutTrailingSlash(required("MASSAGE_FRONTEND_URL")),
  adminEmail: required("MASSAGE_ADMIN_EMAIL"),
  adminPassword: required("MASSAGE_ADMIN_PASSWORD"),
  /** Secret attendu dans l'URL (/<secret>/mcp) ou en en-tête Authorization: Bearer. */
  mcpSecret: required("MCP_SECRET"),
  revalidateSecret: process.env.REVALIDATE_SECRET?.trim() || "",
  /** Mettre "false" pour interdire la mise en ligne par l'IA : elle ne prépare alors que des brouillons. */
  allowPublish: process.env.MCP_ALLOW_PUBLISH?.trim() !== "false",
  port: Number.parseInt(process.env.PORT ?? "3000", 10),
};

if (config.mcpSecret.length < 24) {
  throw new Error("MCP_SECRET doit faire au moins 24 caractères.");
}
