{
const A = window.ATELIER, W = A.weeks, C = A.courses;
const TRK = ['art','history','data','french'];
const SEC = {art:'', history:'blue', data:'sage', french:'lav'};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {get(k, d){try{const v = localStorage.getItem('atelier2:' + k); return v ? JSON.parse(v) : d}catch(e){return d}}, set(k, v){try{localStorage.setItem('atelier2:' + k, JSON.stringify(v))}catch(e){}}};
let grades = store.get('grades', {}), pins = store.get('pins', {}), notes = store.get('notes', {}), openWeb = false;
const view = document.getElementById('view');
const flourish = '<svg class="flourish" viewBox="0 0 260 28" aria-hidden="true" fill="none" stroke="var(--gold)" stroke-width="1.4"><path d="M10 14h80c10 0 14-10 24-10s14 10 16 10 6-10 16-10 14 10 24 10h80"/><circle cx="130" cy="14" r="4" fill="var(--blush)"/><path d="M114 14c4 6 10 9 16 9s12-3 16-9"/></svg>';
const playIco = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M8 5l11 7-11 7z"/></svg>';
const sayIco = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/></svg>';
const ROMAN = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
const SKY0 = ['#F2D6DA','#D6E3EC','#C9A9C6','#FFFFFF'];
const sky = s => `radial-gradient(ellipse at 30% 26%,#FFF7F0 0 12%,transparent 32%),radial-gradient(ellipse at 70% 44%,${s[3]} 0 14%,transparent 36%),radial-gradient(ellipse at 20% 106%,${s[2]} 0 32%,transparent 33%),radial-gradient(ellipse at 86% 106%,${s[2]} 0 26%,transparent 27%),linear-gradient(180deg,${s[0]},${s[1]})`;
function plate(q, k, s, shape, w, ratio, cap, num){
  return `<figure class="plate" style="width:${w}"><div class="frame ${shape}" style="width:100%;aspect-ratio:${ratio};position:relative" data-q="${esc(q)}" data-k="${k}"><div class="paint" style="background:${sky(s)}"></div><img alt="" decoding="async" referrerpolicy="no-referrer">${num ? `<span class="num">${esc(num)}</span>` : ''}</div>${cap === false ? '' : `<figcaption>${esc(cap || q)}</figcaption>`}</figure>`;
}
const key = (n, t) => n + '-' + t;
const ready = n => !!W[n - 1];
function shuffle(a){ const b = a.slice(); for (let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
const pct = x => Math.round(x * 100);
function letter(p){ return p >= 93 ? 'A' : p >= 90 ? 'A−' : p >= 87 ? 'B+' : p >= 83 ? 'B' : p >= 80 ? 'B−' : p >= 77 ? 'C+' : p >= 70 ? 'C' : 'F'; }
const g = k => grades[k];
function weekDone(n, t){ const e = g('exam:' + key(n,t)); return !!(e && e.best >= 80); }
function weekScore(n, t){ // exam plus lab/drill where applicable
  const parts = [g('exam:' + key(n,t))]; if (t === 'data') parts.push(g('lab:' + key(n,t))); if (t === 'french') parts.push(g('drill:' + key(n,t)));
  const got = parts.filter(Boolean); return got.length ? got.reduce((s, x) => s + x.best, 0) / got.length : null;
}
function courseGrade(t){
  const ws = W.map((w, i) => w ? weekScore(i + 1, t) : null).filter(x => x !== null);
  const comp = ['mid','final'].map(k => g('comp:' + t + '-' + k)).filter(Boolean).map(x => x.best);
  if (!ws.length && !comp.length) return null;
  const wk = ws.length ? ws.reduce((a, b) => a + b, 0) / ws.length : null, cp = comp.length ? comp.reduce((a, b) => a + b, 0) / comp.length : null;
  return wk === null ? cp : cp === null ? wk : wk * .7 + cp * .3;
}
function firstOpen(){ for (let n = 1; n <= 12; n++) if (ready(n)) for (const t of TRK) if (!weekDone(n, t)) return [n, t]; return [1, 'art']; }
function nextOf(n, t){ const i = TRK.indexOf(t); if (i < 3) return [n, TRK[i + 1]]; return n < 12 ? [n + 1, 'art'] : null; }
function save(){ store.set('grades', grades); }

/* ---------------- home ---------------- */
function home(){
  const [fn, ft] = firstOpen();
  const salon = [['Vigée Le Brun',0,['#E6DCEA','#F2D6DA','#C98C99','#FFF1EC'],'oval','150px','3/4','Élisabeth Vigée Le Brun'],['Watteau',0,['#E9D9B6','#D8E1E6','#9FB08A','#FBEFE0'],'rect','230px','4/3','Antoine Watteau'],['Boucher',0,['#CFE0EA','#EFD3D9','#9FB7A2','#FBE6EA'],'arch','190px','4/5','François Boucher'],['Fragonard',1,['#F4E2B8','#EBCFC0','#C9A06A','#FFF5DE'],'rect','260px','5/4','Jean-Honoré Fragonard'],['Gainsborough',0,['#BFD3E6','#DCE6EE','#6F8FA8','#F2F7FA'],'arch','190px','4/5','Thomas Gainsborough'],['Canaletto',0,['#CFE2EE','#F2E3CF','#B9A27E','#FFFFFF'],'rect','230px','4/3','Canaletto'],['Greuze',0,['#D9E4EC','#F3D9DD','#B9C9A9','#FFF0F2'],'oval','150px','3/4','Jean-Baptiste Greuze']];
  return `
<section class="hero"><div class="wrap">
 <div class="center">
  <span class="script">Bienvenue au salon</span>
  <h1 style="margin-top:8px">Art, History &amp; the Craft of Data</h1>${flourish}
  <p class="lede">Four graduate courses taught side by side over twelve weeks: the history of art, world history, data systems engineering, and French for reading knowledge — with lectures, scholarship, graded examinations and a gradebook.</p>
  <div class="row"><a class="btn primary" href="#lesson-${fn}-${ft}">${Object.keys(grades).length ? 'Continue' : 'Begin'}: Week ${ROMAN[fn-1]} · ${C[ft].code}</a><a class="btn" href="#syllabus">Read the syllabus</a></div>
 </div>
 <div class="hero-pics">
  <div class="side">${plate('Vigée Le Brun',1,['#E8D7E4','#CBDCE8','#9FB7D0','#F4D9CF'],'oval','130px','3/4',false)}${plate('Boucher',1,['#F6E6D8','#E9CFD6','#E7A9B4','#F1D3C8'],'oval','130px','3/4',false)}</div>
  ${plate('Fragonard',0,['#BFD5E6','#F2D6DA','#8FAE8C','#FBE6EA'],'arch','min(300px,70vw)','4/5','Plate from The Met’s open-access collection')}
 </div>
</div></section>
<section class="band"><div class="wrap"><div class="tracks">
 ${TRK.map((t, i) => { const gr = courseGrade(t); return `<a class="track t-${t}" href="#course-${t}"><span class="script" style="font-size:28px">${['premier','deuxième','troisième','quatrième'][i]}</span><span class="tag ${t}" style="margin-top:6px">${C[t].code}</span><h3 style="margin-top:8px;font-size:30px">${C[t].name}</h3><p>${esc(C[t].full)}</p><p style="color:var(--ink)">${gr === null ? 'Not yet graded' : 'Current grade: ' + letter(gr) + ' (' + Math.round(gr) + '%)'}</p></a>`; }).join('')}
</div></div></section>
<section class="salon band"><div class="wrap">
 <div class="center" style="margin-bottom:30px"><span class="script">the salon wall</span><h2 style="margin-top:4px">Works from the age of Rococo</h2></div>
 <div class="salon-wall">${salon.map(p => plate(...p)).join('')}</div>
</div></section>
<section class="band" style="padding-bottom:0"><div class="wrap"><a class="panel" href="#atlas" style="display:flex;flex-wrap:wrap;gap:20px;align-items:center;justify-content:space-between;text-decoration:none;color:var(--ink)"><div><span class="script">l’atlas du monde</span><h2 style="margin-top:4px">The World Atlas</h2><p class="muted" style="margin:6px 0 0">All 195 countries: map quizzes by continent, capitals, memory tips, facts and histories.</p></div><span class="btn primary">Open the atlas ›</span></a></div></section>
<section class="band" id="map"><div class="wrap">
 <div class="maphead"><div><span class="script">the calendar</span><h2 style="margin-top:4px">Twelve Weeks, Twelve Galleries</h2></div></div>
 <div class="grid">${ROMAN.map((r, i) => { const w = W[i], n = i + 1; return `<article class="card">
  ${plate(w ? w.plates[0] : 'painting', 0, w ? w.sky : SKY0, 'oval', '72%', '4/5', false, r)}
  <span class="era">${w ? esc(w.era) : 'Week ' + r}</span><h3>${w ? `<a href="#gallery-${n}">${esc(w.title)}</a>` : 'In preparation'}</h3>
  <div class="chips">${w ? TRK.map(t => `<a class="tag ${t}" href="#lesson-${n}-${t}">${weekDone(n,t) ? '✓ ' : ''}${C[t].code}</a>`).join('') : '<span class="note">Lectures being written</span>'}</div>
 </article>`; }).join('')}</div>
</div></section>`;
}

/* ---------------- syllabus & courses ---------------- */
function syllabus(){
  return `<section class="band"><div class="wrap" style="max-width:920px">
  <div class="center"><span class="script">le programme</span><h1 style="margin-top:6px">Syllabus</h1>${flourish}</div>
  <section class="sec"><h2>Structure</h2><p>Atelier Academy runs four graduate courses in parallel. Each week (a “gallery”) treats one period across all four: its art, its history, a data-engineering topic that echoes it, and French grammar and reading set in the same world. Expect roughly 8–10 hours of work per course per week: the lecture, the required reading, the examination and the written work.</p>
  <h3 style="font-size:24px;margin:14px 0 6px">Assessment</h3>
  <ul class="keys"><li><b>Weekly examination</b> (every course): eight questions, graded immediately; 80% is the mastery threshold and you may retake. Your best score counts.</li><li><b>Problem sets</b> (DEN 620): SQL tasks graded automatically by comparing your result set with the reference solution on the live database.</li><li><b>Exercises</b> (FRE 500): typed answers graded strictly — accents count.</li><li><b>Essays</b>: two prompts per lecture with a rubric and a model outline. Essays are self-assessed and recorded, but not machine-graded.</li><li><b>Comprehensive examinations</b>: a midterm (weeks I–VI) and a final (weeks I–XII) in each course, drawn at random from the question bank.</li></ul>
  <p><b>Course grade</b> = 70% weekly work (examinations plus problem sets or exercises) + 30% comprehensive examinations. Scale: A ≥ 93, A− ≥ 90, B+ ≥ 87, B ≥ 83, B− ≥ 80, C+ ≥ 77, C ≥ 70. As in most graduate programmes, below B− is not a passing grade.</p>
  <p class="note">Grades are kept in this browser only.</p></section>
  <div class="tracks" style="margin-top:28px">${TRK.map(t => `<a class="track t-${t}" href="#course-${t}"><span class="tag ${t}">${C[t].code}</span><h3 style="margin-top:8px;font-size:26px">${C[t].name}</h3><p>Course page, weekly schedule and examinations ›</p></a>`).join('')}</div>
  </div></section>`;
}
function course(t){
  const c = C[t], gr = courseGrade(t);
  return `<div class="wrap"><p class="crumbs"><a href="#home">Home</a> › <a href="#syllabus">Syllabus</a> › ${c.code}</p></div>
  <section class="band" style="padding-top:16px"><div class="wrap" style="max-width:980px">
  <div class="center"><span class="script">${c.code}</span><h1 style="margin-top:6px;font-size:clamp(34px,4.5vw,54px)">${esc(c.full)}</h1>${flourish}</div>
  <section class="sec ${SEC[t]}"><h2>Course description</h2><p>${esc(c.desc)}</p><h3 style="font-size:24px;margin:10px 0 6px">Learning outcomes</h3><ul class="keys">${c.goals.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
  <p style="margin-top:12px"><b>Current grade:</b> ${gr === null ? 'not yet graded' : letter(gr) + ' (' + Math.round(gr) + '%)'} · <a href="#grades">Gradebook</a></p></section>
  <section class="sec" style="margin-top:26px"><h2>Schedule</h2><div class="scroll"><table class="res stack" style="background:none"><thead><tr><th>Week</th><th>Topic</th><th>Status</th></tr></thead><tbody>
  ${ROMAN.map((r, i) => { const w = W[i], n = i + 1, s = w ? weekScore(n, t) : null; return `<tr><td>${r}</td><td style="white-space:normal">${w ? `<a href="#lesson-${n}-${t}">${esc(w[t].title)}</a><br><span class="muted" style="font-size:14px">${esc(w.title)} · ${esc(w.era)}</span>` : '<span class="muted">In preparation</span>'}</td><td>${s === null ? '—' : Math.round(s) + '%'}</td></tr>`; }).join('')}
  </tbody></table></div></section>
  <section class="sec" style="margin-top:26px"><h2>Comprehensive examinations</h2><p>Questions are drawn at random from the weekly banks. Retakes draw a new paper; the best score counts.</p>
  <div class="row" style="justify-content:flex-start">${['mid','final'].map(k => { const r = g('comp:' + t + '-' + k), ok = k === 'mid' ? [1,2,3,4,5,6].every(ready) : W.filter(Boolean).length === 12; return `<a class="btn ${ok ? 'primary' : ''}" href="#exam-${t}-${k}">${k === 'mid' ? 'Midterm (I–VI)' : 'Final (I–XII)'}${r ? ' · best ' + r.best + '%' : ''}</a>`; }).join('')}</div></section>
  </div></section>`;
}

/* ---------------- gallery (week) ---------------- */
function gallery(n){
  const w = W[n-1];
  return `<div class="wrap"><p class="crumbs"><a href="#home">Home</a> › Week ${w.r}</p></div>
<section class="band" style="padding-top:20px"><div class="wrap center">
 <span class="script">Week ${w.r} · ${esc(w.era)}</span><h1 style="margin-top:6px">${esc(w.title)}</h1>${flourish}
 <p class="lede">${esc(w.intro)}</p>
 <div class="plates" style="margin-top:28px">${plate(w.plates[1],0,w.sky,'rect','230px','4/3')}${plate(w.plates[0],0,w.sky,'arch','230px','4/5')}${plate(w.plates[2],0,w.sky,'oval','170px','3/4')}</div>
</div></section>
<section class="band" style="padding-top:0"><div class="wrap"><div class="tracks">
 ${TRK.map(t => { const L = w[t], s = weekScore(n, t); return `<a class="track t-${t}" href="#lesson-${n}-${t}"><span class="tag ${t}">${C[t].code}${L.level ? ' · ' + L.level : ''}</span><h3 style="margin-top:10px">${esc(L.title)}</h3><p>${s === null ? 'Lecture, readings and examination ›' : 'Score ' + Math.round(s) + '% ›'}</p></a>`; }).join('')}
</div>
<div class="done-row" style="margin-top:30px">${n > 1 && ready(n-1) ? `<a class="btn" href="#gallery-${n-1}">‹ Week ${ROMAN[n-2]}</a>` : '<span></span>'}${n < 12 && ready(n+1) ? `<a class="btn" href="#gallery-${n+1}">Week ${ROMAN[n]} ›</a>` : ''}</div>
</div></section>`;
}

/* ---------------- lesson ---------------- */
const cite = r => `<li>${esc(r)}</li>`;
function watchBlock(n, t, L){
  const pk = key(n, t), pin = pins[pk];
  let items = (L.watch || []).map(v => `<a class="vcard" href="${esc(v.u)}"><span class="play">${playIco}</span><span>${esc(v.t)}</span></a>`).join('');
  if (t === 'data') items = (openWeb ? `<div class="embed" style="grid-column:1/-1"><iframe src="https://www.youtube-nocookie.com/embed/videoseries?list=PL3MmuxUbc_hJed7dXYoJw8DoCuVHhGEQb" title="Data Engineering Zoomcamp lectures" allowfullscreen loading="lazy"></iframe></div>` : '') + `<a class="vcard" href="https://www.youtube.com/playlist?list=PL3MmuxUbc_hJed7dXYoJw8DoCuVHhGEQb"><span class="play">${playIco}</span><span>Data Engineering Zoomcamp — lecture playlist</span></a>` + items;
  const pinned = pin ? (openWeb ? `<div class="embed" style="margin-top:14px"><iframe src="https://www.youtube-nocookie.com/embed/${esc(pin)}" title="Pinned video" allowfullscreen loading="lazy"></iframe></div>` : `<a class="vcard" style="margin-top:14px" href="https://www.youtube.com/watch?v=${esc(pin)}"><span class="play">${playIco}</span><span>Your pinned video</span></a>`) : '';
  return `<section class="sec" id="s-watch"><h2>Watch</h2><div class="watch">${items}</div>${pinned}
  <form class="pin" data-pin="${pk}"><label class="note" for="pin-${pk}" style="flex-basis:100%">Pin a YouTube video to this lecture — paste its link:</label><input id="pin-${pk}" name="u" placeholder="https://www.youtube.com/watch?v=…" value="${pin ? 'https://www.youtube.com/watch?v=' + esc(pin) : ''}"><button class="btn small" type="submit">Pin video</button>${pin ? `<button class="btn small" type="button" data-unpin="${pk}">Remove</button>` : ''}</form>
  <p class="note" style="margin:10px 0 0">${openWeb ? 'Videos play here.' : 'In this preview videos open on YouTube; hosted on the open web (e.g. GitHub Pages) they play embedded.'}</p></section>`;
}
function examBlock(id, qs, title){
  const order = qs.map((q, i) => ({i, o: shuffle(q.o.map((x, j) => j))}));
  const prev = g('exam:' + id);
  return `<section class="sec quiz" id="s-exam"><span class="script" style="font-size:28px">l’examen</span><h2 style="margin-top:4px">${title || 'Weekly examination'}</h2>
  <p class="muted">${qs.length} questions · mastery threshold 80% · ${prev ? `best ${prev.best}%, ${prev.n} attempt${prev.n > 1 ? 's' : ''}` : 'not yet attempted'}</p>
  <form data-exam="${esc(id)}" data-order='${esc(JSON.stringify(order))}'>
  ${order.map(({i, o}, k) => { const q = qs[i]; return `<fieldset class="q" data-qi="${i}"><legend><b>${k + 1}.</b> ${esc(q.q)}</legend>${o.map(j => `<label class="opt"><input type="radio" name="q${i}" value="${j}"> <span>${esc(q.o[j])}</span></label>`).join('')}<p class="why" hidden></p></fieldset>`; }).join('')}
  <div class="row" style="justify-content:flex-start;margin-top:16px"><button class="btn primary" type="submit">Submit examination</button><span class="result" aria-live="polite"></span></div></form></section>`;
}
function essayBlock(n, t, L){
  return `<section class="sec" id="s-essays"><h2>Written work</h2><p class="muted">Write 600–900 words for one prompt. When finished, assess your draft against the rubric; then compare with the model outline. Drafts are saved in this browser.</p>
  ${L.essays.map((e, i) => { const k = 'essay:' + key(n,t) + ':' + i, s = g(k); return `<div class="essay" data-essay="${k}" style="margin-top:20px"><h3 style="font-size:24px">Prompt ${i + 1}</h3><p>${esc(e.q)}</p>
   <textarea class="sql" style="font-family:'EB Garamond',serif;font-size:17px;min-height:180px" data-note="${k}" aria-label="Essay draft">${esc(notes[k] || '')}</textarea>
   <p class="note" data-wc="${k}">${(notes[k] || '').trim().split(/\s+/).filter(Boolean).length} words</p>
   <details><summary class="btn small" style="display:inline-flex">Assess with the rubric</summary>
   <div style="margin-top:12px">${e.rubric.map((r, j) => `<label class="opt" style="display:flex;gap:10px;align-items:flex-start"><input type="checkbox" data-rub="${k}" value="${j}" ${s && s.checked && s.checked.includes(j) ? 'checked' : ''}> <span>${esc(r)}</span></label>`).join('')}
   <p class="note" data-rubscore="${k}">${s ? 'Self-assessed: ' + s.best + '%' : ''}</p>
   <h4 style="font:600 20px 'Cormorant Garamond',serif;margin:14px 0 6px">Model outline</h4><p>${esc(e.model)}</p></div></details></div>`; }).join('')}</section>`;
}
function labBlock(n, L){
  const id = 'lab:' + key(n, 'data'), prev = g(id);
  return `<section class="sec blue" id="s-lab"><span class="script" style="font-size:28px">le laboratoire</span><h2 style="margin-top:4px">Problem set</h2>
  <p class="muted">Write a query for each task in the editor. Grading runs your query and the reference solution on fresh copies of the database and compares the result sets${L.labs.some(x => x.ordered) ? ' (row order matters where the task says so)' : ''}. Schema: <code>museums, artists, artworks, exhibitions, loans, visits, raw_objects, events</code> — see the <a href="#lab">lab</a>. ${prev ? `Best: ${prev.best}%.` : ''}</p>
  ${L.labs.map((x, i) => { const k = 'sql:' + key(n,'data') + ':' + i; return `<div class="task" style="margin-top:20px"><h3 style="font-size:22px">Task ${i + 1}${x.ordered ? ' · ordered' : ''}</h3><p>${esc(x.t)}</p>
   <textarea class="sql" id="${k}" spellcheck="false" aria-label="Query for task ${i + 1}">${esc(notes[k] || '')}</textarea>
   <div class="row" style="justify-content:flex-start;margin-top:8px"><button class="btn small" data-run="${k}">Run</button>${x.hint ? `<details style="display:inline"><summary class="btn small" style="display:inline-flex">Hint</summary><p class="note">${esc(x.hint)}</p></details>` : ''}</div><div data-out="${k}" aria-live="polite"></div></div>`; }).join('')}
  <div class="row" style="justify-content:flex-start;margin-top:18px"><button class="btn primary" data-grade-lab="${n}">Grade problem set</button><span class="result" data-labres="${n}" aria-live="polite"></span></div></section>`;
}
function frenchBlocks(n, L){
  const k = key(n, 'french'), prev = g('drill:' + k);
  return `<section class="sec lav" id="s-vocab"><h2>Vocabulaire</h2><p class="note">Speaker = pronunciation (your browser’s French voice). Reveal = gloss.</p><div class="vocab">${L.vocab.map(([f, e]) => `<div class="vc"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><span class="fr" lang="fr">${esc(f)}</span><button class="say" data-say="${esc(f)}" aria-label="Hear ${esc(f)}">${sayIco}</button></div><button class="btn small" data-reveal style="align-self:flex-start;min-height:36px;padding:4px 12px">Reveal</button><span class="en" hidden>${esc(e)}</span></div>`).join('')}</div></section>
  <section class="sec lav story" id="s-text" data-hide="true"><span class="script" style="font-size:28px">le texte</span><h2 style="margin-top:4px">${esc(L.text.title)}</h2><p class="muted">${esc(L.text.src)}</p>
  <div class="row" style="justify-content:flex-start;margin-bottom:8px"><button class="btn small" data-say="${esc(L.text.fr.join(' '))}">Read it to me</button><button class="btn small" data-toggle-tr aria-pressed="false">Show translation</button></div>
  ${L.text.fr.map((f, i) => `<div class="line"><button class="say" data-say="${esc(f)}" aria-label="Hear line ${i + 1}">${sayIco}</button><span class="t" lang="fr">${esc(f)}<span class="tr" lang="en">${esc(L.text.en[i])}</span></span></div>`).join('')}
  ${L.text.gloss ? `<h3 style="font-size:22px;margin:16px 0 6px">Notes on the text</h3><ul class="keys">${L.text.gloss.map(([a, b]) => `<li><b lang="fr">${esc(a)}</b> — ${esc(b)}</li>`).join('')}</ul>` : ''}</section>
  <section class="sec" id="s-drills"><span class="script" style="font-size:28px">les exercices</span><h2 style="margin-top:4px">Exercises</h2><p class="muted">Type each answer. Grading is strict: accents and spelling count (straight or curly apostrophes both accepted). ${prev ? `Best: ${prev.best}%.` : ''}</p>
  <div class="row accents" style="justify-content:flex-start;gap:6px" aria-label="Insert accented letter">${'é è ê ë à â ç î ï ô û ù œ É À Ç'.split(' ').map(c => `<button class="btn small" type="button" data-ins="${c}" style="min-width:44px;padding:4px 10px">${c}</button>`).join('')}</div>
  <form data-drill="${n}">${L.drills.map((d, i) => `<div class="drill"><label for="d-${k}-${i}"><b>${i + 1}.</b> ${esc(d.q)}</label><input id="d-${k}-${i}" lang="fr" autocomplete="off" autocapitalize="off" spellcheck="false"><p class="why" hidden></p></div>`).join('')}
  <div class="row" style="justify-content:flex-start;margin-top:14px"><button class="btn primary" type="submit">Grade exercises</button><span class="result" aria-live="polite"></span></div></form></section>
  <section class="sec" id="s-translate"><h2>Translation</h2><p class="muted">Translate into idiomatic English, then compare with the model. Self-assessed.</p><blockquote lang="fr" style="margin:0 0 12px;padding:12px 18px;border-left:3px solid var(--gold);font-size:19px">${esc(L.translate.fr)}</blockquote>
  <textarea class="sql" style="font-family:'EB Garamond',serif;font-size:17px" data-note="tr:${k}" aria-label="Your translation">${esc(notes['tr:' + k] || '')}</textarea>
  <details style="margin-top:10px"><summary class="btn small" style="display:inline-flex">Show model translation</summary><p style="margin-top:10px">${esc(L.translate.model)}</p></details></section>`;
}
function lesson(n, t){
  const w = W[n-1], L = w[t], c = C[t], nx = nextOf(n, t), s = weekScore(n, t);
  const secs = [['s-obj','Objectives'],['s-lec','Lecture'],['s-terms','Key terms'],['s-debate','Debates'],...(t === 'data' ? [['s-code','Pattern'],['s-lab','Problem set']] : []),...(t === 'french' ? [['s-vocab','Vocabulary'],['s-text','Text'],['s-drills','Exercises'],['s-translate','Translation']] : []),['s-sources','Sources & readings'],['s-watch','Watch'],['s-exam','Examination'],['s-essays','Written work']];
  return `<div class="wrap"><p class="crumbs"><a href="#home">Home</a> › <a href="#course-${t}">${c.code}</a> › <a href="#gallery-${n}">Week ${w.r} · ${esc(w.title)}</a></p>
<div class="lesson">
 <nav class="side-nav" aria-label="This week"><div class="head">${plate(w.plates[0],0,w.sky,'oval','110px','4/5',false)}
  <span class="script" style="font-size:26px;margin-top:10px">Week ${w.r}</span><b style="font:500 24px 'Cormorant Garamond',serif">${esc(w.title)}</b></div>
  <ol>${TRK.map(x => `<li><a href="#lesson-${n}-${x}" ${x === t ? 'aria-current="page"' : ''}><span class="tag ${x}">${C[x].code}</span><span>${esc(w[x].title.split(':')[0])}</span><span class="ok">${weekDone(n,x) ? '✓' : ''}</span></a></li>`).join('')}</ol>
  <div class="row" style="padding:0 12px 16px">${n > 1 && ready(n-1) ? `<a class="btn small" href="#lesson-${n-1}-${t}">‹ Wk ${ROMAN[n-2]}</a>` : ''}${n < 12 && ready(n+1) ? `<a class="btn small" href="#lesson-${n+1}-${t}">Wk ${ROMAN[n]} ›</a>` : ''}</div>
 </nav>
 <article class="reading">
  <header class="center"><span class="script">${c.code} · Week ${w.r}${L.level ? ' · ' + esc(L.level) : ''}</span><h1 style="margin-top:6px;font-size:clamp(34px,4.6vw,56px)">${esc(L.title)}</h1>${flourish}${s !== null ? `<p class="muted">Your score this week: ${Math.round(s)}%</p>` : ''}</header>
  <div class="scroll secnav" role="navigation" aria-label="Sections">${secs.map(([id, l]) => `<button class="btn small" data-jump="${id}">${l}</button>`).join('')}</div>
  <section class="sec ${SEC[t]}" id="s-obj"><h2>Learning objectives</h2><p class="muted">By the end of this week you should be able to:</p><ul class="keys">${L.objectives.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>
  ${t === 'art' || t === 'history' ? `<div class="plates">${w.plates.map((p, i) => plate(p, t === 'history' ? 1 : 0, w.sky, ['rect','oval','rect'][i], i === 1 ? '150px' : '210px', i === 1 ? '3/4' : '4/3')).join('')}</div>` : ''}
  <section class="sec" id="s-lec"><span class="script" style="font-size:28px">la leçon</span><h2 style="margin-top:4px">Lecture</h2>
   ${L.lecture.map((sct, i) => `<h3 class="lh">${i + 1}. ${esc(sct.h)}</h3>${sct.p.map((p, j) => `<p class="${i === 0 && j === 0 ? 'dropcap' : ''}">${esc(p)}</p>`).join('')}${sct.ex ? `<div class="exs">${sct.ex.map(([f, e]) => `<div class="line"><button class="say" data-say="${esc(f)}" aria-label="Hear example">${sayIco}</button><span class="t" lang="fr">${esc(f)}<span class="tr" lang="en">${esc(e)}</span></span></div>`).join('')}</div>` : ''}${sct.code ? `<pre><code>${esc(sct.code)}</code></pre>` : ''}`).join('')}
  </section>
  <section class="sec" id="s-terms"><h2>Key terms</h2><dl class="terms">${L.terms.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl></section>
  <section class="sec ${SEC[t]}" id="s-debate"><span class="script" style="font-size:28px">la querelle</span><h2 style="margin-top:4px">${esc(L.debate.h)}</h2>${L.debate.p.map(p => `<p>${esc(p)}</p>`).join('')}</section>
  ${t === 'data' ? `<section class="sec" id="s-code"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px"><h2 style="margin:0">Pattern</h2><button class="btn small" data-copy>Copy</button></div><p class="muted">${esc(L.code.cap)}</p><pre><code>${esc(L.code.src)}</code></pre></section>${labBlock(n, L)}` : ''}
  ${t === 'french' ? frenchBlocks(n, L) : ''}
  <section class="sec" id="s-sources"><h2>Sources &amp; readings</h2>
   ${L.primary && L.primary.length ? `<h3 style="font-size:22px;margin:0 0 6px">${t === 'data' ? 'Foundational papers & specifications' : 'Primary sources & objects'}</h3><ul class="keys">${L.primary.map(cite).join('')}</ul>` : ''}
   <h3 style="font-size:22px;margin:14px 0 6px">Required reading</h3><ul class="keys">${L.readings.req.map(cite).join('')}</ul>
   <h3 style="font-size:22px;margin:14px 0 6px">Further reading</h3><ul class="keys">${L.readings.more.map(cite).join('')}</ul>
   <h3 style="font-size:22px;margin:14px 0 6px">Online</h3><ul class="keys">${L.links.map(l => `<li><a href="${esc(l.u)}">${esc(l.t)}</a></li>`).join('')}</ul>
   <p class="note">Readings are real published works; find them through your library. Lecture text is original to this course.</p></section>
  ${watchBlock(n, t, L)}
  ${examBlock(key(n, t), L.exam)}
  ${essayBlock(n, t, L)}
  <div class="done-row">${n > 1 && ready(n-1) ? `<a class="btn" href="#lesson-${n-1}-${t}">‹ ${c.code} week ${ROMAN[n-2]}</a>` : '<span></span>'}${nx && ready(nx[0]) ? `<a class="btn primary" href="#lesson-${nx[0]}-${nx[1]}">Next: Week ${ROMAN[nx[0]-1]} · ${C[nx[1]].code} ›</a>` : `<a class="btn primary" href="#grades">Gradebook ›</a>`}</div>
 </article>
</div></div>`;
}

/* ---------------- comprehensive exam ---------------- */
function comp(t, k){
  const weeks = W.map((w, i) => w ? i + 1 : 0).filter(n => n && (k === 'final' || n <= 6));
  const bank = weeks.flatMap(n => W[n-1][t].exam.map(q => ({...q, wk: ROMAN[n-1]})));
  if (!bank.length) return `<section class="band"><div class="wrap center"><h1>Not yet available</h1><p class="lede">The weeks this examination covers are still being written.</p></div></section>`;
  const qs = shuffle(bank).slice(0, k === 'mid' ? 20 : 30);
  window.__comp = qs;
  return `<div class="wrap"><p class="crumbs"><a href="#course-${t}">${C[t].code}</a> › ${k === 'mid' ? 'Midterm' : 'Final'} examination</p></div>
  <section class="band" style="padding-top:16px"><div class="wrap" style="max-width:900px"><div class="center"><span class="script">${C[t].code}</span><h1 style="margin-top:6px">${k === 'mid' ? 'Midterm' : 'Final'} examination</h1>${flourish}
  <p class="lede">${qs.length} questions drawn from weeks ${weeks.map(n => ROMAN[n-1]).join(', ')}. Suggested time: ${k === 'mid' ? 40 : 60} minutes. <span id="clock" class="muted"></span></p></div>
  ${examBlock('comp:' + t + '-' + k, qs, 'Answer every question').replace('id="s-exam"', '').replace(/data-exam="comp:/, 'data-comp="1" data-exam="comp:')}</div></section>`;
}

/* ---------------- lab, grades ---------------- */
function lab(){
  const presets = W.map((w, i) => w ? w.data.labs.map((x, j) => [ROMAN[i] + '.' + (j + 1), x.t, x.ref]) : []).flat();
  return `<section class="band"><div class="wrap">
  <div class="center"><span class="script">le laboratoire</span><h1 style="margin-top:6px">The Data Lab</h1>${flourish}<p class="lede">SQLite running in your browser. Museums, artists and artworks are real records; exhibitions, loans, visits, raw_objects and events are synthetic teaching data.</p></div>
  <div class="lesson" style="padding-top:20px">
   <aside class="side-nav" style="padding:18px"><h3 style="font-size:24px">Schema</h3><pre style="margin-top:8px"><code>museums(id, name, city, country)
artists(id, name, born, died,
        nationality, gender)
artworks(id, title, artist_id, year,
         medium, museum_id, movement)
exhibitions(id, title, museum_id,
            start_date, end_date)
loans(artwork_id, exhibition_id)
visits(visit_date, museum_id, visitors)
raw_objects(load_id, object_id, title,
            artist_text, year_text,
            ingested_at)
events(event_id, event_time,
       arrival_time, museum_id, kind)</code></pre>
   <h3 style="font-size:24px;margin-top:16px">Problem-set tasks</h3><p class="note">Load a task’s statement as a comment.</p><div style="display:flex;flex-direction:column;gap:6px;margin-top:8px;max-height:420px;overflow:auto">${presets.map((p, i) => `<button class="btn small" style="justify-content:flex-start;text-align:left" data-preset="${i}">${esc(p[0])} ${esc(p[1].slice(0, 60))}…</button>`).join('')}</div></aside>
   <div class="reading"><section class="sec blue"><textarea class="sql" id="sql-lab" spellcheck="false" aria-label="SQL query" style="min-height:240px">SELECT m.name, COUNT(*) AS works
FROM artworks a JOIN museums m ON m.id = a.museum_id
GROUP BY m.name ORDER BY works DESC;</textarea>
   <div class="row" style="justify-content:flex-start;margin-top:10px"><button class="btn primary small" data-run="sql-lab">Run query (Ctrl/⌘ + Enter)</button><button class="btn small" data-reset-db>Reset database</button></div><div data-out="sql-lab" aria-live="polite"></div></section></div>
  </div></div></section>`;
  window.__presets = presets;
}
function gradebook(){
  const row = (label, r) => `<td>${label}</td><td class="n">${r ? r.best + '%' : '—'}</td>`;
  return `<section class="band"><div class="wrap" style="max-width:1000px"><div class="center"><span class="script">le relevé de notes</span><h1 style="margin-top:6px">Gradebook</h1>${flourish}<p class="lede">Best scores per assessment. Weekly work is 70% of each course grade; the midterm and final together are 30%.</p></div>
  <div class="tracks" style="margin-top:20px">${TRK.map(t => { const gr = courseGrade(t); return `<a class="track t-${t}" href="#course-${t}"><span class="tag ${t}">${C[t].code}</span><h3 style="margin-top:8px">${C[t].name}</h3><p style="font-size:30px;color:var(--ink);font-family:'Cormorant Garamond',serif">${gr === null ? '—' : letter(gr)}</p><p>${gr === null ? 'No graded work yet' : Math.round(gr) + '%'}</p></a>`; }).join('')}</div>
  ${TRK.map(t => `<section class="sec" style="margin-top:28px"><h2>${C[t].code} · ${C[t].name}</h2><div class="scroll"><table class="res stack" style="background:none"><thead><tr><th>Week</th><th>Examination</th>${t === 'data' ? '<th>Problem set</th>' : t === 'french' ? '<th>Exercises</th>' : ''}<th>Week score</th></tr></thead><tbody>
  ${W.map((w, i) => { if (!w) return ''; const n = i + 1, s = weekScore(n, t), e = g('exam:' + key(n,t)), x = t === 'data' ? g('lab:' + key(n,t)) : t === 'french' ? g('drill:' + key(n,t)) : null; return `<tr><td>${ROMAN[i]}</td><td class="n">${e ? e.best + '%' : '—'}</td>${t === 'data' || t === 'french' ? `<td class="n">${x ? x.best + '%' : '—'}</td>` : ''}<td class="n">${s === null ? '—' : Math.round(s) + '%'}</td></tr>`; }).join('')}
  <tr><td>Midterm</td><td class="n">${g('comp:' + t + '-mid') ? g('comp:' + t + '-mid').best + '%' : '—'}</td>${t === 'data' || t === 'french' ? '<td></td>' : ''}<td></td></tr>
  <tr><td>Final</td><td class="n">${g('comp:' + t + '-final') ? g('comp:' + t + '-final').best + '%' : '—'}</td>${t === 'data' || t === 'french' ? '<td></td>' : ''}<td></td></tr>
  </tbody></table></div></section>`).join('')}
  ${AtlasUI.gradeRows()}
  <section class="sec" style="margin-top:28px"><h2>Move progress between devices</h2><p class="muted">Grades, essay drafts and pinned videos are saved on each device separately (and the installed app keeps its own copy, separate from Safari). To move them, copy a backup code here and paste it on the other device.</p>
  <div class="row" style="justify-content:flex-start"><button class="btn small" id="bkCopy">Copy backup code</button></div>
  <label class="note" for="bkIn" style="display:block;margin-top:14px">Paste a backup code from another device:</label>
  <textarea class="sql" id="bkIn" style="min-height:90px" spellcheck="false" autocomplete="off"></textarea>
  <div class="row" style="justify-content:flex-start;margin-top:8px"><button class="btn small" id="bkLoad">Restore from code</button></div><p class="note" id="bkNote" aria-live="polite"></p></section>
  <div class="center" style="margin-top:30px"><button class="btn" id="resetGrades">Clear all grades</button><p class="note" id="resetNote"></p></div></div></section>`;
}
function french(){
  return `<section class="band"><div class="wrap center"><span class="script">le salon français</span><h1 style="margin-top:6px">FRE 500 · Flashcards</h1>${flourish}<p class="lede">All vocabulary from the weeks written so far, shuffled. For the full course, open the <a href="#course-french">course page</a>.</p></div>
  <div class="wrap"><div class="flash" id="flash" data-i="0"><div class="big"><span class="muted" id="fl-g"></span><span class="fr" lang="fr" id="fl-fr" style="font:600 40px 'Cormorant Garamond',serif"></span><span id="fl-en" class="muted" hidden></span></div>
   <div class="row" style="margin-top:14px"><button class="btn small" id="fl-say">Hear it</button><button class="btn small" id="fl-flip">Reveal</button><button class="btn primary small" id="fl-next">Next card</button></div></div></div></section>`;
}

/* ---------------- router ---------------- */
let clock = null;
function route(){
  clearInterval(clock);
  const h = (location.hash || '#home').slice(1); let m, html, nav = 'home';
  if ((m = h.match(/^gallery-(\d+)$/)) && ready(+m[1])) html = gallery(+m[1]);
  else if ((m = h.match(/^lesson-(\d+)-(art|history|data|french)$/)) && ready(+m[1])){ html = lesson(+m[1], m[2]); nav = 'course-' + m[2]; }
  else if ((m = h.match(/^course-(art|history|data|french)$/))){ html = course(m[1]); nav = 'syllabus'; }
  else if ((m = h.match(/^exam-(art|history|data|french)-(mid|final)$/))){ html = comp(m[1], m[2]); nav = 'syllabus'; }
  else if (h === 'syllabus'){ html = syllabus(); nav = 'syllabus'; }
  else if (h === 'lab'){ html = lab(); nav = 'lab'; window.__presets = W.map((w, i) => w ? w.data.labs.map((x, j) => [ROMAN[i] + '.' + (j + 1), x.t, x.ref]) : []).flat(); }
  else if (h === 'french'){ html = french(); nav = 'french'; }
  else if (h === 'grades'){ html = gradebook(); nav = 'grades'; }
  else if (/^atlas/.test(h) && AtlasUI.render(h)){ html = AtlasUI.render(h); nav = 'atlas'; }
  else html = home();
  view.innerHTML = html;
  document.querySelectorAll('nav.main a').forEach(a => (a.dataset.nav === nav || (nav.startsWith('course-') && a.dataset.nav === 'syllabus')) ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current'));
  if (h === 'map'){ const el = document.getElementById('map'); if (el) el.scrollIntoView(); } else window.scrollTo(0, 0);
  if (h === 'french') initFlash();
  if (/^atlas/.test(h)) AtlasUI.mount(h);
  if (/^exam-/.test(h)){ const t0 = Date.now(), el = document.getElementById('clock'); clock = setInterval(() => { if (!el.isConnected) return clearInterval(clock); const s = Math.floor((Date.now() - t0) / 1000); el.textContent = 'Elapsed ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, 1000); }
  loadPlates();
}
window.addEventListener('hashchange', route);

/* ---------------- Met open-access plates ---------------- */
// Lookups run a few at a time; one failed request only affects its own frame,
// misses are retried on a later visit, and found paintings are remembered.
const metCache = store.get('met3', {}); let metActive = 0, metFails = 0; const metWait = [];
const API = 'https://collectionapi.metmuseum.org/public/collection/';
async function getJSON(u, tries = 3){
  for (let i = 0; i < tries; i++){
    try { const r = await fetch(u); if (r.ok) return await r.json(); if (r.status === 404) return null; } catch(e){}
    await new Promise(res => setTimeout(res, 600 * (i + 1)));
  }
  throw new Error('unreachable');
}
async function metLookup(q, k){
  const ck = q + '|' + k; if (metCache[ck]) return metCache[ck];
  const s = await getJSON(API + 'v1.1/search?hasImages=true&q=' + encodeURIComponent(q));
  const ids = ((s && s.objectIDs) || []).slice(0, 24); let found = 0;
  for (let i = 0; i < ids.length; i += 6){
    const objs = await Promise.all(ids.slice(i, i + 6).map(id => getJSON(API + 'v1/objects/' + id, 2).catch(() => null)));
    for (const o of objs){ if (o && o.isPublicDomain && o.primaryImageSmall){ if (found === +k){ const res = {src:o.primaryImageSmall, big:o.primaryImage, title:o.title, artist:o.artistDisplayName, date:o.objectDate, url:o.objectURL}; metCache[ck] = res; store.set('met3', metCache); return res; } found++; } }
  }
  return null;
}
function metRun(job){ return new Promise(done => { metWait.push(() => job().finally(() => { metActive--; done(); metNext(); })); metNext(); }); }
function metNext(){ while (metActive < 4 && metWait.length){ metActive++; metWait.shift()(); } }
function showPlate(fr, r){
  const img = fr.querySelector('img'); if (!img) return;
  img.onload = () => img.classList.add('on');
  img.onerror = () => { if (r.big && img.dataset.alt !== '1'){ img.dataset.alt = '1'; img.src = r.big; } };
  img.alt = [r.title, r.artist].filter(Boolean).join(', '); img.src = r.src;
  if (img.complete && img.naturalWidth) img.classList.add('on');
  const cap = fr.parentElement.querySelector('figcaption'); if (cap){ cap.textContent = ''; const a = document.createElement('a'); a.href = r.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = [r.artist, r.title, r.date].filter(Boolean).join(' · '); cap.append(a, document.createTextNode(' — The Met, public domain')); }
}
function loadPlates(){
  if (metFails > 12) return; // the museum is unreachable right now: keep the painted plates
  document.querySelectorAll('.frame[data-q]:not([data-done])').forEach(fr => {
    fr.dataset.done = '1';
    const hit = metCache[fr.dataset.q + '|' + fr.dataset.k]; if (hit){ showPlate(fr, hit); return; }
    metRun(async () => { if (!fr.isConnected || metFails > 12) return; try {
      const r = await metLookup(fr.dataset.q, fr.dataset.k); metFails = 0;
      if (!openWeb){ openWeb = true; if (/^#lesson-/.test(location.hash)) refresh(); }
      if (r && fr.isConnected) showPlate(fr, r);
    } catch(e){ metFails++; delete fr.dataset.done; } });
  });
}
function refresh(){ const y = scrollY; route(); scrollTo(0, y); }

/* ---------------- SQL ---------------- */
let SQLp = null;
const sqlLib = () => SQLp || (SQLp = window.initSqlJs ? initSqlJs() : Promise.reject(new Error('The SQL engine could not load. Check your connection and reload.')));
async function freshDb(){ const SQL = await sqlLib(); const db = new SQL.Database(); A.seed(db); return db; }
let labDb = null;
async function exec(q, fresh){ const db = fresh ? await freshDb() : (labDb || (labDb = await freshDb())); try { return db.exec(q); } finally { if (fresh) db.close(); } }
function table(r){ return `<div class="scroll"><table class="res"><thead><tr>${r.columns.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${r.values.slice(0, 200).map(v => `<tr>${v.map(x => `<td class="${typeof x === 'number' ? 'n' : ''}">${esc(x === null ? 'NULL' : x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="note">${r.values.length} row${r.values.length === 1 ? '' : 's'}${r.values.length > 200 ? ' (first 200 shown)' : ''}</p>`; }
async function runSql(id){
  const out = document.querySelector(`[data-out="${id}"]`), q = document.getElementById(id).value; out.innerHTML = '<p class="note">Running…</p>';
  try { const res = await exec(q, id !== 'sql-lab'); out.innerHTML = res.length ? table(res[res.length - 1]) : '<p class="note">Done — no rows returned.</p>'; }
  catch(e){ out.innerHTML = `<p class="note" style="color:var(--wine)">${esc(e.message)}</p>`; }
}
const norm = v => v === null ? 'NULL' : typeof v === 'number' ? String(Math.round(v * 100) / 100) : String(v);
async function gradeTask(user, ref, ordered){
  if (!user.trim()) return [false, 'No query written.'];
  let a, b;
  try { a = await exec(user, true); } catch(e){ return [false, 'Error: ' + e.message]; }
  b = await exec(ref, true);
  const E = {columns:[], values:[]}, ra = a[a.length - 1] || E, rb = b[b.length - 1] || E;
  if (!rb.values.length && !ra.values.length) return [true, 'Correct (empty result).'];
  if (ra.values.length && rb.values.length && ra.columns.length !== rb.columns.length) return [false, `Expected ${rb.columns.length} column${rb.columns.length > 1 ? 's' : ''}, got ${ra.columns.length}.`];
  if (ra.values.length !== rb.values.length) return [false, `Expected ${rb.values.length} rows, got ${ra.values.length}.`];
  const ka = ra.values.map(r => r.map(norm).join('\u0001')), kb = rb.values.map(r => r.map(norm).join('\u0001'));
  if (ordered){ return ka.every((x, i) => x === kb[i]) ? [true, 'Correct.'] : [false, ka.slice().sort().join() === kb.slice().sort().join() ? 'Right rows, wrong order.' : 'Some values differ from the expected result.']; }
  return ka.slice().sort().join('\u0002') === kb.slice().sort().join('\u0002') ? [true, 'Correct.'] : [false, 'Some values differ from the expected result.'];
}

/* ---------------- French ---------------- */
let frVoice = null;
function pickVoice(){ try { const v = speechSynthesis.getVoices(); frVoice = v.find(x => /^fr(-|_)FR/i.test(x.lang)) || v.find(x => /^fr/i.test(x.lang)) || null; } catch(e){} }
try { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; } catch(e){}
function say(t){ try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'fr-FR'; if (frVoice) u.voice = frVoice; u.rate = .9; speechSynthesis.speak(u); } catch(e){} }
const fnorm = s => s.normalize('NFC').replace(/[’ʼ`]/g, "'").replace(/\s+/g, ' ').replace(/\s*([?!.;:,])\s*$/, '').trim().toLowerCase();
const strip = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe');
let flashDeck = [];
function initFlash(){ flashDeck = shuffle(W.flatMap((w, i) => w ? w.french.vocab.map(v => [v[0], v[1], ROMAN[i]]) : [])); showFlash(0); }
function showFlash(i){ const c = flashDeck[i % flashDeck.length], el = document.getElementById('flash'); if (!el || !c) return; el.dataset.i = i; document.getElementById('fl-g').textContent = 'Week ' + c[2]; document.getElementById('fl-fr').textContent = c[0]; const en = document.getElementById('fl-en'); en.textContent = c[1]; en.hidden = true; }

/* ---------------- events ---------------- */
let lastInput = null;
document.addEventListener('focusin', e => { if (e.target.matches('.drill input')) lastInput = e.target; });
document.addEventListener('input', e => {
  if (AtlasUI.onInput(e)) return;
  const k = e.target.dataset.note || (e.target.matches('.task textarea') ? e.target.id : null);
  if (k){ notes[k] = e.target.value; store.set('notes', notes); const wc = document.querySelector(`[data-wc="${k}"]`); if (wc) wc.textContent = e.target.value.trim().split(/\s+/).filter(Boolean).length + ' words'; }
});
document.addEventListener('change', e => {
  if (e.target.dataset.rub){ const k = e.target.dataset.rub, box = e.target.closest('.essay'), all = [...box.querySelectorAll('[data-rub]')], ch = all.filter(x => x.checked).map(x => +x.value); grades[k] = {best: pct(ch.length / all.length), checked: ch, n: 1}; save(); box.querySelector('[data-rubscore]').textContent = 'Self-assessed: ' + grades[k].best + '%'; }
});
document.addEventListener('click', async e => {
  if (/^#atlas-/.test(location.hash)){ const r = AtlasUI.onClick(e); if (r === 'rerender'){ const y = scrollY; route(); scrollTo(0, y); return; } if (r) return; }
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.jump){ const el = document.getElementById(d.jump); if (el) el.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); return; }
  if (d.say !== undefined){ say(d.say); return; }
  if ('reveal' in d){ const en = b.parentElement.querySelector('.en'); en.hidden = !en.hidden; b.textContent = en.hidden ? 'Reveal' : 'Hide'; return; }
  if ('toggleTr' in d){ const s = b.closest('.story'), h = s.dataset.hide === 'true'; s.dataset.hide = String(!h); b.setAttribute('aria-pressed', h); b.textContent = h ? 'Hide translation' : 'Show translation'; return; }
  if ('copy' in d){ const t = b.closest('.sec').querySelector('pre').textContent; try { await navigator.clipboard.writeText(t); b.textContent = 'Copied'; } catch(err){ b.textContent = 'Select & copy'; } setTimeout(() => b.textContent = 'Copy', 1500); return; }
  if (d.ins){ const i = lastInput; if (i){ const p = i.selectionStart ?? i.value.length; i.value = i.value.slice(0, p) + d.ins + i.value.slice(i.selectionEnd ?? p); i.focus(); i.setSelectionRange(p + d.ins.length, p + d.ins.length); } return; }
  if (d.run){ runSql(d.run); return; }
  if (d.preset !== undefined){ const p = window.__presets[+d.preset], ta = document.getElementById('sql-lab'); ta.value = '-- ' + p[0] + ': ' + p[1] + '\n'; ta.focus(); return; }
  if ('resetDb' in d){ labDb = null; document.querySelector('[data-out="sql-lab"]').innerHTML = '<p class="note">Database restored.</p>'; return; }
  if (d.gradeLab){ const n = +d.gradeLab, L = W[n-1].data, res = document.querySelector(`[data-labres="${n}"]`); res.textContent = 'Grading…'; let ok = 0;
    for (let i = 0; i < L.labs.length; i++){ const id = 'sql:' + key(n,'data') + ':' + i, ta = document.getElementById(id), out = document.querySelector(`[data-out="${id}"]`); try { const [pass, msg] = await gradeTask(ta.value, L.labs[i].ref, L.labs[i].ordered); if (pass) ok++; out.innerHTML = `<p class="note" style="color:${pass ? 'var(--sage)' : 'var(--wine)'}">${pass ? '✓' : '✗'} ${esc(msg)}</p>`; } catch(err){ out.innerHTML = `<p class="note">${esc(err.message)}</p>`; } }
    const sc = pct(ok / L.labs.length), k = 'lab:' + key(n,'data'), pr = grades[k]; grades[k] = {best: Math.max(sc, pr ? pr.best : 0), last: sc, n: (pr ? pr.n : 0) + 1}; save(); res.textContent = `${ok} of ${L.labs.length} correct — ${sc}%`; return; }
  if (b.id === 'bkCopy'){ const data = {}; try { for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (k.startsWith('atelier2:') && !k.startsWith('atelier2:met')) data[k] = localStorage.getItem(k); } } catch(err){} const code = 'ATELIER1:' + btoa(unescape(encodeURIComponent(JSON.stringify(data)))); const note = document.getElementById('bkNote'); try { await navigator.clipboard.writeText(code); note.textContent = 'Backup code copied. Paste it into the gradebook on your other device.'; } catch(err){ const ta = document.getElementById('bkIn'); ta.value = code; ta.select(); note.textContent = 'Copy the selected code above, then paste it on your other device.'; } return; }
  if (b.id === 'bkLoad'){ const note = document.getElementById('bkNote'), raw = document.getElementById('bkIn').value.trim(); let data; try { if (!raw.startsWith('ATELIER1:')) throw 0; data = JSON.parse(decodeURIComponent(escape(atob(raw.slice(9))))); } catch(err){ note.textContent = 'That doesn’t look like a valid backup code.'; return; } if (!b.dataset.armed){ b.dataset.armed = '1'; b.textContent = 'Press again to replace this device’s progress'; note.textContent = 'This will overwrite the grades and drafts on this device.'; return; } try { Object.entries(data).forEach(([k, v]) => { if (k.startsWith('atelier2:')) localStorage.setItem(k, v); }); } catch(err){ note.textContent = 'This device would not let the progress be saved.'; return; } grades = store.get('grades', {}); notes = store.get('notes', {}); pins = store.get('pins', {}); route(); return; }
  if (b.id === 'resetGrades'){ if (b.dataset.armed){ grades = {}; save(); route(); } else { b.dataset.armed = '1'; b.textContent = 'Press again to clear every grade'; document.getElementById('resetNote').textContent = 'This cannot be undone.'; } return; }
  if (b.id === 'fl-next'){ showFlash(+document.getElementById('flash').dataset.i + 1); return; }
  if (b.id === 'fl-flip'){ const en = document.getElementById('fl-en'); en.hidden = !en.hidden; return; }
  if (b.id === 'fl-say'){ say(document.getElementById('fl-fr').textContent); return; }
});
document.addEventListener('submit', e => {
  const f = e.target; e.preventDefault();
  if (f.dataset.pin !== undefined){ const u = f.elements.u.value.trim(), m = u.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{11})/) || u.match(/^([A-Za-z0-9_-]{11})$/); if (!m){ f.elements.u.setCustomValidity('Paste a YouTube link'); f.reportValidity(); f.elements.u.setCustomValidity(''); return; } pins[f.dataset.pin] = m[1]; store.set('pins', pins); refresh(); return; }
  if (f.dataset.exam){
    const id = f.dataset.exam, isComp = f.dataset.comp, qs = isComp ? window.__comp : (() => { const [n, t] = id.split('-'); return W[n-1][t].exam; })();
    let ok = 0, blank = 0;
    f.querySelectorAll('fieldset.q').forEach(fs => { const i = +fs.dataset.qi, q = qs[i], sel = fs.querySelector('input:checked'), why = fs.querySelector('.why');
      fs.querySelectorAll('label.opt').forEach(l => l.classList.remove('right','wrong'));
      const right = fs.querySelector(`input[value="${q.a}"]`).closest('label'); right.classList.add('right');
      if (!sel) blank++; else if (+sel.value === q.a) ok++; else sel.closest('label').classList.add('wrong');
      why.hidden = false; why.textContent = (sel && +sel.value === q.a ? 'Correct. ' : sel ? 'Incorrect. ' : 'Unanswered. ') + q.why + (q.wk ? ` (Week ${q.wk})` : ''); });
    const sc = pct(ok / qs.length), k = isComp ? id : 'exam:' + id, pr = grades[k]; grades[k] = {best: Math.max(sc, pr ? pr.best : 0), last: sc, n: (pr ? pr.n : 0) + 1}; save();
    f.querySelector('.result').innerHTML = `<b>${ok} / ${qs.length} — ${sc}%</b> ${sc >= 80 ? '· mastery reached' : '· below the 80% threshold'}${blank ? ` · ${blank} unanswered` : ''} · <button class="btn small" type="button" data-retake>Retake</button>`;
    return;
  }
  if (f.dataset.drill){
    const n = +f.dataset.drill, L = W[n-1].french; let ok = 0;
    f.querySelectorAll('.drill').forEach((dv, i) => { const inp = dv.querySelector('input'), ans = L.drills[i].a, v = fnorm(inp.value), why = dv.querySelector('.why');
      const exact = ans.some(a => fnorm(a) === v), near = !exact && ans.some(a => strip(fnorm(a)) === strip(v));
      if (exact) ok++; inp.classList.toggle('right', exact); inp.classList.toggle('wrong', !exact);
      why.hidden = false; why.textContent = exact ? 'Correct.' : (near ? 'Accent error — ' : v ? 'Incorrect — ' : 'Unanswered — ') + 'expected: ' + ans[0] + (L.drills[i].h ? ' · ' + L.drills[i].h : ''); if (exact) why.textContent = 'Correct.' + (L.drills[i].h ? ' ' + L.drills[i].h : ''); });
    const sc = pct(ok / L.drills.length), k = 'drill:' + key(n,'french'), pr = grades[k]; grades[k] = {best: Math.max(sc, pr ? pr.best : 0), last: sc, n: (pr ? pr.n : 0) + 1}; save();
    f.querySelector('.result').innerHTML = `<b>${ok} / ${L.drills.length} — ${sc}%</b>`; return;
  }
});
document.addEventListener('click', e => { if (e.target.closest('[data-retake]')) refresh(); });
document.addEventListener('keydown', e => { if (e.target.matches('textarea.sql') && !e.target.dataset.note && (e.ctrlKey || e.metaKey) && e.key === 'Enter'){ e.preventDefault(); runSql(e.target.id); } });

/* ---------------- Sound Salon ---------------- */
let ctx = null, master = null, verb = null, nodes = [], timer = null, playing = false, sound = store.get('sound', 'classical');
const NAMES = {classical:'Bach · Prelude in C', theta:'Theta waves · 6 Hz binaural', rain:'Rain on a reading room', hearth:'A crackling hearth'};
const PRELUDE = [[60,64,67,72,76],[60,62,69,74,77],[59,62,67,74,77],[60,64,67,72,76],[60,64,69,76,81],[60,62,66,69,74],[59,62,67,74,79],[59,60,64,67,72],[57,60,64,67,72],[50,57,62,66,72],[55,59,62,67,71],[55,58,64,67,73],[53,57,62,69,74],[53,56,62,65,71],[52,55,60,67,72],[52,53,57,60,65],[50,53,57,60,65],[43,50,55,59,65],[48,52,55,60,64]];
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
function noiseBuf(sec, brown){ const b = ctx.createBuffer(2, Math.max(1, ctx.sampleRate * sec), ctx.sampleRate); for (let c = 0; c < 2; c++){ const d = b.getChannelData(c); let last = 0; for (let i = 0; i < d.length; i++){ const w = Math.random() * 2 - 1; if (brown){ last = (last + .02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w; } } return b; }
const vol = () => (+document.getElementById('vol').value / 100) ** 1.6;
function setup(){ ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain(); master.gain.value = vol(); master.connect(ctx.destination); verb = ctx.createConvolver(); const ir = ctx.createBuffer(2, ctx.sampleRate * 2.6, ctx.sampleRate); for (let c = 0; c < 2; c++){ const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3); } verb.buffer = ir; const wet = ctx.createGain(); wet.gain.value = .35; verb.connect(wet); wet.connect(master); }
function pluck(m, t, len, gn){ const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), f = ctx.createBiquadFilter(), env = ctx.createGain(), mix = ctx.createGain(); o1.type = 'triangle'; o2.type = 'square'; o1.frequency.value = o2.frequency.value = hz(m); o2.detune.value = 4; mix.gain.value = .12; o2.connect(mix); f.type = 'lowpass'; f.frequency.setValueAtTime(3600, t); f.frequency.exponentialRampToValueAtTime(700, t + len); env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(gn, t + .006); env.gain.exponentialRampToValueAtTime(.0008, t + len); o1.connect(f); mix.connect(f); f.connect(env); env.connect(master); env.connect(verb); o1.start(t); o2.start(t); o1.stop(t + len + .05); o2.stop(t + len + .05); }
function startClassical(){ const step = .17; let next = ctx.currentTime + .1, i = 0; timer = setInterval(() => { while (next < ctx.currentTime + .4){ const bar = PRELUDE[Math.floor(i / 16) % PRELUDE.length], s = i % 16, idx = [0,1,2,3,4,2,3,4][s % 8]; pluck(bar[idx], next, idx === 0 && s === 0 ? 3.2 : idx === 1 && s === 1 ? 2.8 : 1.1, idx < 2 ? .16 : .11); next += step; i++; } }, 60); }
function startTheta(){ [[196,-1],[202,1]].forEach(([f, p]) => { const o = ctx.createOscillator(), gg = ctx.createGain(), pan = ctx.createStereoPanner(); o.frequency.value = f; gg.gain.value = .12; pan.pan.value = p; o.connect(gg); gg.connect(pan); pan.connect(master); o.start(); nodes.push(o); }); const n = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), gg = ctx.createGain(); n.buffer = noiseBuf(4, true); n.loop = true; lp.type = 'lowpass'; lp.frequency.value = 400; gg.gain.value = .25; n.connect(lp); lp.connect(gg); gg.connect(master); n.start(); nodes.push(n); [98, 147].forEach(f => { const o = ctx.createOscillator(), g2 = ctx.createGain(); o.frequency.value = f; g2.gain.value = .03; o.connect(g2); g2.connect(verb); o.start(); nodes.push(o); }); }
function startRain(){ const n = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(), gg = ctx.createGain(); n.buffer = noiseBuf(4, false); n.loop = true; hp.type = 'highpass'; hp.frequency.value = 400; lp.type = 'lowpass'; lp.frequency.value = 2600; gg.gain.value = .22; n.connect(hp); hp.connect(lp); lp.connect(gg); gg.connect(master); n.start(); nodes.push(n); const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = .08; lg.gain.value = .06; lfo.connect(lg); lg.connect(gg.gain); lfo.start(); nodes.push(lfo); const r = ctx.createBufferSource(), rl = ctx.createBiquadFilter(), rg = ctx.createGain(); r.buffer = noiseBuf(4, true); r.loop = true; rl.type = 'lowpass'; rl.frequency.value = 250; rg.gain.value = .35; r.connect(rl); rl.connect(rg); rg.connect(master); r.start(); nodes.push(r); timer = setInterval(() => { if (Math.random() < .5) pluck(84 + Math.floor(Math.random() * 12), ctx.currentTime, .05, .012); }, 90); }
function startHearth(){ const r = ctx.createBufferSource(), rl = ctx.createBiquadFilter(), rg = ctx.createGain(); r.buffer = noiseBuf(4, true); r.loop = true; rl.type = 'lowpass'; rl.frequency.value = 500; rg.gain.value = .5; r.connect(rl); rl.connect(rg); rg.connect(master); r.start(); nodes.push(r); timer = setInterval(() => { if (Math.random() < .35){ const t = ctx.currentTime, b = ctx.createBufferSource(), f = ctx.createBiquadFilter(), gg = ctx.createGain(); b.buffer = noiseBuf(.05, false); f.type = 'bandpass'; f.frequency.value = 1500 + Math.random() * 3000; gg.gain.setValueAtTime(.25 * Math.random(), t); gg.gain.exponentialRampToValueAtTime(.001, t + .04); b.connect(f); f.connect(gg); gg.connect(master); b.start(t); } }, 70); }
function stopAll(){ clearInterval(timer); timer = null; nodes.forEach(n => { try { n.stop(); } catch(e){} try { n.disconnect(); } catch(e){} }); nodes = []; }
function start(){ stopAll(); ({classical:startClassical, theta:startTheta, rain:startRain, hearth:startHearth})[sound](); }
function setPlaying(p){ playing = p; const path = document.getElementById('ppIcon'), svg = path.parentElement; path.setAttribute('d', p ? 'M8 5v14M16 5v14' : 'M8 5l11 7-11 7z'); svg.setAttribute('fill', p ? 'none' : 'currentColor'); svg.setAttribute('stroke', p ? 'currentColor' : 'none'); svg.setAttribute('stroke-width', '2.4'); document.getElementById('playBtn').setAttribute('aria-label', p ? 'Pause' : 'Play'); }
document.getElementById('playBtn').addEventListener('click', async () => { try { if (!ctx) setup(); if (playing){ stopAll(); await ctx.suspend(); setPlaying(false); return; } await ctx.resume(); start(); setPlaying(true); } catch(e){ document.getElementById('soundNote').textContent = 'Sound could not start in this browser.'; } });
document.querySelectorAll('[data-sound]').forEach(b => b.addEventListener('click', () => { sound = b.dataset.sound; store.set('sound', sound); document.querySelectorAll('[data-sound]').forEach(x => x.setAttribute('aria-pressed', x === b)); document.getElementById('nowPlaying').textContent = NAMES[sound]; if (playing) start(); }));
document.getElementById('vol').addEventListener('input', () => { if (master) master.gain.setTargetAtTime(vol(), ctx.currentTime, .05); });
document.getElementById('dockMin').addEventListener('click', e => { const d = document.getElementById('dock'), m = d.classList.toggle('min'); e.target.textContent = m ? 'Sounds' : 'Close'; e.target.setAttribute('aria-expanded', !m); });
document.querySelectorAll('[data-sound]').forEach(x => x.setAttribute('aria-pressed', x.dataset.sound === sound));
document.getElementById('nowPlaying').textContent = NAMES[sound];
AtlasUI.setup({get: () => grades, save: (k, v) => { grades[k] = v; save(); }});
route();
}
