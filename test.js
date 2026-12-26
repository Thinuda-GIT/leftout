'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const zlib = require('node:zlib');
const { numbers, sameNumber, blocksFrom, toParts, compare, explain, message, sentences } = require('./core.js');
const { readFile, pdfLines, pdfBlocks } = require('./files.js');

const run = c => compare(toParts(blocksFrom(c.doc)), c.summary);
const short = t => t.replace(/^\d+\. /, '').trim();
const flagged = q => q.lost || q.issues.length > 0;

/** How many parts and sentences are judged right, against what the person who wrote the samples knows. */
function score(cases) {
  const s = { parts: 0, partsRight: 0, missing: 0, missingFound: 0, true: 0, falseAlarms: 0, false: 0, caught: 0, wrong: [] };
  for (const c of cases) {
    const r = run(c);
    for (const p of r.parts) {
      if (c.thin.includes(short(p.title))) continue;
      const gone = c.left.includes(short(p.title)), ok = gone === !p.seen;
      s.parts++; s.partsRight += ok; s.missing += gone; s.missingFound += gone && !p.seen; if (!ok) s.wrong.push(`${c.name}: ${p.title}`);
    }
    for (const q of r.claims.filter(q => !q.label && !q.tiny)) {
      const bad = c.odd.some(o => q.text.startsWith(o));
      if (bad) { s.false++; s.caught += flagged(q); } else { s.true++; s.falseAlarms += flagged(q); }
      if (bad !== flagged(q)) s.wrong.push(`${c.name}: ${q.text}`);
    }
  }
  return s;
}

test('finds what is missing and what is made up in the eight documents it was made with', () => {
  const s = score(require('./samples/known.js'));
  assert.deepEqual(s.wrong, []); assert.equal(s.missing, 22); assert.equal(s.false, 11);
});

test('does as well on five documents it was never adjusted to', () => {
  const s = score(require('./samples/unseen.js'));
  assert.equal(s.parts, 32); assert.equal(s.partsRight, 32); assert.equal(s.missingFound, 11);
  assert.equal(s.falseAlarms, 0); assert.equal(s.false, 8); assert.equal(s.caught, 7);
  assert.match(s.wrong[0], /does not benefit/); // the document says "gain": opposite meaning in other words is beyond it
});

