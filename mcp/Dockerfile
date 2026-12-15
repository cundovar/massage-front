# À construire depuis la racine du dépôt : le serveur réutilise les blocs GrapesJS de src/.
#   docker build -f mcp/Dockerfile -t massage-mcp .
# L'image Playwright fournit Chromium ; sa version doit suivre celle de "playwright" dans package.json.
FROM mcr.microsoft.com/playwright:v1.66.0-noble

WORKDIR /app
COPY mcp/package.json mcp/package-lock.json ./mcp/
RUN cd mcp && npm ci --no-audit --no-fund

COPY src ./src
COPY mcp ./mcp
# Le serveur tourne sous pwuser : il doit pouvoir lire les fichiers, quels que soient les droits du dossier copié.
RUN cd mcp && npm run build && npm prune --omit=dev && chmod -R a+rX /app

ENV NODE_ENV=production PORT=3000
EXPOSE 3000
USER pwuser
WORKDIR /app/mcp
HEALTHCHECK --interval=30s --timeout=5s CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node", "dist/server.mjs"]
