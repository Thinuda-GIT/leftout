'use strict';
const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(k => k != null)); return e; };
let blocks = null, result = null;

const fail = text => { $('problem').textContent = text; $('problem').hidden = !text; };

// --- The document ------------------------------------------------------------------------------

async function load(file) {
  if (!file) return;
  fail(''); $('live').textContent = `Reading ${file.name}`;
  $('card').hidden = false; $('doc').hidden = true; $('filename').textContent = file.name; $('fileinfo').textContent = 'Reading…';
  try {
    const got = await readFile(file.name, new Uint8Array(await file.arrayBuffer()), (i, n) => { if (n > 20) $('fileinfo').textContent = `Reading page ${i} of ${n}`; });
    const parts = toParts(got), n = parts.reduce((s, p) => s + words(p.text).length, 0), last = got.findLast?.(b => b.page)?.page;
    if (!parts.length) throw new Error('There is no text in this file.');
    blocks = got; $('fileinfo').textContent = `${last ? plural(last, 'page') + ', ' : ''}${n.toLocaleString('en')} words`; $('live').textContent = 'File ready';
  } catch (e) { forget(); fail(e.message); }
}
function forget() { blocks = null; $('card').hidden = true; $('doc').hidden = false; }
$('file').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; load(f); });
$('remove').addEventListener('click', () => { forget(); $('doc').focus(); });
for (const [type, on] of [['dragover', true], ['dragleave', false], ['drop', false]]) $('drop').addEventListener(type, e => { if (type !== 'dragleave') e.preventDefault(); $('drop').classList.toggle('over', on); });
$('drop').addEventListener('drop', e => { const f = e.dataTransfer.files[0]; if (f) load(f); else if (e.dataTransfer.getData('text')) $('doc').value = e.dataTransfer.getData('text'); });
addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', e => e.preventDefault());

$('try').addEventListener('click', () => { forget(); $('doc').value = EXAMPLE.doc; $('sum').value = EXAMPLE.summary; fail(''); $('form').requestSubmit(); });

$('form').addEventListener('submit', e => {
  e.preventDefault(); fail('');
  const parts = toParts(blocks || blocksFrom($('doc').value)), summary = $('sum').value.trim();
  if (!parts.length) { fail('Add your document first. Paste its text or open a file.'); return $('doc').hidden || $('doc').focus(); }
  if (words(summary).length < 5) { fail('Paste the AI’s summary into the second box.'); return $('sum').focus(); }
  if (parts.length < 2) return fail('This document has only one part, so there is nothing to compare. Paste the whole text, with its headings or empty lines.');
  result = compare(parts, summary);
  if (result.apart) return fail('These two texts hardly share any words. Are they about the same thing, and in the same language?');
  draw();
});

// --- The answer --------------------------------------------------------------------------------

function draw() {
  const { parts, claims } = result, gone = parts.filter(p => !p.seen), bad = claims.filter(c => c.lost || c.issues.length), total = parts.reduce((s, p) => s + p.size, 0), lost = gone.reduce((s, p) => s + p.size, 0) / total;
  $('ask').hidden = true; $('answer').hidden = false;
  $('headline').textContent = gone.length ? `It leaves out ${gone.length} of ${parts.length} parts` : `It touches all ${parts.length} parts`;
  $('sub').textContent = [gone.length ? `If you read only the summary, you miss about ${Math.max(1, Math.round(lost * 100))}% of the document.` : 'Every part of the document is mentioned at least once.', bad.length ? `${plural(bad.length, 'sentence')} in the summary ${bad.length === 1 ? 'needs' : 'need'} a second look.` : 'No sentence in the summary looks made up.'].join(' ');
  const more = gone.length > 12;
  $('gone').replaceChildren(gone.length ? el('ul', {}, ...gone.slice(0, more ? 11 : 12).map(p => el('li', {}, el('a', { href: `#part-${p.id}` }, el('mark', { textContent: name(p) })))), more ? el('li', {}, el('a', { href: `#part-${gone[11].id}`, textContent: `and ${gone.length - 11} more` })) : null) : '');
  $('dockey').replaceChildren(gone.length ? el('span', {}, el('mark', { textContent: 'Yellow' }), ' is what the summary leaves out.') : 'Nothing is missing.');
  $('sumkey').textContent = bad.length ? 'Pink needs a second look. Click any other sentence to see where it comes from.' : 'Click a sentence to see where it comes from.';
  $('document').replaceChildren(...parts.map(part)); smaller();
  $('summary').replaceChildren(...claims.map(claim));
  $('message').textContent = message(result); $('copy').hidden = $('preview').hidden = !$('message').textContent; $('copy').textContent = 'Copy a message for the AI';
  scrollTo(0, 0); $('headline').focus({ preventScroll: true });
}
const name = p => (p.again ? `${p.title} (continued)` : p.title);

