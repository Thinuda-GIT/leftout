'use strict';
// Reads PDF, Word, PowerPoint and plain text files into blocks: { text, heading, bullet, page } or { gap }.

const XML = { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'" };
const unxml = s => s.replace(/&(#x?[\da-f]+|\w+);/gi, (m, e) => XML[e] ?? (e[0] === '#' ? String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : m));

/** Word and PowerPoint files are a zip of XML files. Returns a function that opens one of them. */
function unzip(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), files = {};
  let end = bytes.length - 22;
  while (end >= 0 && v.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error('This file is damaged. Try saving it again.');
  let at = v.getUint32(end + 16, true);
  for (let i = v.getUint16(end + 10, true); i > 0 && v.getUint32(at, true) === 0x02014b50; i--) {
    const len = v.getUint16(at + 28, true);
    files[new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + len))] = { method: v.getUint16(at + 10, true), size: v.getUint32(at + 20, true), from: v.getUint32(at + 42, true) };
    at += 46 + len + v.getUint16(at + 30, true) + v.getUint16(at + 32, true);
  }
  const open = async name => {
    const f = files[name]; if (!f) return '';
    const start = f.from + 30 + v.getUint16(f.from + 26, true) + v.getUint16(f.from + 28, true), data = bytes.subarray(start, start + f.size);
    return new TextDecoder().decode(f.method ? await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer() : data);
  };
  open.names = Object.keys(files);
  return open;
}

async function readWord(open) {
  const xml = (await open('word/document.xml')).replace(/<mc:Fallback>[\s\S]*?<\/mc:Fallback>|<w:del\s[\s\S]*?<\/w:del>/g, ''), styles = await open('word/styles.xml');
  const heads = new Set([...styles.matchAll(/<w:style\s[^>]*w:styleId="([^"]+)"[^>]*>([\s\S]*?)<\/w:style>/g)].filter(m => /<w:name w:val="(?:heading \d|title)"/i.test(m[2]) || /<w:outlineLvl w:val="[0-8]"/.test(m[2])).map(m => m[1]));
  return [...xml.matchAll(/<w:p(?:\s[^>]*)?>([\s\S]*?)<\/w:p>|<w:p(?:\s[^>]*)?\/>/g)].flatMap(([, p = '']) => {
    const runs = [...p.matchAll(/<w:r(?:\s[^>]*)?>([\s\S]*?)<\/w:r>/g)].map(([, r]) => ({ bold: /<w:b(?:\s*\/>|\s+w:val="(?:1|true|on)")/.test(r), text: [...r.matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>|<w:(tab|br|cr)\b/g)].map(m => (m[2] ? ' ' : unxml(m[1]))).join('') })).filter(r => r.text);
    const text = runs.map(r => r.text).join('').replace(/\s+/g, ' ').trim(), style = p.match(/<w:pStyle w:val="([^"]+)"/)?.[1];
    if (!text) return [{ gap: true }];
    const heading = heads.has(style) || /<w:outlineLvl w:val="[0-8]"/.test(p) || runs.every(r => r.bold || !r.text.trim()) && text.split(' ').length <= 10 && !/[.!?,;]$/.test(text);
    return [{ text, heading, bullet: /<w:numPr>/.test(p) }, ...(heading ? [] : [{ gap: true }])];
  });
}

async function readSlides(open) {
  const links = Object.fromEntries([...(await open('ppt/_rels/presentation.xml.rels')).matchAll(/<Relationship\s[^>]*>/g)].map(([m]) => [m.match(/\bId="([^"]*)"/)?.[1], m.match(/Target="([^"]*)"/)?.[1]]));
  const order = [...(await open('ppt/presentation.xml')).matchAll(/<p:sldId\s[^>]*r:id="([^"]*)"/g)].map(m => links[m[1]]).filter(Boolean), out = [];
  for (const [i, target] of order.entries()) {
    const xml = (await open(target[0] === '/' ? target.slice(1) : 'ppt/' + target)).replace(/<mc:Fallback>[\s\S]*?<\/mc:Fallback>/g, '');
    let title = ''; const lines = [];
    for (const [shape] of xml.matchAll(/<p:sp>[\s\S]*?<\/p:sp>|<p:graphicFrame>[\s\S]*?<\/p:graphicFrame>/g)) {
      const kind = shape.match(/<p:ph\b[^>]*?type="(\w+)"/)?.[1]; if (/^(?:sldNum|dt|ftr|hdr)$/.test(kind)) continue;
      const text = [...shape.matchAll(/<a:p>([\s\S]*?)<\/a:p>/g)].map(([, p]) => [...p.matchAll(/<a:t>([\s\S]*?)<\/a:t>|<a:br\b/g)].map(m => (m[1] === undefined ? ' ' : unxml(m[1]))).join('').replace(/\s+/g, ' ').trim()).filter(Boolean);
      if (/^(?:title|ctrTitle)$/.test(kind)) title = text.join(' '); else lines.push(...text);
    }
    if (lines.length) out.push({ text: title || `Slide ${i + 1}`, heading: true, page: i + 1 }, ...lines.map(text => ({ text, bullet: true, page: i + 1 })));
  }
  return out;
}

