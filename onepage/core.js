/* Apoyos a empresas · Uruguay Innova — one page reducida (JS vanilla).
   Todo texto del JSON pasa por esc(); los enlaces externos por safeUrl(). */
'use strict';
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = u => { try { const x = new URL(String(u)); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch { return ''; } };
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MESC = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const D = s => { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fd = s => { const d = typeof s === 'string' ? D(s) : s; return d ? `${d.getDate()} ${MESC[d.getMonth()]}` : ''; };
const fdl = s => { const d = typeof s === 'string' ? D(s) : s; return d ? `${d.getDate()} de ${MES[d.getMonth()]} de ${d.getFullYear()}` : ''; };
const DAY = 864e5;
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const plur = (n, s, p) => `${n} ${n === 1 ? s : p}`;

const PAL = { ANDE: '#2f6fe4', ANII: '#00899a', MIEM: '#c95f0c', INACOOP: '#8a4fc1', 'URUGUAY XXI': '#cc3760', LATU: '#138a52', INEFOP: '#5d8a12', INIA: '#a07400' };
let DATA, L = [], INST = {}, CAL = {}, REF;
const instCol = id => PAL[id] || '#8a94a6';
const sig = id => INST[id]?.sigla || id;
const instsOf = ls => [...new Set(ls.map(l => l.inst))].map(i => [i, ls.filter(l => l.inst === i).length]).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

/* momento de cada línea respecto de la fecha de corte */
function timing(l) {
  const es = CAL[l.id] || [];
  if (l.est === 'disponible') {
    const ab = es.filter(e => e.tipo === 'abierta' && e.hasta && D(e.hasta) >= REF).sort((a, b) => D(a.hasta) - D(b.hasta))[0];
    return ab ? { k: 'cierra', txt: `Cierra el ${fd(ab.hasta)}` } : { k: 'abierto', txt: l.acc === 'Ventanilla permanente' ? 'Ventanilla permanente' : 'Abierto' };
  }
  const fut = es.filter(e => e.desde && D(e.desde) >= REF).sort((a, b) => D(a.desde) - D(b.desde))[0];
  if (fut) { const est = fut.tipo === 'estimada'; return { k: 'abre', est, txt: est ? `Abriría cerca del ${fd(fut.desde)}` : `Abre el ${fd(fut.desde)}` }; }
  return { k: 'sin', txt: l.est === 'proximo' ? (l.estl || 'Abre pronto') : 'Sin fecha anunciada' };
}

/* la necesidad de la empresa a la que sirve un apoyo (CAT viene de explorar.js) */
const catDe = l => CAT_ORD.find(c => CAT[c].nec.some(n => (l.nec || []).includes(n)));
function agenda() {
  const lim = new Date(REF.getTime() + 120 * DAY), seen = new Set(), ev = [];
  DATA.calendario.forEach(c => [['abre', c.desde], ['cierra', c.hasta]].forEach(([k, s]) => {
    const d = D(s); if (!d || d < REF || d > lim) return;
    if (k === 'abre' && +d === +REF) return; /* ya abierto al corte */
    const key = k + s + c.ins; if (seen.has(key)) return; seen.add(key);
    ev.push({ k, d, c });
  }));
  ev.sort((a, b) => a.d - b.d || (a.k === 'cierra' ? -1 : 1));
  let m = -1, html = '';
  ev.slice(0, 8).forEach(e => {
    if (e.d.getMonth() !== m) { m = e.d.getMonth(); html += `<li class="ag-m" aria-hidden="true">${MES[m]} ${e.d.getFullYear()}</li>`; }
    const est = e.c.tipo === 'estimada';
    html += `<li class="ev"><div class="ev-d${est ? ' est' : ''}" aria-hidden="true"><b>${e.d.getDate()}</b><span>${MESC[e.d.getMonth()]}</span></div>
      <div><span class="k ${e.k}">${e.k === 'abre' ? 'Abre' : 'Cierra'}</span>${est ? ' <span class="tag-est">Estimada</span>' : ''}<b class="n">${esc(e.c.ins)}</b>${(() => { const l = L.find(x => x.id === (e.c.lineas || [])[0]); if (!l) return ''; const c = catDe(l); return `<span class="sl">${c ? esc(CAT[c].t) + ' · ' : ''}${esc(mecTxt(l))}</span>`; })()}
      <small>${esc(sig(e.c.inst))}<span class="vh">, ${e.k === 'abre' ? 'abre' : 'cierra'} el ${fdl(e.d)}${est ? ', fecha estimada' : ''}</span></small></div></li>`;
  });
  $('#ag').innerHTML = html;
}

let IO;
function reveal() {
  const els = $$('[data-reveal]:not(.in)');
  if (RM.matches || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  document.documentElement.classList.add('js');
  IO = IO || new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); IO.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  els.forEach(e => IO.observe(e));
}

function chrome() {
  const hd = $('#hd'), on = () => hd.classList.toggle('solid', scrollY > innerHeight * .6);
  addEventListener('scroll', on, { passive: true }); on();
}

async function boot() {
  try { const r = await fetch('data/edicion.json'); if (!r.ok) throw new Error(r.status); DATA = await r.json(); }
  catch { $('#explorar-slot').innerHTML = '<div class="wrap sec"><p><b>No pudimos cargar el catálogo.</b> Abrí la página desde un servidor local.</p></div>'; return; }
  L = DATA.lineas;
  DATA.instituciones.forEach(i => { INST[i.id] = i; });
  DATA.calendario.forEach(c => (c.lineas || []).forEach(id => { (CAL[id] = CAL[id] || []).push(c); }));
  REF = D(DATA.meta.corte);
  $$('[data-corte]').forEach(e => { e.textContent = fdl(REF); });
  $$('[data-origen]').forEach(e => { e.textContent = DATA.meta.origen + '.'; });
  $('#n-open').textContent = L.filter(l => l.est === 'disponible').length;
  agenda();
  explorar(); /* definido en explorar.js */
  chrome(); reveal();
}
