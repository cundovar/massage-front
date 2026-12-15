import "./dom";
import type { Block, Component, Editor } from "grapesjs";
import { BASIC_BLOCKS_OPTIONS, ensureBlockStyles, registerGrapesBlocks } from "@/components/admin/page-builder/grapesBlocks";
import { sectionsToGrapes } from "@/components/admin/page-builder/sectionsToGrapes";
import type { PageSection } from "@/lib/api-admin";

/**
 * The page builder without its interface: the same GrapesJS engine, plugins and blocks
 * as the back-office editor, so that a project saved here opens there unchanged.
 */

type Plugin = (editor: Editor, options?: Record<string, unknown>) => void;

// Imports différés : GrapesJS et ses plugins lisent le DOM dès leur chargement, qui doit donc suivre "./dom".
const { default: grapesjs } = await import("grapesjs");
const advanceComponentsPlugin: unknown = await import("grapesjs-advance-components");
const basicBlocksPlugin: unknown = await import("grapesjs-blocks-basic");
const postcssParserPlugin: unknown = await import("grapesjs-parser-postcss");

/** Les plugins sont publiés en CommonJS : selon le chargeur, la fonction est le module ou son export par défaut. */
function plugin(module: unknown): Plugin {
  let value = module;
  while (typeof value !== "function" && value && typeof value === "object" && "default" in value) {
    value = (value as { default: unknown }).default;
  }
  if (typeof value !== "function") {
    throw new Error("Plugin GrapesJS illisible.");
  }
  return value as Plugin;
}

export interface SitePage {
  id: number;
  slug: string;
  title: string;
  publishedInBuilder: boolean;
}

export interface PageExport {
  html: string;
  css: string;
}

export type Operation =
  | { op: "remplacer_page"; html: string }
  | { op: "ajouter"; html?: string; bloc?: string; cible?: string; position?: "dedans_fin" | "dedans_debut" | "avant" | "apres" }
  | { op: "remplacer"; cible: string; html: string }
  | { op: "supprimer"; cible: string }
  | { op: "deplacer"; cible: string; vers: string; position?: "dedans_fin" | "dedans_debut" | "avant" | "apres" }
  | { op: "contenu"; cible: string; html: string }
  | { op: "attributs"; cible: string; attributs: Record<string, string | null> }
  | { op: "classes"; cible: string; ajouter?: string[]; retirer?: string[] }
  | { op: "style"; cible: string; style: Record<string, string | null> }
  | { op: "regle_css"; selecteur: string; style: Record<string, string> | null; media?: string }
  | { op: "importer_sections" };

const PATH_PATTERN = /^\d+(\.\d+)*$/;
const ROOT_TARGET = "racine";

export class BuilderError extends Error {}

export class BuilderSession {
  private constructor(
    private readonly editor: Editor,
    private readonly knownPages: SitePage[],
  ) {}

  static open(projectData: Record<string, unknown> | null, pages: SitePage[]): BuilderSession {
    const editor = grapesjs.init({
      headless: true,
      storageManager: false,
      projectData: projectData ?? undefined,
      plugins: [
        plugin(postcssParserPlugin),
        (instance) => plugin(basicBlocksPlugin)(instance, BASIC_BLOCKS_OPTIONS),
        (instance) => plugin(advanceComponentsPlugin)(instance, { pages: false }),
        // Les types du site doivent exister avant le chargement du projet, qui les référence.
        (instance) => registerGrapesBlocks(instance),
      ],
    });

    // Comme l'éditeur : une page GrapesJS par page du site, identifiée par son id en base.
    const knownIds = new Set(pages.map((page) => String(page.id)));
    editor.Pages.getAll()
      .filter((page) => !knownIds.has(String(page.id)))
      .forEach((page) => editor.Pages.remove(page));

    return new BuilderSession(editor, pages);
  }

  destroy(): void {
    this.editor.destroy();
  }

