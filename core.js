'use strict';
// Compare a document with a summary of it: which parts are missing, and which statements are not in the document.
//
// Every part of the document has words that belong mostly to that part. A summary sentence "comes from" the parts whose
// own words it uses. Parts that no sentence comes from were left out. Sentences that come from nowhere were made up.

const sum = a => a.reduce((s, v) => s + v, 0);
const uniq = a => [...new Set(a)];

// --- Words ---------------------------------------------------------------------------------------

const STOP = new Set(`a about above across after again against all almost also although always am among an and another any are as at away back be became because become been before being below between both but by came can could did do does doing done down during each either else enough etc even ever every everybody everyone everything few first for from further get gets getting give given gives go goes going got had has have having he her here hers him his how however i if in into is it its itself just keep last least less let like made mainly make makes making many may me might more most mostly much must my need needs neither no nor not nothing now of off often on once one only onto or other others our out over own per perhaps put quite rather really same say says see seem seems several shall she should since so some somebody something soon still such take taken takes than that the their them then there these they thing things this those though three through thus to together too took toward towards two under until up upon us use used useful uses using usually very was way we well went were what when where whether which while who whole whom whose why will with within without would yet you your
de la el los las un una unos unas y o en con por para que se su sus al del es son como mas pero si lo le les ya muy sin sobre entre este esta estos estas ese esa hay ser esta estan tambien cuando donde
le les des du et ou dans avec pour par ne pas plus que qui se sa ses son sur est sont une ce cette ces il elle ils elles nous vous leur leurs aux mais comme tres
der die das und oder in den dem des ein eine einer eines einem einen ist sind war mit von zu zum zur auf fur im am nicht auch als an bei aus nach wie wenn dass sich es er sie wir ihr hat haben wird werden kann nur noch so
o os um uma uns umas e em no na nos nas do da dos das com ao aos pelo pela nao mais ou seu sua seus suas foi sao il lo gli i di che non per tra fra nel nella dei delle degli sono piu anche questo questa`.split(/\s+/));
const NEGATIVE = new Set('not no never none nobody nothing neither nor without cannot cant dont doesnt didnt isnt arent wasnt werent wont shouldnt mustnt nunca sin ningun ninguna nadie tampoco pas jamais sans aucun aucune nicht kein keine keinen keiner nie ohne nao nem sem nenhum non mai senza nessun niet geen nooit zonder'.split(' '));
const ENDINGS = /(?:izations?|isations?|ational|fulness|iveness|ations?|ciones|cion|mente|ments?|ities|ity|ness|ingly|edly|ings?|ied|ies|ers?|ors?|ed|es|ly|als?|ives?|ize[ds]?|ise[ds]?|adas?|ados?|idas?|idos?|ando|iendo|as|os|s)$/;
const fold = w => w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').replace(/['’]s$/, '').replace(/['’]/g, '');

/** A rough stem, so that "calibrated" and "calibration" count as the same word. */
function stem(w) {
  if (w.length < 4 || /\d/.test(w)) return w;
  let s = w;
  for (let i = 0; i < 2; i++) { const t = s.replace(ENDINGS, ''); if (t.length < 3 || t === s) break; s = t; }
  s = s.replace(/(?:ie|[aeioy])$/, m => (s.length - m.length >= 3 ? '' : m)).replace(/([bdfgklmnprst])\1$/, '$1');
  return s;
}

const segment = typeof Intl !== 'undefined' && Intl.Segmenter ? { word: new Intl.Segmenter(undefined, { granularity: 'word' }), sentence: new Intl.Segmenter(undefined, { granularity: 'sentence' }) } : null;
const UNSPACED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u;

/** The words of a text: { raw, low, key, at }. Works for scripts without spaces too. */
function words(text) {
  const out = [];
  const add = (raw, at) => { const low = fold(raw); if (low) out.push({ raw, low, key: stem(low), at }); };
  if (segment && UNSPACED.test(text)) { for (const s of segment.word.segment(text)) if (s.isWordLike) add(s.segment, s.index); } else for (const m of text.matchAll(/[\p{L}\p{M}\p{N}]+(?:[.,'’][\p{L}\p{M}\p{N}]+)*/gu)) add(m[0], m.index);
  return out;
}
const isStop = w => STOP.has(w.low) || (w.low.length < 2 && !/\d|\p{Lo}/u.test(w.low));
const content = text => words(text).filter(w => !isStop(w) && !/^\d/.test(w.low));


// --- Numbers -------------------------------------------------------------------------------------

const COUNT = {};
`one uno un eins ein uma um|two dos deux zwei dois due|three tres trois drei tre|four cuatro quatre vier quatro quattro|five cinco cinq funf cinque|six seis sechs sei|seven siete sept sieben sete sette|eight ocho huit acht oito otto|nine nueve neuf neun nove|ten diez dix zehn dez dieci|eleven once onze elf undici|twelve doce douze zwolf doze dodici|thirteen|fourteen|fifteen quince quinze|sixteen|seventeen|eighteen|nineteen|twenty veinte vingt zwanzig vinte venti`.split('|').forEach((g, i) => g.split(' ').forEach(w => { COUNT[w] ??= i + 1; }));
Object.assign(COUNT, { zero: 0, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1000, half: 50, quarter: 25, third: 33, dozen: 12, double: 2, doubled: 2, twice: 2, triple: 3, once: 1 });
const SCALE = { thousand: 1e3, k: 1e3, million: 1e6, millions: 1e6, m: 1e6, mn: 1e6, billion: 1e9, bn: 1e9, mil: 1e3, millones: 1e6, mille: 1e3, millionen: 1e6 };

/** Numbers in a text. "1,700" can mean 1700 or 1.7, so each one keeps every value it could have. */
function numbers(text) {
  const out = [];
  for (const m of text.matchAll(/(?<![\p{L}\d.,])\d+(?:[.,\u00a0 ]\d{3})*(?:[.,]\d+)?(?![\p{L}\d])(?:\s?(k|m|mn|bn|thousand|million|millions|billion|mil|millones|mille|millionen)\b)?/giu)) {
    const raw = m[0].replace(/\s*[a-z]+$/i, ''), digits = raw.replace(/[\u00a0 ]/g, ''), all = [parseFloat(digits.replace(/,/g, '')), parseFloat(digits.replace(/\./g, '').replace(',', '.'))].filter(Number.isFinite), by = SCALE[m[1]?.toLowerCase()] ?? 1;
    out.push({ raw: m[0], at: m.index, values: uniq(all.map(v => v * by)), places: (digits.split(/[.,]/)[1] ?? '').length });
  }
  return out;
}
const spoken = text => words(text).filter(w => w.low in COUNT).map(w => ({ raw: w.raw, at: w.at, values: [COUNT[w.low]] }));

/** The same number, or a fair rounding of it: 45 for 45.2, 1,200 for 1,187. */
function sameNumber(a, b) {
  return a.values.some(x => b.values.some(y => {
    if (x === y) return true;
    if (!x || !y) return false;
    const keep = Math.max(1, String(Math.abs(x)).replace('.', '').replace(/^0+|0+$/g, '').length), r = Number(y.toPrecision(keep));
    return keep >= 2 && r === x || Math.abs(x * 100 - y) < 1e-9 || Math.abs(x - y * 100) < 1e-9 || Math.abs(x - y) / Math.abs(y) < 0.004 && Math.abs(x) >= 10 && !Number.isInteger(y);
  }));
}

// --- Cutting up the texts ----------------------------------------------------------------------------

const SHORT = /(?:\b(?:Dr|Mr|Mrs|Ms|Prof|St|vs|e\.g|i\.e|etc|Fig|No|approx|al|cf|Inc|Ltd|Jr|Sr|[A-Z])\.)\s*$/;
function sentences(line) {
  const out = [];
  const pieces = segment ? [...segment.sentence.segment(line)].map(s => s.segment) : line.split(/(?<=[.!?…])\s+/);
  for (const p of pieces) { if (out.length && SHORT.test(out.at(-1))) out[out.length - 1] += p; else out.push(p); }
  return out.map(s => s.trim()).filter(Boolean);
}
const bare = l => l.replace(/\*\*|__|`/g, '').replace(/^\s*(?:#{1,6}\s+|>\s*)/, '').replace(/^\s*(?:[-*•▪◦‣·–]|\d{1,2}[.)]|[a-z]\))\s+/i, '').trim();

/** Is this line a heading? `next` is the line after it. */
function headingLevel(line, before, next) {
  const t = line.trim(), md = t.match(/^(#{1,6})\s+\S/);
  if (md) return md[1].length;
  const plain = bare(t), n = plain.split(/\s+/).length;
  if (!plain || n > 12 || /[.,;:!]$/.test(plain) && !/:$/.test(plain) || /^\s*[-*•▪◦‣·–]\s/.test(t)) return 0;
  if (/^\*\*[^*]+\*\*:?$/.test(t)) return 3;
  const num = t.match(/^(\d{1,2}(?:\.\d{1,2})*)\.?\s+\p{Lu}/u);
  if (num && n <= 10 && (!before || !/^\d{1,2}[.)]\s/.test(before)) && next && !/^\d{1,2}[.)]\s/.test(next)) return num[1].split('.').length + 1;
  if (/^(?:chapter|section|part|slide|lecture|unit|week|module)\s+\w+/i.test(plain)) return 2;
  if (n <= 9 && plain.length <= 70 && !before && next && (next.length > plain.length * 1.5 || /^\s*[-*•▪◦‣·]/.test(next)) && /^[\p{Lu}\d¿¡“"]/u.test(plain) && !/[.?!…]$/.test(plain.replace(/\?$/, ''))) return 4;
  return 0;
}

/** Plain text to blocks: { text, heading } with empty lines as breaks. */
function blocksFrom(text) {
  const lines = text.replace(/\r\n?/g, '\n').replace(/[\u200b\ufeff]/g, '').split('\n').map(l => l.replace(/\s+$/, '')), out = [];
  lines.forEach((l, i) => {
    if (!l.trim()) { out.push({ gap: true }); return; }
    const level = headingLevel(l, (lines[i - 1] || '').trim(), (lines[i + 1] || lines[i + 2] || '').trim());
    out.push({ text: bare(l), heading: level > 0, bullet: /^\s*(?:[-*•▪◦‣·–]|\d{1,2}[.)])\s/.test(l) });
  });
  return out;
}

/** Blocks to parts of a readable size, each with a title and its sentences. */
function toParts(blocks) {
  const parts = []; let now = null, title = '';
  const size = p => p.n, open = (t, more) => { now = { title: t, lines: [], n: 0, page: more?.page, again: more?.again }; parts.push(now); };
  let gap = false;
  for (const b of blocks) {
    if (b.gap) { gap = true; continue; }
    const n = words(b.text).length;
    if (b.heading) { title = b.text.replace(/:$/, ''); open(title, b); gap = false; continue; }
    if (!now || b.page !== undefined && b.newPage && !now.n) { if (!now) open('', b); }
    if (now.n >= 160 && (gap || now.n >= 260) || !title && now.n >= 60 && gap) open(title, { page: b.page, again: !!title });
    now.lines.push({ text: b.text, bullet: b.bullet }); now.n += n; gap = false;
  }
  const real = parts.filter(p => size(p) >= 3 && !/^(?:\d+\.?\s*)?(?:references|bibliography|literature|works cited|contents|table of contents|index|further reading|literatur|bibliograf[ií]a|bibliographie|inhalt|sommaire|[ií]ndice)$/i.test(p.title));
  return real.map((p, i) => ({ id: i, title: p.title || sentences(p.lines[0].text)[0].split(/\s+/).slice(0, 8).join(' ') + '…', named: !!p.title, again: !!p.again, page: p.page, text: p.lines.map(l => l.text).join('\n'), sentences: p.lines.flatMap(l => sentences(l.text).map((t, k) => ({ text: t, first: k === 0, bullet: l.bullet }))) }));
}

// --- Comparing ---------------------------------------------------------------------------------------

const SAME = { co2: ['carbon', 'dioxide'], h2o: ['water'], usa: ['united', 'state'], us: ['united', 'state'], uk: ['united', 'kingdom'], eu: ['europe', 'union'], ai: ['artificial', 'intelligence'], ml: ['machine', 'learning'] };
const SOFT = new Set('avoid ban banned forbid forbidden prohibit prohibited refuse refused exclude excluded unable impossible unlikely instead rather unless except hardly rarely lack lacks fail fails failed stop stops prevent prevents evitar prohibido verboten interdit eviter vermeiden'.split(' '));
const MONTHS = new Set('january february march april may june july august september october november december monday tuesday wednesday thursday friday saturday sunday english i earth tierra terre erde terra internet god'.split(' '));

function compare(parts, summary) {
  const N = parts.length, sets = parts.map(p => new Set(content(`${p.title}\n${p.text}`).map(w => w.key)));
  const df = new Map(); sets.forEach(s => s.forEach(k => df.set(k, (df.get(k) || 0) + 1)));
  const top = Math.log((N + 1) / 1.5) || 1, weight = k => Math.max(0.05, Math.log((N + 1) / ((df.get(k) || 0) + 0.5)) / top); // 1 = belongs to one part only
  const all = parts.map(p => `${p.title}\n${p.text}`).join('\n'), docWords = new Set(words(all).map(w => w.low)), docStarts = new Set([...docWords].map(w => w.slice(0, 5)));
  const nums = parts.map(p => { const t = `${p.title}\n${p.text}`; return [...numbers(t), ...spoken(t)]; });
  const initials = (() => { const w = words(all), s = new Set(); for (let i = 0; i < w.length; i++) for (let n = 2; n <= 5; n++) if (i + n <= w.length) s.add(w.slice(i, i + n).map(x => x.low[0]).join('')); return s; })();
  const keysOf = t => uniq(content(t).flatMap(w => SAME[w.low] || [w.key]));

  const claims = [];
  for (const line of summary.replace(/\r\n?/g, '\n').split('\n')) {
    const t = bare(line); if (!t) continue;
    const label = /^\s*#{1,6}\s/.test(line) || /^\*\*[^*]+\*\*:?\s*$/.test(line.trim()) || /:$/.test(t) && t.split(/\s+/).length <= 8;
    for (const s of sentences(t)) claims.push({ text: s, label });
  }
  for (const c of claims) {
    const keys = keysOf(c.text), total = sum(keys.map(weight)) || 1, own = numbers(c.text);
    const from = sets.map((set, i) => sum(keys.filter(k => set.has(k)).map(weight)) + 0.5 * own.filter(n => nums[i].some(m => m.values.some(v => n.values.includes(v)))).length);
    const best = Math.max(0, ...from);
    c.keys = keys; c.strength = best; c.support = Math.min(1, best / total);
    c.parts = best >= 1.2 ? from.map((v, i) => [v, i]).filter(([v]) => v >= 0.62 * best && v >= 1.2).sort((a, b) => b[0] - a[0]).map(([, i]) => i) : [];
    c.tiny = keys.length < 2 && !own.length;
    c.lost = !c.label && !c.tiny && (c.support < 0.2 && best < 2.5 || c.support < 0.12 || !c.parts.length);
    c.issues = [];
    if (c.label || c.tiny) continue;
    if (c.lost) { c.parts = []; }
    const near = c.lost ? parts.map((_, i) => i) : from.map((v, i) => [v, i]).filter(([v]) => v >= 0.45 * best).map(([, i]) => i);
    for (const n of own) {
      if (near.some(i => nums[i].some(m => sameNumber(n, m)))) continue;
      const elsewhere = nums.some(l => l.some(m => m.values.some(v => n.values.includes(v))));
      c.issues.push({ kind: 'number', found: n.raw, elsewhere, here: c.lost ? [] : uniq(nums[c.parts[0]].map(m => m.raw)).slice(0, 8) });
    }
    const names = unknownNames(c.text);
    if (names.length) c.issues.push({ kind: 'name', found: names.join(', ') });
    if (!c.lost) { const flip = turned(c); if (flip) c.issues.push(flip); }
  }

  function unknownNames(t) {
    const w = words(t), caps = w.filter(x => /^\p{Lu}/u.test(x.raw)), out = [];
    if (caps.length > 0.4 * w.length && w.length > 4) return []; // a title, or a language that capitalises nouns
    for (const x of w) {
      const start = x.at === 0 || /[.!?:;“"'(\n]\s*$/.test(t.slice(0, x.at)), odd = /^\p{Lu}/u.test(x.raw) || /\p{L}\d|\d\p{L}/u.test(x.raw);
      if (!odd || start && !/^\p{Lu}{2,}/u.test(x.raw) || STOP.has(x.low) || MONTHS.has(x.low) || SAME[x.low] || x.low.length < 2) continue;
      if (docWords.has(x.low) || x.low.length >= 5 && docStarts.has(x.low.slice(0, 5)) || df.has(x.key)) continue;
      if (/^\p{Lu}{2,5}s?$/u.test(x.raw) && initials.has(x.low.replace(/s$/, ''))) continue;
      out.push(x.raw);
    }
    return uniq(out);
  }

  /** The document says "not" and the summary does not, or the other way round. */
  function turned(c) {
    const count = (t, set) => words(t).filter(w => set.has(w.low) || /n['’]t$/i.test(w.raw)).length, soft = t => words(t).filter(w => SOFT.has(w.low)).length, mine = new Set(c.keys);
    const clauses = c.text.split(/[,;:]|\b(?:but|while|whereas|although|pero|mais|aber)\b/i).map(t => [t, new Set(keysOf(t))]);
    for (const i of c.parts.slice(0, 2)) for (const q of parts[i].sentences) {
      const k = keysOf(q.text); if (k.length < 2) continue;
      if (sum(k.filter(x => mine.has(x)).map(weight)) / sum(k.map(weight)) < 0.62) continue;
      const about = clauses.filter(([, s]) => k.some(x => s.has(x))).map(([t]) => t).join(' , '), theirs = count(q.text, NEGATIVE); // only the clauses that talk about the same thing
      if (theirs > count(about, NEGATIVE) + soft(about)) return { kind: 'not', said: q.text };
      if (count(about, NEGATIVE) && !theirs && !count(parts[i].text, NEGATIVE) && !soft(parts[i].text)) return { kind: 'extra not', said: q.text };
    }
    return null;
  }

  const covered = parts.map((p, i) => {
    const by = claims.map((c, k) => [c, k]).filter(([c]) => !c.lost && c.parts.includes(i)).map(([, k]) => k), said = new Set(by.flatMap(k => claims[k].keys));
    const near = by.length ? said : new Set();
    const lines = p.sentences.map(q => { const k = keysOf(q.text), t = sum(k.map(weight)); return { ...q, kept: t > 0 && k.length > 0 ? sum(k.filter(x => near.has(x)).map(weight)) / t : by.length ? 1 : 0 }; });
    return { by, lines, seen: by.length > 0, size: words(p.text).length };
  });
  const missing = parts.filter((_, i) => !covered[i].seen), real = claims.filter(c => !c.label && !c.tiny);
  const apart = real.length > 1 && real.filter(c => c.lost).length > 0.8 * real.length;
  return { parts: parts.map((p, i) => ({ ...p, ...covered[i] })), claims, missing: missing.map(p => p.id), apart };
}

// --- What to send back to the AI ------------------------------------------------------------------------

const cut = (t, n) => { t = t.replace(/\s+/g, ' ').trim(); return t.length <= n ? t : t.slice(0, n).replace(/\s+\S*$/, '') + ' …'; };
const plural = (n, one, more = one + 's') => `${n} ${n === 1 ? one : more}`;

/** One plain sentence per problem in a claim. */
function explain(c) {
  if (c.lost && !c.issues.some(i => i.kind === 'number' || i.kind === 'name')) return ['This is not in your document.'];
  return [...(c.lost ? ['This is not in your document.'] : []), ...c.issues.filter(i => !(c.lost && i.kind === 'number')).map(i => {
    if (i.kind === 'number') return `${i.found} is ${i.elsewhere ? 'in another part of your document, but not here' : 'not in your document'}.${i.here.length ? ` This part has ${i.here.join(', ')}.` : ''}`;
    if (i.kind === 'name') return `Not in your document: ${i.found}.`;
    return i.kind === 'not' ? `Your document says “not” here: “${cut(i.said, 220)}”` : `Your document does not say “not” here: “${cut(i.said, 220)}”`;
  })];
}

function message(r) {
  const gone = r.parts.filter(p => !p.seen), bad = r.claims.filter(c => c.lost || c.issues.length), out = [];
  if (gone.length) out.push('Your summary of my document leaves some parts out. Please add them, using only what the document says:', ...gone.slice(0, 25).map((p, i) => `${i + 1}. ${p.named ? `${p.title}: ` : ''}${cut(p.text, 260)}`), ...(gone.length > 25 ? [`(and ${gone.length - 25} more parts)`] : []));
  if (bad.length) out.push(`${out.length ? '\nPlease' : 'Please'} also check these sentences. Correct them or take them out:`.replace(out.length ? '' : ' also', ''), ...bad.map(c => `- “${cut(c.text, 240)}” ${explain(c).join(' ').replace(/your document/g, 'the document').replace(/Your document/g, 'The document')}`));
  if (out.length) out.push('\nDo not add anything that is not in the document.');
  return out.join('\n');
}

if (typeof module !== 'undefined') module.exports = { words, content, stem, numbers, spoken, sameNumber, sentences, blocksFrom, toParts, compare, explain, message, cut, plural, uniq, sum };