/** Lines of a PDF page, in reading order, with their size and place. */
function pdfLines(items, page, height) {
  const lines = []; let now = null;
  for (const t of items) {
    if (t.str === undefined) continue;
    const size = Math.hypot(t.transform[2], t.transform[3]) || t.height, x = t.transform[4], y = t.transform[5];
    if (now && t.str.trim() && (Math.abs(now.y - y) > 0.55 * Math.max(size, now.size) || x < now.right - 3 * size && Math.abs(now.y - y) > 1)) now = null;
    if (t.str) {
      if (!now) lines.push(now = { text: '', size: 0, y, x, right: x, page, high: y / height });
      const gap = x - now.right; if (now.text && gap > 0.18 * size && !/\s$/.test(now.text) && !/^\s/.test(t.str)) now.text += ' ';
      now.text += t.str; if (t.str.trim()) now.size = Math.max(now.size, size); now.right = Math.max(now.right, x + t.width);
    }
    if (t.hasEOL) now = null;
  }
  return lines.map(l => ({ ...l, text: l.text.replace(/\s+/g, ' ').trim() })).filter(l => l.text);
}

/** Turn PDF lines into blocks: drop running heads and page numbers, find headings by size, join broken lines. */
function pdfBlocks(pages) {
  const typical = lines => { const s = lines.flatMap(l => Array(Math.ceil(l.text.length / 10)).fill(Math.round(l.size * 2) / 2)).sort((a, b) => a - b); return s[s.length >> 1] || 10; };
  const all = typical(pages.flat()), same = l => l.text.replace(/\d+/g, '#').toLowerCase(), edge = l => (l.high > 0.9 || l.high < 0.1) && l.size < 1.25 * all, often = new Map(); // a big line at the top is a title
  for (const p of pages) for (const k of new Set(p.filter(edge).map(same))) often.set(k, (often.get(k) || 0) + 1);
  const clean = pages.map(p => p.filter(l => !(edge(l) && (/^(?:page\s*)?[\divxl]+(?:\s*(?:\/|of|von|de)\s*\d+)?$/i.test(l.text) || often.get(same(l)) >= Math.max(3, 0.35 * pages.length)))));
  const body = typical(clean.flat());
  const count = clean.map(p => p.reduce((n, l) => n + l.text.split(' ').length, 0)).filter(Boolean).sort((a, b) => a - b), slides = pages.length > 2 && count[count.length >> 1] < 130;
  const out = [];
  clean.forEach((lines, i) => {
    if (!lines.length) return;
    const page = i + 1, big = Math.max(...lines.map(l => l.size)), head = slides ? lines.findIndex(l => l.size >= big - 0.5) : -1;
    if (slides) { let n = head; while (big > 1.1 * typical(lines) && n + 1 < lines.length && lines[n + 1].size >= big - 0.5 && n - head < 2) n++; const own = lines.slice(head, n + 1), rest = lines.filter(l => !own.includes(l)); if (!rest.length) return; out.push({ text: own.map(l => l.text).join(' '), heading: true, page }); lines = rest; } else out.push({ gap: false, page, mark: true });
    let last = null;
    for (const l of lines) {
      const n = l.text.split(' ').length, heading = !slides && n <= 14 && !/[.,;]$/.test(l.text) && /\p{L}/u.test(l.text) && (l.size >= 1.12 * body || /^\d{1,2}(?:\.\d{1,2})*\.?\s+\p{Lu}/u.test(l.text) && n <= 9 && l.size >= body), bullet = /^[-•▪◦‣·–*]\s?|^\d{1,2}[.)]\s/.test(l.text), prev = out.at(-1);
      const drop = last ? Math.abs(last.y - l.y) : 0;
      if (heading) { if (prev?.heading && prev.page === page && last && Math.abs(last.size - l.size) < 0.6 && drop < 2 * l.size) prev.text += ' ' + l.text; else out.push({ text: l.text, heading: true, page }); } else {
        const joins = prev && !prev.heading && prev.text && !bullet && (last ? drop < 1.75 * Math.max(l.size, last.size) && drop > 0 && !(slides && /[.:]$/.test(prev.text)) : !/[.!?:]$/.test(prev.text)) && !(slides && /^\p{Lu}/u.test(l.text) && l.x <= last?.x + 1);
        if (joins) prev.text = /\p{L}-$/u.test(prev.text) && /^\p{Ll}/u.test(l.text) ? prev.text.slice(0, -1) + l.text : `${prev.text} ${l.text}`;
        else { if (last && drop >= 1.75 * l.size) out.push({ gap: true }); out.push({ text: l.text.replace(/^[-•▪◦‣·–*]\s?/, ''), bullet, page }); }
      }
      last = l;
    }
  });
  return out.filter(b => !b.mark);
}

