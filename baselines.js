// Section 02, "Do existing models keep the text?": the before/after slider, the two charts and the video
// comparison. Scores come from media/baselines/data.js (BASELINE_DATA).
{
const D = BASELINE_DATA;
const DIR = 'media/baselines/';
const REALTIME = 0.05;  // 50 ms per frame, 20 fps
const fmtSec = s => s < 1 ? Math.round(s * 1000) + ' ms' : s + ' s';
const isFast = s => s <= REALTIME;
const esc = v => String(v).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const $ = id => document.getElementById(id);
const STYLE_NAMES = {black_zigzag: 'Black zigzag', pink_zigzag: 'Pink zigzag'};

function styleButtons(box, current) {
  box.innerHTML = Object.keys(STYLE_NAMES).map(s =>
    `<button type="button" data-s="${s}" aria-pressed="${s === current}"><img src="${DIR}style_${s}.jpg" alt="">${STYLE_NAMES[s]}</button>`).join('');
}

/* ---------- before / after slider ---------- */
let style = 'black_zigzag', model = 'magenta';

function drawCompare() {
  const m = D.crops[style].find(c => c.id === model);
  $('blAfter').src = `${DIR}crop_${model}_${style}.jpg`;
  $('blAfter').alt = `${m.name} output, ${STYLE_NAMES[style]} style`;
  $('blTagR').textContent = m.name;
  $('blReadout').innerHTML = `<b>${esc(m.name)}</b>: text accuracy ${m.text.toFixed(2)} (photo ${D.original_text.toFixed(2)}), ` +
    `style ${m.style.toFixed(2)}, ${fmtSec(m.sec)} per image${isFast(m.sec) ? ', real time' : ''}. ` +
    `Scores are the ${STYLE_NAMES[style].toLowerCase()} average over 24 views.`;
  $('blModels').innerHTML = D.crops[style].map(c =>
    `<button type="button" data-m="${c.id}" aria-pressed="${c.id === model}">${esc(c.name)}` +
    `<small class="${isFast(c.sec) ? 'fast' : ''}">text ${c.text.toFixed(2)} · ${fmtSec(c.sec)}</small></button>`).join('');
}

$('blSlide').addEventListener('input', () => $('blCompare').style.setProperty('--p', $('blSlide').value + '%'));
$('blModels').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  model = b.dataset.m; drawCompare();
  document.querySelector(`#blModels [data-m="${model}"]`).focus();
});
$('blStyles').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  style = b.dataset.s; styleButtons($('blStyles'), style); drawCompare();
});
styleButtons($('blStyles'), style);
drawCompare();

/* ---------- charts ---------- */
const NS = 'http://www.w3.org/2000/svg';
// label position per model: [dx, dy, anchor]
const LAB_A = {magenta: [-9, 4, 'end'], aesfa: [9, 4, 'start'], samam: [9, 4, 'start'], stylegallery: [-9, 4, 'end'],
  flux2klein: [9, 4, 'start'], qwenimage21: [9, 4, 'start'], qie2511: [-9, -6, 'end'], qie2509: [-9, 15, 'end'], telestylev2: [9, 4, 'start']};
const LAB_B = {magenta: [9, 4, 'start'], aesfa: [9, 4, 'start'], samam: [-9, 4, 'end'], stylegallery: [-9, 4, 'end'],
  flux2klein: [-9, 4, 'end'], qwenimage21: [-9, 17, 'end'], qie2511: [-9, -8, 'end'], qie2509: [0, 21, 'middle'], telestylev2: [-9, 15, 'end']};

function el(tag, attrs, parent, text) {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (text !== undefined) n.textContent = text;
  parent.appendChild(n);
  return n;
}

