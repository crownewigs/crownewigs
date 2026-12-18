// [id, name, texture, price, length, lace, [[colour, image]]]
const P = [
 ['burgundy-body','Burgundy Highlight Body Wave','Wavy',250,'','',[['Burgundy','burgundy-body-wave']]],
 ['ash-blonde-body','Ash Blonde Body Wave','Wavy',250,'','',[['Ash Blonde','ash-blonde-body-wave']]],
 ['chocolate-copper','Chocolate Copper Highlights','Wavy',250,'','',[['Chocolate Copper','chocolate-copper-highlight']]],
 ['ombre-ash','Ombre Ash Blonde Layers','Wavy',250,'','',[['Ombre Ash Blonde','ombre-ash-blonde']]],
 ['honey-layers','Honey Blonde Layers','Wavy',250,'','',[['Honey Blonde','honey-blonde-layers']]],
 ['sleek-bob','Sleek Bob','Bob',250,'','',[['Natural Black','sleek-bob']]],
 ['honey-ombre','Honey Ombre Body Wave','Wavy',250,'','',[['Honey Ombre','honey-ombre']]],
 ['chocolate-layers','Chocolate Layered Waves','Wavy',250,'','',[['Chocolate Brown','chocolate-layers']]],
 ['ash-ombre-waves','Ash Ombre Waves','Wavy',250,'','',[['Ash Ombre','ash-ombre-waves']]],
 ['pixie-cut','Pixie Cut','Pixie',191,'8 inch','HD Lace',[['Natural Black','pixie-black'],['Gold','pixie-gold'],['Auburn Copper','pixie-auburn']]],
 ['body-wave','Body Wave','Wavy',283,'20 inch','5x5 Closure',[['Burgundy','body-burgundy'],['Natural Black','body-black']]],
 ['loose-deep','Loose Deep Waves','Wavy',349,'34 inch','HD Lace',[['Black','loose-deep']]],
 ['burmese','Burmese Curly','Curly',229,'12 inch','HD Lace',[['Natural Black','burmese']]],
 ['bone-straight','Bone Straight','Straight',139,'16 inch','',[['Natural Black','bone-straight']]],
 ['water-wave','Water Wave','Wavy',129,'','HD Lace',[['Natural Black','water-black'],['Burgundy','water-burgundy']]],
 ['straight-bob','Straight Bob','Bob',120,'','Transparent Lace',[['Copper Orange','straight-bob'],['Auburn Brown','straight-bob'],['Dark Chocolate Brown','straight-bob'],['Natural Black','straight-bob']]],
 ['deep-wave','Deep Wave','Wavy',314,'','13x4 Lace Front',[['Natural Black','deep-wave']]],
 ['pixie-curls','Pixie Curls','Curly',222,'12 inch','Transparent Lace',[['Espresso','curls-a'],['Natural Black','curls-b']]],
].map(([id,name,family,price,length,lace,colors]) => ({id,name,family,price,length,lace,colors}));

