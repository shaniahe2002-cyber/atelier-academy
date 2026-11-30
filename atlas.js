/* Atelier Academy — World Atlas: explore maps, map quizzes, capitals and fact files. */
window.AtlasUI = (function(){
const CONT = {africa:'Africa', europe:'Europe', asia:'Asia', namerica:'North America', samerica:'South America', oceania:'Oceania'};
const SCRIPT = {africa:'l’Afrique', europe:'l’Europe', asia:'l’Asie', namerica:'l’Amérique du Nord', samerica:'l’Amérique du Sud', oceania:'l’Océanie'};
const MODES = [['explore','Explore'],['find','Find it'],['name','Name it'],['capitals','Capitals'],['facts','Fact file']];
let H = null, st = {};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const rows = k => ATELIER.atlas[k].map(r => ({n:r[0], m:r[1] || r[0], cap:r[2], tip:r[3], f:[r[4], r[5]], h:r[6]}));
const byMap = k => Object.fromEntries(rows(k).map(c => [c.m, c]));
const flourish = '<svg class="flourish" viewBox="0 0 260 28" aria-hidden="true" fill="none" stroke="var(--gold)" stroke-width="1.4"><path d="M10 14h80c10 0 14-10 24-10s14 10 16 10 6-10 16-10 14 10 24 10h80"/><circle cx="130" cy="14" r="4" fill="var(--blush)"/></svg>';

function needMaps(cb){
  if (ATELIER.maps) return cb();
  const s = document.createElement('script'); s.src = 'c/atlas-maps.js'; s.onload = cb;
  s.onerror = () => { const v = document.getElementById('mapwrap'); if (v) v.innerHTML = '<p class="note">The map data could not load. Reload the page to try again.</p>'; };
  document.head.appendChild(s);
}
function svgFor(k, small){
  const m = ATELIER.maps[k], mine = new Set(rows(k).map(c => c.m));
  const land = Object.entries(m.p).map(([nm, d]) => `<path d="${d}" class="${mine.has(nm) ? 'c' : 'x'}"${mine.has(nm) ? ` data-n="${esc(nm)}"` : ''}></path>`).join('');
  const dots = small ? '' : Object.entries(m.dots).map(([nm, [x, y]]) => `<circle cx="${x}" cy="${y}" r="7" class="dot" data-n="${esc(nm)}"></circle>`).join('');
  return `<svg class="atlas-svg" viewBox="0 0 ${m.w} ${m.h}" ${small ? 'aria-hidden="true"' : `role="img" aria-label="Map of ${CONT[k]}"`} preserveAspectRatio="${small ? 'xMidYMid slice' : 'xMidYMid meet'}"><rect width="${m.w}" height="${m.h}" class="sea"></rect><g>${land}</g><g>${dots}</g></svg>`;
}
const best = (k, mode) => { const g = H.get()['geo:' + k + ':' + mode]; return g ? g.best : null; };

/* ---------- pages ---------- */
function overview(){
  return `<section class="band"><div class="wrap">
  <div class="center"><span class="script">l’atlas du monde</span><h1 style="margin-top:6px">The World Atlas</h1>${flourish}
  <p class="lede">All 195 countries — 193 UN members plus the Holy See and Palestine — with map quizzes for every continent, memory tips, facts and short histories.</p></div>
  <div class="grid" style="margin-top:28px">${Object.entries(CONT).map(([k, label]) => { const n = ATELIER.atlas[k].length, b = ['find','name','capitals'].map(m => best(k, m)); return `<a class="card" href="#atlas-${k}" style="text-decoration:none;color:var(--ink)">
   <div class="mini" data-mini="${k}" style="width:100%;aspect-ratio:4/3;border-radius:18px;overflow:hidden;background:var(--bluebg)"></div>
   <span class="script" style="font-size:24px;margin-top:12px">${SCRIPT[k]}</span><h3 style="margin:2px 0 4px">${label}</h3><span class="era">${n} countries</span>
   <div class="chips">${['Find it','Name it','Capitals'].map((t, i) => `<span class="tag ${['art','history','french'][i]}">${t}: ${b[i] === null ? '—' : b[i] + '%'}</span>`).join('')}</div></a>`; }).join('')}</div>
  <section class="sec" style="margin-top:32px"><h2>How to learn the map</h2><ul class="keys">
  <li><b>Explore first.</b> Tap each country and read its memory tip, which ties it to a neighbour, a shape or a landmark.</li>
  <li><b>Chunk by region.</b> Learn a continent in clusters (the Baltics, the Horn of Africa, the Caribbean’s Leewards) before mixing them.</li>
  <li><b>Retrieve, don’t reread.</b> Run “Find it” in rounds of 10; missed countries come back in the next round.</li>
  <li><b>Space it out.</b> Revisit a continent after one day, three days and a week. Your best scores are saved in the gradebook.</li>
  <li><b>Use the zoom.</b> Tiny islands and microstates are dots; zoom in or drag the map to separate them.</li></ul></section>
  </div></section>`;
}
function page(k){
  if (!st[k]) st[k] = {mode:'explore', sel:null};
  const s = st[k];
  return `<div class="wrap"><p class="crumbs"><a href="#atlas">Atlas</a> › ${CONT[k]}</p></div>
  <section class="band" style="padding-top:16px"><div class="wrap">
  <div class="center"><span class="script">${SCRIPT[k]}</span><h1 style="margin-top:6px">${CONT[k]}</h1><p class="muted">${ATELIER.atlas[k].length} countries · drag to pan, use the buttons or your mouse wheel to zoom</p></div>
  <div class="row" role="tablist" aria-label="Atlas modes" style="margin:18px 0">${MODES.map(([m, l]) => `<button class="btn small" role="tab" data-amode="${m}" aria-pressed="${s.mode === m}">${l}${['find','name','capitals'].includes(m) && best(k, m) !== null ? ' · ' + best(k, m) + '%' : ''}</button>`).join('')}</div>
  <div class="atlas-layout">
   <div class="atlas-map" ${s.mode === 'facts' ? 'hidden' : ''}>
    <div class="atlas-bar"><span id="ahover" class="muted" aria-live="off"> </span><span class="row" style="gap:6px"><button class="btn small zb" data-zoom="1.6" aria-label="Zoom in">+</button><button class="btn small zb" data-zoom="0.625" aria-label="Zoom out">−</button><button class="btn small" data-zoom="0">Reset</button></span></div>
    <div id="mapwrap" class="mapwrap"><p class="note" style="padding:20px">Loading the map…</p></div>
   </div>
   <aside class="atlas-panel ${s.mode === 'facts' ? 'wide' : ''}" id="apanel" aria-live="polite"></aside>
  </div></div></section>`;
}

/* ---------- mounting ---------- */
let view = null, cur = null;
function mount(h){
  const m = h.match(/^atlas-(\w+)$/);
  if (h === 'atlas'){ needMaps(() => document.querySelectorAll('[data-mini]').forEach(el => { el.innerHTML = svgFor(el.dataset.mini, true); })); return; }
  if (!m || !CONT[m[1]]) return;
  cur = m[1];
  if (st[cur].mode === 'facts'){ panel(); return; }
  needMaps(() => {
    const wrap = document.getElementById('mapwrap'); if (!wrap) return;
    wrap.innerHTML = svgFor(cur, false);
    const M = ATELIER.maps[cur]; view = {x:0, y:0, w:M.w, h:M.h, W:M.w, H:M.h}; applyView();
    bindMap(wrap.querySelector('svg'));
    panel();
  });
}
function applyView(){
  const svg = document.querySelector('#mapwrap svg'); if (!svg) return;
  svg.setAttribute('viewBox', `${view.x} ${view.y} ${view.w} ${view.h}`);
  const r = Math.max(2.2, 7 * view.w / view.W);
  svg.querySelectorAll('circle.dot').forEach(c => c.setAttribute('r', r));
}
function zoom(f, cx, cy){
  if (!f){ view.x = 0; view.y = 0; view.w = view.W; view.h = view.H; return applyView(); }
  const nw = Math.min(view.W, Math.max(view.W / 40, view.w / f)), nh = nw * view.H / view.W;
  cx = cx ?? view.x + view.w / 2; cy = cy ?? view.y + view.h / 2;
  view.x = cx - (cx - view.x) * nw / view.w; view.y = cy - (cy - view.y) * nh / view.h; view.w = nw; view.h = nh; clampView(); applyView();
}
function clampView(){ view.x = Math.min(Math.max(view.x, -view.w * .3), view.W - view.w * .7); view.y = Math.min(Math.max(view.y, -view.h * .3), view.H - view.h * .7); }
function svgPoint(svg, e){ const r = svg.getBoundingClientRect(), s = Math.max(view.w / r.width, view.h / r.height); const ox = (r.width - view.w / s) / 2, oy = (r.height - view.h / s) / 2; return [view.x + (e.clientX - r.left - ox) * s, view.y + (e.clientY - r.top - oy) * s, s]; }
function bindMap(svg){
  let drag = null, moved = false; const pts = new Map(); let pinch = null;
  svg.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2){ const [a, b] = [...pts.values()]; pinch = {d:Math.hypot(a[0]-b[0], a[1]-b[1])}; drag = null; moved = true; } }, true);
  svg.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2 && pinch){ const [a, b] = [...pts.values()], d = Math.hypot(a[0]-b[0], a[1]-b[1]); if (d > 0 && Math.abs(d / pinch.d - 1) > .02){ const [x, y] = svgPoint(svg, {clientX:(a[0]+b[0])/2, clientY:(a[1]+b[1])/2}); zoom(d / pinch.d, x, y); pinch.d = d; } e.stopImmediatePropagation(); } }, true);
  const lift = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; };
  svg.addEventListener('pointerup', lift, true); svg.addEventListener('pointercancel', lift, true);
  svg.addEventListener('wheel', e => { e.preventDefault(); const [x, y] = svgPoint(svg, e); zoom(e.deltaY < 0 ? 1.25 : 0.8, x, y); }, {passive:false});
  svg.addEventListener('pointerdown', e => { if (pts.size > 1) return; drag = {x:e.clientX, y:e.clientY, vx:view.x, vy:view.y}; moved = false; });
  svg.addEventListener('pointermove', e => {
    const t = e.target.closest('[data-n]'); const hv = document.getElementById('ahover');
    if (hv) hv.textContent = st[cur].mode === 'explore' && t ? byMap(cur)[t.dataset.n].n : ' ';
    if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4){ moved = true; svg.setPointerCapture(e.pointerId); }
    if (moved){ const [, , s] = svgPoint(svg, e); view.x = drag.vx - dx * s; view.y = drag.vy - dy * s; clampView(); applyView(); }
  });
  svg.addEventListener('pointerup', e => { const was = moved || pts.size > 0; drag = null; if (was) return; const t = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-n]'); if (t) pick(t.dataset.n); });
  svg.addEventListener('pointercancel', () => { drag = null; });
}
function mark(nm, cls, on = true){ document.querySelectorAll(`#mapwrap [data-n="${CSS.escape(nm)}"]`).forEach(el => el.classList.toggle(cls, on)); }
function clearMarks(...cls){ document.querySelectorAll('#mapwrap [data-n]').forEach(el => el.classList.remove(...cls)); }