test('still finds the right parts when seven documents are one long one', () => {
  const cases = require('./samples/known.js').filter(c => c.name !== 'Spanish handout'), parts = toParts(blocksFrom(cases.map(c => c.doc).join('\n'))); let wrong = 0;
  assert.ok(parts.length > 50);
  for (const c of cases) { const own = new Set(c.doc.match(/^# .*/gm).map(h => short(h.slice(2)))); for (const p of compare(parts, c.summary).parts) if (!c.thin.includes(short(p.title))) wrong += p.seen !== (own.has(short(p.title)) && !c.left.includes(short(p.title))); }
  assert.ok(wrong <= 4, `${wrong} wrong of ${parts.length * cases.length}`);
});

test('explains each problem in plain words', () => {
  const rent = run(require('./samples/known.js')[2]), say = start => explain(rent.claims.find(c => c.text.startsWith(start))).join(' ');
  assert.equal(say('A deposit of'), '1,500 is not in your document. This part has 1,700, 30.');
  assert.match(say('Pets are allowed'), /says “not” here: “Pets are not allowed without written permission\.”/);
  const m = message(rent);
  assert.match(m, /1\. Parties and property/); assert.match(m, /Rent increases/); assert.match(m, /the document says “not”/i); assert.match(m, /Do not add anything/);
  assert.equal(message(compare(toParts(blocksFrom('# One\nApples grow on tall trees.\n# Two\nBoats sail over deep water.')), 'Apples grow on trees. Boats sail over water.')), '');
});

test('numbers: thousands, decimals, rounding, percentages and words', () => {
  const same = (a, b) => sameNumber(numbers(a)[0], numbers(b)[0]);
  assert.ok(same('1,700', '1.700')); assert.ok(same('1 700', '1700')); assert.ok(same('45%', '45.2 percent')); assert.ok(same('0.25', '25%')); assert.ok(same('1.2 million', '1,200,000')); assert.ok(same('1,200', '1,187'));
  assert.ok(!same('46', '64')); assert.ok(!same('1,500', '1,700')); assert.ok(!same('2', '3')); assert.ok(!same('30', '90')); assert.ok(!same('1917', '1914')); assert.ok(!same('12', '6'));
  assert.deepEqual(numbers('C4 plants, CO2, H1N1 and G3P').length, 0); assert.deepEqual(numbers('On 28 June 1914, 3 of 10').map(n => n.raw), ['28', '1914', '3', '10']);
  const parts = toParts(blocksFrom('# Team\nSeven people work in the garden team every week.\n# Tools\nThe shed holds forty rakes and spades.'));
  assert.deepEqual(compare(parts, 'The garden team has 7 people. The shed holds 40 rakes.').claims.map(flagged), [false, false]);
  assert.deepEqual(compare(parts, 'The garden team has 9 people. The shed holds 40 rakes.').claims.map(flagged), [true, false]);
});

test('cuts texts into parts: headings, numbers, long text without headings, references', () => {
  const titles = t => toParts(blocksFrom(t)).map(p => p.title);
  assert.deepEqual(titles('# A one\ntext about cats and dogs\n## B two\nmore text about birds'), ['A one', 'B two']);
  assert.deepEqual(titles('1. Rent\nThe rent is due on Monday.\n2. Pets\nNo pets in the house.'), ['Rent', 'Pets']);
  assert.deepEqual(titles('Getting started\n\nInstall the program and open it for the first time.\n\nSaving\n\nPress the button to save your work on the disk.'), ['Getting started', 'Saving']);
  const long = Array.from({ length: 12 }, (_, i) => Array(6).fill(`Paragraph ${i} talks about subject number ${i} in a calm way.`).join(' ')).join('\n\n');
  assert.ok(toParts(blocksFrom(long)).length >= 4); assert.ok(toParts(blocksFrom(long)).every(p => p.title.endsWith('…')));
  assert.deepEqual(titles('# Result\nIt works well in practice.\n# References\nSmith, J. (2020). A paper about things.'), ['Result']);
  assert.deepEqual(sentences('Dr. Silva paid 3.5 million. It was e.g. too much. Really?'), ['Dr. Silva paid 3.5 million.', 'It was e.g. too much.', 'Really?']);
});

test('works without spaces between words, and notices two texts that have nothing in common', () => {
  const parts = toParts(blocksFrom('# 猫\n猫は一日の大半を眠って過ごす動物です。\n# 図書館\n図書館では本を無料で借りることができます。'));
  assert.deepEqual(compare(parts, '図書館では本を無料で借りられます。').parts.map(p => p.seen), [false, true]);
  assert.ok(compare(toParts(blocksFrom('# A\nCats sleep all day long.\n# B\nDogs like to run outside.')), 'The stock market fell. Banks lost money. Investors sold shares.').apart);
});

function zip(files) {
  const parts = [], dir = []; let at = 0;
  for (const [name, text] of Object.entries(files)) {
    const data = zlib.deflateRawSync(Buffer.from(text)), n = Buffer.from(name), h = Buffer.alloc(30), c = Buffer.alloc(46);
    h.writeUInt32LE(0x04034b50); h.writeUInt16LE(8, 8); h.writeUInt32LE(data.length, 18); h.writeUInt16LE(n.length, 26);
    c.writeUInt32LE(0x02014b50); c.writeUInt16LE(8, 10); c.writeUInt32LE(data.length, 20); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(at, 42);
    parts.push(h, n, data); dir.push(c, n); at += 30 + n.length + data.length;
  }
  const end = Buffer.alloc(22), d = Buffer.concat(dir); end.writeUInt32LE(0x06054b50); end.writeUInt16LE(Object.keys(files).length, 10); end.writeUInt32LE(d.length, 12); end.writeUInt32LE(at, 16);
  return new Uint8Array(Buffer.concat([...parts, d, end]));
}
const seen = b => b.filter(x => !x.gap).map(x => (x.heading ? '# ' : x.bullet ? '- ' : '') + x.text);

test('reads Word files, whatever language Word is set to', async () => {
  const p = (t, style, extra = '') => `<w:p><w:pPr>${style ? `<w:pStyle w:val="${style}"/>` : ''}${extra}</w:pPr>${t}</w:p>`, r = (t, pr = '') => `<w:r>${pr ? `<w:rPr>${pr}</w:rPr>` : ''}<w:t xml:space="preserve">${t}</w:t></w:r>`;
  const doc = zip({ 'word/styles.xml': '<w:styles><w:style w:type="paragraph" w:styleId="berschrift1"><w:name w:val="heading 1"/></w:style><w:style w:type="paragraph" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>',
    'word/document.xml': `<w:document><w:body>${p(r('Fish ') + r('&amp; chips'), 'berschrift1')}${p(r('Fry them ') + '<w:del w:id="1"><w:r><w:delText>slowly </w:delText></w:r></w:del>' + r('hot.'))}${p(r('A bold line', '<w:b/>'))}${p(r('First thing'), '', '<w:numPr><w:ilvl w:val="0"/></w:numPr>')}<w:p/></w:body></w:document>` });
  assert.deepEqual(seen(await readFile('a.docx', doc)), ['# Fish & chips', 'Fry them hot.', '# A bold line', '- First thing']);
});

test('reads PowerPoint slides in the right order', async () => {
  const slide = (t, ...l) => `<p:sld><p:sp><p:nvPr><p:ph type="title"/></p:nvPr><a:p><a:r><a:t>${t}</a:t></a:r></a:p></p:sp><p:sp><p:nvPr><p:ph idx="1"/></p:nvPr>${l.map(x => `<a:p><a:r><a:t>${x}</a:t></a:r></a:p>`).join('')}</p:sp><p:sp><p:nvPr><p:ph type="sldNum"/></p:nvPr><a:p><a:t>7</a:t></a:p></p:sp></p:sld>`;
  const deck = zip({ 'ppt/presentation.xml': '<p:presentation><p:sldIdLst><p:sldId id="256" r:id="rId9"/><p:sldId id="257" r:id="rId3"/></p:sldIdLst></p:presentation>', 'ppt/_rels/presentation.xml.rels': '<Relationships><Relationship Id="rId3" Target="slides/slide1.xml"/><Relationship Id="rId9" Target="slides/slide2.xml"/></Relationships>', 'ppt/slides/slide1.xml': slide('Second', 'c'), 'ppt/slides/slide2.xml': slide('First', 'a', 'b') });
  assert.deepEqual(seen(await readFile('a.pptx', deck)), ['# First', '- a', '- b', '# Second', '- c']);
});

test('puts the lines of a PDF back together', () => {
  const at = (str, x, y, size = 10, hasEOL = false) => ({ str, transform: [size, 0, 0, size, x, y], width: str.length * size * 0.5, height: size, hasEOL });
  const lines = (n, more) => [at('My thesis', 50, 780, 8), at(`${n}`, 300, 20, 8), at(n === 1 ? 'Results' : 'Limits', 50, 700, 16), at('The model was care-', 50, 670), at('fully tested on', 50, 658), at('new data.', 130, 658), at('It worked.', 50, 646), at('A new paragraph.', 50, 610), ...more];
  const filler = Array.from({ length: 14 }, (_, i) => at('some more words that fill the page with ordinary body text', 50, 570 - 12 * i)), pages = [1, 2, 3].map(n => pdfLines(lines(n, filler), n, 800)), text = seen(pdfBlocks(pages));
  assert.deepEqual(text.slice(0, 2), ['# Results', 'The model was carefully tested on new data. It worked.']); assert.match(text[2], /^A new paragraph\./);
  assert.ok(!text.some(t => /thesis|^\d$/.test(t)), 'running heads and page numbers are gone');
  const slides = seen(pdfBlocks([1, 2, 3].map(n => pdfLines([at(`Topic ${n}`, 50, 500, 28), at('• First point of the slide', 50, 440, 18), at('• Second point', 50, 400, 18), at(`${n}`, 700, 20, 10)], n, 540))));
  assert.deepEqual(slides.slice(0, 4), ['# Topic 1', '- First point of the slide', '- Second point', '# Topic 2']);
});

test('refuses files it cannot read, in plain words', async () => {
  const b = (...n) => new Uint8Array([...n, ...Array(60).fill(0)]);
  await assert.rejects(readFile('a.doc', b(0xd0, 0xcf, 0x11, 0xe0)), /old Office file/); await assert.rejects(readFile('a.png', b(0x89, 0x50, 0x4e, 0x47)), /not supported/); await assert.rejects(readFile('a.docx', b(0x50, 0x4b, 3, 4)), /damaged/);
  await assert.rejects(readFile('a.xlsx', zip({ 'xl/workbook.xml': '<x/>' })), /not supported/);
  assert.deepEqual(seen(await readFile('a.html', new TextEncoder().encode('<head><title>x</title></head><h2>Soup</h2><p>Boil &amp; stir.</p><script>bad()</script><ul><li>Salt</li></ul>'))), ['# Soup', 'Boil & stir.', '- Salt']);
});