const SWATCH = {'Natural Black':'#1c1714','Black':'#0b0908','Gold':'#c98f45','Auburn Copper':'#8c3b22','Auburn Brown':'#6d3326','Burgundy':'#6b1f2c','Copper Orange':'#d0621d','Dark Chocolate Brown':'#3b2418','Espresso':'#2c1b12','Pink':'#d98ca6','Blonde':'#dcc08a','Ash Blonde':'#c9bda6','Chocolate Copper':'#6a3a22','Ombre Ash Blonde':'#b4a78d','Honey Blonde':'#c9964a','Honey Ombre':'#a9763f','Chocolate Brown':'#4a2c20','Ash Ombre':'#b9ab8f'};
const $ = s => document.querySelector(s);
const byId = id => P.find(p => p.id === id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const load = k => { try { const v = JSON.parse(localStorage.getItem(k)); return Array.isArray(v) ? v : []; } catch { return []; } };
const chosen = {};   // product id -> colour index
let bag = load('ns-bag').filter(i => byId(i.id) && i.qty > 0);
let saved = load('ns-saved').filter(byId);
let view = 'bag';
const filters = $('#filters'), drawer = $('#drawer');

for (const [name, values] of [['family', P.map(p => p.family)], ['color', P.flatMap(p => p.colors.map(c => c[0]))], ['lace', P.map(p => p.lace)]])
  for (const v of [...new Set(values.filter(Boolean))].sort()) filters.elements[name].add(new Option(v, v));

function render() {
  const f = Object.fromEntries(new FormData(filters));
  const [min, max] = f.price ? f.price.split('-').map(Number) : [0, Infinity];
  const list = P.filter(p =>
    (p.name + ' ' + p.family).toLowerCase().includes(f.q.trim().toLowerCase()) &&
    (!f.family || p.family === f.family) && (!f.lace || p.lace === f.lace) &&
    (!f.color || p.colors.some(c => c[0] === f.color)) && p.price >= min && p.price < max);
  if (f.sort) list.sort((a, b) => (a.price - b.price) * (f.sort === 'low' ? 1 : -1));
  if (f.color) list.forEach(p => chosen[p.id] = p.colors.findIndex(c => c[0] === f.color));
  $('#resultCount').textContent = `${list.length} of ${P.length} styles`;
  $('#grid').innerHTML = list.map(p => {
    const n = chosen[p.id] || 0, [color, img] = p.colors[n], isSaved = saved.includes(p.id);
    return `<article class="card" data-id="${p.id}">
      <div class="photo"><img src="images/${img}.jpg" alt="${p.name} wig in ${color}" loading="lazy">
        <button type="button" class="heart" data-act="save" aria-pressed="${isSaved}" aria-label="Save ${p.name}">${isSaved ? '♥' : '♡'}</button></div>
      <div class="title"><h3>${p.name}</h3><b>$${p.price}</b></div>
      <p class="meta">${[color, p.length, p.lace].filter(Boolean).join(' · ')}</p>
      <div class="swatches">${p.colors.map((c, i) => `<button type="button" data-act="color" data-i="${i}" style="--c:${SWATCH[c[0]]}" aria-pressed="${i === n}" aria-label="${c[0]}" title="${c[0]}"></button>`).join('')}</div>
      <button type="button" class="add" data-act="add">Add to bag</button></article>`;
  }).join('') || '<p>No styles match those filters. Press Reset to see them all.</p>';
}

const total = () => bag.reduce((s, i) => s + byId(i.id).price * i.qty, 0);
const summary = () => 'Hi CrowneWigs, I would like a price for:\n' +
  bag.map(i => `- ${i.qty} x ${byId(i.id).name}, ${i.color} ($${byId(i.id).price} listed)`).join('\n') +
  `\nListed total: $${total()}`;

function update() {
  localStorage.setItem('ns-bag', JSON.stringify(bag));
  localStorage.setItem('ns-saved', JSON.stringify(saved));
  $('#bagCount').textContent = bag.reduce((s, i) => s + i.qty, 0);
  $('#savedCount').textContent = saved.length;
  $('#drawerTitle').textContent = view === 'bag' ? 'Your bag' : 'Saved looks';
  const row = (p, img, line, act, i, label) => `<div class="row"><img src="images/${img}.jpg" alt=""><p><b>${p.name}</b><br>${esc(line)}</p><button type="button" data-act="${act}" data-i="${i}">${label}</button></div>`;
  $('#drawerBody').innerHTML = view === 'saved'
    ? saved.map((id, i) => { const p = byId(id); return row(p, p.colors[0][1], '$' + p.price, 'unsave', i, 'Remove'); }).join('') || '<p>Tap a heart to keep a style here.</p>'
    : !bag.length ? '<p>Your bag is empty.</p>'
    : bag.map((i, n) => { const p = byId(i.id), c = p.colors.find(c => c[0] === i.color) || p.colors[0]; return row(p, c[1], `${i.color} · ${i.qty} × $${p.price}`, 'remove', n, 'Remove'); }).join('') +
      `<p class="total"><span>Listed total</span><span>$${total()}</span></p>
       <button type="button" class="btn" data-act="copy">Copy summary for TikTok</button>
       <button type="button" class="clear" data-act="clear">Clear bag</button>`;
}

$('#grid').addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const id = b.closest('.card').dataset.id, p = byId(id), act = b.dataset.act;
  if (act === 'color') chosen[id] = Number(b.dataset.i);
  if (act === 'save') saved = saved.includes(id) ? saved.filter(s => s !== id) : [...saved, id];
  if (act === 'add') {
    const color = p.colors[chosen[id] || 0][0], item = bag.find(i => i.id === id && i.color === color);
    item ? item.qty++ : bag.push({id, color, qty: 1});
    view = 'bag'; update(); drawer.showModal(); return;
  }
  render(); update();
  $(`[data-id="${id}"] [data-act="${act}"]${act === 'color' ? `[data-i="${b.dataset.i}"]` : ''}`)?.focus();
});
$('#drawerBody').addEventListener('click', async e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  if (b.dataset.act === 'remove') bag.splice(Number(b.dataset.i), 1);
  if (b.dataset.act === 'clear') { if (!confirm('Remove everything from your bag?')) return; bag = []; }
  if (b.dataset.act === 'unsave') saved.splice(Number(b.dataset.i), 1);
  if (b.dataset.act === 'copy') {
    try { await navigator.clipboard.writeText(summary()); b.textContent = 'Copied'; }
    catch { prompt('Copy your summary:', summary()); }
    return;
  }
  update(); render();
});
document.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { view = b.dataset.open; update(); drawer.showModal(); });
$('#closeDrawer').onclick = () => drawer.close();
drawer.addEventListener('click', e => { if (e.target === drawer) drawer.close(); });
filters.addEventListener('input', render);
filters.addEventListener('submit', e => e.preventDefault());
filters.addEventListener('reset', () => setTimeout(() => { for (const k in chosen) delete chosen[k]; render(); }));
render(); update();