/* ---------- panel by mode ---------- */
function card(c, opts = {}){
  return `<article class="fact"><span class="script" style="font-size:24px">${esc(CONT[cur])}</span><h2 style="margin:2px 0 6px">${esc(c.n)}</h2>
  <p><b>Capital:</b> ${esc(c.cap)}</p><p class="tip"><b>Remember it:</b> ${esc(c.tip)}</p>
  <ul class="keys">${c.f.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p><b>History in brief:</b> ${esc(c.h)}</p>
  ${opts.show ? `<button class="btn small" data-showon="${esc(c.m)}">Show on map</button>` : ''}</article>`;
}
function panel(){
  const p = document.getElementById('apanel'); if (!p) return; const s = st[cur];
  if (s.mode === 'explore'){
    clearMarks('sel');
    if (s.sel){ mark(s.sel, 'sel'); p.innerHTML = card(byMap(cur)[s.sel]); }
    else p.innerHTML = `<div class="fact"><h2 style="margin:0 0 8px">Explore ${esc(CONT[cur])}</h2><p class="muted">Tap any country (or dot) to see its capital, a memory tip, facts and a short history.</p><p class="note">Grey shapes are territories or countries counted in another continent.</p></div>`;
    return;
  }
  if (s.mode === 'facts'){
    const list = rows(cur), q = (s.q || '').toLowerCase(), shown = list.filter(c => !q || (c.n + ' ' + c.cap).toLowerCase().includes(q));
    p.innerHTML = `<div class="fact"><label class="note" for="afq">Search ${esc(CONT[cur])}</label><input id="afq" class="afq" value="${esc(s.q || '')}" placeholder="Country or capital" autocomplete="off"><p class="note">${shown.length} of ${list.length} countries</p></div><div class="factgrid">${shown.map(c => card(c, {show:true})).join('')}</div>`;
    return;
  }
  const Q = s.quiz;
  if (!Q || Q.done){
    const last = Q && Q.done ? `<div class="fact"><h2 style="margin:0 0 6px">Round complete</h2><p style="font-size:22px"><b>${Q.right} / ${Q.items.length}</b> — ${Math.round(100 * Q.right / Q.items.length)}%</p>${Q.missed.length ? `<p class="muted">To review: ${Q.missed.map(n => esc(byMap(cur)[n].n)).join(', ')}</p><button class="btn small" data-aretry>Retry the ones I missed</button>` : '<p>Perfect round. Très bien !</p>'}</div>` : '';
    const label = {find:'Find it: a country is named, you tap it on the map.', name:'Name it: a country is highlighted, you choose its name.', capitals:'Capitals: choose the capital of the named country.'}[s.mode];
    p.innerHTML = last + `<div class="fact"><h2 style="margin:0 0 8px">${MODES.find(x => x[0] === s.mode)[1]}</h2><p class="muted">${label}</p><p class="note">Best: ${best(cur, s.mode) === null ? 'not yet attempted' : best(cur, s.mode) + '%'} · rounds of 10, 20 or all count toward your best; retry rounds don’t.</p><div class="row" style="justify-content:flex-start">${[10, 20, 'all'].map(n => `<button class="btn ${n === 'all' ? 'primary' : ''} small" data-astart="${n}">${n === 'all' ? 'All ' + ATELIER.atlas[cur].length : n + ' questions'}</button>`).join('')}</div></div>`;
    clearMarks('sel','ok','bad','hint','target');
    return;
  }
  const c = byMap(cur)[Q.items[Q.i]], prog = `<p class="note">Question ${Q.i + 1} of ${Q.items.length} · correct first try: ${Q.right}</p>`;
  if (s.mode === 'find'){
    p.innerHTML = `<div class="fact">${prog}<p class="muted" style="margin:0">Find</p><h2 style="margin:2px 0 10px">${esc(c.n)}</h2><p class="note">${Q.tries ? 'Not that one — ' + (3 - Q.tries) + ' tr' + (3 - Q.tries === 1 ? 'y' : 'ies') + ' left.' : 'Tap it on the map.'}</p><button class="btn small" data-askip>Show me</button>${Q.fb || ''}</div>`;
  } else {
    if (s.mode === 'name'){ mark(c.m, 'target'); }
    if (!Q.opts || Q.optsFor !== Q.i){ const pool = rows(cur).filter(x => x.m !== c.m); Q.opts = shuffle([c, ...shuffle(pool).slice(0, 3)]); Q.optsFor = Q.i; }
    p.innerHTML = `<div class="fact">${prog}<h2 style="margin:2px 0 10px">${s.mode === 'name' ? 'Which country is highlighted?' : 'What is the capital of ' + esc(c.n) + '?'}</h2>${Q.opts.map((o, i) => `<button class="opt aopt" data-aopt="${i}">${esc(s.mode === 'name' ? o.n : o.cap)}</button>`).join('')}${Q.fb || ''}</div>`;
  }
}
function startQuiz(n){
  const s = st[cur], all = rows(cur).map(c => c.m), items = n === 'all' ? shuffle(all) : shuffle(all).slice(0, +n);
  s.quiz = {items, i:0, right:0, tries:0, missed:[], fb:'', count:n};
  clearMarks('ok','bad','sel','hint','target'); panel();
}
function feedback(c, ok){ return `<p class="${ok ? 'good' : 'warn'}" style="margin-top:12px">${ok ? 'Correct!' : 'The answer: ' + esc(c.n) + (st[cur].mode === 'capitals' ? ' — ' + esc(c.cap) : '')}</p><p class="note"><b>Remember it:</b> ${esc(c.tip)}</p><button class="btn primary small" data-anext>Next ›</button>`; }
function pick(nm){
  const s = st[cur];
  if (s.mode === 'explore'){ s.sel = nm; panel(); return; }
  if (s.mode !== 'find' || !s.quiz || s.quiz.done || s.quiz.wait) return;
  const Q = s.quiz, target = Q.items[Q.i], c = byMap(cur)[target];
  if (nm === target){ if (!Q.tries) Q.right++; else Q.missed.push(target); mark(target, Q.tries ? 'hint' : 'ok'); Q.wait = true; Q.fb = feedback(c, !Q.tries); panel(); return; }
  Q.tries++; mark(nm, 'bad'); setTimeout(() => mark(nm, 'bad', false), 700);
  if (Q.tries >= 3){ Q.missed.push(target); mark(target, 'hint'); Q.wait = true; Q.fb = feedback(c, false); }
  panel();
}
function next(){
  const s = st[cur], Q = s.quiz; Q.i++; Q.tries = 0; Q.fb = ''; Q.wait = false; Q.opts = null;
  clearMarks('target','bad','hint'); if (s.mode !== 'find') clearMarks('ok');
  if (Q.i >= Q.items.length){
    Q.done = true; const sc = Math.round(100 * Q.right / Q.items.length), key = 'geo:' + cur + ':' + s.mode, g = H.get()[key];
    if (Q.count !== 'retry') H.save(key, {best: Math.max(sc, g ? g.best : 0), last: sc, n: (g ? g.n : 0) + 1});
  }
  panel();
}
function onClick(e){
  const b = e.target.closest('button'); if (!b || !cur) return false; const d = b.dataset, s = st[cur];
  if (d.amode){ s.mode = d.amode; s.quiz = null; s.sel = null; return 'rerender'; }
  if (d.zoom !== undefined){ zoom(+d.zoom); return true; }
  if (d.astart){ startQuiz(d.astart); return true; }
  if ('aretry' in d){ const m = s.quiz.missed; s.quiz = {items:shuffle(m), i:0, right:0, tries:0, missed:[], fb:'', count:'retry'}; clearMarks('ok','bad','hint','target'); panel(); return true; }
  if ('anext' in d){ next(); return true; }
  if ('askip' in d){ const Q = s.quiz, t = Q.items[Q.i]; Q.missed.push(t); mark(t, 'hint'); Q.wait = true; Q.fb = feedback(byMap(cur)[t], false); panel(); return true; }
  if (d.aopt !== undefined){ const Q = s.quiz; if (Q.wait) return true; const c = byMap(cur)[Q.items[Q.i]], o = Q.opts[+d.aopt], ok = o.m === c.m; if (ok) Q.right++; else Q.missed.push(c.m); Q.wait = true; if (s.mode === 'name'){ mark(c.m, 'target', false); mark(c.m, ok ? 'ok' : 'hint'); } Q.fb = feedback(c, ok); panel(); document.querySelectorAll('.aopt').forEach((x, i) => { x.disabled = true; if (Q.opts[i].m === c.m) x.classList.add('right'); else if (i === +d.aopt) x.classList.add('wrong'); }); return true; }
  if (d.showon){ s.mode = 'explore'; s.sel = d.showon; return 'rerender'; }
  return false;
}
function onInput(e){ if (e.target.id === 'afq' && cur){ st[cur].q = e.target.value; const pos = e.target.selectionStart; panel(); const i = document.getElementById('afq'); i.focus(); i.setSelectionRange(pos, pos); return true; } return false; }
function gradeRows(){
  return `<section class="sec" style="margin-top:28px"><h2>World Atlas</h2><p class="muted">Best map-quiz scores (not part of the four course grades).</p><div class="scroll"><table class="res stack" style="background:none"><thead><tr><th>Continent</th><th>Find it</th><th>Name it</th><th>Capitals</th></tr></thead><tbody>${Object.entries(CONT).map(([k, l]) => `<tr><td><a href="#atlas-${k}">${l}</a></td>${['find','name','capitals'].map(m => `<td class="n">${best(k, m) === null ? '—' : best(k, m) + '%'}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
}
return {setup(h){ H = h; }, render(h){ if (h === 'atlas') return overview(); const m = h.match(/^atlas-(\w+)$/); return m && CONT[m[1]] ? page(m[1]) : null; }, mount, onClick, onInput, gradeRows, CONT};
})();
