// Scores the masking rule the web server applies before text goes to Gemini (redactPiiBeforeLlm)
// on the OpenPII validation file. Run from apps/web:
//   node --import tsx ../../ml/eval_pii.mjs
import assert from 'node:assert/strict';
import { createReadStream, readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

import { redactPiiBeforeLlm } from '../apps/web/lib/ai/guardrails.ts';

const LANGS = ['vi', 'id', 'tl', 'en'];
const path = (p) => fileURLToPath(new URL(p, import.meta.url));

// The [start, end) ranges of `source` that the rule replaced with a placeholder.
function removedSpans(source, masked) {
  const kept = masked.split(/\[REDACTED_[A-Z]+\]/);
  const spans = [];
  let at = kept[0].length;
  for (const [i, part] of kept.slice(1).entries()) {
    const next = i === kept.length - 2 ? source.length - part.length : source.indexOf(part, at + 1);
    const prev = spans.at(-1);
    // Two placeholders side by side leave an empty part between them: extend the previous span.
    if (part === '' && i !== kept.length - 2) continue;
    if (prev && prev[1] === at) prev[1] = next;
    else spans.push([at, next]);
    at = next + part.length;
  }
  return spans;
}
assert.deepEqual(removedSpans('a x@y.io b C1234567', 'a [REDACTED_EMAIL] b [REDACTED_ID]'), [[2, 8], [11, 19]]);

// With `<rows.jsonl> <out.json>`: only write the removed ranges of each row, for eval_ner.py.
const [input, output] = process.argv.slice(2);
if (input) {
  const rows = readFileSync(input, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  writeFileSync(output, JSON.stringify(rows.map((r) => removedSpans(r.source_text, redactPiiBeforeLlm(r.source_text).redactedText))));
  process.exit(0);
}

const labels = {};
const stats = Object.fromEntries(LANGS.map((l) => [l, { rows: 0, entities: 0, hidden: 0, removed: 0, correct: 0 }]));
const lines = createInterface({ input: createReadStream(path('data/external/openpii/data/validation.jsonl')), crlfDelay: Infinity });
for await (const line of lines) {
  const row = JSON.parse(line);
  const s = stats[row.language];
  if (!s) continue;
  s.rows += 1;
  const spans = removedSpans(row.source_text, redactPiiBeforeLlm(row.source_text).redactedText);
  for (const m of row.privacy_mask) {
    const hidden = spans.some(([a, b]) => a <= m.start && b >= m.end);
    const label = (labels[m.label] ??= { total: 0, hidden: 0 });
    label.total += 1;
    s.entities += 1;
    if (hidden) {
      label.hidden += 1;
      s.hidden += 1;
    }
  }
  for (const [a, b] of spans) {
    s.removed += 1;
    if (row.privacy_mask.some((m) => m.start < b && m.end > a)) s.correct += 1;
  }
}

const pct = (a, b) => (b ? `${((100 * a) / b).toFixed(1)}%` : '-');
const report = [
  '# Rule-based PII masking on OpenPII 1.5M (validation)',
  '',
  'Rule: `redactPiiBeforeLlm` in apps/web/lib/ai/guardrails.ts. Data: synthetic general-purpose text from Ai4Privacy (CC BY 4.0), not labour documents.',
  '',
  '| Language | Rows | PII items | Fully hidden | Removals that touched PII |',
  '|---|---|---|---|---|',
  ...LANGS.map((l) => `| ${l} | ${stats[l].rows} | ${stats[l].entities} | ${pct(stats[l].hidden, stats[l].entities)} | ${pct(stats[l].correct, stats[l].removed)} |`),
  '',
  '| Label | Items | Fully hidden |',
  '|---|---|---|',
  ...Object.entries(labels).sort((a, b) => b[1].total - a[1].total).map(([k, v]) => `| ${k} | ${v.total} | ${pct(v.hidden, v.total)} |`),
  '',
].join('\n');
writeFileSync(path('reports/pii-rules.md'), report);
console.log(report);