const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('The PDF reader could not be loaded.')); document.head.append(s); });
async function readPDF(bytes, progress) {
  if (!globalThis.pdfjsLib) { await script('vendor/pdf.worker.js'); await script('vendor/pdf.js'); }
  let doc;
  try { doc = await pdfjsLib.getDocument({ data: bytes, verbosity: 0, useSystemFonts: true, isOffscreenCanvasSupported: false }).promise; } catch (e) { throw new Error(e?.name === 'PasswordException' ? 'This PDF is locked with a password. Save a copy without one first.' : 'This PDF could not be read. Try copying its text and pasting it.'); }
  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) { const page = await doc.getPage(i); pages.push(pdfLines((await page.getTextContent()).items, i, page.view[3] - page.view[1])); progress?.(i, doc.numPages); }
  if (pages.flat().reduce((n, l) => n + l.text.length, 0) < 25 * pages.length) throw new Error('This PDF holds pictures of text, such as a scan, so there are no words to compare. Copy the text with a scanning app first.');
  return pdfBlocks(pages);
}

/** Any supported file to blocks. */
async function readFile(name, bytes, progress) {
  const is = (...b) => b.every((v, i) => bytes[i] === v);
  if (is(0x25, 0x50, 0x44, 0x46)) return readPDF(bytes, progress);
  if (is(0x50, 0x4b)) {
    const open = unzip(bytes);
    const blocks = open.names.includes('word/document.xml') ? await readWord(open) : open.names.includes('ppt/presentation.xml') ? await readSlides(open) : null;
    if (!blocks) throw new Error('This kind of file is not supported. Use PDF, Word, PowerPoint or text.');
    return blocks;
  }
  if (is(0xd0, 0xcf, 0x11, 0xe0)) throw new Error('This is an old Office file. Open it and save it as .docx or .pptx first.');
  if (bytes.subarray(0, 2000).includes(0) && !is(0xff, 0xfe) && !is(0xfe, 0xff)) throw new Error('This kind of file is not supported. Use PDF, Word, PowerPoint or text.');
  let text;
  if (is(0xff, 0xfe)) text = new TextDecoder('utf-16le').decode(bytes); else try { text = new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch { text = new TextDecoder('windows-1252').decode(bytes); }
  if (/\.html?$/i.test(name)) text = unxml(text.replace(/<(script|style|head)[\s\S]*?<\/\1>/gi, '').replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_, n, t) => `\n\n${'#'.repeat(n)} ${t.replace(/<[^>]+>/g, '').trim()}\n`).replace(/<li[^>]*>/gi, '\n- ').replace(/<\/(p|div|tr|ul|ol|table|section)>|<br\s*\/?>/gi, '\n\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/[ \t]+/g, ' '));
  return blocksFrom(text);
}

if (typeof module !== 'undefined') { Object.assign(globalThis, require('./core.js')); module.exports = { unzip, readWord, readSlides, pdfLines, pdfBlocks, readFile }; }