function part(p) {
  const lines = []; // sentences back into their lines
  for (const s of p.lines) { if (s.first || !lines.length) lines.push([]); lines.at(-1).push(s); }
  return el('section', { className: 'part', id: `part-${p.id}` },
    p.named || !p.seen || p.page ? el('div', { className: 'where' }, p.seen ? null : el('b', { textContent: 'Left out' }), p.page ? el('span', { textContent: `page ${p.page}` }) : null) : null,
    p.named ? el('h3', {}, p.seen ? name(p) : el('mark', { textContent: name(p) })) : null,
    ...lines.map(l => el('p', { className: l[0].bullet ? 'item' : '' }, ...l.flatMap((s, i) => [i ? ' ' : '', p.seen ? el('span', { textContent: s.text, className: s.kept < 0.34 ? 'may' : '' }) : el('mark', { textContent: s.text })]))));
}
function smaller() { const on = $('small').checked; document.querySelectorAll('#document .may').forEach(e => e.classList.toggle('gap', on)); }
$('small').addEventListener('change', smaller);

function claim(c) {
  if (c.label) return el('p', { className: 'title', textContent: c.text });
  const notes = c.lost || c.issues.length ? explain(c) : [];
  const text = notes.length ? el('mark', { textContent: c.text }) : c.text;
  return el('p', {}, c.parts.length ? el('a', { href: `#part-${c.parts[0]}`, title: `From: ${name(result.parts[c.parts[0]])}` }, text) : text, ...notes.map(n => el('small', { textContent: n })));
}

$('copy').addEventListener('click', async () => {
  const t = $('message').textContent;
  try { await navigator.clipboard.writeText(t); } catch { $('preview').open = true; const r = document.createRange(); r.selectNodeContents($('message')); getSelection().removeAllRanges(); getSelection().addRange(r); document.execCommand('copy'); }
  $('copy').textContent = 'Copied. Paste it into your chat'; $('live').textContent = 'Copied';
});
$('again').addEventListener('click', () => { $('answer').hidden = true; $('ask').hidden = false; history.replaceState(null, '', location.pathname + location.search); scrollTo(0, 0); $('sum').focus(); });

const EXAMPLE = {
  doc: `# Why accuracy is not enough
- A model that always says "no disease" is 99% accurate when 1 in 100 people is ill
- Class imbalance hides bad models
- Always compare with the majority class baseline
# Confusion matrix
- Four counts: true positives, false positives, false negatives, true negatives
- Rows are the real classes, columns the predictions
- Every other measure is worked out from these four
# Precision and recall
- Precision: of everything flagged, how much was right
- Recall: of everything that should be flagged, how much was found
- Raising the threshold usually raises precision and lowers recall
# ROC curve and AUC
- Plots true positive rate against false positive rate for every threshold
- AUC 0.5 is guessing, 1.0 is perfect
- Can look too good when positives are rare; use precision-recall curves then
# Cross-validation
- Split the data into 5 or 10 folds, train on all but one, average the scores
- Use stratified folds when classes are imbalanced
- For time series, never train on the future
# Data leakage
- Information from the test set sneaks into training
- Common cause: scaling or selecting features before splitting
- Sign: results that look too good to be true
# Calibration
- Does a predicted 70% happen 70% of the time?
- Reliability diagrams compare predicted and observed frequencies
- Platt scaling and isotonic regression fix a badly calibrated model
# Exam information
- Two hours, closed book, calculators allowed
- Bring your student card`,
  summary: `Accuracy can be misleading when one class is rare: if only 1% of people are sick, a model that never predicts illness still scores 99%. The confusion matrix breaks results into true and false positives and negatives.
Precision tells you how many of the flagged cases were right, while recall tells you how many of the cases that should be flagged were found. ROC curves show performance over all thresholds, with an AUC of 0.7 meaning random guessing.
Cross-validation splits the data into folds and averages the scores, which gives a more reliable estimate. Random forests usually achieve the best results on tabular data.`,
};
