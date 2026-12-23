// Fixed words can be translated, and numbers, times and relative days follow the locale (system review 2026-12-22, SF-51).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToString as render } from "react-dom/server";
import { Calendar, Chart, CodeBlock, Combobox, DatePicker, DateRangePicker, TagPicker, TimeField, formatTimestamp } from "../dist/modules/index.js";

test("Time field's words: AM and PM from the locale, the rest from labels (F-20)", () => {
  const ko = render(h(TimeField, { "aria-label": "시작", defaultValue: "14:30", locale: "ko-KR", step: 60, labels: { hour: "시", minute: "분", period: "오전/오후", empty: "비어 있음" } }));
  assert.match(ko, /aria-valuetext="오후"/); assert.match(ko, />오후<\/span>/); assert.doesNotMatch(ko, />PM</);
  assert.match(ko, /aria-label="시"/); assert.match(ko, /aria-label="오전\/오후"/);
  assert.match(render(h(TimeField, { "aria-label": "t", locale: "ko-KR", labels: { empty: "비어 있음" } })), /aria-valuetext="비어 있음"/);
  const en = render(h(TimeField, { "aria-label": "t", defaultValue: "14:30", locale: "en-US" }));
  assert.match(en, /aria-valuetext="PM"/); assert.match(en, /aria-label="Hour"/);
});

test("the date pickers pass Calendar's labels on, and translate their own (PK-22)", () => {
  const labels = { nextMonth: "Mois suivant", hasEvents: "Avec événements", clear: "Effacer", panel: "Choisir une date", dates: "Dates du séjour", presets: "Raccourcis", date: "Date saisie" };
  for (const html of [render(h(DatePicker, { labels, clearable: true })), render(h(DateRangePicker, { labels, clearable: true, presets: [{ label: "7 jours", value: { start: "2026-10-01", end: "2026-10-07" } }] }))]) {
    assert.match(html, /aria-label="Mois suivant"/); assert.match(html, />Effacer</); assert.match(html, /aria-label="Choisir une date"/);
    assert.doesNotMatch(html, /aria-label="(Next month|Choose|Presets)|>Clear</);
  }
  const month = render(h(Calendar, { defaultMonth: "2026-10", markers: { "2026-10-05": "info" }, labels }));
  assert.match(month, /aria-description="Avec événements"/);
  assert.match(render(h(Calendar, { layout: "week", defaultValue: "2026-10-05", locale: "fr", labels: { weekOf: day => `Semaine du ${day}` } })), /aria-label="Semaine du [^"]*octobre/);
});

test("Tag picker's remove button and Create row take their words (PK-22)", () => {
  const html = render(h(TagPicker, { "aria-label": "Tags", items: [{ value: "a", label: "Rouge" }], defaultValue: ["a"], labels: { remove: tag => `Retirer ${tag}` } }));
  assert.match(html, /Retirer Rouge/); assert.doesNotMatch(html, /Remove/);
  assert.ok(render(h(Combobox, { "aria-label": "Couleur", items: [], labels: { create: text => `Créer ${text}` } })));
});

test("Chart writes numbers and shares as the locale does (DA-33)", () => {
  const props = { data: [{ x: "A", v: 1234.5 }, { x: "B", v: 1234.5 }], series: [{ key: "v", label: "V" }], x: "x", label: "Sales", view: "table" };
  assert.match(render(h(Chart, { ...props, locale: "de" })), />1\.234,5</);
  assert.match(render(h(Chart, { ...props, locale: "en-US" })), />1,234\.5</);
  assert.match(render(h(Chart, { ...props, kind: "donut", locale: "de" })), />50\s%</);
  assert.match(render(h(Chart, { ...props, locale: "de", formatValue: v => `€${v}` })), />€1234\.5</);
});

test("Code block: controlled, translated, and never folded with no way to open it (DA-26, D-53)", () => {
  const props = { code: "one\ntwo" };
  assert.doesNotMatch(render(h(CodeBlock, { ...props, defaultCollapsed: true })), /data-collapsed/);
  assert.match(render(h(CodeBlock, { ...props, collapsible: true, defaultCollapsed: true })), /data-collapsed=""[^]*Show code/);
  assert.match(render(h(CodeBlock, { ...props, collapsible: true, defaultOpen: false, labels: { show: "Afficher" } })), /data-collapsed=""[^]*Afficher/);
  assert.match(render(h(CodeBlock, { ...props, collapsible: true, open: false, defaultOpen: true })), /data-collapsed=""/);
  assert.doesNotMatch(render(h(CodeBlock, { ...props, collapsible: true, open: true, defaultCollapsed: true })), /data-collapsed/);
  assert.match(render(h(CodeBlock, { ...props, collapsible: true })), /data-open=""/);
  assert.doesNotMatch(render(h(CodeBlock, props)), /data-open|data-collapsed/, "a block that can't fold has neither");
  assert.match(render(h(CodeBlock, { ...props, linkLines: true, labels: { line: n => `Ligne ${n}` } })), /aria-label="Ligne 2"/);
});

test("a timestamp's day is never today's weekday for another day, and its words are the locale's (ST-18)", () => {
  const now = new Date(2026, 9, 19, 16, 0), at = (day, locale = "en-US") => formatTimestamp(new Date(2026, 9, day, 9, 5), now, locale).replace(/\s/g, " ");
  assert.equal(at(12), "Mon, Oct 12 9:05 AM", "seven days ago");
  assert.equal(at(13), "Tuesday 9:05 AM");
  assert.equal(at(21), "Wed, Oct 21 9:05 AM", "two days ahead");
  assert.match(at(19, "de"), /^Heute 0?9:05$/);
  assert.match(at(18, "fr"), /^Hier 0?9:05$/);
});