  /** Selects the page, creating it in the project the first time. Returns true when it has no content yet. */
  selectPage(pageId: number): boolean {
    const id = String(pageId);
    const page = this.editor.Pages.get(id) ?? this.editor.Pages.add({ id, name: id }, { select: false });
    if (!page) {
      throw new BuilderError(`Impossible d'ouvrir la page ${id} dans le page builder.`);
    }

    this.editor.Pages.select(page);
    ensureBlockStyles(this.editor);

    return this.root().components().length === 0;
  }

  hasPage(pageId: number): boolean {
    return (this.editor.Pages.get(String(pageId))?.getMainComponent().components().length ?? 0) > 0;
  }

  /** Fills the page with the blocks of the old editor, as the back-office editor does for a page never opened. */
  importSections(sections: PageSection[]): string[] {
    const { html, unsupported } = sectionsToGrapes(sections);
    this.root().components(html);

    return [...new Set(unsupported)];
  }

  blocks(): Array<{ id: string; label: string; category: string }> {
    return this.editor.Blocks.getAll().map((block: Block) => ({
      id: block.getId(),
      label: block.getLabel().replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
      category: block.getCategoryLabel(),
    }));
  }

  apply(operations: Operation[], sections: PageSection[]): string[] {
    const notes: string[] = [];

    operations.forEach((operation, index) => {
      try {
        this.applyOne(operation, sections, notes);
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        throw new BuilderError(`Opération ${index + 1} (${operation.op}) : ${reason} Aucune opération n'a été enregistrée.`);
      }
    });

    return notes;
  }

  /** One line per component: its path, tag, classes and the start of its text. */
  outline(target: string = ROOT_TARGET, maxDepth = 6): string {
    const lines: string[] = [];
    const start = this.resolve(target);
    const basePath = start === this.root() ? "" : this.pathOf(start);

    const walk = (component: Component, path: string, depth: number) => {
      if (path !== "") {
        lines.push(`${"  ".repeat(depth)}${path}  ${describe(component)}`);
      }
      const children = component.components();
      if (depth >= maxDepth && children.length > 0) {
        lines.push(`${"  ".repeat(depth + 1)}… ${children.length} enfant(s), relire avec cette cible pour les voir`);
        return;
      }
      // Un élément qui ne contient que du texte l'affiche déjà sur sa ligne.
      if (children.length > 0 && children.every((child: Component) => child.get("type") === "textnode")) {
        return;
      }
      children.forEach((child: Component, index: number) => walk(child, path === "" ? String(index) : `${path}.${index}`, path === "" ? 0 : depth + 1));
    };

    walk(start, basePath, 0);

    return lines.length > 0 ? lines.join("\n") : "(page vide)";
  }

  html(target: string = ROOT_TARGET): string {
    const component = this.resolve(target);

    return component === this.root() ? component.getInnerHTML() : component.toHTML();
  }

  /** CSS rules of the project, optionally those whose selector contains the filter. */
  css(filter?: string): string {
    const rules = this.editor.Css.getRules().filter((rule) => !filter || rule.selectorsToString().includes(filter));

    return rules.map((rule) => rule.toCSS()).filter(Boolean).join("\n");
  }

  export(pageId: number): PageExport | null {
    const main = this.editor.Pages.get(String(pageId))?.getMainComponent();
    if (!main) {
      return null;
    }

    return { html: main.getInnerHTML(), css: this.editor.getCss({ component: main }) ?? "" };
  }

  projectData(): Record<string, unknown> {
    return this.editor.getProjectData() as unknown as Record<string, unknown>;
  }

  knownPage(pageId: number): SitePage | undefined {
    return this.knownPages.find((page) => page.id === pageId);
  }

  private root(): Component {
    const wrapper = this.editor.getWrapper();
    if (!wrapper) {
      throw new BuilderError("Aucune page n'est ouverte.");
    }
    return wrapper;
  }

