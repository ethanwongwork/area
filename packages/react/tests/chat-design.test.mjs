// The chat and design cards, refined 2026-12-23 (docs/research/system-review-2026-12-22: CD-19, CD-21, D-52, X-17 and the
// fixed words of Queue, Attachment and Zoom control). What shows in a browser is in tests/behaviour/suites/chat-design.test.mjs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToString as render } from "react-dom/server";
import { Attachment, Composer, EditSummary, EditSummaryFile, Queue, ZoomControl } from "../dist/modules/index.js";

const noop = () => {};

test("Queue names each row's buttons with its message, and translates its words (CD-19)", () => {
  const items = [{ id: "a", text: "One" }, { id: "b", text: "Two", status: "error" }, { id: "c", text: "Three", status: "sending" }];
  const props = { items, onSendNow: noop, onRetry: noop, onDismiss: noop };
  const en = render(h(Queue, props));
  for (const name of ["Send now “One”", "Retry “Two”", "Remove “One”"]) assert.ok(en.includes(`aria-label="${name}"`), name);
  assert.match(en, />3 queued</);
  const fr = render(h(Queue, { ...props, labels: { queued: n => `${n} en attente`, sending: "Envoi", notSent: "Non envoyé", retry: "Réessayer", retryItem: t => `Réessayer ${t}`,
    sendNow: "Envoyer", sendNowHint: "Arrête et envoie", sendNowItem: t => `Envoyer ${t}`, remove: t => `Retirer ${t}` } }));
  assert.doesNotMatch(fr, /queued|Sending|Not sent|Retry|Send now|Stops|Remove/);
  assert.match(fr, />3 en attente</);
});

test("Attachment translates its words; dismissLabel still wins", () => {
  const labels = { uploading: n => `Envoi de ${n}`, progress: (n, p) => `Envoi de ${n}, ${p} %`, notUploaded: n => `${n} non envoyé`, retry: n => `Réessayer ${n}`, remove: n => `Retirer ${n}` };
  const html = render(h("div", null, h(Attachment, { name: "a.png", status: "uploading", progress: 40, labels, onDismiss: noop }), h(Attachment, { name: "b.png", status: "error", onRetry: noop, labels, onDismiss: noop, dismissLabel: "Fermer" })));
  assert.doesNotMatch(html, /Uploading|could not|Retry|Remove/);
  assert.match(html, /Envoi de a\.png, 40 %/); assert.match(html, /aria-label="Fermer"/); assert.match(html, /aria-label="b\.png non envoyé"/);
  assert.match(render(h(Attachment, { name: "a.png", onDismiss: noop })), /aria-label="Remove a\.png"/);
});

test("Zoom control translates its button and its stepper", () => {
  const html = render(h(ZoomControl, { stepper: true, labels: { zoom: "Loupe", zoomIn: "Agrandir", zoomOut: "Réduire" } }));
  assert.match(html, /aria-label="Loupe 100%"/); assert.match(html, /role="group" aria-label="Loupe"/); assert.match(html, /aria-label="Agrandir"/);
  assert.doesNotMatch(html, /aria-label="Zoom/);
});

test("Edit summary draws no control that does nothing (CD-21)", () => {
  const row = props => render(h(EditSummary, null, h(EditSummaryFile, { name: "src/a.css", added: 1, ...props })));
  assert.doesNotMatch(row({}), /<button/, "no diff and no handlers: words alone");
  assert.match(row({ diff: "d" }), /<button[^>]*area-edit-summary__name[^>]*aria-expanded="false"/);
  assert.match(row({ onUndo: noop }), />Undo</); assert.doesNotMatch(row({ onUndo: noop }), />Keep</);
  assert.match(row({ onKeep: noop }), />Keep</); assert.doesNotMatch(row({ onKeep: noop }), />Undo</);
});

test("Composer fills its column with fullWidth, its group when it has rows around it (X-17)", () => {
  const root = html => html.slice(0, html.indexOf(">"));
  assert.match(root(render(h(Composer, { fullWidth: true, style: { color: "red" } }))), /^<div style="--area-composer-inline-size:100%;color:red" class="area-composer /);
  const group = render(h(Composer, { fullWidth: true, footer: "x" }));
  assert.match(root(group), /^<div style="--area-composer-inline-size:100%" class="area-composer-group/);
  assert.equal(group.split("--area-composer-inline-size").length, 2, "once, on the root");
  assert.doesNotMatch(render(h(Composer)), /inline-size/);
});

test("Composer and Approval draw one edge: the chat cards' in light, the card edge in dark (owner, 2026-12-23)", () => {
  const [composer, approval] = ["composer", "approval"].map(name => readFileSync(new URL(`../../styles/src/components/${name}.css`, import.meta.url), "utf8").match(/--_chat-ink:\s*([^;]+);/)?.[1]);
  assert.equal(composer, "var(--area-composer-edge)");
  assert.equal(approval, composer);
  // The token holds the rule, so a host's own question card follows it: every declaration of it, on the page and per ground.
  const layers = readFileSync(new URL("../../styles/src/layers.css", import.meta.url), "utf8"), axes = readFileSync(new URL("../../tokens/dist/css/axes.css", import.meta.url), "utf8");
  for (const sheet of [layers, axes]) for (const [, value] of sheet.matchAll(/--area-composer-edge:\s*([^;]+);/g)) assert.match(value, /^light-dark\(var\(--area-edge-blocks-control\), oklab\(from var\(--area-composer-edge-page\) calc\(l \+/);
});
