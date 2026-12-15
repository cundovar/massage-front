"use client";

import { useCallback, useEffect, useState } from "react";
import { Alert, Badge, Button, ConfirmDialog, EmptyState, Spinner } from "@/components/admin/ui";
import { useAuth } from "@/hooks/useAuth";
import {
  deleteSiteBuilderVersion,
  fetchSiteBuilderVersions,
  publishSiteBuilderVersion,
  revalidateFrontend,
  type SiteBuilderVersion,
} from "@/lib/api-admin";
import { getPublicPagePath } from "@/lib/page-paths";

const STATUS: Record<SiteBuilderVersion["status"], { label: string; variant: "success" | "warning" | "default" }> = {
  published: { label: "En ligne", variant: "success" },
  draft: { label: "Brouillon", variant: "warning" },
  archived: { label: "Archive", variant: "default" },
};

type PendingAction = { type: "publish" | "delete"; version: SiteBuilderVersion };

function formatDate(value: string): string {
  return new Date(value).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" });
}

function versionName(version: SiteBuilderVersion): string {
  return version.label ?? `Version ${version.id}`;
}

export default function AdminVersionsPage() {
  const { token } = useAuth();
  const [versions, setVersions] = useState<SiteBuilderVersion[] | null>(null);
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!token) {
      return;
    }
    try {
      setVersions(await fetchSiteBuilderVersions(token));
    } catch {
      setError("Impossible de charger les versions.");
    }
  }, [token]);

  useEffect(() => {
    void load();
  }, [load]);

  async function confirm() {
    if (!token || !pending) {
      return;
    }

    const { type, version } = pending;
    setIsWorking(true);
    setError(null);
    setSuccess(null);

    try {
      if (type === "publish") {
        const result = await publishSiteBuilderVersion(token, version.id, version.stale);
        await Promise.all(result.slugs.map((slug) => revalidateFrontend(getPublicPagePath(slug))));
        setSuccess(`« ${versionName(version)} » est en ligne.`);
      } else {
        await deleteSiteBuilderVersion(token, version.id);
        setSuccess(`« ${versionName(version)} » a été supprimée.`);
      }
      await load();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "Action impossible.");
    } finally {
      setIsWorking(false);
      setPending(null);
    }
  }

  function publishMessage(version: SiteBuilderVersion): string {
    if (version.status === "archived") {
      return "Les pages de cette archive remplaceront celles du site. La version en ligne actuelle sera archivée.";
    }
    return version.stale
      ? "Le site a été modifié depuis la création de ce brouillon : le publier écrasera ces modifications."
      : "Les pages de ce brouillon remplaceront celles du site. La version en ligne actuelle sera archivée.";
  }

  return (
    <section className="bo-card p-6">
      <p className="bo-label">Page builder</p>
      <h2 className="mt-2 text-2xl font-semibold">Versions du site</h2>
      <p className="mt-2 text-sm text-stone-600">
        Chaque mise en ligne est conservée. Un brouillon reste invisible des visiteurs tant qu&apos;il n&apos;est pas publié.
      </p>

      <div className="mt-6 space-y-3">
        {error && <Alert variant="error" onClose={() => setError(null)}>{error}</Alert>}
        {success && <Alert variant="success" onClose={() => setSuccess(null)}>{success}</Alert>}

        {versions === null && !error && <Spinner />}
        {versions?.length === 0 && (
          <EmptyState title="Aucune version" description="La première apparaîtra à la prochaine publication depuis le page builder." />
        )}

        {versions?.map((version) => (
          <article key={version.id} className="rounded-lg border border-stone-200 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={STATUS[version.status].variant}>{STATUS[version.status].label}</Badge>
              {version.stale && <Badge variant="danger">Dépassé</Badge>}
              {version.source === "mcp" && <Badge variant="info">IA</Badge>}
              <h3 className="font-medium">{versionName(version)}</h3>
            </div>
            <p className="mt-1 text-sm text-stone-600">
              {version.author} · {formatDate(version.publishedAt ?? version.updatedAt)}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {version.pages.map((page) => (
                <a
                  key={page.id}
                  href={version.status === "published" ? getPublicPagePath(page.slug) : `/apercu/${version.previewToken}/${page.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded border border-stone-200 px-2 py-1 text-sm text-stone-700 underline-offset-2 hover:underline"
                >
                  {version.status === "published" ? "Voir" : "Aperçu"} : {page.slug}
                </a>
              ))}
            </div>

            {version.status !== "published" && (
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" onClick={() => setPending({ type: "publish", version })}>
                  {version.status === "draft" ? "Mettre en ligne" : "Restaurer"}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setPending({ type: "delete", version })}>
                  Supprimer
                </Button>
              </div>
            )}
          </article>
        ))}
      </div>

      {pending && (
        <ConfirmDialog
          isOpen
          onClose={() => setPending(null)}
          onConfirm={() => void confirm()}
          title={pending.type === "delete" ? "Supprimer cette version ?" : pending.version.status === "draft" ? "Mettre ce brouillon en ligne ?" : "Restaurer cette archive ?"}
          message={pending.type === "delete" ? "Cette version sera définitivement supprimée." : publishMessage(pending.version)}
          confirmLabel={pending.type === "delete" ? "Supprimer" : pending.version.status === "draft" ? "Mettre en ligne" : "Restaurer"}
          variant={pending.type === "delete" || pending.version.stale ? "danger" : "warning"}
          loading={isWorking}
        />
      )}
    </section>
  );
}