  private applyOne(operation: Operation, sections: PageSection[], notes: string[]): void {
    switch (operation.op) {
      case "remplacer_page":
        this.root().components(operation.html);
        return;

      case "importer_sections": {
        const unsupported = this.importSections(sections);
        if (unsupported.length > 0) {
          notes.push(`Blocs de l'ancien éditeur à refaire à la main : ${unsupported.join(", ")}.`);
        }
        return;
      }

      case "ajouter": {
        const content = this.contentOf(operation);
        this.insert(content, operation.cible ?? ROOT_TARGET, operation.position ?? "dedans_fin");
        return;
      }

      case "remplacer":
        this.resolveInner(operation.cible).replaceWith(operation.html);
        return;

      case "supprimer":
        this.resolveInner(operation.cible).remove();
        return;

      case "deplacer": {
        const component = this.resolveInner(operation.cible);
        const { parent, at } = this.insertionPoint(operation.vers, operation.position ?? "dedans_fin");
        for (let ancestor: Component | undefined = parent; ancestor; ancestor = ancestor.parent()) {
          if (ancestor === component) {
            throw new BuilderError("Un élément ne peut pas être déplacé dans lui-même.");
          }
        }
        component.move(parent, at === undefined ? {} : { at });
        return;
      }

      case "contenu":
        this.resolveInner(operation.cible).components(operation.html);
        return;

      case "attributs": {
        const component = this.resolveInner(operation.cible);
        for (const [name, value] of Object.entries(operation.attributs)) {
          if (value === null) {
            component.removeAttributes(name);
          } else {
            component.addAttributes({ [name]: value });
          }
        }
        return;
      }

      case "classes": {
        const component = this.resolveInner(operation.cible);
        if (operation.retirer?.length) {
          component.removeClass(operation.retirer);
        }
        if (operation.ajouter?.length) {
          component.addClass(operation.ajouter);
        }
        return;
      }

      case "style": {
        const component = this.resolveInner(operation.cible);
        const style = { ...component.getStyle() } as Record<string, string>;
        for (const [property, value] of Object.entries(operation.style)) {
          if (value === null) {
            delete style[property];
          } else {
            style[property] = value;
          }
        }
        component.setStyle(style);
        return;
      }

      case "regle_css": {
        const options = operation.media ? { atRuleType: "media", atRuleParams: operation.media } : undefined;
        if (operation.style === null) {
          const rule = this.editor.Css.getRule(operation.selecteur, options);
          if (!rule) {
            throw new BuilderError(`Aucune règle CSS « ${operation.selecteur} ».`);
          }
          this.editor.Css.remove(rule);
        } else {
          // setRule et non du CSS en texte : l'analyseur de GrapesJS perd les raccourcis contenant var().
          const current = this.editor.Css.getRule(operation.selecteur, options)?.getStyle() ?? {};
          this.editor.Css.setRule(operation.selecteur, { ...current, ...operation.style }, options);
        }
        return;
      }
    }
  }

  private contentOf(operation: { html?: string; bloc?: string }): string | Record<string, unknown> {
    if (operation.bloc) {
      const block = this.editor.Blocks.get(operation.bloc);
      const content = block?.get("content");
      if (!block || typeof content === "function" || content === undefined) {
        throw new BuilderError(`Bloc « ${operation.bloc} » inconnu. Utilisez builder_blocs pour la liste.`);
      }
      return content as string | Record<string, unknown>;
    }

    if (!operation.html) {
      throw new BuilderError("Indiquez « html » ou « bloc ».");
    }
    return operation.html;
  }

  private insert(content: string | Record<string, unknown>, target: string, position: string): void {
    const { parent, at } = this.insertionPoint(target, position);
    parent.append(content as string, at === undefined ? {} : { at });
  }

  private insertionPoint(target: string, position: string): { parent: Component; at?: number } {
    const component = this.resolve(target);

    if (position === "avant" || position === "apres") {
      const parent = component.parent();
      if (!parent || component === this.root()) {
        throw new BuilderError("« avant » et « apres » demandent une cible autre que la racine.");
      }
      return { parent, at: component.index() + (position === "apres" ? 1 : 0) };
    }

    if (component.get("droppable") === false) {
      throw new BuilderError(`L'élément ${target} n'accepte pas de contenu (bloc automatique).`);
    }
    return position === "dedans_debut" ? { parent: component, at: 0 } : { parent: component };
  }

