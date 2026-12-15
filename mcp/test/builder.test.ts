import assert from "node:assert/strict";
import { test } from "node:test";
import { BuilderError, BuilderSession, type SitePage } from "../src/builder";

const PAGES: SitePage[] = [
  { id: 1, slug: "home", title: "Accueil", publishedInBuilder: true },
  { id: 2, slug: "soins", title: "Soins", publishedInBuilder: false },
];

function openHome(): BuilderSession {
  const session = BuilderSession.open(null, PAGES);
  session.selectPage(1);
  session.apply(
    [{ op: "remplacer_page", html: '<section class="hm-hero"><h1 class="hm-hero-title">Bonjour</h1><p>Texte</p></section><section class="hm-section"><p>Fin</p></section>' }],
    [],
  );
  return session;
}

test("exports the page and the block styles of the site", () => {
  const session = openHome();
  const exported = session.export(1);

  assert.ok(exported);
  assert.match(exported.html, /<h1 class="hm-hero-title">Bonjour<\/h1>/);
  assert.match(exported.css, /\.hm-hero\{/);
  session.destroy();
});

test("targets elements by path and by CSS selector", () => {
  const session = openHome();

  session.apply(
    [
      { op: "contenu", cible: ".hm-hero h1", html: "Bienvenue <em>ici</em>" },
      { op: "attributs", cible: "0.1", attributs: { "data-animate": "fade-up" } },
      { op: "classes", cible: "0.1", ajouter: ["hm-hero-text"] },
      { op: "style", cible: "0", style: { "min-height": "80vh" } },
      { op: "ajouter", bloc: "hm-cards", cible: "0", position: "apres" },
      { op: "ajouter", html: '<a class="hm-button" href="/contact">Réserver</a>', cible: "0" },
      { op: "supprimer", cible: "2" },
      { op: "regle_css", selecteur: ".hm-hero-title", style: { "font-size": "4rem" } },
      { op: "regle_css", selecteur: ".hm-hero-title", style: { "font-size": "2rem" }, media: "(max-width: 767px)" },
    ],
    [],
  );

  const { html, css } = session.export(1)!;
  assert.match(html, /Bienvenue <em>ici<\/em>/);
  assert.match(html, /data-animate="fade-up"/);
  assert.match(html, /class="hm-cards"/);
  assert.match(html, /href="\/contact"/);
  assert.doesNotMatch(html, /Fin/);
  assert.match(css, /min-height:80vh/);
  assert.match(css, /\.hm-hero-title\{[^}]*font-size:4rem/);
  assert.match(css, /@media \(max-width: 767px\)\{[^@]*\.hm-hero-title\{[^}]*font-size:2rem/);
  assert.match(session.outline(), /^0 {2}<section\.hm-hero>/m);
  session.destroy();
});

test("refuses an ambiguous selector and keeps the batch atomic for the caller", () => {
  const session = openHome();

  assert.throws(() => session.apply([{ op: "supprimer", cible: "section" }], []), BuilderError);
  assert.throws(() => session.apply([{ op: "supprimer", cible: "9" }], []), /Aucun élément au chemin 9/);
  session.destroy();
});

test("reopens a saved project with its pages, dynamic blocks and styles", () => {
  const first = openHome();
  first.apply([{ op: "ajouter", bloc: "hm-contact" }], []);
  first.selectPage(2);
  first.apply([{ op: "ajouter", html: "<h2>Soins</h2>" }], []);
  const saved = JSON.parse(JSON.stringify(first.projectData())) as Record<string, unknown>;
  first.destroy();

  const second = BuilderSession.open(saved, PAGES);
  assert.equal(second.selectPage(1), false);
  assert.match(second.export(1)!.html, /data-dynamic="contact"/);
  assert.match(second.export(2)!.html, /<h2>Soins<\/h2>/);
  assert.equal(second.hasPage(2), true);
  second.destroy();
});

test("drops the pages of the project that no longer exist on the site", () => {
  const first = openHome();
  first.selectPage(2);
  first.apply([{ op: "ajouter", html: "<p>x</p>" }], []);
  const saved = JSON.parse(JSON.stringify(first.projectData())) as Record<string, unknown>;
  first.destroy();

  const second = BuilderSession.open(saved, [PAGES[0]]);
  assert.equal(second.export(2), null);
  second.destroy();
});
