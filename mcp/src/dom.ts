import { JSDOM } from "jsdom";

/**
 * GrapesJS parses HTML and CSS with browser APIs, even without interface.
 * This module must be imported before grapesjs and its plugins.
 */
const dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "http://localhost/" });
const scope = globalThis as Record<string, unknown>;

for (const key of Object.getOwnPropertyNames(dom.window)) {
  if (!(key in scope)) {
    try {
      scope[key] = (dom.window as unknown as Record<string, unknown>)[key];
    } catch {
      // Propriétés en lecture seule de Node (navigator, performance...) : celles de Node conviennent.
    }
  }
}
scope.window ??= dom.window;
scope.document ??= dom.window.document;