function drawChart(svg, tip, kind) {
  svg.innerHTML = '';
  const W = svg.clientWidth, H = svg.clientHeight;
  const L = 40, R = 14, T = 12, B = 40;
  const y = v => T + (1 - v) * (H - T - B);
  let x, ticks;
  if (kind === 'a') {
    const lo = -0.01, hi = 0.27;
    x = v => L + (v - lo) / (hi - lo) * (W - L - R);
    ticks = [0, 0.05, 0.1, 0.15, 0.2, 0.25].map(v => [v, v.toFixed(2)]);
  } else {
    const lo = Math.log10(0.008), hi = Math.log10(120);
    x = v => L + (Math.log10(v) - lo) / (hi - lo) * (W - L - R);
    ticks = [[0.01, '10 ms'], [0.1, '0.1 s'], [1, '1 s'], [10, '10 s'], [100, '100 s']];
    el('rect', {x: x(0.008), y: T, width: x(REALTIME) - x(0.008), height: H - T - B, class: 'band-rt'}, svg);
    el('text', {x: x(0.008) + 7, y: y(0) - 8, class: 'band-label'}, svg, 'real time');
  }
  const ax = el('g', {class: 'axis'}, svg);
  for (const v of [0, 0.25, 0.5, 0.75, 1]) {
    el('line', {x1: L, x2: W - R, y1: y(v), y2: y(v), class: 'gl'}, ax);
    el('text', {x: L - 8, y: y(v) + 4, 'text-anchor': 'end'}, ax, v.toFixed(2));
  }
  for (const [v, t] of ticks) el('text', {x: x(v), y: H - B + 20, 'text-anchor': 'middle'}, ax, t);
  el('text', {x: W - R, y: H - 4, 'text-anchor': 'end'}, ax,
     kind === 'a' ? 'style strength (CLIP) →' : 'seconds per image, log →');
  // the unstylised photo
  el('line', {x1: L, x2: W - R, y1: y(D.original_text), y2: y(D.original_text), class: 'ref'}, svg);
  if (kind === 'a') {
    el('circle', {cx: x(0), cy: y(D.original_text), r: 5, class: 'orig'}, svg);
    el('text', {x: W - R, y: y(D.original_text) - 8, 'text-anchor': 'end', class: 'note'}, svg, 'unstylised photo');
  }
  const lab = kind === 'a' ? LAB_A : LAB_B;
  for (const m of D.image_models) {
    const cx = x(kind === 'a' ? m.style : m.sec), cy = y(m.text);
    el('circle', {cx, cy, r: 6, class: isFast(m.sec) ? 'fast' : 'slow'}, svg);
    const [dx, dy, anchor] = lab[m.id];
    el('text', {x: cx + dx, y: cy + dy, 'text-anchor': anchor, class: isFast(m.sec) ? 'rt' : ''}, svg, m.name);
    const hit = el('circle', {cx, cy, r: 16, class: 'hit', tabindex: 0, 'aria-label':
      `${m.name}: text ${m.text.toFixed(2)}, style ${m.style.toFixed(2)}, ${fmtSec(m.sec)} per image`}, svg);
    const show = () => {
      tip.innerHTML = `<b>${esc(m.name)}</b><br>text ${m.text.toFixed(2)} · style ${m.style.toFixed(2)} · ${fmtSec(m.sec)}`;
      tip.style.left = (svg.offsetLeft + cx) + 'px';
      tip.style.top = (svg.offsetTop + cy) + 'px';
      tip.classList.add('on');
    };
    const hide = () => tip.classList.remove('on');
    hit.addEventListener('pointerenter', show); hit.addEventListener('pointerleave', hide);
    hit.addEventListener('focus', show); hit.addEventListener('blur', hide);
  }
}
const drawCharts = () => { drawChart($('blChartA'), $('blTipA'), 'a'); drawChart($('blChartB'), $('blTipB'), 'b'); };
const chartObserver = new ResizeObserver(drawCharts);
chartObserver.observe($('blChartA'));
chartObserver.observe($('blChartB'));

/* ---------- video ---------- */
// The page's own script loads and plays each video[data-src] while it is on screen; here we only switch the file.
let vstyle = 'pink_zigzag';
function setVideo() {
  const vid = $('blVid');
  vid.dataset.src = `${DIR}compare_${vstyle}.mp4`;
  vid.poster = `${DIR}compare_${vstyle}.jpg`;
  if (vid.getAttribute('src')) { vid.src = vid.dataset.src; vid.play().catch(() => {}); }
  styleButtons($('blVStyles'), vstyle);
}
$('blVStyles').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  vstyle = b.dataset.s; setVideo();
});
setVideo();

const NOTES = {
  ditto: 'Reads only a style description, not the style image. Red texture repaints the whole frame (0.00).',
  sveet: 'Outlines each character so it survives, but the strokes change from frame to frame.',
  telestyle_video: 'Copies its first frame: text survives only where it survived there.',
  bernini13b: 'Paints over the whole sign; 5 of 7 styles score 0.00.',
  magenta_frames: 'Text is gone in every style. Flicker is low only because nothing is readable.',
  stylemaster: 'Turns characters into blocky fake glyphs, with weak style.'
};
const best = Math.max(...D.video.map(v => v.text));
$('blVRows').innerHTML =
  `<tr class="ref"><td>Original clip</td><td>${D.original_video_text.toFixed(2)}</td><td>–</td><td>${D.original_flip.toFixed(2)}</td><td>–</td>` +
  `<td class="why">Reference. Its top line is cut by the frame edge, so OCR flickers a little.</td></tr>` +
  D.video.map(v => `<tr><td>${esc(v.name)}</td><td class="${v.text === best ? 'good' : ''}">${v.text.toFixed(2)}</td><td>${v.style.toFixed(2)}</td>` +
    `<td>${v.flip.toFixed(2)}</td><td>${fmtSec(v.sec)}</td><td class="why">${esc(NOTES[v.id])}</td></tr>`).join('');

/* ---------- takeaway numbers ---------- */
const byId = id => D.image_models.find(m => m.id === id);
const aes = byId('aesfa'), mag = byId('magenta'), qwen = byId('qwenimage21');
$('blStats').innerHTML = [
  [aes.text.toFixed(2), `AesFA text accuracy at ${fmtSec(aes.sec)} per image, the more readable of the two real-time models. The photo scores ${D.original_text.toFixed(2)}.`],
  [mag.text.toFixed(2), `Magenta, the strongest style of all nine, at ${fmtSec(mag.sec)}: almost nothing left to read.`],
  [Math.round(qwen.sec / REALTIME) + '×', `Qwen-Image-2.1 keeps the text (${qwen.text.toFixed(2)}) but takes ${fmtSec(qwen.sec)}, ${Math.round(qwen.sec / REALTIME)} times the 50 ms budget.`]
].map(([n, label]) => `<div class="stat"><div class="num">${n}</div><div class="label">${label}</div></div>`).join('');
}
