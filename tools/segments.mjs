/* shared helpers: find the Arabic text nodes and attribute values of an HTML string */
export const AR = /[\u0600-\u06FF]/;
export function strip(html) {
  return html.replace(/<style[\s\S]*?<\/style>/g, m => ' '.repeat(0) + m.replace(/[^\n]/g, ' ')).replace(/<script[\s\S]*?<\/script>/g, m => m.replace(/[^\n]/g, ' '));
}
export function segments(html) {
  const out = new Set();
  const h = strip(html);
  for (const m of h.matchAll(/>([^<>]+)</g)) { const t = m[1].trim(); if (AR.test(t)) out.add(t); }
  for (const m of h.matchAll(/\b(?:alt|aria-label|title|content|placeholder)="([^"]*)"/g)) { const t = m[1].trim(); if (AR.test(t)) out.add(t); }
  return [...out];
}
export function translate(html, dict, missing) {
  const tr = (t) => { if (!AR.test(t)) return t; const v = dict[t.trim()]; if (v === undefined) { missing.add(t.trim()); return t; } return v; };
  const keep = []; // keep style/script blocks untouched
  let h = html.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, m => { keep.push(m); return `\u0001${keep.length - 1}\u0001`; });
  h = h.replace(/>([^<>]+)</g, (m, t) => { if (!AR.test(t)) return m; const lead = t.match(/^\s*/)[0], trail = t.match(/\s*$/)[0]; return '>' + lead + tr(t.trim()) + trail + '<'; });
  h = h.replace(/\b(alt|aria-label|title|content|placeholder|value)="([^"]*)"/g, (m, a, t) => AR.test(t) ? `${a}="${tr(t.trim()).replace(/"/g, '&quot;')}"` : m);
  return h.replace(/\u0001(\d+)\u0001/g, (m, i) => keep[+i]);
}