  private resolveInner(target: string): Component {
    const component = this.resolve(target);
    if (component === this.root()) {
      throw new BuilderError("Cette opération ne s'applique pas à la racine de la page.");
    }
    return component;
  }

  /** A target is "racine", a path such as "0.2.1", or a CSS selector matching exactly one element. */
  private resolve(target: string): Component {
    const value = target.trim();
    if (value === ROOT_TARGET || value === "") {
      return this.root();
    }

    if (PATH_PATTERN.test(value)) {
      let component = this.root();
      for (const index of value.split(".").map(Number)) {
        const child = component.components().at(index);
        if (!child) {
          throw new BuilderError(`Aucun élément au chemin ${value}. Relisez la structure avec builder_ouvrir.`);
        }
        component = child;
      }
      return component;
    }

    const matches = this.querySelectorAll(value);
    if (matches.length === 0) {
      throw new BuilderError(`Aucun élément ne correspond à « ${value} ».`);
    }
    if (matches.length > 1) {
      const paths = matches.slice(0, 12).map((match) => this.pathOf(match)).join(", ");
      throw new BuilderError(`« ${value} » correspond à ${matches.length} éléments (${paths}). Précisez le sélecteur ou utilisez un chemin.`);
    }
    return matches[0];
  }

  private pathOf(component: Component): string {
    const indexes: number[] = [];
    const root = this.root();
    for (let current = component; current !== root; ) {
      const parent = current.parent();
      if (!parent) {
        break;
      }
      indexes.unshift(current.index());
      current = parent;
    }
    return indexes.join(".");
  }

  /** GrapesJS can only search its components through the canvas: without interface, a DOM copy of the tree is searched. */
  private querySelectorAll(selector: string): Component[] {
    const owners = new Map<Element, Component>();
    const container = document.createElement("div");

    const mirror = (component: Component, parent: Element) => {
      component.components().forEach((child: Component) => {
        if (child.get("type") === "textnode") {
          return;
        }
        const element = document.createElement((child.get("tagName") as string) || "div");
        for (const [name, attribute] of Object.entries(child.getAttributes())) {
          try {
            element.setAttribute(name, String(attribute));
          } catch {
            // Nom d'attribut refusé par le DOM : sans effet sur la recherche.
          }
        }
        const classes = child.getClasses().join(" ");
        if (classes) {
          element.setAttribute("class", classes);
        }
        owners.set(element, child);
        parent.appendChild(element);
        mirror(child, element);
      });
    };
    mirror(this.root(), container);

    try {
      return [...container.querySelectorAll(selector)].map((element) => owners.get(element)).filter((owner) => owner !== undefined);
    } catch {
      throw new BuilderError(`Sélecteur CSS invalide : « ${selector} ».`);
    }
  }
}

function describe(component: Component): string {
  if (component.get("type") === "textnode") {
    return `"${clip(String(component.get("content") ?? ""))}"`;
  }

  const attributes = component.getAttributes();
  const tag = (component.get("tagName") as string) || "div";
  const classes = component.getClasses().map((name: string) => `.${name}`).join("");
  const details: string[] = [];

  if (attributes["data-dynamic"]) {
    details.push(`bloc automatique « ${attributes["data-dynamic"]} »`);
  }
  for (const name of ["href", "src", "alt", "data-animate"]) {
    if (attributes[name] !== undefined && attributes[name] !== "") {
      details.push(`${name}=${clip(String(attributes[name]), 60)}`);
    }
  }

  const text = textOf(component);
  if (text) {
    details.push(`"${clip(text)}"`);
  }

  return `<${tag}${classes}>${details.length > 0 ? `  ${details.join("  ")}` : ""}`;
}

function textOf(component: Component): string {
  const own = String(component.get("content") ?? "");
  const children = component.components().map((child: Component) => (child.get("type") === "textnode" ? String(child.get("content") ?? "") : ""));

  return [own, ...children].join(" ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function clip(text: string, length = 70): string {
  const flat = text.replace(/\s+/g, " ").trim();

  return flat.length > length ? `${flat.slice(0, length)}…` : flat;
}
