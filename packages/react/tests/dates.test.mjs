import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";
import { fromIso, parseDate, toIso } from "../dist/modules/components/dates.js";
import { Calendar, DatePicker, DateRangePicker } from "../dist/modules/index.js";

const FULL = { month: "long", day: "numeric", year: "numeric" };
test("a typed date is read in the locale's order (SF-50)", () => {
  for (const [text, locale, want] of [
    ["4/10/2026", "en-GB", "2026-10-04"], ["4/10/2026", "en-US", "2026-04-10"], ["04.10.2026", "de", "2026-10-04"], ["4.10.26", "de", "2026-10-04"],
    ["2026/10/4", "ja", "2026-10-04"], ["2026年10月4日", "ja", "2026-10-04"], ["10/4/2026", "ja", "2026-10-04"], ["4 de octubre de 2026", "es", "2026-10-04"],
    ["Sonntag, 4. Oktober 2026", "de", "2026-10-04"], ["4 oct 2026", "fr", "2026-10-04"], ["Oct 5 2026", "en-US", "2026-10-05"], ["5th October 2026", "en-US", "2026-10-05"],
    ["Oct 5 2026", "de", "2026-10-05"], ["2026-10-05", "de", "2026-10-05"], ["10/5/26", "en-US", "2026-10-05"], ["10/5/75", "en-US", "1975-10-05"],
    ["  ", "en-US", null], ["5", "en-US", undefined], ["Oct 2026", "en-US", undefined], ["October 5", "en-US", undefined], ["31/4/2026", "en-GB", undefined],
    ["13/13/2026", "en-US", undefined], ["next friday", "en-US", undefined], ["Oct 5 2026 lunch", "en-US", undefined], ["20261005", "en-US", undefined],
  ]) assert.equal(parseDate(text, locale), want, `${text} in ${locale}`);
});

test("every locale reads back the date it writes, long and numeric (SF-50)", () => {
  for (const locale of ["en-US", "en-GB", "de", "fr", "es", "it", "pt-BR", "nl", "sv", "pl", "ru", "cs", "fi", "tr", "el", "ja", "ko", "zh-CN", "vi", "uk", "hu", "th", "ar-EG", "he", "hi"])
    for (const iso of ["2026-01-02", "2026-03-31", "2026-05-06", "2026-10-04", "2026-12-25"]) for (const options of [FULL, { ...FULL, month: "short" }, { ...FULL, weekday: "long" }, {}]) {
      const text = new Intl.DateTimeFormat(locale, options).format(fromIso(iso));
      assert.equal(parseDate(text, locale), iso, `${locale}: ${text}`);
    }
  assert.equal(toIso(fromIso("2024-02-29")), "2024-02-29");
  assert.equal(fromIso("2026-02-30"), null);
});

test("a date picker's name holds its label and its value; one language for the field and the calendar (SF-50)", () => {
  for (const [html, text] of [
    [renderToString(h(DatePicker, { id: "d", "aria-label": "Start date", defaultValue: "2026-10-04" })), "October 4, 2026"],
    [renderToString(h(DateRangePicker, { id: "d", "aria-label": "Trip", defaultValue: { start: "2026-10-04", end: "2026-10-10" } })), "Oct 4"],
    [renderToString(h(DatePicker, { id: "d", "aria-label": "Start date" })), "Pick a date"],
  ]) {
    assert.match(html, /<button[^>]* id="d"[^>]* aria-labelledby="d d-value"/);
    assert.match(html.split('id="d-value"')[1], new RegExp(`^[^>]*>${text}`));
  }
  assert.match(renderToString(h(DatePicker, { id: "d", "aria-labelledby": "l" })), /aria-labelledby="l d-value"/);
  assert.doesNotMatch(renderToString(h(DatePicker, { id: "d" })), /<button[^>]*aria-labelledby/);
  assert.match(renderToString(h(Calendar, { defaultMonth: "2026-10", locale: "de" })), /Oktober 2026/);
});
