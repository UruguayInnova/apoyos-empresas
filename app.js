/* Apoyos a empresas · Uruguay Innova — prototipo navegable (JS vanilla, rutas por hash).
   Todo texto que viene del JSON pasa por esc() antes de entrar al HTML; los enlaces por safeUrl(). */
'use strict';

/* ---------- utilidades ---------- */
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = u => { try { const x = new URL(String(u)); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch { return ''; } };
const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MESC = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const D = s => { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fd = s => { const d = typeof s === 'string' ? D(s) : s; return d ? `${d.getDate()} ${MESC[d.getMonth()]} ${d.getFullYear()}` : ''; };
const fdl = s => { const d = typeof s === 'string' ? D(s) : s; return d ? `${d.getDate()} de ${MES[d.getMonth()]} de ${d.getFullYear()}` : ''; };
const DAY = 864e5;
const store = {
  get(k, def) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch { return def; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento: se ignora */ } }
};
let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200);
}

/* ---------- vocabulario de la interfaz ---------- */
const ICON = {
  empezar: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  financiar: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M7 9.5v5M17 9.5v5"/>',
  innovar: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/>',
  tecnologia: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  gestion: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="m9 13 2 2 4-4"/>',
  talento: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>',
  vender: '<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  exportar: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/>',
  sostenible: '<path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15"/><path d="M5 19c3-4 6-7 10-9"/>',
  crecer: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  redes: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M8 7.5l3 8M16 7.5l-3 8M8.5 6h7"/>'
};
const icon = id => `<span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24">${ICON[id] || ''}</svg></span>`;
const HOME_GOALS = ['financiar', 'innovar', 'tecnologia', 'exportar', 'talento', 'gestion', 'sostenible', 'empezar'];
const TIPO = { dinero: 'Fondos para tu proyecto', credito: 'Crédito o garantía', asesoria: 'Asesoría o capacitación', mercado: 'Acceso a mercados' };
const EST = { disponible: 'Abierta', proximo: 'Abre pronto', cerrado: 'Cerrada al corte' };
const SIZES = [
  { id: 'emprendimiento', t: 'Emprendimiento', d: 'Estás arrancando o validando una idea' },
  { id: 'micro', t: 'Micro', d: 'Hasta 4 personas (orientativo)' },
  { id: 'pequena', t: 'Pequeña', d: 'De 5 a 19 personas (orientativo)' },
  { id: 'mediana', t: 'Mediana', d: 'De 20 a 99 personas (orientativo)' },
  { id: 'grande', t: 'Grande', d: '100 personas o más (orientativo)' }
];
const STAGES = [
  { id: 'idea', t: 'Tengo una idea', d: 'Todavía no hay empresa en marcha', m: ['idea o preincubacion', 'idea de negocio'] },
  { id: 'marcha', t: 'Estoy poniéndola en marcha', d: 'Primeros clientes o primeras ventas', m: ['puesta en marcha'] },
  { id: 'operacion', t: 'Ya estamos operando', d: 'La empresa funciona y vende', m: ['en operacion'] },
  { id: 'exporta', t: 'Exportamos o queremos exportar', d: 'Ya vendemos afuera o tenemos potencial', m: ['exportadora', 'en operacion'] },
  { id: 'escala', t: 'Queremos escalar', d: 'Crecer rápido, nuevas inversiones o mercados', m: ['escalamiento', 'en operacion'] }
];
const PROJ = [
  { id: 'si', t: 'Sí, ya lo tengo definido', d: 'Sé qué quiero hacer, cuánto cuesta y en cuánto tiempo' },
  { id: 'idea', t: 'Tengo la idea, falta escribirlo', d: 'Sé qué quiero, pero no está formulado' },
  { id: 'no', t: 'Todavía no', d: 'Primero necesito ordenar o recibir orientación' }
];
/* palabras clave → necesidad (búsqueda en lenguaje natural por coincidencia, sin IA) */
const KW = {
  financiar: ['credit', 'prestam', 'financ', 'plata', 'dinero', 'capital', 'garantia', 'invert', 'inversion', 'fondo', 'subsidi'],
  innovar: ['innov', 'i+d', 'investig', 'desarroll', 'prototip', 'patent', 'nuevo producto'],
  tecnologia: ['tecnolog', 'maquin', 'equip', 'digital', 'software', 'automatiz', 'moderniz'],
  gestion: ['gestion', 'ordenar', 'profesionaliz', 'certific', 'calidad', 'iso', 'proceso', 'diagnost', 'costos'],
  talento: ['capacit', 'curso', 'formar', 'formacion', 'emple', 'contratar', 'personal', 'idioma', 'ingles', 'trabajador'],
  vender: ['vender', 'venta', 'cliente', 'comercializ', 'compras publicas', 'proveedor', 'feria', 'mercado interno'],
  exportar: ['export', 'exterior', 'internacional', 'afuera', 'mision'],
  sostenible: ['sosten', 'energ', 'ambient', 'circular', 'residu', 'eficien', 'verde'],
  empezar: ['empez', 'arranc', 'idea', 'emprend', 'startup', 'validar', 'incub'],
  crecer: ['crecer', 'escal', 'expandir', 'ronda', 'inversor'],
  redes: ['asoci', 'redes', 'consorcio', 'alianza', 'cooperar']
};
const STOP = new Set('para con una uno unos unas que del los las por mas como quiero queremos necesito necesitamos tengo tenemos empresa empresas mi mis nuestra nuestro hacer sobre algo esta este hay ser las les sus'.split(' '));

/* ---------- identidad: sello sol-red y red solar ---------- */
const SOL_RAYS = [[20, 13.8, 20, 5, 1], [23.1, 14.63, 25.75, 10.04, .55], [25.37, 16.9, 32.99, 12.5, 1], [26.2, 20, 31.5, 20, .55], [20, 26.2, 20, 35, 1], [16.9, 25.37, 14.25, 29.96, .55], [14.63, 23.1, 7.01, 27.5, 1], [13.8, 20, 8.5, 20, .55], [14.63, 16.9, 7.01, 12.5, 1], [16.9, 14.63, 14.25, 10.04, .55]];
const SOL_NODES = [[20, 3.1, 1.7], [34.64, 11.55, 1.7], [20, 36.9, 1.7], [5.36, 28.45, 1.7], [5.36, 11.55, 1.7], [34.12, 32.71, 1.4]];
function solSVG(cls = 'sol') {
  return `<svg class="${cls}" viewBox="0 0 40 40" aria-hidden="true" focusable="false"><g fill="none" stroke="#1a2d66" stroke-width="1.3" stroke-linecap="round">${SOL_RAYS.map(([a, b, c, d, o], i) => `<line class="ray" pathLength="1" style="--i:${i}" x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke-opacity="${o}"/>`).join('')}</g><g fill="#1a2d66">${SOL_NODES.map(([x, y, r], i) => `<circle class="node" style="--i:${i}" cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g><circle class="core" cx="20" cy="20" r="3.4" fill="#ffcd00"/></svg>`;
}
/* red solar decorativa: rayos finos con nodos; tono 'w' (blanco) o 'lav' (lavanda) */
function netSVG(tone = 'lav', cls = 'net') {
  const col = tone === 'w' ? '#ffffff' : '#c9cfe8', N = 20;
  let lines = '', dots = '';
  for (let i = 0; i < N; i++) {
    const a = i * 2 * Math.PI / N - Math.PI / 2, long = i % 2 === 0;
    const r2 = long ? (i % 4 === 0 ? 92 : 80) : 56, c = Math.cos(a), sn = Math.sin(a);
    lines += `<line pathLength="1" style="--i:${i}" x1="${(100 + 22 * c).toFixed(1)}" y1="${(100 + 22 * sn).toFixed(1)}" x2="${(100 + r2 * c).toFixed(1)}" y2="${(100 + r2 * sn).toFixed(1)}" stroke-opacity="${long ? 1 : .55}"/>`;
    if (long) dots += `<circle style="--i:${i}" cx="${(100 + (r2 + 4.5) * c).toFixed(1)}" cy="${(100 + (r2 + 4.5) * sn).toFixed(1)}" r="${i % 4 === 0 ? 3.6 : 2.7}"/>`;
    if (i % 5 === 2) { const b2 = a + Math.PI / N; dots += `<circle style="--i:${i}" cx="${(100 + 74 * Math.cos(b2)).toFixed(1)}" cy="${(100 + 74 * Math.sin(b2)).toFixed(1)}" r="1.8"/>`; }
  }
  return `<svg class="${cls}" viewBox="0 0 200 200" aria-hidden="true" focusable="false"><g class="spin"><g fill="none" stroke="${col}" stroke-width=".3" stroke-linecap="round">${lines}<circle cx="100" cy="100" r="34" stroke-opacity=".45"/></g><g fill="${col}">${dots}</g></g><circle class="halo" cx="100" cy="100" r="17" fill="#ffcd00" fill-opacity=".18"/><circle class="core" cx="100" cy="100" r="11" fill="#ffcd00"/></svg>`;
}
const phead = inner => `<header class="phead"><div class="wrap">${inner}</div></header>`;
const pheadFoto = (src, inner) => `<header class="phead ph-foto" style="--ph:url('${src}')"><div class="wrap">${inner}</div><span class="plh" aria-hidden="true"><i></i><i></i><i></i><i></i></span></header>`;

/* ---------- comportamiento global: menú, cabecera, volver arriba, entradas al hacer scroll ---------- */
const RM = window.matchMedia('(prefers-reduced-motion: reduce)');
function initChrome() {
  $$('[data-sol]').forEach(e => { e.outerHTML = solSVG(); });
  const mb = $('#menu-btn'), nav = $('#nav');
  const close = () => { nav.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); };
  mb.addEventListener('click', () => { const o = !nav.classList.contains('open'); nav.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); if (o) nav.querySelector('a').focus(); });
  nav.addEventListener('click', e => { if (e.target.closest('a')) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { close(); mb.focus(); } });
  document.addEventListener('click', e => { if (nav.classList.contains('open') && !e.target.closest('#nav,#menu-btn')) close(); });
  const tt = $('#totop');
  tt.addEventListener('click', () => { window.scrollTo({ top: 0, behavior: RM.matches ? 'auto' : 'smooth' }); const h = $('#app h1'); if (h) h.focus({ preventScroll: true }); });
  const onScroll = () => { const y = window.scrollY; document.body.classList.toggle('scrolled', y > 40); tt.classList.toggle('on', y > 700); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  initChrome.close = close;
}
let IO;
function reveal(root) {
  const els = $$('[data-reveal]', root);
  if (RM.matches || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
  document.documentElement.classList.add('js-reveal');
  IO = IO || new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add('in'); IO.unobserve(en.target);
    $$('[data-count]', en.target).forEach(countUp);
  }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  els.forEach(e => IO.observe(e));
}
function countUp(el) {
  const to = +el.dataset.count; if (!to || RM.matches) return;
  const t0 = performance.now(), dur = 900;
  const step = t => { if (el.dataset.count === undefined) return; const p = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

/* ---------- datos ---------- */
let DATA, L = [], BY = {}, CAL = {}, NEED = {}, INST = {}, REF, SECTORS = [];

async function boot() {
  try {
    const [r, rs] = await Promise.all([fetch('data/edicion.json'), fetch('data/servicios.json').catch(() => null)]);
    if (!r.ok) throw new Error(r.status);
    DATA = await r.json();
    if (rs && rs.ok) { try { const sv = await rs.json(); SV = sv.servicios || []; SVMETA = sv.meta || {}; SV.forEach(x => { SVB[x.id] = x; }); } catch { SV = []; } }
  } catch (e) {
    $('#app').innerHTML = `<div class="wrap sec"><div class="empty"><b>No pudimos cargar el catálogo.</b> Abrí el prototipo desde un servidor local (por ejemplo <code>python3 -m http.server</code> en esta carpeta).</div></div>`;
    return;
  }
  L = DATA.lineas; L.forEach(l => { BY[l.id] = l; });
  DATA.necesidades.forEach(n => { NEED[n.id] = n.titulo; });
  const PAL = { ANDE: '#2f6fe4', ANII: '#00899a', MIEM: '#c95f0c', INACOOP: '#8a4fc1', 'URUGUAY XXI': '#cc3760', LATU: '#138a52', INEFOP: '#5d8a12', INIA: '#a07400' };
  DATA.instituciones.forEach(i => { if (PAL[i.id]) i.color = PAL[i.id]; INST[i.id] = i; });
  DATA.calendario.forEach(c => (c.lineas || []).forEach(id => { (CAL[id] = CAL[id] || []).push(c); }));
  REF = D(DATA.meta.corte);
  const s = new Set();
  L.forEach(l => { if (l.sector) l.sector.split(/;|\s+O\s+/).map(x => x.trim()).filter(x => x && x !== 'Organismo público').forEach(x => s.add(x)); });
  SECTORS = [...s].sort((a, b) => a.localeCompare(b, 'es'));
  $$('[data-corte]').forEach(e => { e.textContent = fdl(DATA.meta.corte); });
  $$('[data-origen]').forEach(e => { e.textContent = DATA.meta.origen + '.'; });
  initChrome();
  firmaInit();
  window.addEventListener('hashchange', route);
  route();
}

/* momento de cada línea respecto de la fecha de corte */
function timing(l) {
  const es = CAL[l.id] || [];
  if (l.est === 'disponible') {
    const ab = es.filter(e => e.tipo === 'abierta' && e.hasta && D(e.hasta) >= REF).sort((a, b) => D(a.hasta) - D(b.hasta))[0];
    if (ab) return { k: 'cierra', d: D(ab.hasta), txt: `Cierra el ${fd(ab.hasta)}` };
    return { k: 'abierto', txt: l.estl === 'Abierto ahora' ? 'Abierta, sin cierre publicado' : l.estl };
  }
  const fut = es.filter(e => e.desde && D(e.desde) >= REF).sort((a, b) => D(a.desde) - D(b.desde))[0];
  if (fut) {
    const est = fut.tipo === 'estimada';
    return { k: 'abre', d: D(fut.desde), est, txt: est ? `Abriría cerca del ${fd(fut.desde)}` : `Abre el ${fd(fut.desde)}`, hasta: fut.hasta, nota: fut.nota };
  }
  if (es.some(e => e.tipo === 'anunciada')) return { k: 'anunciada', txt: 'Edición 2027 anunciada, sin fecha' };
  return { k: 'sin', txt: l.est === 'proximo' ? l.estl : 'Sin fecha anunciada' };
}
function group(l, t = timing(l)) {
  if (l.est === 'disponible') return 'ahora';
  if (l.est === 'proximo' || (t.k === 'abre' && (t.d - REF) / DAY <= 120)) return 'pronto';
  return 'despues';
}
const lineStage = l => { const m = /Etapa:\s*([^·]+)/.exec(l.pub || ''); if (m) return norm(m[1].trim()); return /En operación/.test(l.pub || '') ? 'en operacion' : null; };
const sizeTxt = p => {
  const map = { emprendimiento: 'emprendimientos', micro: 'micro', pequena: 'pequeña', mediana: 'mediana', grande: 'grande', cooperativa: 'cooperativas', artesano: 'personas artesanas' };
  const sz = ['micro', 'pequena', 'mediana', 'grande'].filter(x => p.includes(x)).map(x => map[x]);
  const out = [];
  if (sz.length) out.push((sz.length === 4 ? 'empresas de todo tamaño' : 'empresa ' + sz.join(', ').replace(/, ([^,]*)$/, ' y $1')));
  ['emprendimiento', 'cooperativa', 'artesano'].forEach(x => { if (p.includes(x)) out.push(map[x]); });
  return out.join(', ').replace(/, ([^,]*)$/, ' y $1');
};
const badge = l => `<span class="pill s-${esc(l.est)}">${esc(EST[l.est] || l.estl)}</span>`;
const instTag = id => { const i = INST[id]; return `<span class="inst"><i class="dot" style="--i:${/^#[0-9a-f]{6}$/i.test(i?.color) ? i.color : '#888'}" aria-hidden="true"></i>${esc(id)}</span>`; };
const estTag = '<span class="tag-est">Estimado</span>';
/* capa de identidad «barras»: quién ofrece, escaneo al buscar y guiño en el pie */
function distHTML(ls, legend = false) {
  const d = instsOf(ls);
  if (!d.length) return '';
  const lab = d.map(([i, n]) => `${sig(i)} ${n}`).join(', ');
  return `<div class="dist${legend ? ' lg' : ''}"><div class="dist-b" role="img" aria-label="Quién ofrece estos instrumentos: ${esc(lab)}">${d.map(([i, n], k) => `<i style="--n:${n};--c:${instCol(i)};--k:${k}"></i>`).join('')}</div>${legend ? `<p class="dist-l" aria-hidden="true"><span class="dist-t">Quién los ofrece</span>${d.map(([i, n]) => `<span style="--c:${instCol(i)}">${esc(sig(i))} ${n}</span>`).join('')}</p>` : ''}</div>`;
}
function scanThen(form, go) {
  if (RM.matches) { go(); return; }
  const box = $('.ask-in', form) || form;
  box.classList.remove('scan'); void box.offsetWidth; box.classList.add('scan');
  setTimeout(go, 460);
}
function firmaInit() {
  const f = $('#firma'); if (!f) return;
  const W = [6, 11, 5, 13, 7, 10, 5, 12], ids = ['ANDE', 'ANII', 'INACOOP', 'INEFOP', 'INIA', 'LATU', 'MIEM', 'URUGUAY XXI'];
  f.innerHTML = `<span class="fm-p" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M20 7v26M7 20h26" stroke="#ffcd00" stroke-width="9" stroke-linecap="round"/><circle cx="20" cy="20" r="3.4" fill="#1a2d66"/></svg></span>${W.map((w, k) => `<i class="${k < 3 ? 'k' : ''}" style="--w:${w};--k:${k};--c:${instCol(ids[k])}"></i>`).join('')}<span class="fm-l" aria-hidden="true"></span>`;
  if (RM.matches || !('IntersectionObserver' in window)) { f.classList.add('on'); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { f.classList.add('on'); io.disconnect(); } }), { threshold: .6 });
  io.observe(f);
}

/* ---------- cómo se muestra un instrumento, en todo el sitio ----------
   1) qué ofrece (el resumen, completo, es lo más visible); 2) nombre del instrumento + institución; 3) tipo y fecha como datos chicos. */
const KIND_T = [['transferencia no reembolsable', 'Subsidio'], ['credito o financiamiento', 'Préstamo'], ['capital o coinversion', 'Inversión de capital'], ['garantia', 'Garantía'], ['incentivo fiscal', 'Beneficio fiscal'], ['prestacion directa', 'Servicio subsidiado'], ['acceso a infraestructura', 'Acceso a laboratorios y equipos'], ['instrumento de demanda', 'Compra pública'], ['premio', 'Premio'], ['informacion, orientacion', 'Orientación']];
const kindOf = l => { const n = norm(l.mec || ''); const m = KIND_T.find(([k]) => n.includes(k)); return m ? m[1] : 'Instrumento'; };
const nameOf = l => { const a = norm(l.ins), b = norm(l.lin || ''); if (!b || a.includes(b)) return esc(l.ins); if (b.includes(a)) return esc(l.lin); return esc(l.ins) + ` <span class="of-lin">· ${esc(l.lin)}</span>`; };
/* foto ilustrativa de fondo según la necesidad principal del instrumento (fotos de pymes, siempre ilustrativas) */
const FOTO = { arrancar: ['marroquineria', 'cosmetica', 'indumentaria'], financiar: ['metalurgica', 'arquitectura', 'carpinteria'], innovar: ['producto', 'software', 'cosmetica'], tecnologia: ['software', 'metalurgica', 'producto'], gestion: ['carpinteria', 'textil', 'aceite'], equipo: ['textil', 'indumentaria', 'carpinteria'], vender: ['cafe', 'indumentaria', 'marroquineria'], exportar: ['aceite', 'cafe', 'textil'] };
/* evita repetir la foto de las tarjetas vecinas (avoid = fotos ya usadas cerca) */
/* instrumentos sectoriales: la foto muestra ese sector (sector único de la fuente o el nombre del instrumento) */
const FOTO_SEC = [[/artesan|cuero|marroquin/, 'marroquineria'], [/textil|indumentaria|\bmoda\b/, 'indumentaria'], [/turismo|alimentos y bebidas/, 'cafe'], [/agropecuario|agtech|cultivar|innovagro/, 'aceite'], [/forestal maderero|madera/, 'carpinteria'], [/software|tic\b|audiovisual|videojuego/, 'software'], [/metalmecanica/, 'metalurgica'], [/cosmetic/, 'cosmetica']];
const fotoSec = l => { const sec = String(l.sector || ''); const t = norm((sec.includes(';') ? '' : sec) + ' ' + l.ins + ' ' + (l.lin || '')); const m = FOTO_SEC.find(([r]) => r.test(t)); return m ? `img/f/${m[1]}.webp` : ''; };
/* foto por programa: la escena más cercana a lo que hace cada programa (las fotos son ilustrativas) */
const FOTO_PROG = {
  'Activa Turismo': ['f/cafe', 'f/aceite'], 'Apoyo a la industria de videojuegos': ['f/software', 'u-software'], 'Avanza Mypes': ['f/carpinteria', 'f/metalurgica'],
  'CONVERGE': ['f/aceite', 'f/producto'], 'Capacitación Estándar': ['f/arquitectura', 'f/textil'], 'Cashback para Inversiones en Adecuación Tecnológica': ['u-robotica', 'f/producto'],
  'Certificados de Eficiencia Energética': ['u-industria', 'f/metalurgica'], 'Circulares': ['f/textil', 'f/producto'], 'Crédito Fiscal I+D': ['u-robotica', 'f/producto'],
  'Desafíos Tecnológicos Antel': ['f/software', 'u-software'], 'FONDES-INACOOP': ['f/carpinteria', 'f/textil'], 'Facilitación Financiera': ['f/arquitectura', 'u-software'],
  'Fondo Industrial': ['f/metalurgica', 'u-soldadura'], 'Fondo Innovagro': ['f/aceite', 'f/producto'], 'Fondo ReValora': ['f/producto', 'f/textil'],
  'Fondo Sectorial de Energía': ['u-industria', 'u-robotica'], 'Fondo de Promoción de Tecnologías Agropecuarias (FPTA)': ['f/aceite', 'u-robotica'],
  'Fortalecimiento de capacidades empresariales para el sector audiovisual ACAU-ANDE': ['u-software', 'f/software'], 'IDA': ['f/arquitectura', 'u-software'],
  'INCUBACOOP': ['f/producto', 'f/cosmetica'], 'Incorporación de Nuevas Competencias': ['f/textil', 'f/arquitectura'], 'Modo Digital': ['f/software', 'u-software'],
  'Mujeres que Transforman': ['f/cosmetica', 'f/indumentaria'], 'Mype Exporta': ['f/aceite', 'f/cafe'], 'Premio Nacional de Eficiencia Energética': ['u-industria', 'f/metalurgica'],
  'Premio Uruguay Circular': ['f/textil', 'f/producto'], 'Prodiseño': ['f/indumentaria', 'f/marroquineria'], 'Programa Crédito Dirigido': ['f/carpinteria', 'f/metalurgica'],
  'Programa Nacional de Idiomas': ['u-software', 'f/arquitectura'], 'Programa de Adecuación Tecnológica': ['u-robotica', 'f/metalurgica'],
  'Programa de Apoyo Integral a Emprendimientos (PAIE)': ['f/marroquineria', 'f/cosmetica'], 'Programa de Mejora de Gestión': ['f/carpinteria', 'f/arquitectura'],
  'Programa de desarrollo de proveedores nacionales de UPM': ['u-industria', 'f/carpinteria'], 'Proyectos de Inversión Cooperativos': ['u-soldadura', 'f/metalurgica'],
  'Redes Empresariales de Talento (RET)': ['f/producto', 'f/arquitectura'], 'Redes empresariales': ['f/arquitectura', 'f/producto'], 'SEMILLA ANDE': ['f/cosmetica', 'f/marroquineria'],
  'SiGa Innovación': ['f/producto', 'u-robotica'], 'SprintUy - Atracción de emprendedores': ['f/software', 'u-software'], 'Subite': ['f/metalurgica', 'u-industria'],
  'Trabajos en Espacios Públicos – IM/INACOOP': ['f/carpinteria', 'f/textil'], 'Transforma Territorio': ['f/aceite', 'f/cafe'], 'Uruguay al Mundo': ['f/cafe', 'f/aceite'],
  'Validación de Ideas de Negocios (VIN)': ['f/producto', 'f/cosmetica']
};
const FOTO_NUEVAS = {"emprendedora-prototipo": ["SEMILLA ANDE", "Validación de Ideas de Negocios (VIN)", "Programa de Apoyo Integral a Emprendimientos (PAIE)", "Apoyo a Emprendimientos Innovadores"], "ensayo-agro": ["Fondo Innovagro", "Fondo de Promoción de Tecnologías Agropecuarias (FPTA)", "Licenciamiento de cultivares INIA"], "credito-inversion": ["Programa Crédito Dirigido", "PFA", "Crédito Italiano", "SIGA", "SiGa Innovación", "Cashback para Inversiones en Adecuación Tecnológica"], "cooperativa-trabajo": ["FRECOOP", "FONDES-INACOOP", "PROCOOP", "Programa de Mejora de Gestión", "Programa de Presencia Territorial"], "asesor-pyme": ["Centros Pymes", "Facilitación Financiera", "PIADE", "Bono de Gestión Empresarial"], "capacitacion-equipo": ["Capacitación Estándar", "Incorporación de Nuevas Competencias", "Capacitación en acuerdo con trabajadores", "Avanza Mypes"], "exportacion-carga": ["Uruguay al Mundo", "Mype Exporta"], "clase-idiomas": ["Programa Nacional de Idiomas"], "comercio-digital": ["Modo Digital", "Programa de Adecuación Tecnológica"], "cooperativa-espacios-publicos": ["Trabajos en Espacios Públicos – IM/INACOOP"], "cooperativa-industrial": ["Proyectos de Inversión Cooperativos"], "economia-circular": ["Circulares", "Fondo ReValora", "Premio Uruguay Circular"], "eficiencia-energetica": ["Apoyo para Mipymes Eficientes", "Certificados de Eficiencia Energética", "Premio Nacional de Eficiencia Energética"], "inversion-startup": ["Coinversión en startups (UIH)", "Fondo Orestes Fiandra", "SprintUy - Atracción de emprendedores"], "moto-electrica": ["Subite"], "redes-empresas": ["Redes empresariales", "Redes Empresariales de Talento (RET)"], "sello-sostenible": ["Sello Gestión Sostenible UEU–LATU"]};
/* fotos encargadas para cada programa: van primero; las anteriores quedan como alternativa para no repetir */
Object.entries(FOTO_NUEVAS).forEach(([f, ps]) => ps.forEach(pr => { FOTO_PROG[pr] = [`f/${f}`, ...(FOTO_PROG[pr] || []).filter(x => x !== `f/${f}`)]; }));
const FOTO_LIN = { 'LIN-4B3BA6C9': ['f/software', 'u-software'], 'LIN-856EFC36': ['f/software', 'u-software'], 'LIN-B1F71209': ['f/textil', 'f/carpinteria'] };
const fotoDe = (l, avoid = []) => { const fp = FOTO_LIN[l.id] || FOTO_PROG[l.ins]; if (fp) { const ps = fp.map(x => `img/${x}.webp`), ok = ps.find(x => !avoid.includes(x)); if (ok || !avoid.length) return ok || ps[0]; } const fs = fotoSec(l); if (fs) return fs; const c = CAT_ORD.find(k => CAT[k].nec.some(n => (l.nec || []).includes(n))) || 'innovar'; const h = [...String(l.id)].reduce((a, ch) => a + ch.charCodeAt(0), 0); const f = FOTO[c], r = [...f.slice(h % f.length), ...f.slice(0, h % f.length)]; return `img/f/${r.find(x => !avoid.includes(`img/f/${x}.webp`)) || r[0]}.webp`; };
/* una frase de resumen: la primera oración completa del resumen (nunca cortada a mitad de palabra) */
const frase = l => { let m = String(l.res || '').trim().split(/(?<=[.;:])\s/)[0].replace(/[.;:]$/, ''); if (m.length > 150) { const k = m.lastIndexOf(',', 150); if (k > 60) m = m.slice(0, k); } const o = m.lastIndexOf('('); if (o > m.lastIndexOf(')')) m = m.slice(0, o).trim(); return m.replace(/[,\s]+$/, ''); };
/* estado claro de cada apoyo: Abierto / Abre pronto / Cerrado + fechas de apertura y cierre */
const fdy = d => `${d.getDate()} ${MESC[d.getMonth()]}${d.getFullYear() !== REF.getFullYear() ? ' ' + d.getFullYear() : ''}`;
function estado(l, c) {
  const es = c ? [c] : (CAL[l.id] || []);
  const perm = es.some(e => e.tipo === 'ventanilla');
  const cur = es.filter(e => e.hasta && D(e.hasta) >= REF && (!e.desde || D(e.desde) <= REF)).sort((a, b) => D(a.hasta) - D(b.hasta))[0];
  const fut = es.filter(e => e.desde && D(e.desde) > REF).sort((a, b) => D(a.desde) - D(b.desde))[0];
  const past = es.filter(e => e.hasta && D(e.hasta) < REF).sort((a, b) => D(b.hasta) - D(a.hasta))[0];
  if (c ? !fut : l.est === 'disponible') return { k: 'abierto', t: 'Abierto', a: cur && cur.desde && D(cur.desde), z: cur && D(cur.hasta), est: cur && cur.tipo === 'estimada', perm: perm && !cur };
  if (fut) return { k: 'pronto', t: 'Abre pronto', a: D(fut.desde), z: fut.hasta && D(fut.hasta), est: fut.tipo === 'estimada' };
  return { k: 'cerrado', t: 'Cerrado', z: past && D(past.hasta) };
}
function estHTML(l, c) {
  const s = estado(l, c), f = [];
  if (s.k === 'abierto') { if (s.a) f.push(`Abrió el ${fdy(s.a)}`); f.push(s.z ? `Cierra el ${fdy(s.z)}` : s.perm ? 'Abierto todo el año' : 'Sin fecha de cierre publicada'); }
  else if (s.k === 'pronto') { f.push(`Abre el ${fdy(s.a)}`); if (s.z) f.push(`cierra el ${fdy(s.z)}`); }
  else f.push(s.z ? `Cerró el ${fdy(s.z)}` : 'Sin nueva apertura anunciada');
  return `<span class="es es-${s.k}">${s.t}</span><span class="es-f">${f.join(' · ')}${s.est ? ' ' + estTag : ''}</span>`;
}
/* titular: lo que otorga la herramienta, con el monto máximo cuando es un tope real por empresa o proyecto */
const OTORGA_T = [['transferencia no reembolsable', 'Fondos no reembolsables'], ['credito o financiamiento', 'Préstamo'], ['capital o coinversion', 'Inversión de capital'], ['garantia', 'Garantía'], ['incentivo fiscal', 'Beneficio fiscal'], ['prestacion directa', 'Servicio subsidiado'], ['acceso a infraestructura', 'Acceso a laboratorios y equipos'], ['instrumento de demanda', 'Compra pública'], ['premio', 'Premio'], ['informacion, orientacion', 'Orientación']];
const otorga = l => { const n = norm(l.mec || ''); const m = OTORGA_T.find(([k]) => n.includes(k)); return m ? m[1] : 'Instrumento'; };
const NO_TOPE = /no es un tope|no tope|presupuesto|m[ií]nimo|precio|descuento [uú]nico|global/i;
const numOf = t => +String(t).replace(/[^\d]/g, '') || 0;
function topeDe(l) {
  const ms = (l.montos || []).filter(m => m.t && !/\//.test(m.t) && !NO_TOPE.test(m.c || ''));
  if (!ms.length) return l.max && !(l.montos || []).length ? l.max : '';
  const cur = t => String(t).replace(/[\d.,\s]/g, '');
  const own = ms.find(m => m.t === l.max);
  const pool = ms.filter(m => cur(m.t) === cur((own || ms[0]).t));
  return pool.sort((a, b) => numOf(b.t) - numOf(a.t))[0].t;
}
/* sin monto, el titular dice qué servicio es (tomado del resumen y del nombre de la línea, en el orden en que aparece) */
const SERV_T = [[/diagnostic/, 'diagnóstico'], [/asistencia tecnica/, 'asistencia técnica'], [/asesor/, 'asesoramiento'], [/consultor/, 'consultoría'], [/capacitacion|formacion|cursos/, 'capacitación'], [/certificacion|sello/, 'certificación'], [/ensayos|analisis de laboratorio/, 'ensayos de laboratorio'], [/incubacion|incubadora/, 'incubación'], [/aceleracion/, 'aceleración'], [/mentoria|tutoria/, 'mentoría'], [/rondas de negocios|agenda personalizada de reuniones/, 'reuniones con compradores'], [/investigacion, desarrollo e innovacion|i\+d/, 'I+D aplicada'], [/kits? digital|servicios digitales/, 'herramientas digitales'], [/verificacion/, 'validación técnica'], [/formular/, 'formulación de proyectos'], [/vinculacion/, 'vinculación empresarial'], [/acompanamiento/, 'acompañamiento']];
function servDe(l) {
  const t = norm((l.res || '') + ' ' + (l.lin || ''));
  return SERV_T.map(([r, w]) => [t.search(r), w]).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0]).map(x => x[1]).filter((w, i, a) => a.indexOf(w) === i).slice(0, 2);
}
/* sin monto, el préstamo dice para qué se usa (también tomado del resumen, en su orden) */
const PARA_T = [[/transformacion digital/, 'transformación digital'], [/impacto ambiental/, 'inversiones con impacto ambiental'], [/compras? public/, 'contratos con el Estado'], [/expansion/, 'expandir la empresa'], [/bienes|maquinaria/, 'compra de bienes y maquinaria'], [/inversion/, 'inversión'], [/capital de trabajo/, 'capital de trabajo'], [/desarrollo/, 'desarrollo']];
function paraDe(l) {
  const t = norm(l.res || '');
  return PARA_T.map(([r, w]) => [t.search(r), w]).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0]).map(x => x[1]).filter((w, i, a) => a.indexOf(w) === i).slice(0, 2).filter((w, i, a) => !(i && a[0].includes(' y ')));
}
/* título orientado a la empresa (campo tit: qué podés hacer) y, debajo, qué te dan y cuánto */
const titEmp = l => l.tit ? esc(l.tit) : titular(l);
const titSub = (l, tag = 'span') => l.tit ? `<${tag} class="of-sub">${titular(l)}</${tag}>` : '';
const titular = l => {
  const a = topeDe(l), o = otorga(l);
  if (a) return `${esc(o)} <span class="of-amt">de hasta ${esc(a)}</span>`;
  const sv = o === 'Servicio subsidiado' ? servDe(l) : [];
  if (sv.length) return `${esc(o)} <span class="of-amt of-det">de ${esc(sv.join(' y '))}</span>`;
  const pa = o === 'Préstamo' ? paraDe(l) : [];
  return `${esc(o)}${pa.length ? ` <span class="of-amt of-det">para ${esc(pa.join(' y '))}</span>` : ''}`;
};
function ofItem(l, k = 0, tag = 'li') {
  const t = timing(l);
  return `<${tag} class="of" style="--k:${Math.min(k, 12)}"><a class="of-a" href="#/apoyo/${encodeURIComponent(l.id)}">
    <span class="of-tt">${titEmp(l)}</span>${daHTML(l, 'lc-d of-da', 'span')}
    ${l.res && !l.tit ? `<span class="of-res">${esc(frase(l))}</span>` : ''}
    <span class="of-top of-st">${estHTML(l)}</span>
    <span class="of-ft"><span class="of-who"><b>${nameOf(l)}</b><span class="of-inst">${esc(sig(l.inst))}</span></span><span class="cz-go" aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></span>
  </a></${tag}>`;
}

/* ---------- tarjeta ---------- */
function card(l, why, k = 0) {
  const t = timing(l);
  return `<li class="card" style="--k:${Math.min(k, 10)}">
    <h3 class="of-tt">${titEmp(l)}</h3>${daHTML(l, 'lc-d of-da')}
    ${l.res && !l.tit ? `<p class="of-res">${esc(frase(l))}</p>` : ''}
    <div class="of-top of-st">${estHTML(l)}</div>
    ${why && why.length ? `<div class="why"><b>Por qué te lo recomendamos</b><ul>${why.map(w => `<li>${esc(w)}</li>`).join('')}</ul></div>` : ''}
    <div class="of-ft card-ft"><p class="of-who"><a href="#/apoyo/${encodeURIComponent(l.id)}">${nameOf(l)}</a><span class="of-inst">${esc(sig(l.inst))}</span></p><span class="cz-go" aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></div>
  </li>`;
}

/* ---------- Por etapas: infografía del brochure «Un ecosistema de apoyos · Edición 2026» ----------
   Textos tal como están en el brochure. Cada entrada apunta a las líneas de la base que le corresponden
   (ids); si no hay ninguna, se dice. Dos vistas: como el brochure y con las tarjetas nuevas. */
const ETAPAS = [
  { k: '01', n: 'Ideación y prueba', s: 'Convertir ideas en proyectos viables.', q: 'Toda transformación empieza con una idea.', q2: 'Probá, validá y conectá conocimiento con oportunidades.', it: [
    { n: 'Sandbox - Entornos controlados de prueba', f: 'Tecnologías emergentes', d: 'Entornos para probar nuevas tecnologías bajo supervisión y condiciones regulatorias especiales.', i: 'U+I · MIEM · AGESIC · ANII · URCDP', ids: ['LIN-2789D956'] },
    { n: 'Servicios tecnológicos', f: '', d: 'Asistencia técnica para diseñar, desarrollar prototipos y realizar pruebas preliminares de soluciones.', i: 'LATU', ids: [] },
    { n: 'Validación de ideas de negocio', f: 'Emprendimientos · Innovación', d: 'Apoyo económico y acompañamiento para comprobar la viabilidad comercial o técnica de una idea de negocio.', i: 'ANDE · ANII', ids: ['LIN-VIN'] },
    { n: 'PAIE - Programa Integral de Apoyo a Emprendimientos', f: 'Emprendimientos', d: 'Capacitación y asesoramiento desde la idea a la puesta en marcha.', i: 'ANDE', ids: ['LIN-PAIE'] },
    { n: 'Converge', f: 'AgTech · Agro · Clima', d: 'Verificación, validación en condiciones reales y difusión de soluciones digitales para el agro.', i: 'INIA · BID Lab', x: 'Apoyo: ANII.', ids: ['LIN-D747E3B6', 'LIN-B18F8491'] }] },
  { k: '02', n: 'Investigación y desarrollo', s: 'Desarrollar conocimiento y nuevas tecnologías.', it: [
    { n: 'Crédito Fiscal I+D', f: 'I+D', d: 'Incentivos fiscales para proyectos empresariales de investigación y desarrollo.', i: 'ANII · MEF', ids: ['LIN-543699A3'] },
    { n: 'Fondos sectoriales - Modalidad Innovación', f: 'Agro y energía · Innovación · Ambiental*', d: 'Cofinanciamiento de proyectos de innovación para desarrollar productos, servicios y procesos en sectores estratégicos, como agro y energía.', i: 'ANII', x: 'Participan socios estratégicos, según el fondo.', ids: ['LIN-97832E8E', 'LIN-AE977AFC'] },
    { n: 'Articulación Academia + Sector Productivo', f: 'I+D · Innovación', d: 'Cofinanciamiento de proyectos entre empresas e instituciones de investigación para resolver desafíos tecnológicos y desarrollar innovaciones.', i: 'ANII', ids: ['LIN-ED2F3465'] },
    { n: 'I+D y servicios tecnológicos', f: 'I+D', d: 'Apoyo técnico y de laboratorio para desarrollar y validar productos, procesos y tecnologías.', i: 'LATU', ids: ['LIN-LATUID'] },
    { n: 'Apoyo al patentamiento - Cofinanciamiento', f: 'Innovación', d: 'Cofinanciamiento para proteger invenciones y resultados de investigación mediante patentes.', i: 'ANII', ids: ['LIN-93B5BEF3'] },
    { n: 'Apoyo al patentamiento - Descuentos y exoneraciones', f: 'Innovación', d: 'Descuentos y exoneraciones de tasas para solicitar y proteger patentes.', i: 'MIEM', ids: ['LIN-DNPI'] }] },
  { k: '03', n: 'Puesta en marcha', s: 'Lanzar tu solución al mercado.', q: 'Del proyecto a la empresa.', q2: 'Encontrá acompañamiento para dar tus primeros pasos.', it: [
    { n: 'Capital Semilla', f: 'Emprendimientos', d: 'Fondos no reembolsables y acompañamiento para poner en marcha o fortalecer emprendimientos.', i: 'ANDE', ids: ['LIN-133BF669'] },
    { n: 'Emprendimientos Innovadores', f: 'Emprendimientos · Innovación · Ambiental*', d: 'Financiamiento para poner en marcha emprendimientos con productos, servicios o procesos innovadores y potencial de crecimiento.', i: 'ANII', ids: ['LIN-15384976'] },
    { n: 'INCUBACOOP', f: 'Cooperativas', d: 'Asesoramiento y acompañamiento para crear y poner en marcha emprendimientos cooperativos.', i: 'MIEM · INACOOP · CUDECOOP', ids: ['LIN-75A46802'] },
    { n: 'Ingenio', f: 'Base tecnológica', d: 'Acompañamiento para desarrollar el negocio y hacer crecer emprendimientos tecnológicos.', i: 'LATU', ids: ['LIN-INGENIO'] }] },
  { k: '04', n: 'Consolidación y crecimiento', s: 'Fortalecer tu empresa y acelerar su desarrollo.', it: [
    { n: 'SIGA', f: 'Mipymes', d: 'Garantías que respaldan a las empresas para facilitar su acceso a créditos.', i: 'MEF · CND · ANDE', ids: ['LIN-C8E48BA6', 'LIN-AB474119'] },
    { n: 'SIGA Innovación', f: 'Mipymes · Innovación', d: 'Garantías para facilitar el acceso a créditos destinados a proyectos de innovación en productos o procesos.', i: 'MEF · ANII · ANDE', ids: ['LIN-SIGAINNO'] },
    { n: 'Fondo Orestes Fiandra', f: 'Innovación', d: 'Crédito para financiar planes de crecimiento y expansión de empresas de perfil innovador.', i: 'ANII · BROU', x: 'Administración fiduciaria: República AFISA.', ids: ['LIN-6245C40D'] },
    { n: 'FONDES y FRECOOP', f: 'Cooperativas', d: 'Créditos para financiar proyectos de inversión y desarrollo de cooperativas.', i: 'INACOOP', ids: ['LIN-3F9A1AC9', 'LIN-1CFBFE13', 'LIN-8046E90A', 'LIN-DA8022B5', 'LIN-54630C13'] },
    { n: 'Fondo Industrial', f: 'Industria · Ambiental*', d: 'Fondos no reembolsables para inversiones que modernicen procesos, mejoren productos y agreguen valor en la industria.', i: 'MIEM', ids: ['LIN-B7C03BF8'] },
    { n: 'Desarrollo Territorial', f: '', d: 'Apoyo a proyectos productivos con impacto territorial.', i: 'MIEM', ids: ['LIN-64708C5C'] },
    { n: 'Adecuación tecnológica', f: 'Adopción tecnológica · Mipymes', d: 'Asistencia técnica y apoyo económico para identificar e implementar mejoras tecnológicas en los procesos de la empresa.', i: 'ANDE · MIEM · MGAP · MINTUR', ids: ['LIN-C6BB2CC8', 'LIN-EFC3913B'] },
    { n: 'Herramientas para la innovación', f: 'Innovación · Ambiental*', d: 'Apoyo para contratar profesionales, expertos y consultorías, y validar ideas tecnológicas que permitan innovar.', i: 'ANII', ids: ['LIN-6BB474D5'] },
    { n: 'Implementación de la innovación', f: 'Innovación · Ambiental*', d: 'Cofinanciamiento para desarrollar e implementar productos, servicios o procesos nuevos o significativamente mejorados.', i: 'ANII', ids: ['LIN-C9656754'] },
    { n: 'Oportunidades Circulares', f: 'Economía circular', d: 'Asistencia técnica y financiamiento para reducir residuos, aprovechar materiales e incorporar prácticas de economía circular.', i: 'ANDE', ids: ['LIN-A3ECE6D2', 'LIN-A606F2C7'] },
    { n: 'Programa Redes Empresariales', f: 'Mipymes', d: 'Cofinanciamiento de proyectos conjuntos entre mipymes para resolver problemas comunes y aprovechar oportunidades de negocio.', i: 'ANDE', ids: ['LIN-96D68C92'] },
    { n: 'Certificados de Eficiencia Energética - CEE', f: 'Eficiencia energética', d: 'Reconocimiento económico por medidas implementadas que hayan generado ahorros de energía.', i: 'MIEM', ids: ['LIN-3C782B1C', 'LIN-7E3A92DB'] },
    { n: 'Formación y capacitación', f: '', d: 'Capacitación para desarrollar las competencias de trabajadores y equipos según las necesidades de la empresa.', i: 'INEFOP', ids: ['LIN-5C0288C0', 'LIN-7396F222', 'LIN-E75AE983', 'LIN-89B0312B'] },
    { n: 'Avanza Mypes', f: 'Industria · Micro y pequeñas · Ambiental*', d: 'Formación y asistencia técnica para mejorar la gestión, producción, innovación y comercialización de micro y pequeñas empresas industriales.', i: 'LATU · CIU', x: 'Con apoyo de MIEM y ANDE.', ids: ['LIN-49216EFA', 'LIN-F86E5B66', 'LIN-921A01F2', 'LIN-552B0CFE', 'LIN-7B1682A8'] }] },
  { k: '05', n: 'Internacionalización y escalamiento', s: 'Llevar tu empresa más lejos.', q: 'Tu próximo mercado puede estar más lejos.', q2: 'Prepará capacidades, generá vínculos y proyectá tu empresa al mundo.', it: [
    { n: 'Uruguay al Mundo', f: '', d: 'Asistencia técnica y fondos no reembolsables para preparar y ejecutar planes de exportación e internacionalización.', i: 'Uruguay XXI · ANDE · ANII · LATU · MIEM', ids: ['LIN-7DDCA000', 'LIN-BBF6F53C'] },
    { n: 'Misiones y visitas', f: '', d: 'Participación en ferias, misiones y reuniones de negocios para generar contactos y oportunidades en mercados internacionales.', i: 'Uruguay XXI', ids: ['LIN-643B5F55', 'LIN-AF6D9880'] },
    { n: 'MypeExporta', f: 'Micro y pequeñas', d: 'Capacitación y asistencia técnica personalizada para que micro y pequeñas empresas se preparen para exportar.', i: 'LATU · UEU', ids: ['LIN-915EBFDD', 'LIN-6D05A28B'] },
    { n: 'Coinversión', f: 'Base tecnológica · Tecnologías verdes*', d: 'Inversión pública junto a inversores privados para impulsar el crecimiento y la expansión de startups.', i: 'ANII', ids: ['LIN-92122148'] }] },
  { k: '+', n: 'Transversales en todas las etapas', s: 'Fortalecer tu empresa en cualquier momento del camino.', t: 1, it: [
    { n: 'Voucher de transformación digital', f: 'Digitalización · Pymes', d: 'Apoyo económico y asesoramiento para planificar e implementar la transformación digital de la empresa.', i: 'ANDE · BID', ids: ['LIN-6D1D7E52', 'LIN-3871F70D'] },
    { n: 'Adecuación tecnológica', f: 'Adopción tecnológica · Mipymes', d: 'Asistencia técnica y apoyo económico para identificar e implementar mejoras tecnológicas en los procesos de la empresa.', i: 'ANDE · MIEM · MGAP · MINTUR', ids: ['LIN-C6BB2CC8', 'LIN-EFC3913B'] },
    { n: 'Centros Pymes', f: 'Mipymes', d: 'Asesoramiento, capacitación y asistencia técnica para mejorar la gestión y desarrollar empresas y emprendimientos en el territorio.', i: 'ANDE', ids: ['LIN-880F6C4E'] },
    { n: 'Servicios analíticos, ensayos y certificación', f: '', d: 'Análisis, ensayos y certificación para comprobar la calidad y el cumplimiento de requisitos de productos y procesos.', i: 'LATU', ids: ['LIN-LATUSA', 'LIN-LATUCERT'] },
    { n: 'Desafíos públicos y privados', f: 'Innovación', d: 'Apoyo para desarrollar soluciones innovadoras a problemas concretos planteados por organismos públicos o empresas.', i: 'ANII', ids: ['LIN-73FFCE36'] }] }
];
const etLines = e => e.ids.map(id => L.find(l => l.id === id)).filter(Boolean);
const etRep = e => [...etLines(e)].sort((a, b) => (EST_ORD[a.est] ?? 3) - (EST_ORD[b.est] ?? 3))[0];
const etId = x => x.k === '+' ? 'et-t' : 'et-' + x.k;
function etBro(x) {
  return `<ul class="etb">${x.it.map(e => { const r = etRep(e), h = r ? `#/apoyo/${encodeURIComponent(r.id)}` : '';
    return `<li class="etb-i${r ? '' : ' etb-no'}"><article>
    <header class="etb-h"><h3>${r ? `<a href="${h}">${esc(e.n)}</a>` : esc(e.n)}</h3><p class="etb-in">${esc(e.i)}</p></header>
    ${e.f ? `<p class="etb-f">${esc(e.f)}</p>` : ''}<p class="etb-d">${esc(e.d)}</p>${e.x ? `<p class="etb-x">${esc(e.x)}</p>` : ''}
    ${r ? `<span class="etb-a" aria-hidden="true">Ver la ficha<i></i></span>` : '<p class="etb-x">Todavía no está en la base de esta edición.</p>'}</article></li>`; }).join('')}</ul>`;
}
function etCards(x, off) {
  return `<ul class="etc">${x.it.map((e, j) => {
    const r = etRep(e), i = off + j;
    if (!r) return `<li class="etc-li"><article class="cz-c etc-none"><h3 class="of-tt">${esc(e.n)}</h3><p class="of-res">${esc(e.d)}</p><p class="muted small">Todavía no está en la base de esta edición, así que no tiene tarjeta con fechas ni montos.</p><div class="cz-ft"><div><p class="cz-n">${esc(e.n)}</p><small class="cz-in">${esc(e.i)}</small></div></div></article></li>`;
    const mas = etLines(e).length - 1, para = paraQuienCz(r);
    return `<li class="etc-li"><article class="cz-c" aria-labelledby="et-h${i}">
      <div class="cz-top" style="--ph:url('${fotoDe(r)}')"><span class="cz-ph" aria-hidden="true" style="--v:${i % 3}"><i></i><b></b></span><h3 class="of-tt" id="et-h${i}">${titEmp(r)}</h3></div>
      ${daHTML(r, 'lc-d of-da')}
      ${r.res && !r.tit ? `<p class="of-res">${esc(frase(r))}</p>` : ''}
      <p class="of-top of-st">${estHTML(r)}</p>
      ${para ? `<dl class="cz-dl"><div><dt>Para</dt><dd>${esc(para)}</dd></div></dl>` : ''}
      <div class="cz-ft"><div><p class="cz-n">${esc(e.n)}${mas > 0 ? `<small> y ${plur(mas, 'línea más', 'líneas más')}</small>` : ''}</p><small class="cz-in">${esc(e.i)}</small></div>
        <a class="cz-go" href="#/apoyo/${encodeURIComponent(r.id)}" aria-label="Ver la ficha de ${esc(e.n)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div>
    </article></li>`; }).join('')}</ul>`;
}
/* tarjetas completas (con foto) para el buscador: el mismo formato que «Instrumentos por etapa» y «Convocatorias» */
function fullCards(ls) {
  const used = [];
  return `<ul class="etc bs-c">${ls.map((r, i) => {
    const f = fotoDe(r, used.slice(-1)); used.push(f);
    const para = paraQuienCz(r);
    return `<li class="etc-li"><article class="cz-c" aria-labelledby="bs-h${i}">
      <div class="cz-top" style="--ph:url('${f}')"><span class="cz-ph" aria-hidden="true" style="--v:${i % 3}"><i></i><b></b></span><h3 class="of-tt" id="bs-h${i}"><a href="#/apoyo/${encodeURIComponent(r.id)}">${titEmp(r)}</a></h3></div>
      ${daHTML(r, 'lc-d of-da')}
      ${r.res && !r.tit ? `<p class="of-res">${esc(frase(r))}</p>` : ''}
      <p class="of-top of-st">${estHTML(r)}</p>
      ${para ? `<dl class="cz-dl"><div><dt>Para</dt><dd>${esc(para)}</dd></div></dl>` : ''}
      <div class="cz-ft"><div><p class="cz-n">${esc(r.ins)}</p><small class="cz-in">${esc(orgsTxt(r))}</small></div>
        <a class="cz-go" href="#/apoyo/${encodeURIComponent(r.id)}" aria-label="Ver la ficha de ${esc(r.ins)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div>
    </article></li>`; }).join('')}</ul>`;
}
function vEtapas(parts, q) {
  const v = 't';
  const st = ETAPAS.filter(x => !x.t), tr = ETAPAS.find(x => x.t);
  const qv = `v=${v}`;
  const ETX_IC = [
    '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-1.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
    '<path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3M7 15h10"/>',
    '<path d="M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2M9 15l-3-3a15 15 0 0 1 12-8 15 15 0 0 1-8 12zM9 7H5l-2 3 4 1M17 15v4l-3 2-1-4"/>',
    '<path d="M3 20h18M6 16v4M11 12v8M16 8v12M5 11l6-5 4 3 6-6M17 3h4v4"/>',
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>'];
  const ETX_IMG = ['img/f/producto.webp', 'img/u-robotica.webp', 'img/f/carpinteria.webp', 'img/u-industria.webp', 'img/f/aceite.webp'];
  const item = (x, i) => `<a href="#/etapas?${qv}" data-go="${etId(x)}"><img class="etx-img" src="${ETX_IMG[i]}" alt="" loading="lazy" decoding="async"><span class="etx-top"><span class="etx-k">${x.k}</span><svg class="etx-ic" viewBox="0 0 24 24" aria-hidden="true">${ETX_IC[i]}</svg></span><b>${esc(x.n)}</b><small>${esc(x.s)}</small><span class="etx-n">${plur(x.it.length, 'instrumento', 'instrumentos')}</span></a>`;
  const trans = `<a class="etp-t" href="#/etapas?${qv}" data-go="et-t"><span class="etp-k">+</span><b>${esc(tr.n)}</b><small>${esc(tr.s)}</small><span class="etp-n">${plur(tr.it.length, 'instrumento', 'instrumentos')}</span></a>`;
  const path = `<ol class="etx etx-c">${st.map((x, i) => `<li style="--i:${i}">${item(x, i)}</li>`).join('')}</ol>` + trans;
  let off = 0;
  const body = ETAPAS.map(x => { const h = `<section class="et-s" id="${etId(x)}" aria-labelledby="${etId(x)}-h">
      <header class="et-h"><div class="wrap"><p class="et-k">${x.k}</p><div><h2 id="${etId(x)}-h">${esc(x.n)}</h2><p>${esc(x.s)}</p></div></div></header>
      <div class="wrap">${v === 'b' ? etBro(x) : etCards(x, off)}
      ${x.q ? `<p class="et-q"><span>${esc(x.q)}</span>${esc(x.q2)}</p>` : ''}
      ${(n => n && !n.t ? `<a class="et-nx" href="#/etapas?${qv}" data-go="${etId(n)}"><small>Siguiente etapa</small><span>${n.k} · ${esc(n.n)}</span><i aria-hidden="true"></i></a>` : '')(ETAPAS[ETAPAS.indexOf(x) + 1])}</div></section>`; off += x.it.length; return h; }).join('');
  return { title: 'Instrumentos por etapa', crumbs: [['#/etapas', 'Instrumentos por etapa']], html: `
    <section class="et-hero" aria-labelledby="et-h1"><div class="wrap">
      <div class="et-ht"><p class="et-ed"><span>Un ecosistema de apoyos</span> Edición 2026</p>
        <h1 id="et-h1">Conectar capacidades. <b>Transformar empresas.</b></h1>
        <p class="et-lede">Instrumentos para cada momento de tu empresa: de la idea al mundo. Ubicá tu etapa y mirá qué se relaciona con tu desafío.</p></div>
      <p class="et-q2">¿En qué etapa está tu empresa?</p>
      ${path.replace(/<a class="etp-t"[\s\S]*$/, '')}
    </div></section>
    <div class="wrap et-inf">
      ${path.match(/<a class="etp-t"[\s\S]*$/)[0]}
    </div>
    <div class="et-body et-${v}">${body}</div>
    ${v === 'b' ? `<div class="wrap et-leg"><h2>Cómo leer los focos</h2><p>Base tecnológica o tecnologías emergentes · Sector · Público · Ambiente o eficiencia energética · Adopción tecnológica o digitalización · I+D · Innovación.</p><p>* Ambiental / tecnologías verdes: línea ambiental según el proyecto. Los focos no sustituyen los requisitos.</p></div>` : ''}`,
    after(app) {
      const p = $('.etx', app); if (p && !RM.matches) { p.classList.add('pre'); requestAnimationFrame(() => requestAnimationFrame(() => p.classList.remove('pre'))); }
      $$('[data-go]', app).forEach(a => a.addEventListener('click', e => { e.preventDefault(); $('#' + a.dataset.go, app)?.scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'start' }); }));
    } };
}


/* ---------- lenguaje de empresa: estado, condiciones, para quién y cómo se pide ---------- */
const VIA_T = { microfinancieras: 'a través de una microfinanciera adherida', bancos: 'a través de tu banco', 'instituciones adheridas': 'a través de una institución adherida' };
const viaTxt = l => l.via ? (VIA_T[l.via] || `a través ${/^[A-ZÁÉÍÓÚ]{2,}/.test(l.via) ? 'del ' : 'de '}${l.via}`) : '';
const ACC_E = { 'Convocatoria competitiva': 'Te presentás a un llamado con fecha de cierre y se eligen los mejores proyectos.', 'Ventanilla permanente': 'Lo pedís cuando lo necesites, sin esperar un llamado.', 'Acceso mediante intermediario': 'Lo pedís a través de una entidad adherida, no directamente a la institución.', 'Acceso automático por cumplimiento de condiciones': 'No hay que postularse: se aplica si tu empresa cumple las condiciones.', 'Inscripción abierta': 'Te inscribís mientras la inscripción esté abierta.', 'Convenio o asignación institucional': 'Se accede por un acuerdo con la institución.', 'Crédito intermediado con plazo publicado': 'Lo pedís a una entidad financiera adherida, dentro del plazo publicado.', 'Invitación o selección dirigida': 'La institución invita o selecciona a las empresas que participan.' };
const accTxt = l => ACC_E[l.acc] || l.acc || '';
const notaTxt = n => !n ? '' : /aprobaci[oó]n crediticia/i.test(n) ? 'Depende de que haya fondos y de que te aprueben el crédito.' : /orden de llegada/i.test(n) ? 'Se asigna por orden de llegada mientras haya fondos.' : /cupo/i.test(n) ? 'Hay un cupo limitado por año.' : /fondos/i.test(n) ? 'Depende de que la institución tenga fondos disponibles.' : n;
const ETAPA_E = [[/idea|puesta en marcha|preincub/i, 'que recién empiezan'], [/operaci[oó]n/i, 'que ya están funcionando'], [/escalamiento/i, 'que quieren crecer a otra escala'], [/export/i, 'que exportan o quieren exportar']];
function paraQuien(l) {
  if (l.para) return l.para;
  let t = paraQuienCz(l) || 'Empresas';
  const SEC_T = { 'Turismo': 'turismo', 'Agropecuario y forestal': 'agropecuario o forestal', 'Alimentos y bebidas': 'alimentos y bebidas', 'Forestal maderero': 'forestal y maderero', 'Metalmecánica': 'metalmecánico', 'Audiovisual y videojuegos': 'audiovisual o de videojuegos', 'Editorial': 'editorial', 'Industria manufacturera, otras ramas': 'industrial', 'Software, TIC y servicios globales': 'software, TIC y servicios globales' };
  const sec = (l.sector || '').split(/;|\s+O\s+/).map(x => x.trim()).filter(x => SEC_T[x]).map(x => SEC_T[x]);
  if (sec.length) t += ` del sector ${sec.length > 1 ? sec.slice(0, -1).join(', ') + ' o ' + sec[sec.length - 1] : sec[0]}`;
  const et = /Etapa:\s*([^·]+)/.exec(l.pub || ''); const m = et && ETAPA_E.find(([r]) => r.test(et[1]));
  if (m) t += ' ' + m[1];
  if (/Región Este/.test(l.pub || '')) t += ' del este del país';
  return t + '.';
}
/* ---------- tarjeta por línea (responde si se puede pedir) y ficha agrupada por instrumento ---------- */
const fdn = s => { const d = typeof s === 'string' ? D(s) : s; return d ? `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}` : ''; };
const yJoin = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1] : (a[0] || '');
const orgsTxt = l => yJoin([l.inst, ...(l.orgs || [])]);
const linesOf = iid => L.filter(x => x.iid && x.iid === iid);
const insName = iid => (DATA.instrumentos || []).find(i => i.id === iid)?.n || linesOf(iid)[0]?.ins || '';
function estFrase(l) {
  const via = viaTxt(l), v = via ? ' ' + via : '', hz = l.hz ? ` a las ${l.hz}` : '';
  const z = D(l.z), s = estado(l);
  if (l.est === 'disponible') {
    if (z && z >= REF) return { k: 'abierto', t: `Podés pedirlo hasta el ${fdn(z)}${hz}${v}` };
    if (l.estl === 'Incluida en un plan') return { k: 'abierto', t: 'Podés pedirlo si ya tenés un plan aprobado' };
    if (/ventanilla|servicio/i.test(l.estl || '') || l.acc === 'Ventanilla permanente') return { k: 'abierto', t: `Podés pedirlo en cualquier momento${v}` };
    return { k: 'abierto', t: `Podés pedirlo ahora${v}; no hay fecha de cierre publicada` };
  }
  const prox = s.k === 'pronto' && s.a ? (s.est ? `Si se repite como el año anterior, volvería a abrir en ${MES[s.a.getMonth()]} de ${s.a.getFullYear()}.` : `Vuelve a abrir en ${MES[s.a.getMonth()]} de ${s.a.getFullYear()}.`) : '';
  if (l.est === 'proximo' && s.a) return { k: 'pronto', t: `Vas a poder pedirlo desde el ${fdn(s.a)}${s.est ? ' (fecha estimada)' : ''}` };
  if (l.est === 'proximo') return { k: 'pronto', t: l.estl === 'Según evento' ? 'Se pide para cada feria o evento, según su calendario' : 'Va a abrir de nuevo, pero todavía no hay fecha' };
  if (l.estl === 'A confirmar') return { k: 'cerrado', t: 'Consultá a la institución si hoy se puede pedir', n: prox };
  return { k: 'cerrado', t: z && z < REF ? `Hoy no se puede pedir: cerró el ${fdn(z)}` : 'Hoy no se puede pedir y no hay nueva fecha anunciada', n: prox };
}
/* qué te da: tope (si es por empresa) y el resumen editorial en voz de empresa */
const daTxt = l => { const a = topeDe(l); return { a: a ? 'Hasta ' + a : '', t: l.da || '' }; };
const daHTML = (l, cls = 'lc-d', tag = 'p') => { const d = daTxt(l); return `<${tag} class="${cls}"><span class="lc-l">Qué te da</span>${d.t || d.a ? `${d.a ? `<b>${esc(d.a)}</b>${d.t ? ' · ' : ''}` : ''}${esc(d.t)}` : titular(l)}</${tag}>`; };
const claveTxt = (l, e) => e.k === 'abierto' && l.nota ? notaTxt(l.nota) : e.n || '';
function lcAct(l, withGroup = true) {
  const e = estFrase(l), n = linesOf(l.iid).length, out = [];
  const edf = safeUrl(l.edf);
  if (e.k === 'abierto') out.push(`<a class="lc-go" href="#/apoyo/${encodeURIComponent(l.id)}?ir=solicitar">Ver cómo solicitar</a>`);
  else if (e.k === 'pronto') out.push(`<a class="lc-go" href="#/apoyo/${encodeURIComponent(l.id)}">Ver cómo prepararte</a>`);
  else out.push(edf ? `<a href="${esc(edf)}" target="_blank" rel="noopener noreferrer">Ver última edición<span class="vh"> (se abre en otra pestaña)</span></a>` : `<a href="#/apoyo/${encodeURIComponent(l.id)}">Ver la ficha</a>`);
  if (withGroup && n > 1) out.push(`<a href="#/instrumento/${encodeURIComponent(l.iid)}">Ver las ${n} líneas del instrumento</a>`);
  return out.join('<span aria-hidden="true"> · </span>');
}
function lineCard(l, opt = {}) {
  const e = estFrase(l);
  return `<li class="lc lc-${e.k}" data-l="${esc(l.id)}">
    <h3 class="lc-t"><a href="#/apoyo/${encodeURIComponent(l.id)}">${titEmp(l)}</a></h3>
    ${daHTML(l)}
    <p class="lc-e"><i aria-hidden="true"></i>${esc(e.t)}</p>
    ${claveTxt(l, e) ? `<p class="lc-n">${esc(claveTxt(l, e))}</p>` : ''}
    <p class="lc-m">${opt.inGroup ? esc(l.lin) : `${esc(norm(l.lin).includes(norm(l.ins)) ? l.lin : l.ins + ' · ' + l.lin)} · lo ofrece ${esc(orgsTxt(l))}`}</p>
    <p class="lc-a">${lcAct(l, !opt.inGroup)}</p>
  </li>`;
}
/* varias líneas del mismo instrumento en un resultado: juntas bajo el nombre del programa */
function lineCards(ls) {
  const g = new Map(); ls.forEach(l => { const k = l.iid || l.id; if (!g.has(k)) g.set(k, []); g.get(k).push(l); });
  return `<ul class="lcs">${[...g.values()].map(gr => gr.length === 1 ? lineCard(gr[0]) : `<li class="lg"><header><h3><a href="#/instrumento/${encodeURIComponent(gr[0].iid)}">${esc(gr[0].ins)}</a></h3>
      <p>${esc(orgsTxt(gr[0]))} · ${gr.length} líneas en este resultado${linesOf(gr[0].iid).length > gr.length ? ` de ${linesOf(gr[0].iid).length}` : ''} · <a href="#/instrumento/${encodeURIComponent(gr[0].iid)}">Ver el programa completo</a></p></header>
      <ul class="lcs in">${gr.map(l => lineCard(l, { inGroup: true })).join('')}</ul></li>`).join('')}</ul>`;
}
function vInstr(parts) {
  const iid = decodeURIComponent(parts[1] || ''), ls = linesOf(iid);
  if (!ls.length) return vNoEncontrado();
  const ord = { abierto: 0, pronto: 1, cerrado: 2 };
  const rows = ls.map(l => ({ l, e: estFrase(l) })).sort((a, b) => ord[a.e.k] - ord[b.e.k]);
  const c = k => rows.filter(r => r.e.k === k).length;
  const fem = (n, s, p) => `${n} ${n === 1 ? s : p}`;
  const parts2 = [c('abierto') && fem(c('abierto'), 'abierta', 'abiertas'), c('pronto') && `${c('pronto')} ${c('pronto') === 1 ? 'abre' : 'abren'} pronto`, c('cerrado') && fem(c('cerrado'), 'cerrada', 'cerradas')].filter(Boolean);
  const resumen = `${fem(ls.length, 'línea', 'líneas')}${ls.length > 1 ? ': ' + yJoin(parts2) : ' ' + parts2[0]}`;
  const I = INST[ls[0].inst] || {}, orgs = [...new Set(ls.flatMap(l => l.orgs || []))];
  const ofic = [...new Set(ls.map(l => safeUrl(l.post?.ficha)).filter(Boolean))];
  return { title: insName(iid), crumbs: [['#/instrumento/' + encodeURIComponent(iid), insName(iid)]], html: `
    ${phead(`<p class="kick">Programa · ${esc(I.nombre || ls[0].inst)}</p>
      <h1><span class="g">${esc(insName(iid))}</span></h1>
      <p class="lede">Lo ofrece ${esc(yJoin([ls[0].inst, ...orgs.slice(0, 3)]))} · <b>${esc(resumen)}</b></p>`)}
    <div class="wrap it-w">
      <div class="it-tw"><table class="it-t">
        <caption class="vh">Líneas de ${esc(insName(iid))}, con su estado y qué podés hacer</caption>
        <thead><tr><th scope="col">Línea de instrumento</th><th scope="col">Estado</th><th scope="col">Acción</th></tr></thead>
        <tbody>${rows.map(({ l, e }) => `<tr class="it-${e.k}" data-l="${esc(l.id)}">
          <th scope="row"><a href="#it-${esc(l.id)}">${titEmp(l)}</a><small>${esc(l.lin)}</small></th>
          <td><span class="lc-e"><i aria-hidden="true"></i>${esc(e.t)}</span>${e.k === 'abierto' && l.nota ? `<small>${esc(notaTxt(l.nota))}</small>` : e.n ? `<small>${esc(e.n)}</small>` : ''}</td>
          <td class="it-a">${lcAct(l, false)}</td></tr>`).join('')}</tbody>
      </table></div>
      <h2 class="it-h">Qué ofrece cada línea</h2>
      <div class="it-ls">${rows.map(({ l, e }) => `<section class="it-l" id="it-${esc(l.id)}" aria-labelledby="it-${esc(l.id)}-h">
        <h3 id="it-${esc(l.id)}-h">${titEmp(l)}</h3><p class="lc-m">${esc(l.lin)}</p>
        <p class="lc-e it-${e.k}"><i aria-hidden="true"></i>${esc(e.t)}</p>
        ${l.res ? `<p>${esc(l.res)}</p>` : ''}
        <dl class="it-k"><div><dt>Qué te da</dt><dd>${(d => d.t || d.a ? (d.a ? `<b>${esc(d.a)}</b>${d.t ? ' · ' : ''}` : '') + esc(d.t) : titular(l))(daTxt(l))}</dd></div><div><dt>Para quién</dt><dd>${esc(paraQuien(l))}</dd></div>${l.acc ? `<div><dt>Cómo se pide</dt><dd>${esc(accTxt(l))}</dd></div>` : ''}</dl>
        <p class="lc-a"><a href="#/apoyo/${encodeURIComponent(l.id)}">Ver la ficha completa de esta línea</a></p>
      </section>`).join('')}</div>
      ${ofic.length ? `<p class="note">Páginas oficiales: ${ofic.map((u, i) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${ofic.length > 1 ? 'ficha ' + (i + 1) : 'ficha del programa'}<span class="vh"> (se abre en otra pestaña)</span></a>`).join(' · ')}. Datos al ${fdl(REF)}.</p>` : ''}
    </div>` };
}

/* ---------- Servicios de apoyo: complemento de los instrumentos ---------- */
/* No son convocatorias: se piden cuando hacen falta. Se muestran con ilustración (los instrumentos usan foto). */
let SV = [], SVB = {}, SVMETA = {};
const SV_CAT_ORD = ['Digital y formalización', 'Calidad y certificación', 'Compras públicas', 'Comercio exterior', 'Información e inteligencia comercial', 'Promoción y marca', 'Formación', 'Asesoramiento', 'Empleo y talento', 'Inversión e incentivos fiscales', 'Localización e infraestructura', 'Propiedad intelectual', 'Registros sectoriales'];
const SV_CAT_T = { 'Digital y formalización': 'Formalizarte', 'Calidad y certificación': 'Certificar', 'Compras públicas': 'Venderle al Estado', 'Comercio exterior': 'Trámites para exportar', 'Información e inteligencia comercial': 'Información de mercados', 'Promoción y marca': 'Promoción y marca', 'Formación': 'Formación', 'Asesoramiento': 'Asesoramiento', 'Empleo y talento': 'Personal y empleo', 'Inversión e incentivos fiscales': 'Beneficios por invertir', 'Localización e infraestructura': 'Dónde instalarte', 'Propiedad intelectual': 'Proteger tus ideas', 'Registros sectoriales': 'Registros del sector' };
const svCanal = s => { const on = s.canal.some(c => /l[ií]nea|declaraci/i.test(c)), pr = s.canal.some(c => /presencial/i.test(c)); return on && pr ? 'En línea o presencial' : on ? 'En línea' : pr ? 'Presencial' : s.canal[0] || ''; };
const svCosto = s => s.gratis ? 'Gratuito' : s.costo ? (s.costo.length > 70 ? s.costo.slice(0, s.costo.lastIndexOf(' ', 68)) + '…' : s.costo) : 'Costo no informado';
const svPide = s => { if (!s.req.length) return 'Sin requisitos: acceso libre'; const r = s.req[0]; return 'Te piden: ' + (r.length > 72 ? r.slice(0, r.lastIndexOf(' ', 70)) + '…' : r.charAt(0).toLowerCase() + r.slice(1)) + (s.req.length > 1 ? ` y ${s.req.length - 1} más` : ''); };
const svDisp = s => s.disp || 'Disponible todo el año';
const svUrl = s => safeUrl(s.url) || safeUrl(s.fuentes?.[0]?.url);
const extIc = '<svg class="ext" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';
/* grandes líneas de servicios: agrupan las categorías por para qué le sirven a la empresa */
const SV_GR = [
  ['formalizar', 'Formalizar tu empresa', 'Crear y registrar tu empresa, certificar que sos pyme y hacer los trámites en línea.'],
  ['vender', 'Vender más y venderle al Estado', 'Registrarte como proveedor del Estado, tener ventajas en compras públicas y respaldar tus eventos.'],
  ['exportar', 'Exportar', 'Trámites de comercio exterior, información de mercados, formación y promoción en el exterior.'],
  ['invertir', 'Invertir, instalarte y proteger lo que creás', 'Beneficios fiscales para invertir, parques industriales y zonas francas, marcas, patentes y derechos de autor.'],
  ['equipo', 'Tu equipo y tu gestión', 'Contratar personal, ordenar las finanzas, tener un asesor cerca e información para producir.']
];
const SV_GR_T = Object.fromEntries(SV_GR.map(([k, t]) => [k, t]));
const svGr = s => {
  const c = s.cat, o = s.org.sigla;
  if (o === 'UXXI' || c === 'Comercio exterior') return 'exportar';
  if (['Digital y formalización', 'Calidad y certificación', 'Registros sectoriales'].includes(c) || o === 'INACOOP') return 'formalizar';
  if (c === 'Compras públicas' || c === 'Promoción y marca' || (c === 'Asesoramiento' && o === 'MEF')) return 'vender';
  if (['Inversión e incentivos fiscales', 'Localización e infraestructura', 'Propiedad intelectual'].includes(c)) return 'invertir';
  return 'equipo';
};
const svGrupos = ss => `<div class="svg-l">${SV_GR.map(([k, t, d]) => { const g = ss.filter(s => svGr(s) === k); return g.length ? `<section class="svg-s" aria-labelledby="svg-${k}">
    <header class="svg-h"><h2 id="svg-${k}">${esc(t)} <span>${plur(g.length, 'servicio', 'servicios')}</span></h2><p>${esc(d)}</p></header>${svCards(g)}</section>` : ''; }).join('')}</div>`;
function svCard(s) {
  const u = svUrl(s);
  return `<li class="lc sc" data-s="${esc(s.id)}">
    <img class="sc-i" src="img/m/${esc(s.id)}.svg" alt="" width="400" height="170" loading="lazy">
    <p class="sc-k">Servicio · ${esc(SV_CAT_T[s.cat] || s.cat)}</p>
    <h3 class="lc-t"><a href="#/servicio/${encodeURIComponent(s.id)}">${esc(s.tit)}</a></h3>
    <p class="lc-d"><span class="lc-l">Qué te da</span>${esc(s.da)}</p>
    <p class="lc-e sc-e"><i aria-hidden="true"></i>${esc(svDisp(s))} · ${esc(svCanal(s))}</p>
    <p class="lc-n">${esc(svCosto(s))} · ${esc(svPide(s))}</p>
    <p class="lc-m">${esc(s.n)} · lo ofrece ${esc(s.org.sigla === 'VUCE' ? 'VUCE' : s.org.nombre)}</p>
    <p class="lc-a">${u ? `<a class="lc-go" href="${esc(u)}" target="_blank" rel="noopener noreferrer">Ir al sitio oficial${extIc}<span class="vh"> (se abre en otra pestaña)</span></a><span aria-hidden="true"> · </span>` : ''}<a href="#/servicio/${encodeURIComponent(s.id)}">Ver requisitos y pasos</a></p>
  </li>`;
}
const svCards = ss => `<ul class="lcs scs">${ss.map(svCard).join('')}</ul>`;

/* coincidencia con las respuestas del diagnóstico (mismos ids que los instrumentos) */
function svMatch(s, a) {
  if (s.solo === 'coop' && !a.coop) return null;
  if (s.solo === 'art' && !a.art) return null;
  if (s.perf && a.t && !s.perf.includes(a.t) && !(a.coop && s.solo === 'coop')) return null;
  const secOk = s.sec && a.s && s.sec.includes(a.s);
  if (s.sec && !secOk) return null;
  if (s.et && a.e && !s.et.includes(a.e)) return null;
  const hits = (a.o || []).filter(o => s.nec.includes(o));
  if (!hits.length && !secOk && !s.solo) return null;
  return { s, score: hits.length * 10 + (secOk || s.solo ? 15 : 0) + (s.gratis ? 2 : 0) - SV.indexOf(s) / 1000 };
}
const svFor = a => SV.map(s => svMatch(s, a)).filter(Boolean).sort((x, y) => y.score - x.score).map(x => x.s);
const qsAns = a => [a.o.length && 'o=' + a.o.join(','), a.t && 't=' + a.t, a.e && 'e=' + a.e, a.s && 's=' + encodeURIComponent(a.s), a.coop && 'c=1', a.art && 'a=1'].filter(Boolean).join('&');

/* bloque de complemento: va siempre después de los instrumentos */
function svBlock(ss, o = {}) {
  if (!ss.length) return '';
  const n = o.n || 6, more = ss.length > n;
  return `<section class="svb" aria-labelledby="svb-h">
    <div class="svb-h"><div><p class="sc-k">Complemento</p><h2 id="svb-h">${esc(o.h || 'Servicios de apoyo que te pueden servir')}</h2>
      <p>${esc(o.d || 'No son convocatorias: los pedís cuando los necesitás, en general sin costo. Ayudan a preparar tu empresa y a aprovechar mejor los instrumentos.')}</p></div>
      <span class="n">${plur(ss.length, 'servicio', 'servicios')}</span></div>
    ${svCards(ss.slice(0, n))}
    ${more ? (o.href ? `<a class="btn sec2 more" href="${esc(o.href)}">Ver los ${ss.length} servicios</a>` : `<button class="btn sec2 more" type="button" data-svmore>Ver ${ss.length - n} más</button>`) : ''}
  </section>`;
}
function svBlockInit(app, ss, o = {}) {
  app.addEventListener('click', e => { if (!e.target.closest('[data-svmore]')) return; const b = $('.svb', app); b.outerHTML = svBlock(ss, { ...o, n: ss.length }); });
}

function vServicios(parts, q) {
  const a = readAnswers(q), per = !!(a.o.length || a.t || a.coop || a.art || a.s);
  const base = per ? svFor(a) : SV;
  const st = { cat: q.get('cat') || '', g: q.get('g') || '', txt: q.get('q') || '' };
  if (st.cat && !st.g) { const x = base.find(s => s.cat === st.cat); if (x) st.g = svGr(x); st.cat = ''; }
  const grs = SV_GR.filter(([k]) => base.some(s => svGr(s) === k));
  const draw = () => {
    const toks = searchToks(st.txt);
    let r = base.filter(s => !st.g || svGr(s) === st.g);
    if (toks.length) r = r.map(s => ({ s, sc: svScore(s, { toks, needs: [] }) })).filter(x => x.sc > 0).sort((x, y) => y.sc - x.sc).map(x => x.s);
    if (!r.length) return '<p class="empty">No hay servicios con ese filtro. Probá con otra palabra o elegí otra línea.</p>';
    const head = `<p class="muted small">${plur(r.length, 'servicio', 'servicios')}${st.g ? ' en «' + esc(SV_GR_T[st.g]) + '»' : ''}${toks.length ? ', primero los que mejor coinciden' : ''}.</p>`;
    return head + (toks.length ? svCards(r) : svGrupos(r));
  };
  return { title: 'Servicios de apoyo', crumbs: [['#/servicios', 'Servicios de apoyo']], html: `
    ${phead(`<div class="sv-ph"><div>
      <p class="kick">Servicios de apoyo · complemento de los instrumentos</p>
      <h1><span class="g">Servicios</span> para tu empresa</h1>
      <p class="lede">Trámites, registros, certificados, información de mercados y asesoramiento que el Estado ofrece todo el año. No hay que competir en un llamado: los pedís cuando los necesitás.</p>
      ${per ? `<p class="small" style="margin-top:12px"><b>Filtrado según tus respuestas del diagnóstico.</b> <a href="#/servicios">Ver todos los servicios de apoyo</a></p>` : ''}
      </div><img class="sv-ph-i" src="img/m/SRV-009.svg" alt="" width="400" height="170"></div>`)}
    <div class="wrap sv-w">
      <form class="sv-f" id="sv-f" role="search" aria-label="Filtrar servicios">
        <label class="fl" for="sv-q">Buscar entre los servicios</label>
        <input id="sv-q" type="search" value="${esc(st.txt)}" placeholder="Ej.: marca, origen, contratar, aduana" autocomplete="off">
        <fieldset><legend class="fl">Para qué</legend><div class="chips"><button type="button" class="chip" data-g="" aria-pressed="${!st.g}">Todos</button>${grs.map(([k, t]) => `<button type="button" class="chip" data-g="${k}" aria-pressed="${st.g === k}">${esc(t)}</button>`).join('')}</div></fieldset>
      </form>
      <div id="sv-res" aria-live="polite">${draw()}</div>
      <p class="note">Datos tomados de las fichas oficiales de cada organismo, consultadas el ${esc(fdl(SVMETA.consultado || DATA.meta.corte))}. Antes de hacer un trámite, confirmá requisitos y costos en el sitio oficial.</p>
    </div>`,
  after(app) {
    const redraw = () => { $('#sv-res', app).innerHTML = draw(); };
    $('#sv-f', app).addEventListener('submit', e => e.preventDefault());
    $('#sv-q', app).addEventListener('input', e => { st.txt = e.target.value; redraw(); });
    $$('[data-g]', app).forEach(b => b.addEventListener('click', () => { st.g = b.dataset.g; $$('[data-g]', app).forEach(x => x.setAttribute('aria-pressed', x.dataset.g === st.g)); redraw(); }));
  } };
}

function vServicio(parts) {
  const s = SVB[parts[1]];
  if (!s) return vNoEncontrado();
  const u = svUrl(s), na = t => `<span class="na">${esc(t)}</span>`;
  const rel = L.filter(l => l.est !== 'cerrado' && (!l.sector || (s.sec || []).some(x => l.sector.includes(x))) && l.nec.some(n => s.nec.includes(n)) && (!s.perf || (l.perf || []).some(p => s.perf.includes(p)))).sort((x, y) => (EST_ORD[x.est] ?? 3) - (EST_ORD[y.est] ?? 3)).slice(0, 3);
  const lin = s.lin && BY[s.lin];
  return { title: s.tit, crumbs: [['#/servicios', 'Servicios de apoyo'], ['#/servicio/' + s.id, s.n]], html: `
    ${phead(`<div class="sv-ph"><div>
      <p class="kick">Servicio de apoyo · ${esc(s.org.nombre)}</p>
      <h1><span class="g">${esc(s.tit)}</span></h1>
      <p class="of-sub fi-sub">${esc(s.n)}</p>
      <p class="lede serif">${esc(s.da)}</p>
      <p class="lc-e sc-e" style="margin-top:14px"><i aria-hidden="true"></i>${esc(svDisp(s))} · ${esc(svCanal(s))} · ${esc(svCosto(s))}</p>
      </div><img class="sv-ph-i" src="img/m/${esc(s.id)}.svg" alt="" width="400" height="170"></div>`)}
    <div class="wrap fi-g">
      <div>
        <section class="box" aria-labelledby="s-k"><h2 id="s-k">Datos clave</h2>
          <dl class="keys">
            <div style="grid-column:1/-1"><dt>Qué te da</dt><dd>${esc(s.da)}</dd></div>
            <div style="grid-column:1/-1"><dt>Para quién</dt><dd>${esc(s.para)}</dd></div>
            <div><dt>Costo</dt><dd>${s.costo ? esc(s.costo) : na('No informado en la fuente')}</dd></div>
            <div><dt>Plazo</dt><dd>${s.plazo ? esc(s.plazo) : na('No informado en la fuente')}</dd></div>
            <div><dt>Cómo se hace</dt><dd>${esc(svCanal(s))}</dd></div>
            <div><dt>Lo ofrece</dt><dd>${esc(s.org.nombre)}</dd></div>
          </dl>
          ${s.notas.length ? `<div class="fi-tk"><h3>Tené en cuenta</h3><ul>${s.notas.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div>` : ''}
        </section>
        <section class="box" aria-labelledby="s-r"><h2 id="s-r">Qué te piden</h2>
          ${s.req.length ? `<ul class="bul">${s.req.map(r => `<li>${esc(r)}</li>`).join('')}</ul>` : '<p>No hay requisitos: el acceso es libre.</p>'}
        </section>
        <section class="box" aria-labelledby="s-p"><h2 id="s-p">Cómo se hace</h2>
          <ol class="steps">${s.pasos.map(p => `<li><div><p>${esc(p)}</p></div></li>`).join('')}</ol>
          ${s.contacto ? `<p class="note">Consultas: ${esc(s.contacto)}</p>` : ''}
        </section>
        <section class="box" aria-labelledby="s-f"><h2 id="s-f">Fuentes</h2>
          <ul class="srcs">${s.fuentes.map(f => { const fu = safeUrl(f.url); return `<li>${fu ? `<a href="${esc(fu)}" target="_blank" rel="noopener noreferrer">${esc(new URL(fu).hostname.replace(/^www\./, ''))}${esc(new URL(fu).pathname.length > 1 ? new URL(fu).pathname.replace(/\/$/, '') : '')}</a>` : ''}<small>consultada el ${esc(fdl(f.consultada))}</small></li>`; }).join('')}</ul>
          ${s.norma.length ? `<p class="note">Normativa: ${esc(s.norma.join(' · '))}</p>` : ''}
          ${s.act ? `<p class="note">La ficha oficial se actualizó por última vez el ${esc(s.act)}.</p>` : ''}
        </section>
      </div>
      <aside aria-label="Acciones">
        <div class="box cta-box">
          ${u ? `<a class="btn warm" href="${esc(u)}" target="_blank" rel="noopener noreferrer">Ir al sitio oficial<span class="vh"> (se abre en otra pestaña)</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg></a>` : ''}
          <p>El trámite se hace en el sitio de ${esc(s.org.nombre)}. Este portal no recibe solicitudes.</p>
        </div>
        ${lin ? `<div class="box"><h2 style="font-size:18px">También figura como instrumento</h2><p class="small"><a href="#/apoyo/${encodeURIComponent(lin.id)}">${titEmp(lin)}</a></p></div>` : ''}
        ${rel.length ? `<div class="box"><h2 style="font-size:18px">Instrumentos para el mismo objetivo</h2><ul class="docs">${rel.map(r => `<li><a href="#/apoyo/${encodeURIComponent(r.id)}">${titEmp(r)}</a> <span class="muted small">· ${esc(EST[r.est])} · ${esc(r.inst)}</span></li>`).join('')}</ul></div>` : ''}
      </aside>
    </div>` };
}

/* servicios que ayudan con una línea: primero los que la línea exige (Certificado Pyme, RUPE, VUCE), después por objetivo */
const SV_PRE = [[/certificado pyme/, 'SRV-006'], [/\brupe\b|proveedor del estado/, 'SRV-007'], [/\bvuce\b/, 'SRV-009'], [/bps|dgi|formaliz/, 'SRV-001']];
function svDeLinea(l) {
  const t = norm([...(l.req || []), ...(l.cond || [])].join(' '));
  const pre = SV_PRE.filter(([r]) => r.test(t)).map(([, id]) => SVB[id]).filter(Boolean);
  const per = l.perf || [], sec = l.sector || '';
  const more = SV.filter(s => !pre.includes(s) && s.nec.some(n => (l.nec || []).includes(n)) && (!s.perf || s.perf.some(p => per.includes(p))) && (!s.sec || s.sec.some(x => sec.includes(x))) && !s.solo);
  return [...pre, ...more].slice(0, 3);
}

/* ---------- búsqueda sin IA: palabras, raíces y sinónimos ---------- */
const SYN = { aduana: ['aduan', 'despach', 'export', 'import'], marca: ['marca', 'registr'], contratar: ['contrat', 'emple', 'personal', 'trabaj'], personal: ['contrat', 'emple', 'personal'], formalizar: ['formaliz', 'inscrip', 'unipersonal', 'monotribut', 'sas'], estado: ['estado', 'compras public', 'proveedor'], impuestos: ['impuest', 'tribut', 'fiscal', 'exoner'], invento: ['patent', 'invenc', 'diseno'], origen: ['origen'], clima: ['clima', 'agroclim', 'hidric'] };
const stem = t => t.length > 5 ? t.replace(/(aciones|acion|amientos|amiento|imientos|imiento|ciones|cion|mente|idades|idad|ados|adas|ado|ada|ando|iendo|ores|ora|or|ar|er|ir|es|as|os|s|a|o)$/, '') : t;
function searchToks(q) {
  const n = norm(q), raw = n.split(/[^a-z0-9+]+/).filter(t => t.length >= 3 && !STOP.has(t));
  return [...new Set(raw.flatMap(t => [stem(t), ...(SYN[t] || [])]).filter(t => t.length >= 3))];
}
function svScore(s, it) {
  const F = [[norm(s.tit + ' ' + s.n), 5], [norm(s.org.sigla + ' ' + s.org.nombre + ' ' + s.cat), 3], [norm(s.da), 2], [norm(s.para + ' ' + s.req.join(' ') + ' ' + s.pasos.join(' ')), 1]];
  let sc = 0; it.toks.forEach(t => { const w = F.reduce((m, [h, k]) => h.includes(t) ? Math.max(m, k) : m, 0); sc += w * 6; });
  sc += (it.needs || []).filter(x => s.nec.includes(x)).length * 12;
  return sc;
}

/* ---------- micrográficos animados ----------
   Las imágenes img/m/*.svg se reemplazan por el SVG en línea cuando entran en pantalla, para animarlas
   una sola vez (y otra vez al pasar el mouse). Sin JS o con «reducir movimiento» queda la imagen quieta. */
const MG = {};
const mgIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; mgIO.unobserve(e.target); mgInline(e.target);
}), { threshold: .45 }) : null;
function mgInline(img) {
  const src = img.getAttribute('src');
  (MG[src] = MG[src] || fetch(src).then(r => r.ok ? r.text() : '')).then(t => {
    if (!t || !img.isConnected) return;
    const w = document.createElement('span'); w.className = img.className + ' mg-w'; w.innerHTML = t; w.setAttribute('aria-hidden', 'true');
    img.replaceWith(w);
    const play = () => { w.classList.remove('play'); void w.offsetWidth; w.classList.add('play'); };
    // quieto al entrar; se anima solo al pasar el cursor (o al llegar con el teclado)
    const host = w.closest('a, .lc') || w;
    host.addEventListener('mouseenter', play);
    host.addEventListener('focusin', play);
  }).catch(() => {});
}
function mgScan(root) {
  if (!mgIO || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.querySelectorAll('img[src^="img/m/"]:not([data-mg])').forEach(i => { i.dataset.mg = '1'; mgIO.observe(i); });
}
new MutationObserver(() => mgScan(document.getElementById('app') || document.body)).observe(document.documentElement, { childList: true, subtree: true });

/* ---------- router ---------- */
function parse() {
  const h = location.hash.replace(/^#\/?/, '');
  const [path, qs] = h.split('?');
  return { parts: path.split('/').filter(Boolean).map(decodeURIComponent), q: new URLSearchParams(qs || '') };
}
const vDiagIni = (parts, q) => { q.set('diag', ''); return vInicio(parts, q); };
const VIEWS = { '': vInicio, etapas: vEtapas, diagnostico: vDiagIni, ruta: vRuta, apoyo: vFicha, agenda: vAgenda, instrumento: vInstr, instituciones: vInst, buscar: vBuscar, servicios: vServicios, servicio: vServicio };
const NAVKEY = { '': 'inicio', ruta: 'diagnostico', apoyo: 'buscar', servicio: 'servicios' };
function route() {
  const { parts, q } = parse();
  const key = parts[0] || '';
  const fn = VIEWS[key] || vNoEncontrado;
  const app = $('#app');
  const out = fn(parts, q) || {};
  app.innerHTML = `<div class="view">${out.html || ''}</div>`;
  document.title = (out.title ? out.title + ' · ' : '') + 'Apoyos a empresas · Uruguay Innova';
  const crumbs = [['#/', 'U+I'], ['#/', 'Apoyos a empresas'], ...(out.crumbs || [])];
  $('#crumbs').innerHTML = crumbs.map(([h, t], i) => i === crumbs.length - 1 && i > 1
    ? `<li><span aria-current="page">${esc(t)}</span></li>` : `<li><a href="${esc(h)}">${esc(t)}</a></li>`).join('');
  const nk = NAVKEY[key] ?? key;
  $$('.nav a').forEach(a => { if (a.dataset.nav === nk) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  document.body.classList.toggle('home', key === '');
  if (initChrome.close) initChrome.close();
  if (out.after) out.after(app);
  reveal(app);
  if (!route.first) { window.scrollTo(0, 0); const h1 = app.querySelector('h1'); if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); } }
  route.first = false;
}
route.first = true;

/* ---------- 1. Inicio ---------- */
function monthEvents(y, m) {
  const ev = [];
  DATA.calendario.forEach(c => {
    [['abre', c.desde], ['cierra', c.hasta]].forEach(([k, s]) => {
      const d = D(s); if (d && d.getFullYear() === y && d.getMonth() === m) ev.push({ k, d, c });
    });
  });
  return ev.sort((a, b) => a.d - b.d);
}
function evItem(e, withBtn) {
  const est = e.c.tipo === 'estimada';
  const lid = e.c.lineas[0];
  return `<li class="${withBtn ? 'ag-it' : 'ev'}">
    <div class="ev-d${est ? ' est' : ''}" aria-hidden="true"><b>${e.d.getDate()}</b><span>${MESC[e.d.getMonth()]}</span></div>
    <div>
      <span class="kind ${e.k}">${e.k === 'abre' ? 'Abre' : 'Cierra'}</span> ${est ? estTag : ''}
      <${withBtn ? 'h3' : 'div'}><a href="#/apoyo/${encodeURIComponent(lid)}">${esc(e.c.ins)}</a></${withBtn ? 'h3' : 'div'}>
      <p>${instTag(e.c.inst)} · <span class="vh">${e.k === 'abre' ? 'Abre' : 'Cierra'} el </span>${fdl(e.d)}${est ? ' (estimado según la edición 2026)' : ''}</p>
    </div>
    ${withBtn ? `<div class="ag-act"><button class="btn sec2 sm alert-btn" type="button" data-alert="${esc(e.c.id)}-${e.k}" aria-pressed="false">Avisame</button></div>` : ''}
  </li>`;
}
/* ---------- necesidades: 8 categorías y lector de necesidades ---------- */
const CAT = {
  arrancar: { n: 'Validar una idea', t: 'Arrancar', h: 'Arrancar o validar una idea', d: 'Probá tu idea, formalizate y da los primeros pasos.', nec: ['empezar'] },
  financiar: { n: 'Conseguir financiamiento', t: 'Financiar', h: 'Financiar y escalar', d: 'Préstamos, garantías, fondos e inversión para tener capital y pasar a otra escala.', nec: ['financiar', 'crecer'] },
  innovar: { n: 'Innovar o crear un producto', t: 'Innovar', h: 'Crear o mejorar un producto', d: 'Desarrollá algo nuevo, prototipalo y probalo con clientes.', nec: ['innovar'] },
  tecnologia: { n: 'Incorporar tecnología', t: 'Tecnología', h: 'Incorporar tecnología y equipos', d: 'Comprá maquinaria, digitalizá procesos o sumá software.', nec: ['tecnologia'] },
  gestion: { n: 'Mejorar la gestión o ser más sostenible', t: 'Gestión', h: 'Gestión y sostenibilidad', d: 'Mejorá procesos, costos y calidad, certificá o ahorrá energía con menos impacto ambiental.', nec: ['gestion', 'sostenible'] },
  equipo: { n: 'Capacitar o sumar personas', t: 'Equipo', h: 'Capacitar o sumar personas', d: 'Cursos e idiomas para tu equipo y nuevos puestos.', nec: ['talento'] },
  vender: { n: 'Vender más', t: 'Vender', h: 'Vender y asociarte', d: 'Llegá a más clientes, también al Estado, y trabajá en red o en cadenas de valor.', nec: ['vender', 'redes'] },
  exportar: { n: 'Exportar', t: 'Exportar', h: 'Exportar', d: 'Armá tu plan, andá a ferias y abrí mercados afuera.', nec: ['exportar'] }
};
const CAT_ORD = Object.keys(CAT);
const CAT_ICON = { arrancar: 'empezar', financiar: 'financiar', innovar: 'innovar', tecnologia: 'tecnologia', gestion: 'gestion', equipo: 'talento', vender: 'vender', exportar: 'exportar' };
const MEC_T = [['transferencia no reembolsable', 'Plata que no se devuelve'], ['credito o financiamiento', 'Préstamo'], ['capital o coinversion', 'Inversión en tu empresa'], ['garantia', 'Garantía para que el banco te preste'], ['incentivo fiscal', 'Descuento de impuestos'], ['prestacion directa', 'Asesoría o servicio a bajo costo'], ['acceso a infraestructura', 'Usar laboratorios o equipos'], ['instrumento de demanda', 'Vender al Estado o resolver un desafío'], ['premio', 'Premio'], ['informacion, orientacion', 'Orientación']];
const ACC_T = { 'Convocatoria competitiva': 'Convocatoria', 'Ventanilla permanente': 'Ventanilla permanente', 'Acceso mediante intermediario': 'Por intermediario', 'Acceso automático por cumplimiento de condiciones': 'Automático si cumplís las condiciones', 'Inscripción abierta': 'Inscripción abierta', 'Convenio o asignación institucional': 'Por convenio', 'Invitación o selección dirigida': 'Por invitación' };
const mecTxt = l => { const n = norm(l.mec || ''); const m = MEC_T.find(([k]) => n.includes(k)); return m ? m[1] : (l.mec || ''); };
const catAng = i => -90 + i * 45;
const polar = (r, deg) => { const a = deg * Math.PI / 180; return [500 + r * Math.cos(a), 500 + r * Math.sin(a)]; };
const f1 = n => n.toFixed(1);
const plur = (n, s, p) => `${n} ${n === 1 ? s : p}`;
const instCol = id => { const c = INST[id]?.color; return /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#8a94a6'; };
const sig = id => INST[id]?.sigla || id;
const byCat = c => L.filter(l => l.nec.some(n => CAT[c].nec.includes(n)));
const instsOf = ls => [...new Set(ls.map(l => l.inst))].map(i => [i, ls.filter(l => l.inst === i).length]).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

/* lector de necesidades: filtro rápido. Cada necesidad es una fila con una marca por instrumento.
   Al elegir una, el cabezal amarillo recorre su fila, el número cuenta y al lado aparecen sus instrumentos. */
const INC_T = { 'Fondos no reembolsables': 'fondos', 'Préstamo': 'préstamos', 'Inversión de capital': 'inversión', 'Garantía': 'garantías', 'Beneficio fiscal': 'beneficios fiscales', 'Servicio subsidiado': 'asesoría y servicios', 'Acceso a laboratorios y equipos': 'laboratorios', 'Compra pública': 'compras del Estado', 'Premio': 'premios', 'Orientación': 'orientación' };
const incluye = c => { const n = {}; byCat(c).forEach(l => { const k = INC_T[otorga(l)]; if (k) n[k] = (n[k] || 0) + 1; }); const t = Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]); return t.length > 1 ? t.slice(0, -1).join(', ') + ' y ' + t[t.length - 1] : (t[0] || ''); };
const EST_ORD = { disponible: 0, proximo: 1, cerrado: 2 };
const LX_LIM = 6;
function ruedaHTML() {
  const rows = CAT_ORD.map((c, i) => {
    const ls = byCat(c), hoy = ls.filter(l => l.est === 'disponible').length;
    const ticks = [...ls].sort((a, b) => (EST_ORD[a.est] ?? 3) - (EST_ORD[b.est] ?? 3)).map((l, k) => `<i class="t-${esc(l.est)}" style="--k:${k}"></i>`).join('');
    return `<li role="none" style="--r:${i}"><button type="button" class="lx-o" data-c="${c}" aria-pressed="false" aria-controls="lx-res" tabindex="${i ? -1 : 0}">
      <span class="lx-ic">${icon(CAT_ICON[c])}</span><span class="lx-c" aria-hidden="true"><b>${ls.length}</b>instrumentos</span>
      <span class="lx-t">${esc(CAT[c].n)}</span><span class="lx-d">${esc(CAT[c].d)}${incluye(c) ? `<em>Incluye ${esc(incluye(c))}.</em>` : ''}</span>
      <span class="lx-s" aria-hidden="true">${ticks}</span>
      <span class="vh">: ${plur(ls.length, 'instrumento', 'instrumentos')}, ${hoy} para pedir hoy</span></button></li>`;
  }).join('');
  return `
    <section class="sec rw-sec" aria-labelledby="h-eco" id="rueda">
      <div class="wrap">
        <div class="sec-h center" data-reveal><p class="kick">Instrumentos por objetivo</p><h2 id="h-eco"><span class="g">¿Qué necesita</span> tu empresa?</h2><p class="lede serif">Empezá por lo que querés lograr. Nosotros te decimos quién lo ofrece.</p></div>
        <div class="rw" id="rw">
          <div class="lx" data-reveal>
            <div class="lx-rows-w">
              <ul class="lx-rows" role="toolbar" aria-label="Necesidades" aria-describedby="rw-keys">${rows}</ul>
              <i class="lx-head" aria-hidden="true"></i>
              <svg class="lx-wire" aria-hidden="true"><path pathLength="1"/></svg>
              <p class="lx-leg" aria-hidden="true"><i class="t-disponible"></i>Para pedir hoy <i class="t-proximo"></i>Abre pronto <i class="t-cerrado"></i>Cerrado al corte</p>
            </div>
            <div class="lx-res" id="lx-res" tabindex="-1" aria-live="off"></div>
          </div>
          <p class="vh" id="rw-keys">Flechas para moverte entre necesidades, Enter para ver sus instrumentos.</p>
          <p class="vh" role="status" id="rw-status"></p>
        </div>
      </div>
    </section>`;
}

function ruedaInit(app, q) {
  const root = $('#rw', app); if (!root) return;
  const ob = $$('.lx-o', root), res = $('#lx-res', root), stage = $('.lx', root), rowsW = $('.lx-rows-w', root), head = $('.lx-head', root);
  const S = { c: null, f: 'hoy', all: false };
  const mob = () => matchMedia('(max-width:899px)').matches;
  const st = m => { $('#rw-status', root).textContent = m; };
  const PITCH = 8, MOVE = 200, PER = 14;
  let headA, numT;
  const pitch = b => { const t = $$('.lx-s i', b); return t.length > 1 ? t[1].getBoundingClientRect().left - t[0].getBoundingClientRect().left : PITCH; };
  const endX = (b, n) => { const W = rowsW.getBoundingClientRect(), R = $('.lx-s', b).getBoundingClientRect(); return [R.left - W.left - 4, R.left - W.left + (n - 1) * pitch(b) + 4, R.top - W.top + R.height / 2]; };
  const place = () => { if (!S.c) return; const b = ob.find(x => x.dataset.c === S.c), [, x1, y] = endX(b, byCat(S.c).length); if (headA) headA.cancel(); head.style.transform = `translate(${x1}px,${y}px)`; };
  /* recorrido del cabezal sobre la fila elegida; devuelve cuánto dura el barrido */
  const sweep = (b, n) => {
    const [x0, x1, y] = endX(b, n), dur = Math.min(480, n * PER);
    head.style.opacity = 1;
    b.style.setProperty('--per', (dur / Math.max(1, n)) + 'ms');
    if (RM.matches) { head.style.transform = `translate(${x1}px,${y}px)`; return 0; }
    const m = head.style.transform ? new DOMMatrixReadOnly(getComputedStyle(head).transform) : null;
    const from = m ? `translate(${m.m41}px,${m.m42}px)` : `translate(${x0}px,${y}px)`;
    if (headA) headA.cancel();
    headA = head.animate([{ transform: from }, { transform: `translate(${x0}px,${y}px)`, offset: MOVE / (MOVE + dur), easing: 'linear' }, { transform: `translate(${x1}px,${y}px)` }], { duration: MOVE + dur, easing: 'cubic-bezier(.22,1,.36,1)' });
    head.style.transform = `translate(${x1}px,${y}px)`;
    return dur;
  };
  const tween = (el, to, delay, dur) => {
    cancelAnimationFrame(numT);
    if (RM.matches || !dur) { el.textContent = to; return; }
    const t0 = performance.now() + delay;
    el.textContent = 0;
    const step = t => { const p = Math.max(0, Math.min(1, (t - t0) / dur)); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 2))); if (p < 1) numT = requestAnimationFrame(step); };
    numT = requestAnimationFrame(step);
  };
  const sortHoy = ls => [...ls].sort((a, b) => { const ta = timing(a), tb = timing(b); return (ta.k === 'cierra' ? 0 : 1) - (tb.k === 'cierra' ? 0 : 1) || (ta.d || 0) - (tb.d || 0) || a.ins.localeCompare(b.ins, 'es'); });
  const sortPr = ls => [...ls].sort((a, b) => (timing(a).d || 9e15) - (timing(b).d || 9e15) || a.ins.localeCompare(b.ins, 'es'));
  const intro = () => {
    res.innerHTML = `<div class="lx-intro"><p class="lx-pk">Para empezar</p><h3>Elegí una necesidad</h3><p>${mob() ? 'Abajo' : 'Al lado'} vas a ver qué podés pedir hoy y qué abre pronto: qué ofrece cada instrumento, cómo se llama y qué institución lo da.</p></div>`;
  };
  const render = (count, dur) => {
    const c = S.c, ls = byCat(c), hoy = sortHoy(ls.filter(l => l.est === 'disponible')), pr = sortPr(ls.filter(l => l.est === 'proximo')), ce = ls.filter(l => l.est === 'cerrado');
    if (S.f === 'hoy' && !hoy.length) S.f = pr.length ? 'pronto' : 'todos';
    const list = { hoy, pronto: pr, todos: [...hoy, ...pr, ...ce] }[S.f], shown = S.all ? list : list.slice(0, LX_LIM);
    res.innerHTML = `
      <button type="button" class="lx-back">← Cambiar de necesidad</button>
      <div class="lx-rh"><b class="lx-num">${ls.length}</b><div><p class="lx-u">${ls.length === 1 ? 'instrumento' : 'instrumentos'} para</p><h3 id="lx-h" tabindex="-1">${esc(CAT[c].h)}</h3></div></div>
      <div class="lx-seg" role="group" aria-label="Mostrar">${[['hoy', 'Para pedir hoy', 'Hoy', hoy.length], ['pronto', 'Abre pronto', 'Pronto', pr.length], ['todos', 'Todos', 'Todos', ls.length]].map(([k, t, ts, n]) => `<button type="button" data-f="${k}" aria-pressed="${S.f === k}"${n ? '' : ' disabled'}><span class="sl-l">${t}</span><span class="sl-s" aria-hidden="true">${ts}</span> <span>${n}</span></button>`).join('')}</div>
      <ul class="ofs">${shown.map((l, k) => ofItem(l, k)).join('')}</ul>
      ${list.length > shown.length ? `<button type="button" class="btn sec2 sm lx-all">Ver los ${list.length}</button>` : ''}
      <p class="lx-note">Datos al ${fdl(REF)}. La institución confirma si tu empresa califica.</p>`;
    if (count) tween($('.lx-num', res), ls.length, MOVE, dur);
    $$('[data-f]', res).forEach(b => b.addEventListener('click', () => { S.f = b.dataset.f; S.all = false; render(); enter(0); const x = $(`[data-f="${S.f}"]`, res); if (x) x.focus({ preventScroll: true }); }));
    $('.lx-back', res).addEventListener('click', () => { const b = ob.find(x => x.dataset.c === S.c); $('#rueda', app).scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'start' }); if (b) b.focus({ preventScroll: true }); });
    const all = $('.lx-all', res);
    if (all) all.addEventListener('click', () => { S.all = true; render(); const a = $$('.of-a', res)[LX_LIM]; if (a) a.focus(); });
  };
  /* los instrumentos llegan en cascada justo cuando el cabezal termina de leer */
  const enter = delay => { if (RM.matches) return; res.style.setProperty('--d0', delay + 'ms'); res.classList.remove('enter'); void res.offsetWidth; res.classList.add('enter'); };
  const url = () => { const h = '#/' + (S.c ? '?obj=' + S.c : ''); if (location.hash !== h) history.replaceState(null, '', h); };
  function select(c, opt = {}) {
    const b = ob.find(x => x.dataset.c === c); if (!b) return;
    S.c = c; S.f = 'hoy'; S.all = false;
    ob.forEach(x => { const on = x === b; x.setAttribute('aria-pressed', on); x.classList.toggle('read', on); });
    roving(b);
    const n = byCat(c).length, dur = opt.still ? 0 : sweep(b, n);
    if (opt.still) { head.style.opacity = 1; place(); }
    stage.classList.add('has');
    render(!opt.still, dur); if (!opt.still) enter(MOVE + dur * .6);
    requestAnimationFrame(() => wire(opt.still || RM.matches ? 0 : MOVE + dur));
    const hoy = byCat(c).filter(l => l.est === 'disponible').length;
    st(`${CAT[c].h}: ${plur(n, 'instrumento', 'instrumentos')}, ${hoy} para pedir hoy. La lista está abajo.`);
    url();
    if (!opt.still && res.getBoundingClientRect().top > innerHeight - 160) setTimeout(() => { const y = res.getBoundingClientRect().top + scrollY - 76; window.scrollTo({ top: Math.max(y, 0), behavior: RM.matches ? 'auto' : 'smooth' }); }, RM.matches ? 0 : MOVE + dur + 120);
  }
  const roving = b => { ob.forEach(x => x.tabIndex = -1); if (b) b.tabIndex = 0; };
  ob.forEach((b, i) => {
    b.addEventListener('click', () => select(b.dataset.c));
    b.addEventListener('keydown', e => {
      const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Home: 'h', End: 'e' }[e.key];
      if (k === undefined) return;
      e.preventDefault();
      const j = k === 'h' ? 0 : k === 'e' ? ob.length - 1 : (i + k + ob.length) % ob.length;
      roving(ob[j]); ob[j].focus();
    });
  });
  const wireSvg = $('.lx-wire', root), wireP = $('.lx-wire path', root);
  const wire = (delay = 0) => {
    const b = ob.find(x => x.dataset.c === S.c); if (!b || !wireSvg) return;
    const O = rowsW.getBoundingClientRect(), T = b.getBoundingClientRect(), G = $('.lx-rows', root).getBoundingClientRect(), R = res.getBoundingClientRect();
    const gx = parseFloat(getComputedStyle($('.lx-rows', root)).columnGap) || 14, gy = parseFloat(getComputedStyle($('.lx-rows', root)).rowGap) || 14;
    const X = v => Math.round(v - O.left), Y = v => Math.round(v - O.top);
    const xc = X(T.left + T.width / 2), yb = Y(R.top - 12), ax = X(R.left + 44), ay = Y(R.top) + 2;
    const last = T.bottom > G.bottom - 2;
    let d = `M${xc} ${Y(T.bottom)}`;
    if (!last) { const xg = Math.abs(T.left - R.left - 44) <= Math.abs(T.right - R.left - 44) ? X(T.left - gx / 2) : X(T.right + gx / 2); d += ` V${Y(T.bottom + gy / 2)} H${xg}`; }
    d += ` V${yb} H${ax} V${ay}`;
    wireP.setAttribute('d', d);
    wireSvg.style.setProperty('--wd', delay + 'ms');
    wireSvg.classList.remove('on'); void wireSvg.getBoundingClientRect(); wireSvg.classList.add('on');
  };
  addEventListener('resize', () => { place(); if (S.c) { wireSvg.style.setProperty('--wd', '0ms'); wire(0); } }, { passive: true });
  intro();
  const c0 = q && q.get('obj');
  if (c0 && CAT[c0]) { stage.classList.add('nointro'); select(c0, { still: true }); requestAnimationFrame(() => $('#rueda', app).scrollIntoView({ block: 'start' })); }
}

/* ---------- cabezal de fechas: tarjetas calendarizadas con lo que ofrece cada instrumento ----------
   Una regla de 90 días con el mismo cabezal amarillo del lector; el cabezal sigue al carrusel de tarjetas. */
const CZ_DIAS = 90;
const PERF_W = { emprendimiento: 'emprendimientos', micro: 'micro', pequena: 'pequeñas', mediana: 'medianas', grande: 'grandes', cooperativa: 'cooperativas', artesano: 'artesanos' };
const OFR_T = [['transferencia no reembolsable', 'Plata que no se devuelve'], ['credito o financiamiento', 'Préstamo'], ['capital o coinversion', 'Inversión en tu empresa'], ['garantia', 'Garantía para que el banco te preste'], ['incentivo fiscal', 'Descuento de impuestos'], ['prestacion directa', 'Servicio subsidiado'], ['acceso a infraestructura', 'Usar laboratorios o equipos'], ['instrumento de demanda', 'Vender al Estado'], ['premio', 'Premio'], ['informacion, orientacion', 'Orientación']];
const ofrece = l => { const n = norm(l.mec || ''); const m = OFR_T.find(([k]) => n.includes(k)); return m ? m[1] : (l.mec || 'Instrumento'); };
const yList = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1];
function paraQuienCz(l) {
  const p = Object.keys(PERF_W).filter(k => (l.perf || []).includes(k));
  if (!p.length) return '';
  const emp = p.filter(k => ['micro', 'pequena', 'mediana', 'grande'].includes(k)).map(k => PERF_W[k]);
  const otros = p.filter(k => !['micro', 'pequena', 'mediana', 'grande'].includes(k)).map(k => PERF_W[k]);
  const parts = [...(emp.length === 4 ? ['empresas de cualquier tamaño'] : emp.length ? [yList(emp) + ' empresas'] : []), ...otros];
  const t = yList(parts);
  return t[0].toUpperCase() + t.slice(1);
}
function czEntries() {
  const lim = new Date(REF.getTime() + CZ_DIAS * DAY), out = [], seen = new Set();
  DATA.calendario.forEach(c => {
    if (c.tipo === 'ventanilla') return;
    const ds = D(c.desde), dh = D(c.hasta);
    let k, dd;
    if (ds && ds > REF && ds <= lim) { k = 'abre'; dd = ds; } else if (dh && dh >= REF && dh <= lim) { k = 'cierra'; dd = dh; } else return;
    const l = L.find(x => x.id === (c.lineas || [])[0]); if (!l) return;
    const key = c.ins + k + +dd; if (seen.has(key)) return; seen.add(key);
    out.push({ c, l, k, d: dd, est: c.tipo === 'estimada', day: Math.round((dd - REF) / DAY) });
  });
  return out.sort((a, b) => a.d - b.d || (a.k === 'cierra' ? -1 : 1));
}
function czCard(e, i, n) {
  const l = e.l, para = paraQuienCz(l), req = (l.req || []).filter(Boolean), mas = (e.c.lineas || []).length - 1;
  return `<li class="cz-li" role="none" style="--i:${i}"><article class="cz-c" aria-labelledby="cz-h${i} cz-n${i}">
    <div class="cz-top" style="--ph:url('${e.foto}')"><span class="cz-ph" aria-hidden="true" style="--v:${i % 3}"><i></i><b></b></span><h3 class="of-tt" id="cz-h${i}">${titEmp(l)}</h3></div>
    ${daHTML(l, 'lc-d of-da')}
    ${l.res && !l.tit ? `<p class="of-res">${esc(frase(l))}</p>` : ''}
    <p class="of-top of-st">${estHTML(l, e.c)}</p>
    <dl class="cz-dl">${para ? `<div><dt>Para</dt><dd>${esc(para)}</dd></div>` : ''}${req.length && !l.tit ? `<div><dt>Requisito</dt><dd>${esc(req[0])}${req.length > 1 ? `<small> +${plur(req.length - 1, 'requisito', 'requisitos')}</small>` : ''}</dd></div>` : ''}</dl>
    <div class="cz-ft"><div><p class="cz-n" id="cz-n${i}">${esc(e.c.ins)}${mas > 0 ? `<small> y ${plur(mas, 'línea más', 'líneas más')}</small>` : ''}</p><small class="cz-in">${esc(INST[e.c.inst]?.nombre || sig(e.c.inst))}</small></div>
      <a class="cz-go" href="#/apoyo/${encodeURIComponent(l.id)}" aria-label="Ver la ficha de ${esc(e.c.ins)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></div>
    <p class="vh">Tarjeta ${i + 1} de ${n + (DATA.calendario.some(c => c.tipo === 'ventanilla') ? 1 : 0)}</p>
  </article></li>`;
}
function cabezalHTML() {
  const ev = czEntries(), n = ev.length;
  const vent = DATA.calendario.filter(c => c.tipo === 'ventanilla');
  const months = [];
  for (let k = 0; k <= CZ_DIAS; k++) { const d = new Date(REF.getTime() + k * DAY); if (k === 0 || d.getDate() === 1) months.push([k, k === 0 ? 'Hoy' : MES[d.getMonth()]]); }
  const ticks = Array.from({ length: CZ_DIAS + 1 }, (_, k) => `<i style="--x:${(k / CZ_DIAS * 100).toFixed(3)}%;--k:${k}"></i>`).join('');
  const marks = ev.map((e, i) => `<button type="button" tabindex="-1" class="cz-mk ${e.k}${e.est ? ' est' : ''}" data-i="${i}" style="--x:${(e.day / CZ_DIAS * 100).toFixed(3)}%" aria-hidden="true"></button>`).join('');
  ev.forEach((e, i) => { e.foto = fotoDe(e.l, ev.slice(Math.max(0, i - 2), i).map(x => x.foto)); });
  return `
    <section class="sec alt cz-sec" aria-labelledby="h-mes">
      <div class="wrap">
        <div class="cz-h" data-reveal><div><p class="kick">Convocatorias</p><h2 id="h-mes"><span class="g">Qué abre y qué cierra</span> en los próximos 90 días</h2><p class="lede serif">Qué ofrece cada instrumento, para quién es y qué piden. Las fechas <span class="tag-est">Estimado</span> repiten la ventana del año anterior.</p></div>
          <div class="cz-nav"><button type="button" class="cz-ar" data-d="-1" aria-label="Tarjeta anterior"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button><button type="button" class="cz-ar" data-d="1" aria-label="Tarjeta siguiente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button></div></div>
        ${n ? `<div class="cz" id="cz">
          <div class="cz-strip" aria-hidden="true"><div class="cz-ticks">${ticks}</div>${marks}<i class="cz-head"></i>
            <div class="cz-ms">${months.map(([k, t]) => `<span style="--x:${(k / CZ_DIAS * 100).toFixed(3)}%">${t}</span>`).join('')}</div></div>
          <ul class="cz-track" tabindex="0" role="region" aria-label="Tarjetas de fechas, ${n} en los próximos ${CZ_DIAS} días. Flechas izquierda y derecha para recorrerlas.">${ev.map((e, i) => czCard(e, i, n)).join('')}
            ${vent.length ? `<li class="cz-li cz-vli" role="none"><article class="cz-c cz-vent"><p class="cz-vk">Siempre abiertas</p><h3 class="cz-of">Sin fecha: se piden en cualquier momento</h3><ul>${vent.map(c => `<li><a href="#/apoyo/${encodeURIComponent(c.lineas[0])}">${esc(c.ins)}</a> <small>${esc(sig(c.inst))}</small></li>`).join('')}</ul></article></li>` : ''}</ul>
          <p class="vh" role="status" id="cz-st"></p>
        </div>` : '<p class="muted">No hay fechas en los próximos 90 días.</p>'}
        <div class="center"><a class="btn plus more-link" href="#/agenda">Ver todas las convocatorias</a></div>
      </div>
    </section>`;
}
function cabezalInit(app) {
  const root = $('#cz', app); if (!root) return;
  const track = $('.cz-track', root), strip = $('.cz-strip', root), head = $('.cz-head', root), cards = $$('.cz-li', track), mk = $$('.cz-mk', root);
  const ev = mk.map(m => parseFloat(m.style.getPropertyValue('--x')) / 100);
  let W = 0, pitch = 1, live = false, intro, cur = -1, tgt = 0, tgtT;
  const arrows = $$('.cz-ar', app);
  const arr = i => arrows.forEach(b => b.setAttribute('aria-disabled', +b.dataset.d < 0 ? i <= 0 : i >= cards.length - 1));
  const measure = () => { W = strip.clientWidth; pitch = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : 1; };
  const xAt = f => { const i = Math.max(0, Math.min(ev.length - 1, Math.floor(f))), j = Math.min(ev.length - 1, i + 1), t = Math.max(0, Math.min(1, f - i)); return (ev[i] + (ev[j] - ev[i]) * t) * W; };
  const follow = () => {
    const f = track.scrollLeft / pitch;
    if (live) head.style.transform = `translateX(${xAt(f)}px)`;
    const i = Math.min(ev.length - 1, Math.round(f));
    if (i !== cur) { cur = i; if (tgt == null) arr(i); mk.forEach((m, k) => m.classList.toggle('on', k === i)); cards.forEach((c, k) => c.classList.toggle('on', k === i)); }
  };
  let raf;
  const onScroll = () => { if (intro) { intro.finish(); } cancelAnimationFrame(raf); raf = requestAnimationFrame(follow); };
  const go = i => { i = Math.max(0, Math.min(cards.length - 1, i)); tgt = i; clearTimeout(tgtT); tgtT = setTimeout(() => { tgt = null; }, 700); arr(i); track.scrollTo({ left: cards[i].offsetLeft - cards[0].offsetLeft, behavior: RM.matches ? 'auto' : 'smooth' }); $('#cz-st', root).textContent = `Tarjeta ${i + 1} de ${cards.length}`; };
  const idx = () => tgt ?? Math.round(track.scrollLeft / pitch);
  $$('.cz-ar', app).forEach(b => b.addEventListener('click', () => go(idx() + +b.dataset.d)));
  mk.forEach(m => m.addEventListener('click', () => go(+m.dataset.i)));
  track.addEventListener('scroll', onScroll, { passive: true });
  track.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); go(idx() + k); } else if (e.key === 'Home') { e.preventDefault(); go(0); } else if (e.key === 'End') { e.preventDefault(); go(cards.length - 1); } });
  addEventListener('resize', () => { measure(); follow(); }, { passive: true });
  measure(); arr(0); tgt = null;
  const start = () => {
    root.classList.add('in');
    if (RM.matches) { live = true; follow(); return; }
    intro = head.animate([{ transform: 'translateX(0px)', opacity: 0 }, { transform: 'translateX(0px)', opacity: 1, offset: .25 }, { transform: `translateX(${xAt(0)}px)`, opacity: 1 }], { duration: 1000, delay: 380, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    head.style.transform = `translateX(${xAt(0)}px)`;
    intro.onfinish = () => { intro = null; live = true; follow(); };
    follow();
  };
  if (RM.matches || !('IntersectionObserver' in window)) { start(); return; }
  root.classList.add('pre');
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); root.classList.remove('pre'); start(); } }, { threshold: .35 });
  io.observe(root);
}

/* segundo nivel de cada necesidad: la pregunta y sus opciones salen de los datos de cada instrumento
   (qué instrumento da, para qué sirve y su resumen). Un instrumento puede estar en más de una opción. */
const SUB_Q = { arrancar: '¿Qué necesitás para arrancar?', financiar: '¿Qué querés financiar?', innovar: '¿Qué querés hacer para innovar?', tecnologia: '¿Ya sabés qué tecnología necesitás?', gestion: '¿En qué querés avanzar?', equipo: '¿Qué buscás para tu equipo?', vender: '¿Cómo querés llegar a más clientes?', exportar: '¿Qué necesitás para exportar?' };
const SUB = {
  arrancar: [['mentoria', 'Que me acompañen: incubadora o mentoría', /mentoria|incubac|aceleracion|acompanamiento/], ['asesoria', 'Asesoría técnica para validar la idea', /asistencia tecnica|consultor|diagnostic|asesoramiento|formulacion/], ['fondos', 'Fondos para dar los primeros pasos', /anr para|voucher|subsidio|reembolso/]],
  financiar: [['equipos', 'Comprar equipos, maquinaria o tecnología', /maquinar|equipamiento|bienes|adecuacion tecnolog|transformacion digital|vehiculo/], ['trabajo', 'Capital de trabajo: insumos, stock o sueldos', /capital de trabajo/], ['crecer', 'Un proyecto para crecer o innovar', /crecer y escalar|expansion|escalamiento|innovacion|coinversion|capital emprendedor/], ['ambiente', 'Ahorrar energía o reducir el impacto ambiental', /sostenib|ambiental|eficiencia|circular/], ['garantia', 'Un crédito, pero me falta una garantía', /garantia/], ['mercados', 'Exportar o cumplir un contrato con el Estado', /internacionaliz|export|compras? public/]],
  innovar: [['prototipo', 'Desarrollar o probar un prototipo', /prototipo|piloto|validacion|demostracion|i\+d|desarrollo de solucion/], ['fondos', 'Conseguir fondos para un proyecto de innovación', /anr para|voucher|subsidio|reembolso|garantia/], ['proteger', 'Patentar o licenciar una invención', /patent|propiedad intelectual|licenc/], ['desafio', 'Probar mi solución en un entorno real', /sandbox|desafio/], ['conocimiento', 'Llevar una investigación al mercado', /valorizacion del conocimiento|spin|cientific/]],
  tecnologia: [['diagnostico', 'No, necesito un diagnóstico', /diagnostic|asistencia tecnica|consultor/], ['comprar', 'Sí, quiero comprarla o implementarla', /implementacion|equipamiento|adopcion|anr para|voucher|reembolso|kit/], ['capacitar', 'Sí, y necesito capacitar al equipo para usarla', /capacitac|formacion/]],
  gestion: [['ordenar', 'Ordenar la gestión y los procesos', /gestion y organizacion|mejora de gestion|procesos/], ['certificar', 'Certificar la calidad o conseguir un sello', /certificac|sello|registro/], ['ambiente', 'Ahorrar energía o reducir el impacto ambiental', /sostenib|eficiencia|circular|ambiental|energ/], ['premio', 'Presentarme a un premio o reconocimiento', /premio|reconocimiento/]],
  equipo: [['cursos', 'Cursos y capacitación', /capacitac|formacion|curso/], ['reintegro', 'Recuperar parte de lo que pago en cursos', /voucher|reembolso|reintegr/], ['sumar', 'Contratar o sumar personas', /empleo|puestos|practica laboral/]],
  vender: [['estado', 'Venderle al Estado', /compras? public|margen de preferencia|reserva de mercado|contratos/], ['contactos', 'Conseguir clientes en ferias y rondas de negocios', /mision|feria|ronda|promocion|difusion|showroom|desfile/], ['asociar', 'Asociarme con otras empresas', /redes|alianzas|cadenas de valor|cooperac|encadenamiento/]],
  exportar: [['plan', 'Recién empiezo: armar un plan', /plan y asistencia|diagnostic|mentoria|capacitac|formacion|primeros pasos/], ['ferias', 'Ir a ferias y misiones comerciales', /mision|feria|ronda|agenda/], ['adaptar', 'Adaptar el producto o la comunicación a otro mercado', /traduccion|adaptacion|contenidos/], ['fondos', 'Fondos para exportar', /anr para|voucher|reembolso|cofinanc/]]
};
const subTxt = l => norm([l.res, l.fin, l.lin, l.ins, ...(l.apoyos || []), l.mec].join(' '));
function subsDe(c) {
  const ls = byCat(c), out = (SUB[c] || []).map(([id, t, r]) => ({ id, t, ls: ls.filter(l => r.test(subTxt(l))) })).filter(o => o.ls.length);
  const rest = ls.filter(l => !out.some(o => o.ls.includes(l)));
  if (rest.length) out.push({ id: 'otros', t: 'Otra cosa', ls: rest });
  return out;
}
/* ---------- índice de necesidades ----------
   Lista editorial de las 8 necesidades a la izquierda; a la derecha, qué es, la pregunta de segundo
   nivel y los instrumentos en filas. Sin tarjetas ni adornos: el único «+» marca la necesidad elegida.
   En celular el panel se abre debajo de la necesidad, como acordeón. */
const IX_LIM = 8;
const PLUS_SVG = '<svg viewBox="0 0 14 14" aria-hidden="true"><rect x="5" y="0" width="4" height="14" rx="2"/><rect x="0" y="5" width="14" height="4" rx="2"/><circle cx="7" cy="7" r="1.6"/></svg>';
const EST_VH = { disponible: 'Abierto', proximo: 'Abre pronto', cerrado: 'Cerrado' };
/* diagnóstico básico unido al índice: 1) qué querés lograr 2) la pregunta propia de esa necesidad
   3) cómo te presentás 4) rubro. Los conteos de cada opción ya tienen en cuenta las respuestas anteriores;
   una opción que daría cero queda desactivada. El rubro suma sus instrumentos propios a los generales. */
const DG_EMP = ['micro', 'pequena', 'mediana', 'grande'];
const esArt = l => (l.perf || []).includes('artesano');
const DG_TIPO = [
  ['emprendimiento', 'Un emprendimiento', 'Tenés una idea o recién arrancás.', l => l.perf.includes('emprendimiento')],
  ['empresa', 'Una empresa', 'Ya vendés, de cualquier tamaño.', l => l.perf.some(p => DG_EMP.includes(p))],
  ['cooperativa', 'Una cooperativa', 'Accedés a los instrumentos para empresas y a algunos propios.', l => l.perf.includes('cooperativa') || l.perf.some(p => DG_EMP.includes(p))]
];
const DG_TIPO_C = { emprendimiento: 'Emprendimiento', empresa: 'Empresa', cooperativa: 'Cooperativa' };
const DG_RUBRO = [
  ['gen', 'No, a otro sector', null],
  ['agro', 'Agro y forestal', l => /Agropecuario|Forestal/.test(l.sector || '')],
  ['ind', 'Industria: alimentos, madera, metalmecánica', l => /Alimentos|Metalmec|Forestal maderero|Industria/.test(l.sector || '')],
  ['tic', 'Software y TIC', l => /Software/.test(l.sector || '')],
  ['av', 'Audiovisual y videojuegos', l => /Audiovisual/.test(l.sector || '')],
  ['tur', 'Turismo', l => /Turismo/.test(l.sector || '')],
  ['art', 'Artesanías', esArt],
  ['ed', 'Editorial', l => /Editorial/.test(l.sector || '')]
];
const DG_RUB_C = { agro: 'Agro y forestal', ind: 'Industria', tic: 'Software y TIC', av: 'Audiovisual', tur: 'Turismo', art: 'Artesanías', ed: 'Editorial' };
const esSect = l => !!l.sector || esArt(l);
const dgTipoF = t => (DG_TIPO.find(x => x[0] === t) || [, , , () => true])[3];
const dgSubs = c => subsDe(c);
const dgBase = S => { const ls = byCat(S.c); if (!S.s || S.s === '*') return ls; return dgSubs(S.c).find(o => o.id === S.s)?.ls || ls; };
const dgTipo = (S, t, r) => dgBase(S).filter(l => dgTipoF(t)(l) || (r === 'art' && esArt(l)));
const dgOwn = (S, r) => { const f = DG_RUBRO.find(x => x[0] === r)?.[2]; return f ? dgTipo(S, S.t, r).filter(f) : []; };
const dgGen = S => dgTipo(S, S.t).filter(l => !esSect(l));
function dgRes(S) {
  const own = S.r && S.r !== 'gen' ? dgOwn(S, S.r) : [];
  const gen = dgGen(S).filter(l => !own.includes(l));
  return { own, gen, all: [...own, ...gen] };
}
const dgStep = S => !S.c ? 1 : S.s == null ? 2 : S.t == null ? 3 : S.r == null ? 4 : 5;

/* ---------- ¿Qué necesita tu empresa?: asistente de un paso por vez ----------
   Una tarjeta. Escritorio: a la izquierda el paso, la pregunta y «Tus respuestas» (cada una con «Cambiar»);
   a la derecha las opciones. Al elegir, las otras opciones se apagan, la tarjeta ajusta su alto y entra la
   pregunta siguiente. El paso 4 y el resultado ocupan todo el ancho y muestran tarjetas de instrumentos.
   Con «reducir movimiento» solo hay un fundido. */
function idxHTML() {
  return `
    <section class="sec ix-sec" aria-labelledby="h-eco" id="rueda">
      <div class="wrap">
        <div class="ix-h" data-reveal><h2 id="h-eco"><span class="g">¿Qué necesita</span> tu empresa?</h2><p class="lede serif">Empezá por lo que querés lograr. Con cuatro preguntas cortas te mostramos qué instrumentos te sirven y quién los ofrece.</p></div>
        <div class="ix" id="ix">
          <ol class="ix-bar" aria-hidden="true"><li></li><li></li><li></li><li></li></ol>
          <div class="ix-pan" id="ix-pan"></div>
        </div>
        <p class="vh" role="status" aria-live="polite" id="ix-st"></p>
      </div>
    </section>`;
}
function idxInit(app, q) {
  const root = $('#ix', app); if (!root) return;
  const pan = $('#ix-pan', root);
  const S = { c: null, s: null, t: null, r: null, skipR: false, all: false };
  const E = 'cubic-bezier(.2,.8,.2,1)';
  const st = m => { $('#ix-st', app).textContent = m; };
  const sortL = ls => [...ls].sort((a, b) => (EST_ORD[a.est] ?? 3) - (EST_ORD[b.est] ?? 3) || (timing(a).d || 9e15) - (timing(b).d || 9e15) || a.ins.localeCompare(b.ins, 'es'));
  const fechas = l => estHTML(l).replace(/<span class="es es-[^"]*">[^<]*<\/span>/, '');
  const enter = (nodes, { delay = 0, step = 30, max = 6, dur = 220, y = 8 } = {}) => nodes.forEach((n, i) => {
    n.animate(RM.matches ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }],
      { duration: RM.matches ? 120 : dur, delay: RM.matches ? 0 : delay + Math.min(i, max) * step, easing: E, fill: 'backwards' });
  });
  const crd = (l, own) => `<li class="ix-c"><a href="#/apoyo/${encodeURIComponent(l.id)}">${own ? '<span class="ix-tag">Para tu sector</span>' : ''}<span class="ix-ct">${titEmp(l)}</span>${l.tit ? `<span class="ix-cs">${titular(l)}</span>` : ''}<span class="ix-cf">${fechas(l)}</span><span class="ix-cn">${nameOf(l)} · ${esc(sig(l.inst))}</span><span class="cz-go" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></a></li>`;
  const subLab = () => S.s === '*' ? 'Todas las opciones' : dgSubs(S.c).find(o => o.id === S.s)?.t;
  const ARR = '<svg class="ix-ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  // una opción: fila con contenedor; la cantidad de instrumentos a la derecha; sin instrumentos, al final y apagada
  const opt = (k, v, t, n, help, nTxt, sel) => `<li${n ? '' : ' class="off"'}><button type="button" class="ix-qo${sel ? ' sel' : ''}" data-k="${k}" data-v="${v}"${n ? '' : ' disabled aria-disabled="true"'}${sel ? ' aria-pressed="true"' : ''}>
    <span class="ix-p">${PLUS_SVG}</span><span class="ix-ql"><span class="ix-lt">${esc(t)}</span>${help ? `<small>${esc(help)}</small>` : ''}</span>
    <span class="ix-n">${n ? (nTxt || plur(n, 'instrumento', 'instrumentos')) : 'Sin instrumentos por ahora'}</span>${ARR}</button></li>`;
  const optList = (items, cls = '') => {
    const on = items.filter(x => x[3]), off = items.filter(x => !x[3]);
    return `<ul class="ix-qs ${cls}">${[...on, ...off].map(x => opt(...x)).join('')}</ul>`;
  };
  // las respuestas dadas: cada una vuelve a su pregunta
  const answers = () => {
    const a = [];
    if (S.c) a.push([1, 'Objetivo', CAT[S.c].n]);
    if (S.s != null && dgSubs(S.c).length >= 2) a.push([2, 'Necesidad', S.s === '*' ? 'Todavía no sé' : subLab()]);
    if (S.t != null) a.push([3, 'Cómo te presentás', DG_TIPO_C[S.t]]);
    if (S.r != null && !S.skipR) a.push([4, 'Sector', S.r === 'gen' ? 'Otro sector' : DG_RUB_C[S.r]]);
    return a;
  };
  const ansHTML = inline => {
    const a = answers(); if (!a.length) return '';
    return inline
      ? `<p class="ix-ansl"><span class="ix-gl">Tus respuestas</span> ${a.map(([k, l, t]) => `<button type="button" class="ix-gw" data-k="${k}" aria-label="Cambiar ${esc(l)}: ${esc(t)}">${esc(t)}</button>`).join('<span aria-hidden="true"> · </span>')}</p>`
      : `<div class="ix-ans"><p class="ix-gl">Tus respuestas</p><ul>${a.map(([k, l, t]) => `<li><span class="ix-al">${esc(l)}</span><span class="ix-av">${esc(t)}</span><button type="button" class="ix-gw" data-k="${k}" aria-label="Cambiar ${esc(l)}: ${esc(t)}">Cambiar</button></li>`).join('')}</ul></div>`;
  };
  const prev = k => k === 5 && S.skipR ? 3 : k === 3 && dgSubs(S.c).length < 2 ? 1 : k - 1;
  const side = (k, qt, help, n) => `<div class="ix-side">
      <p class="ix-pn">${k > 4 ? 'Listo' : `Paso ${k} de 4`}${n != null ? `<span> · ${plur(n, 'instrumento posible', 'instrumentos posibles')}</span>` : ''}</p>
      <h3 class="ix-q" id="ix-q" tabindex="-1">${qt}</h3>${help ? `<p class="ix-qh">${help}</p>` : ''}
      ${k === 1 ? '<p class="ix-go">Empezá eligiendo una opción <span aria-hidden="true">→</span></p>' : ansHTML(false)}
      ${k > 1 ? '<button type="button" class="ix-back"><span aria-hidden="true">←</span> Volver</button>' : ''}
    </div>`;
  function html() {
    const k = dgStep(S), c = S.c;
    root.dataset.k = k;
    $$('.ix-bar li', root).forEach((li, i) => { li.className = i + 1 < k ? 'd' : i + 1 === k ? 'c' : ''; });
    if (k === 1) {
      return side(1, '¿Qué querés lograr?', 'Respondé 4 preguntas y te mostramos los instrumentos para tu empresa.') +
        `<div class="ix-stage">${optList(CAT_ORD.map(x => ['c', x, CAT[x].n, byCat(x).length]), 'c2')}</div>`;
    }
    if (k === 2) {
      const subs = dgSubs(c);
      return side(2, esc(SUB_Q[c]), esc(CAT[c].d), byCat(c).length) +
        `<div class="ix-stage">${optList(subs.map(o => ['s', o.id, o.t, o.ls.length, '', '', S.s === o.id]), subs.length > 6 ? 'c2' : 'c2')}
        <button type="button" class="ix-all" data-k="s" data-v="*">No sé todavía, mostrame todo <span aria-hidden="true">→</span></button></div>`;
    }
    if (k === 3) {
      return side(3, '¿Cómo te presentás?', 'Algunos instrumentos son solo para emprendimientos o cooperativas.', dgBase(S).length) +
        `<div class="ix-stage">${optList(DG_TIPO.map(([v, t, help]) => ['t', v, t, dgTipo(S, v).length, help, '', S.t === v]), 'c3')}</div>`;
    }
    // paso 4 y resultado: a todo el ancho, con tarjetas
    let h = `<div class="ix-top"><p class="ix-pn">${k > 4 ? 'Listo' : 'Paso 4 de 4'}</p>${ansHTML(true)}<button type="button" class="ix-back"><span aria-hidden="true">←</span> Volver</button></div>`;
    if (k === 4) {
      const g = dgGen(S).length;
      const rs = DG_RUBRO.slice(1).map(([v, t]) => [v, t, dgOwn(S, v).length]).filter(x => x[2]);
      const pre = sortL(dgTipo(S, S.t)), preV = S.all ? pre : pre.slice(0, IX_LIM);
      h += `<div class="ix-sec4"><h3 class="ix-q" id="ix-q" tabindex="-1">¿Tu actividad es de alguno de estos sectores?</h3><p class="ix-qh">Algunos sectores suman instrumentos propios. Si no, estos ya te sirven.</p>
        <ul class="ix-sl">${rs.map(([v, t, n]) => `<li><button type="button" class="ix-qo ix-sx" data-k="r" data-v="${v}">${esc(t)} <span>+${n}</span></button></li>`).join('')}<li><button type="button" class="ix-qo ix-sx" data-k="r" data-v="gen">No, es de otro sector <span>${g}</span></button></li></ul></div>
        <div class="ix-res"><p class="ix-sh">${plur(pre.length, 'instrumento te sirve', 'instrumentos te sirven')} <span>con lo que respondiste</span></p><ul class="ix-cards">${preV.map(l => crd(l, false)).join('')}</ul>${pre.length > preV.length ? `<button type="button" class="ix-more">Ver ${plur(pre.length - preV.length, 'instrumento más', 'instrumentos más')}</button>` : ''}</div>`;
      return h;
    }
    const R = dgRes(S), hoy = sortL(R.all.filter(l => l.est === 'disponible'));
    const rest = sortL(R.all.filter(l => !hoy.includes(l))), shown = S.all ? rest : rest.slice(0, IX_LIM);
    h += `<div class="ix-res"><h3 class="ix-q ix-rh" id="ix-q" tabindex="-1">${R.all.length ? `Encontramos <b>${plur(R.all.length, 'instrumento', 'instrumentos')}</b> para tu empresa` : 'No encontramos instrumentos para esta combinación'}${R.own.length ? `<small> · ${R.own.length} ${R.own.length === 1 ? 'es' : 'son'} para tu sector</small>` : ''}</h3>
      ${hoy.length ? `<p class="ix-sh">Para pedir hoy <span>${hoy.length}</span></p><ul class="ix-cards">${hoy.map(l => crd(l, R.own.includes(l))).join('')}</ul>` : ''}
      ${rest.length ? `<p class="ix-sh">Abren pronto o están cerrados por ahora <span>${rest.length}</span></p><ul class="ix-cards">${shown.map(l => crd(l, R.own.includes(l))).join('')}</ul>` : ''}
      ${rest.length > shown.length ? `<button type="button" class="ix-more">Ver ${plur(rest.length - shown.length, 'instrumento más', 'instrumentos más')}</button>` : ''}
      <p class="ix-end"><button type="button" class="ix-cp">Copiar enlace a este resultado</button><button type="button" class="ix-gw ix-reset" data-k="1">Empezar de nuevo</button></p></div>`;
    return h;
  }
  let pend, hAnim;
  // dibuja el paso; el alto de la tarjeta acompaña el cambio (se mide antes y después, y vuelve a «auto»)
  function draw(how = 'enter', dir = 1) {
    clearTimeout(pend);
    pan.getAnimations({ subtree: true }).forEach(a => a.cancel());
    hAnim?.cancel();
    const h0 = pan.offsetHeight;
    pan.innerHTML = html();
    root.classList.toggle('wide', dgStep(S) >= 4);
    const k = dgStep(S);
    if (how !== 'still') {
      const h1 = pan.offsetHeight;
      if (!RM.matches && h0 && h0 !== h1) {
        hAnim = pan.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 280, easing: E });
        pan.style.overflow = 'hidden'; hAnim.finished.then(() => { pan.style.overflow = ''; }, () => { pan.style.overflow = ''; });
      }
      const y = 8 * dir;
      enter($$('.ix-pn,.ix-q,.ix-qh,.ix-go,.ix-ans,.ix-ansl,.ix-back', pan), { dur: 220, step: 20, max: 4, y });
      enter($$('.ix-qs li,.ix-sl li', pan), { delay: 90, step: 30, max: 6, y });
      enter($$('.ix-all', pan), { delay: 260, y });
      enter($$('.ix-cards .ix-c', pan), { delay: 160, step: 40, max: 4, dur: 260, y: 12 * dir });
    }
    wire();
    if (how === 'enter') {
      $('#ix-q', pan)?.focus({ preventScroll: true });
      const r = root.getBoundingClientRect();
      if (r.top < 64 || r.top > innerHeight * .6) root.scrollIntoView({ block: 'start', behavior: RM.matches ? 'auto' : 'smooth' });
    }
    url();
  }
  function wire() {
    $$('.ix-qo:not(:disabled),.ix-all', pan).forEach(b => b.addEventListener('click', () => choose(b)));
    $$('.ix-gw', pan).forEach(b => b.addEventListener('click', () => back(+b.dataset.k)));
    $('.ix-back', pan)?.addEventListener('click', () => back(prev(dgStep(S))));
    $('.ix-more', pan)?.addEventListener('click', () => { const n = $$('.ix-c a', pan).length; S.all = true; draw('still'); $$('.ix-c a', pan)[n]?.focus(); });
    $('.ix-cp', pan)?.addEventListener('click', () => { const u = location.href; (navigator.clipboard?.writeText(u) || Promise.reject()).then(() => toast('Copiamos el enlace a este resultado.'), () => toast('Copiá el enlace desde la barra del navegador.')); });
  }
  // el estado cambia al instante; la animación lo acompaña: la elegida se marca, las otras se apagan y entra la siguiente
  function choose(b) {
    const k = b.dataset.k, v = b.dataset.v;
    if (k === 'c') { S.c = v; S.s = dgSubs(v).length < 2 ? '*' : null; S.t = null; S.r = null; }
    else {
      S[k] = v;
      if (k === 's') { S.t = null; S.r = null; }
      if (k === 't') { S.r = null; }
    }
    S.all = false; S.skipR = false;
    if (S.t != null && S.r == null && DG_RUBRO.slice(1).every(([r]) => !dgOwn(S, r).length)) { S.r = 'gen'; S.skipR = true; }
    const s = dgStep(S);
    st(s === 5 ? `Encontramos ${plur(dgRes(S).all.length, 'instrumento', 'instrumentos')}.` : `Paso ${s} de 4.`);
    if (RM.matches) { draw('enter'); return; }
    b.classList.add('sel');
    $$('.ix-qs li,.ix-sl li,.ix-all', pan).forEach(x => { if (!x.contains(b)) x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, delay: 60, easing: 'ease-out', fill: 'forwards' }); });
    clearTimeout(pend); pend = setTimeout(() => draw('enter'), 300);
  }
  function back(k) {
    if (k <= 1) { S.c = null; S.s = null; S.t = null; S.r = null; }
    if (k === 2) { S.s = null; S.t = null; S.r = null; }
    if (k === 3) { S.t = null; S.r = null; }
    if (k === 4) { S.r = null; }
    S.skipR = false; S.all = false;
    if (S.t != null && S.r == null && DG_RUBRO.slice(1).every(([r]) => !dgOwn(S, r).length)) { S.t = null; }
    st(`Paso ${dgStep(S)} de 4.`);
    draw('enter', -1);
  }
  function url() {
    if (!S.c) { if (/^#\/\?n=/.test(location.hash)) history.replaceState(null, '', '#/'); return; }
    const p = new URLSearchParams({ n: S.c });
    if (S.s != null) p.set('s', S.s); if (S.t != null) p.set('t', S.t); if (S.r != null && !S.skipR) p.set('r', S.r);
    const h = '#/?' + p.toString().replace(/%2A/g, '*'); if (location.hash !== h) history.replaceState(null, '', h);
  }
  // enlace directo: #/?n=financiar&s=equipos&t=empresa&r=tur (también acepta ?obj= de antes)
  const c0 = q && (q.get('n') || q.get('obj'));
  const go = () => requestAnimationFrame(() => $('#rueda', app).scrollIntoView({ block: 'start' }));
  if (c0 && CAT[c0]) {
    S.c = c0; if (dgSubs(c0).length < 2) S.s = '*';
    const s0 = q.get('s'), t0 = q.get('t'), r0 = q.get('r');
    if (s0 && (s0 === '*' || dgSubs(c0).some(o => o.id === s0))) {
      S.s = s0;
      if (t0 && DG_TIPO.some(x => x[0] === t0)) {
        S.t = t0;
        if (DG_RUBRO.slice(1).every(([r]) => !dgOwn(S, r).length)) { S.r = 'gen'; S.skipR = true; }
        else if (r0 && DG_RUBRO.some(x => x[0] === r0)) S.r = r0;
      }
    }
    draw('still'); go();
  } else {
    draw('still');
    if (q && q.get('diag') != null) go();
  }
}

function vInicio(parts, q) {
  const y = REF.getFullYear(), m = REF.getMonth();
  const ny = m === 11 ? y + 1 : y, nm = (m + 1) % 12;
  const evA = monthEvents(y, m), evB = monthEvents(ny, nm);
  const saved = store.get('ui-ruta', null);
  const goals = HOME_GOALS.map((id, i) => {
    const n = L.filter(l => l.nec.includes(id)).length, a = L.filter(l => l.nec.includes(id) && l.est === 'disponible').length;
    return `<li data-reveal style="--d:${i}"><a class="goal" href="#/buscar?nec=${id}">${icon(id)}<b>${esc(NEED[id])}</b><small>${a} abiertas de ${n} líneas</small></a></li>`;
  }).join('');
  const ex = ['crédito para comprar una máquina', 'capacitar a mi equipo', 'empezar a exportar'];
  const in90 = DATA.calendario.reduce((n, c) => n + [c.desde, c.hasta].filter(s => { const d = D(s); return d && d >= REF && (d - REF) / DAY <= 90; }).length, 0);
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const mcol = (evs, mm, yy, i) => `<div class="mcol" data-reveal style="--d:${i}"><h3><b>${cap(MES[mm])}</b>&nbsp;${yy}<span class="pill s-cerrado">${evs.length} ${evs.length === 1 ? 'fecha' : 'fechas'}</span></h3>
    ${evs.length ? `<ul class="evs">${evs.map(e => evItem(e)).join('')}</ul>` : '<p class="muted">No hay fechas publicadas para ese mes.</p>'}</div>`;
  return {
    html: `
    
    <section class="hero" aria-labelledby="h-ini">
      <div class="hero-ph">
        <img src="img/u-industria.webp" alt="" width="1600" height="1000" fetchpriority="high">
        <div class="hero-in">
          <p class="crumb"><span>Uruguay Innova</span><span aria-hidden="true">/</span><span>Apoyos a empresas</span></p>
          <h1 id="h-ini" class="warm"><span class="g">Encontrá los instrumentos</span> para hacer crecer tu empresa</h1>
          <form class="ask" id="ask-h" role="search" style="margin-top:26px">
            <label for="q-h">Buscá por lo que querés lograr</label>
            <div class="ask-in"><input id="q-h" type="search" placeholder="Ej.: exportar, contratar personal, proteger mi marca" autocomplete="off"><button class="btn">Buscar</button></div>
            <p class="hint">Busca en ${L.length} instrumentos y ${SV.length} servicios de apoyo.</p>
          </form>
          <div class="hero-cta"><a class="btn ghost plus" href="#/agenda">Ver convocatorias abiertas</a></div>
          ${saved ? `<div class="resume"><span>Tenés una ruta de instrumentos guardada en este navegador.</span><a class="btn sm sec2" href="${esc(saved)}">Retomar mi ruta</a></div>` : ''}
        </div>
      </div>
    </section>
    <div class="float">
      <aside class="fcard" aria-labelledby="h-fc" data-reveal>
        <div class="thumb"><img src="img/u-robotica.webp" alt="" loading="lazy" width="400" height="400"></div>
        <div style="display:grid;gap:12px">
          <h2 id="h-fc"><span class="g">Encontrá tu instrumento</span> en cuatro preguntas</h2>
          <p>Contanos qué querés lograr, cómo te presentás y a qué sector pertenecés. Te mostramos qué podés pedir hoy y quién lo ofrece.</p>
          <ol class="steps5"><li>Objetivo</li><li>Necesidad</li><li>Cómo te presentás</li><li>Sector</li></ol>
          <div><a class="btn plus" href="#/diagnostico">Empezar</a></div>
        </div>
      </aside>
    </div>

    <div class="wrap ib-home"><div class="ib-root" data-v="home"></div></div>

    ${idxHTML()}

    ${cabezalHTML()}

    ${SV.length ? `<section class="wrap sv-home" aria-labelledby="h-svh" data-reveal>
      <div class="sv-home-t"><p class="sc-k">Además de los instrumentos</p><h2 id="h-svh"><span class="g">Servicios de apoyo</span> abiertos todo el año</h2>
        <p>Trámites, certificados, información de mercados y asesoramiento que pedís cuando los necesitás, sin esperar un llamado. Por ejemplo: Certificado Pyme, VUCE, TU Exporta, registro de marcas o Vía Trabajo.</p>
        <a class="btn sec2" href="#/servicios">Ver los ${SV.length} servicios de apoyo</a></div>
      <ul class="sv-home-c">${['SRV-006', 'SRV-009', 'SRV-018', 'SRV-035'].map(k => { const s = SVB[k]; return s ? `<li><a href="#/servicios?cat=${encodeURIComponent(s.cat)}"><img src="img/m/${k}.svg" alt="" width="400" height="170" loading="lazy"><b>${esc(SV_CAT_T[s.cat])}</b></a></li>` : ''; }).join('')}</ul>
    </section>` : ''}
`,
    after(app) {
      $$('[data-ex]', app).forEach(b => b.addEventListener('click', () => { location.hash = '#/buscar?q=' + encodeURIComponent(b.dataset.ex); }));
      $('#ask-h', app).addEventListener('submit', e => { e.preventDefault(); const v = $('#q-h', app).value.trim(); location.hash = '#/buscar' + (v ? '?q=' + encodeURIComponent(v) : ''); });
      idxInit(app, q);
      cabezalInit(app);
    }
  };
}

/* ---------- 2. Diagnóstico ---------- */
const diag = { step: 0, a: { o: [], t: '', coop: false, art: false, e: '', s: '', p: '' } };
function vDiag(parts, q) {
  if (q.get('nuevo') === '1' || NEED[q.get('o')]) { diag.step = 0; diag.a = { o: NEED[q.get('o')] ? [q.get('o')] : [], t: '', coop: false, art: false, e: '', s: '', p: '' }; }
  return { title: 'Diagnóstico', crumbs: [['#/diagnostico', 'Diagnóstico']], html: `
    ${phead(`<p class="kick">Diagnóstico guiado</p><h1 id="h-dg"><span class="g">Armemos</span> tu ruta de instrumentos</h1>
      <p class="lede">Cinco preguntas cortas. No pedimos datos personales y tus respuestas quedan solo en esta página.</p>`)}<div class="wrap">
      <form class="wiz" id="wiz" novalidate></form>
    </div>`, after: () => drawStep() };
}
function optList(name, type, items, sel, cls = '') {
  return `<div class="opts ${cls}">${items.map(it => {
    const id = `${name}-${it.id}`; const on = type === 'checkbox' ? sel.includes(it.id) : sel === it.id;
    return `<div class="opt"><input type="${type}" id="${id}" name="${name}" value="${esc(it.id)}"${on ? ' checked' : ''}><label for="${id}">${it.ic ? icon(it.ic) : ''}<span>${esc(it.t)}${it.d ? `<small>${esc(it.d)}</small>` : ''}</span></label></div>`;
  }).join('')}</div>`;
}
function drawStep() {
  const f = $('#wiz'); if (!f) return;
  const a = diag.a, i = diag.step, N = 5;
  const Q = [
    { h: '¿Qué querés lograr?', help: 'Elegí hasta tres objetivos.', body: optList('o', 'checkbox', DATA.necesidades.map(n => ({ id: n.id, t: n.titulo, ic: n.id })), a.o, 'two') },
    { h: '¿De qué tamaño es tu empresa?', help: 'Contá a las personas que trabajan de forma estable. Los rangos son orientativos: cada institución usa su propia definición.', body: optList('t', 'radio', SIZES, a.t) +
      `<div class="extra"><p class="fl">Además (opcional)</p><label class="check"><input type="checkbox" name="coop"${a.coop ? ' checked' : ''}> Somos una cooperativa</label><label class="check"><input type="checkbox" name="art"${a.art ? ' checked' : ''}> Soy artesana o artesano</label></div>` },
    { h: '¿En qué etapa está?', help: 'Elegí la que mejor la describa hoy.', body: optList('e', 'radio', STAGES, a.e) },
    { h: '¿En qué sector trabaja?', help: 'Algunos instrumentos son solo para ciertos sectores. Si no está el tuyo, elegí «Otro sector».', body: `<div class="field"><label for="s">Sector</label><select id="s" name="s"><option value="">Elegí un sector</option>${SECTORS.map(s => `<option${a.s === s ? ' selected' : ''}>${esc(s)}</option>`).join('')}<option value="otro"${a.s === 'otro' ? ' selected' : ''}>Otro sector (comercio, servicios u otro)</option></select></div>` },
    { h: '¿Ya tenés un proyecto?', help: 'Las convocatorias competitivas piden un proyecto formulado; otras arrancan con un diagnóstico.', body: optList('p', 'radio', PROJ, a.p) }
  ][i];
  f.innerHTML = `
    <div class="prog"><span>Paso ${i + 1} de ${N}</span><div class="bar" role="progressbar" aria-label="Avance del diagnóstico" aria-valuemin="1" aria-valuemax="${N}" aria-valuenow="${i + 1}"><i style="transform:scaleX(${(i + 1) / N})"></i></div></div>
    <div class="q step-anim"><fieldset><legend id="q-h" tabindex="-1">${esc(Q.h)}</legend><p class="help">${esc(Q.help)}</p>${Q.body}</fieldset></div>
    <p class="wiz-err" id="wiz-err" role="alert" hidden></p>
    <div class="wiz-nav">
      <button type="button" class="btn sec2" id="w-back"${i === 0 ? ' disabled' : ''}>← Anterior</button>
      <button type="submit" class="btn${i === N - 1 ? ' warm plus' : ''}">${i === N - 1 ? 'Ver mi ruta de instrumentos' : 'Siguiente →'}</button>
    </div>`;
  const err = msg => { const e = $('#wiz-err'); e.textContent = msg; e.hidden = !msg; };
  if (i === 0) f.addEventListener('change', limit3);
  f.onsubmit = ev => {
    ev.preventDefault();
    const fd = new FormData(f);
    if (i === 0) { a.o = fd.getAll('o'); if (!a.o.length) return err('Elegí al menos un objetivo.'); }
    if (i === 1) { a.t = fd.get('t') || ''; a.coop = !!fd.get('coop'); a.art = !!fd.get('art'); if (!a.t) return err('Elegí el tamaño de tu empresa.'); }
    if (i === 2) { a.e = fd.get('e') || ''; if (!a.e) return err('Elegí una etapa.'); }
    if (i === 3) { a.s = fd.get('s') || ''; if (!a.s) return err('Elegí un sector, o «Otro sector».'); }
    if (i === 4) { a.p = fd.get('p') || ''; if (!a.p) return err('Elegí una opción.'); location.hash = '#/ruta?' + answersQS(a); return; }
    diag.step++; drawStep(); $('#q-h').focus();
  };
  $('#w-back').onclick = () => { if (diag.step > 0) { diag.step--; drawStep(); $('#q-h').focus(); } };
}
function limit3(e) {
  if (e.target.name !== 'o') return;
  const on = $$('input[name=o]:checked');
  if (on.length > 3) { e.target.checked = false; toast('Podés elegir hasta tres objetivos.'); }
}
const answersQS = a => new URLSearchParams({ o: a.o.join(','), t: a.t, e: a.e, s: a.s, p: a.p, ...(a.coop ? { c: '1' } : {}), ...(a.art ? { a: '1' } : {}) }).toString();
function readAnswers(q) {
  return { o: (q.get('o') || '').split(',').filter(x => NEED[x]), t: q.get('t') || '', e: q.get('e') || '', s: q.get('s') || '', p: q.get('p') || '', coop: q.get('c') === '1', art: q.get('a') === '1' };
}

/* ---------- 3. Tu ruta de instrumentos ---------- */
function match(l, a) {
  const p = l.perf || [];
  const fitsSize = p.includes(a.t) || (a.coop && p.includes('cooperativa')) || (a.art && p.includes('artesano'));
  if (!fitsSize) return null;
  if (l.sector && a.s && a.s !== 'otro' && !norm(l.sector).includes(norm(a.s))) return null;
  if (l.sector && a.s === 'otro') return null;
  const hits = a.o.filter(o => l.nec.includes(o));
  if (!hits.length) return null;
  let score = hits.length * 40; const why = [];
  why.push('Sirve para ' + hits.map(h => NEED[h].toLowerCase()).join(' y '));
  if (l.sector && a.s && a.s !== 'otro') { score += 15; why.push('Es específico para tu sector: ' + a.s); }
  const st = STAGES.find(s => s.id === a.e); const ls = lineStage(l);
  if (st && ls) {
    if (st.m.some(m => ls.startsWith(m))) { score += 12; if (st.m[0] && ls.startsWith(st.m[0])) why.push('Pensado para tu etapa: ' + st.t.toLowerCase()); }
    else score -= 20;
  }
  if (a.coop && p.includes('cooperativa') && !p.includes(a.t)) why.push('Incluye a cooperativas');
  else if (a.coop && p.includes('cooperativa')) { score += 5; why.push('También admite cooperativas'); }
  else why.push('Admite ' + sizeTxt(p));
  if (a.p === 'si' && l.acc === 'Convocatoria competitiva') { score += 10; why.push('Ya tenés proyecto: es una convocatoria competitiva'); }
  if (a.p !== 'si' && (l.tipos || []).includes('asesoria')) { score += 10; why.push('Incluye asesoría para ordenar o formular'); }
  if (a.p === 'no' && l.acc === 'Convocatoria competitiva') score -= 8;
  if (l.acc === 'Ventanilla permanente' && l.est === 'disponible') { score += 6; why.push('Ventanilla permanente: podés presentarte cuando quieras'); }
  if (l.est === 'disponible') score += 8;
  return { l, score, why: why.slice(0, 4) };
}
const GROUPS = [
  ['ahora', 'Podés postular ahora', 'Abiertas al corte o con ventanilla permanente.'],
  ['pronto', 'Abre pronto', 'Abren en los próximos cuatro meses o dependen de un evento. Prepará la postulación con tiempo.'],
  ['despues', 'Para más adelante', 'Cerradas al corte. Si la fecha es estimada, repite la ventana de 2026.']
];
function filtersHTML(list, f, opts = {}) {
  const insts = [...new Set(list.map(x => x.l.inst))].sort();
  return `<form class="filters" id="filters" aria-label="Filtrar instrumentos">
    <fieldset><legend>Tipo de instrumento</legend><div class="chips">${Object.entries(TIPO).map(([k, t]) => `<button type="button" class="chip" data-tipo="${k}" aria-pressed="${f.tipo.includes(k)}">${esc(t)}</button>`).join('')}</div></fieldset>
    <div><label class="fl" for="f-inst">Institución</label><select id="f-inst"><option value="">Todas</option>${insts.map(i => `<option${f.inst === i ? ' selected' : ''}>${esc(i)}</option>`).join('')}</select></div>
    <div>${opts.estado ? `<label class="fl" for="f-est">Estado</label><select id="f-est"><option value="">Todos</option>${GROUPS.map(g => `<option value="${g[0]}"${f.est === g[0] ? ' selected' : ''}>${esc(g[1])}</option>`).join('')}</select>` : ''}
      <label class="check"><input type="checkbox" id="f-tope"${f.tope ? ' checked' : ''}> Solo con tope informado</label></div>
  </form>`;
}
function applyF(list, f) {
  return list.filter(x => (!f.tipo.length || (x.l.tipos || []).some(t => f.tipo.includes(t))) && (!f.inst || x.l.inst === f.inst) && (!f.tope || x.l.max) && (!f.est || group(x.l) === f.est));
}
function bindFilters(root, f, redraw) {
  $$('[data-tipo]', root).forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.tipo; f.tipo = f.tipo.includes(k) ? f.tipo.filter(x => x !== k) : [...f.tipo, k];
    b.setAttribute('aria-pressed', f.tipo.includes(k)); redraw();
  }));
  $('#f-inst', root).addEventListener('change', e => { f.inst = e.target.value; redraw(); });
  $('#f-tope', root).addEventListener('change', e => { f.tope = e.target.checked; redraw(); });
  const fe = $('#f-est', root); if (fe) fe.addEventListener('change', e => { f.est = e.target.value; redraw(); });
}
function groupsHTML(list, limit) {
  return GROUPS.map(([k, t, d]) => {
    const g = list.filter(x => group(x.l) === k);
    const shown = limit[k] ? g : g.slice(0, 6);
    return `<section class="group" aria-labelledby="g-${k}">
      <div class="group-h"><h2 id="g-${k}">${t}</h2><span class="n">${g.length} ${g.length === 1 ? 'instrumento' : 'instrumentos'}</span><p>${d}</p></div>
      ${g.length ? `<ul class="cards">${shown.map((x, k) => card(x.l, x.why, k)).join('')}</ul>` : '<p class="empty">No hay instrumentos en este grupo con tus respuestas y filtros.</p>'}
      ${g.length > shown.length ? `<button class="btn sec2 more" type="button" data-more="${k}">Ver ${g.length - shown.length} más</button>` : ''}
    </section>`;
  }).join('');
}
function vRuta(parts, q) {
  const a = readAnswers(q);
  if (!a.o.length || !a.t) return { title: 'Tu ruta de instrumentos', crumbs: [['#/ruta', 'Tu ruta de instrumentos']], html: `${phead(`<h1><span class="g">Tu ruta</span> de instrumentos</h1>`)}<div class="wrap"><div class="empty">Todavía no respondiste el diagnóstico. <a href="#/diagnostico?nuevo=1">Empezalo acá</a>.</div></div>` };
  Object.assign(diag.a, a); diag.step = 0;
  const all = L.map(l => match(l, a)).filter(Boolean).sort((x, y) => y.score - x.score || (timing(x.l).d || 9e15) - (timing(y.l).d || 9e15));
  const f = { tipo: [], inst: '', tope: false, est: '' }; const limit = {};
  const st = STAGES.find(s => s.id === a.e), sz = SIZES.find(s => s.id === a.t), pr = PROJ.find(s => s.id === a.p);
  const ans = [...a.o.map(o => NEED[o]), sz && sz.t, a.coop && 'Cooperativa', a.art && 'Artesana/o', st && st.t, a.s === 'otro' ? 'Otro sector' : a.s, pr && ('Proyecto: ' + pr.t.toLowerCase())].filter(Boolean);
  const counts = GROUPS.map(([k]) => all.filter(x => group(x.l) === k).length);
  return { title: 'Tu ruta de instrumentos', crumbs: [['#/diagnostico', 'Diagnóstico'], ['#/ruta', 'Tu ruta de instrumentos']], html: `
    ${phead(`
        <p class="kick">Resultado del diagnóstico</p>
        <h1><span class="g">Tu ruta</span> de instrumentos</h1>
        <p class="lede">Encontramos <b>${all.length}</b> instrumentos que coinciden con tus respuestas: <b>${counts[0]}</b> para postular ahora, <b>${counts[1]}</b> que abren pronto y <b>${counts[2]}</b> para más adelante. Están ordenados por coincidencia.</p>
        <ul class="answers" aria-label="Tus respuestas">${ans.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="toolbar">
          <a class="btn sec2 sm" href="#/diagnostico">Editar respuestas</a>
          <button class="btn sec2 sm" type="button" id="save"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg>Guardar ruta</button>
          <button class="btn sec2 sm" type="button" id="share"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/></svg>Compartir</button>
        </div>
        <div class="share-out" id="share-out" hidden><label class="vh" for="share-url">Enlace a tu ruta</label><input id="share-url" readonly></div>
        <p class="note">La coincidencia es orientativa: cruza tus respuestas con el público objetivo de cada línea. La institución decide si tu empresa califica.</p>
      `)}<div class="wrap">
      <div class="route-wrap">
        ${filtersHTML(all, f)}
        <div id="groups" aria-live="polite">${groupsHTML(all, limit)}</div>
      </div>
      <div id="sv-cmp">${svBlock(svFor(a), { h: 'Servicios de apoyo que pueden servirle a tu empresa', d: 'Elegidos según tus respuestas. No son convocatorias: los pedís cuando los necesitás y en general son gratuitos. Varios te preparan para pedir los instrumentos de arriba.', href: '#/servicios?' + qsAns(a) })}</div>
    </div>`,
  after(app) {
    const redraw = () => { $('#groups', app).innerHTML = groupsHTML(applyF(all, f), limit); };
    bindFilters(app, f, redraw);
    $('#groups', app).addEventListener('click', e => { const b = e.target.closest('[data-more]'); if (b) { limit[b.dataset.more] = true; redraw(); } });
    $('#save', app).addEventListener('click', () => { store.set('ui-ruta', location.hash); toast('Guardamos tu ruta en este navegador (simulado: no hay cuenta ni servidor).'); });
    $('#share', app).addEventListener('click', async () => {
      const url = location.href; const box = $('#share-out', app); const inp = $('#share-url', app);
      inp.value = url; box.hidden = false;
      try { await navigator.clipboard.writeText(url); toast('Copiamos el enlace a tu ruta. Quien lo abra ve los mismos resultados.'); }
      catch { inp.focus(); inp.select(); toast('Copiá el enlace del campo de texto para compartir tu ruta.'); }
    });
  } };
}

/* ---------- Buscar (lenguaje natural por coincidencia) ---------- */
function interpret(q) {
  const n = norm(q);
  const needs = Object.entries(KW).filter(([, ks]) => ks.some(k => n.includes(k))).map(([id]) => id);
  return { needs, toks: searchToks(q) };
}
function vBuscar(parts, q) {
  const text = q.get('q') || '', nec = q.get('nec') || '', inst0 = q.get('inst') || '';
  const it = text ? interpret(text) : { needs: [], toks: [] };
  if (nec && NEED[nec] && !it.needs.includes(nec)) it.needs.push(nec);
  let list = L.map(l => {
    const hay = norm([l.ins, l.lin, l.tit, l.res, l.inst, l.sector, l.mec, l.fin, l.acc, ...(l.apoyos || [])].join(' '));
    const nh = it.needs.filter(x => l.nec.includes(x));
    const th = it.toks.filter(t => hay.includes(t));
    let score = nh.length * 30 + th.length * 6 + (l.est === 'disponible' ? 3 : 0);
    const why = [];
    if (nh.length) why.push('Sirve para ' + nh.map(h => NEED[h].toLowerCase()).join(' y '));
    if (th.length) why.push('Menciona: ' + th.slice(0, 3).join(', '));
    if (!it.needs.length && !it.toks.length) score = 1;
    return { l, score: (nh.length || th.length || score === 1) ? score : 0, why };
  }).filter(x => x.score > 0).sort((a, b) => b.score - a.score);
  const f = { tipo: [], inst: inst0, tope: false, est: '' }; const limit = { ahora: true, pronto: true, despues: true };
  const draw = () => {
    const r = applyF(list, f);
    return r.length ? `<p class="muted small">${r.length} ${r.length === 1 ? 'instrumento encontrado' : 'instrumentos encontrados'}${f.est ? '' : ', primero los que mejor coinciden'}.</p>${fullCards(r.slice(0, 60).map(x => x.l))}` : `<p class="empty">No encontramos instrumentos con esas palabras. Probá con otras, elegí un objetivo o <a href="#/diagnostico?nuevo=1">hacé el diagnóstico</a>.${svs.length ? ' Abajo hay servicios de apoyo que coinciden con tu búsqueda.' : ''}</p>`;
  };
  const svs = (it.needs.length || it.toks.length) ? SV.map(s => ({ s, sc: svScore(s, it) })).filter(x => x.sc > 0).sort((a, b) => b.sc - a.sc).map(x => x.s) : [];
  const svo = { h: 'Servicios de apoyo relacionados con tu búsqueda' };
  return { title: 'Buscar instrumentos', crumbs: [['#/buscar', 'Buscar instrumentos']], html: `
    ${phead(`
        <p class="kick">Buscador</p><h1><span class="g">Buscar</span> instrumentos</h1>
        <form class="ask" id="ask2" role="search" style="margin-top:16px">
          <label for="q2">Contanos qué necesita tu empresa</label>
          <div class="ask-in"><input id="q2" type="search" value="${esc(text)}" placeholder="Ej.: certificar calidad para vender al Estado" autocomplete="off"><button class="btn">Buscar</button></div>
        </form>
        <div class="ib-root ib-sm" data-v="buscar"></div>
        ${it.needs.length ? `<p class="small" style="margin-top:12px">Entendimos que buscás: ${it.needs.map(n => `<b>${esc(NEED[n])}</b>`).join(', ')}.</p>` : ''}
        <div class="chips" style="margin-top:12px" aria-label="Filtrar por objetivo">${DATA.necesidades.map(n => `<a class="chip" href="#/buscar?nec=${n.id}" aria-pressed="${n.id === nec}">${esc(n.titulo)}</a>`).join('')}</div>
        ${(it.needs.length || it.toks.length) ? `<p class="small sr-n" style="margin-top:14px"><b>${plur(list.length, 'instrumento', 'instrumentos')}</b> y <b>${plur(svs.length, 'servicio de apoyo', 'servicios de apoyo')}</b> coinciden.${svs.length ? ' <button class="lnk" type="button" id="go-sv">Ir a los servicios</button>' : ''}</p>` : ''}
        <p class="note">El buscador encuentra palabras, raíces y sinónimos frecuentes en las fichas de instrumentos y de servicios. No usa inteligencia artificial: probá con lo que querés lograr («contratar», «exportar», «proteger mi marca»).</p>
      `)}<div class="wrap">
      <div class="route-wrap">${filtersHTML(list, f, { estado: true })}<div id="res" aria-live="polite">${draw()}</div></div>
      <div id="sv-cmp">${svBlock(svs, svo)}</div>
    </div>`,
  after(app) {
    $('#ask2', app).addEventListener('submit', e => { e.preventDefault(); const v = $('#q2', app).value.trim(); scanThen(e.currentTarget, () => { location.hash = '#/buscar' + (v ? '?q=' + encodeURIComponent(v) : ''); }); });
    bindFilters(app, f, () => { $('#res', app).innerHTML = draw(); });
    svBlockInit($('#sv-cmp', app), svs, svo);
    const g = $('#go-sv', app); if (g) g.addEventListener('click', () => { const t = $('#sv-cmp', app); t.scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth' }); const h = $('h2', t); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); });
    void limit;
  } };
}

/* ---------- 4. Ficha ---------- */
function steps(l) {
  const bases = safeUrl(l.post?.bases), ficha = safeUrl(l.post?.ficha);
  const s = [];
  s.push(['Leé las bases', bases ? 'Las bases oficiales fijan requisitos, gastos que se cubren y criterios de evaluación.' : 'Revisá la página oficial: ahí están los requisitos y las condiciones.']);
  s.push(['Revisá si calificás', 'Usá la lista «¿Califico?» de esta página. Si te queda una duda, consultá a la institución.']);
  if (l.acc === 'Acceso mediante intermediario') s.push(['Elegí un intermediario', l.ent?.length ? 'La solicitud se tramita a través de: ' + l.ent.join(', ') + '.' : 'La solicitud se tramita a través de una entidad adherida.']);
  else if (l.acc === 'Convocatoria competitiva') s.push(['Formulá el proyecto', 'Definí objetivos, actividades, presupuesto y plazo. Si hay contrapartida, prevé cómo la vas a cubrir.']);
  else s.push(['Prepará la información de tu empresa', 'Tené a mano los datos y documentos que piden las bases.']);
  s.push(['Presentá la solicitud', l.acc === 'Ventanilla permanente' ? 'Es ventanilla permanente: podés presentarte en cualquier momento por el canal oficial.' : l.acc === 'Acceso automático por cumplimiento de condiciones' ? 'El beneficio se aplica al cumplir las condiciones; confirmá el trámite en la web oficial.' : 'Hacelo dentro del plazo y por el canal que indica la institución.']);
  return s;
}
function checklist(l) {
  const items = [];
  const p = l.perf || [];
  /* lo automático (tamaño, etapa, sector) solo si ningún requisito ya lo dice: no repetir ni anidar */
  const rq = norm((l.req || []).join(' '));
  const SZ = { micro: 'micro', pequena: 'pequeña', mediana: 'mediana' }, sz = Object.keys(SZ).filter(x => p.includes(x)).map(x => SZ[x]);
  const quien = [sz.length && !p.includes('grande') ? `una ${sz.length > 1 ? sz.slice(0, -1).join(', ') + ' o ' + sz[sz.length - 1] : sz[0]} empresa` : '', p.includes('emprendimiento') ? 'un emprendimiento' : '', p.includes('cooperativa') ? 'una cooperativa' : '', p.includes('artesano') ? 'artesano o taller artesanal' : ''].filter(Boolean);
  if (quien.length && !/mipyme|micro|pequen|median|pyme|cooperativ|startup|emprend|ventas|socia|investigador/.test(rq)) items.push(['Ser ' + (quien.length > 1 ? quien.slice(0, -1).join(', ') + ' o ' + quien[quien.length - 1] : quien[0]), 'Tamaño']);
  /* la etapa «en operación» no distingue a nadie: solo se muestra si es idea, crecimiento o exportación */
  const st = /Etapa:\s*([^·(]+)/.exec(l.pub || ''), ETQ = [[/idea|puesta en marcha|preincub/i, 'Estar empezando: idea o puesta en marcha'], [/escalamiento/i, 'Estar en etapa de crecimiento'], [/export/i, 'Exportar o querer exportar']];
  const stq = st && ETQ.find(([r]) => r.test(st[1]));
  if (stq && !(/^Estar empezando/.test(stq[1]) && p.includes('emprendimiento')) && !/anos|meses|actividad|antiguedad|emprend|startup|extranjer|exterior/.test(rq)) items.push([stq[1], 'Etapa']);
  const secs = (l.sector || '').split(/;|\s+O\s+/).map(x => x.trim()).filter(Boolean);
  if (secs.length && !secs.some(x => rq.includes(norm(x).slice(0, 5)))) items.push(['Trabajar en ' + (secs.length > 1 ? secs.slice(0, -1).join(', ') + ' o ' + secs[secs.length - 1] : secs[0]).toLowerCase().replace(/tic/, 'TIC'), 'Sector']);
  (l.req || []).forEach(r => items.push([r, 'Requisito']));
  return items;
}
function vFicha(parts, q) {
  const l = BY[parts[1]];
  if (l && q && q.get('ir') === 'solicitar') setTimeout(() => { const h = document.getElementById('f-st'); if (h) { h.scrollIntoView({ block: 'start', behavior: RM.matches ? 'auto' : 'smooth' }); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } }, 120);
  if (!l) return vNoEncontrado();
  const t = timing(l), I = INST[l.inst] || {};
  const ficha = safeUrl(l.post?.ficha), bases = safeUrl(l.post?.bases), contacto = safeUrl(l.post?.contacto);
  const ck = checklist(l);
  const na = s => `<span class="na">${esc(s)}</span>`;
  const cubre = [...(l.apoyos || [])];
  const rel = L.filter(x => x.id !== l.id && x.est === 'disponible' && x.nec.some(n => l.nec.includes(n))).slice(0, 3);
  const lastSrc = (l.fuentes || []).map(f => f.consultada).filter(Boolean).sort().pop();
  return { title: l.ins, crumbs: linesOf(l.iid).length > 1 ? [['#/instrumento/' + encodeURIComponent(l.iid), l.ins], ['#/apoyo/' + l.id, l.lin]] : [['#/apoyo/' + l.id, l.ins]], html: `
    ${pheadFoto(fotoDe(l), `<p class="kick">Ficha del instrumento · ${esc(I.nombre || l.inst)}</p>
      <h1><span class="g">${esc(l.ins)}</span></h1>
      <p class="of-tt fi-tt">${titEmp(l)}</p>${titSub(l, 'p')}
      <p class="lede serif">${esc(frase(l))}</p>
      <div class="row of-top">${estHTML(l)}</div>
      ${linesOf(l.iid).length > 1 ? `<p class="fi-prog">Es una de las ${linesOf(l.iid).length} líneas de ${esc(l.ins)}. <a href="#/instrumento/${encodeURIComponent(l.iid)}">Ver el programa completo</a></p>` : ''}`)}
    <div class="wrap fi-g">
      <div>
        <section class="box" aria-labelledby="f-res"><h2 id="f-res">Datos clave</h2>${l.res && norm(frase(l)).length + 3 < norm(l.res).length ? `<p class="plain">${esc(l.res)}</p>` : ''}
          
          <dl class="keys">
            <div style="grid-column:1/-1"><dt>Qué te da</dt><dd>${l.da ? esc(l.da) : titular(l)}</dd></div>
            <div><dt>Tope</dt><dd>${l.max ? esc(l.max) : na('No informado en la fuente')}</dd></div>
            <div><dt>Estado</dt><dd>${esc(EST[l.est])} · ${esc(t.txt)} ${t.est ? estTag : ''}</dd></div>
            <div><dt>Qué cubre</dt><dd>${cubre.length ? `<ul>${cubre.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : na('No informado')}${(l.montos || []).length ? `<ul class="small muted" style="margin-top:4px">${l.montos.map(m => `<li>${esc(m.t)}${m.c ? ' · ' + esc(m.c) : ''}</li>`).join('')}</ul>` : ''}</dd></div>
            <div><dt>Contrapartida</dt><dd>${l.contra ? esc(l.contra) : na('No informada en la fuente')}</dd></div>
            <div><dt>Plazo de ejecución</dt><dd>${l.plazo ? esc(l.plazo) : na('No informado en la fuente')}</dd></div>
            <div><dt>Cómo se pide</dt><dd>${esc(accTxt(l))}</dd></div>
            <div style="grid-column:1/-1"><dt>Para quién</dt><dd>${esc(paraQuien(l))}</dd></div>
          </dl>
          ${t.est ? `<p class="note">Fecha estimada: ${esc(t.nota || 'repite la ventana de la edición anterior')}</p>` : ''}
          ${l.vig ? `<p class="note">Vigencia: ${esc(l.vig)}</p>` : ''}
          ${(l.cond || []).length || l.nota ? `<div class="fi-tk"><h3>Tené en cuenta</h3><ul>${[l.nota ? notaTxt(l.nota) : '', ...(l.cond || [])].filter(Boolean).map(c => `<li>${esc(c)}</li>`).join('')}</ul></div>` : ''}
        </section>

        <section class="box" aria-labelledby="f-ck"><h2 id="f-ck">¿Califico?</h2>
          <p class="muted small">Marcá lo que se cumple en tu empresa. Es una autoevaluación orientativa: la institución decide.</p>
          ${ck.length ? `<ul class="chk" id="chk">${ck.map(([txt, k], i) => `<li><label for="ck${i}"><input type="checkbox" id="ck${i}"><span>${esc(txt)}<small>${esc(k)}</small></span></label></li>`).join('')}</ul>
          <p class="verdict" id="verdict" role="status" aria-live="polite">Marcaste 0 de ${ck.length}.</p>` : '<p class="empty">La fuente no detalla requisitos. Consultalos en las bases oficiales.</p>'}
        </section>

        <section class="box" aria-labelledby="f-st"><h2 id="f-st">Cómo solicitar</h2>
          <ol class="steps">${steps(l).map(([h, p]) => `<li><div><b>${esc(h)}</b><p>${esc(p)}</p></div></li>`).join('')}</ol>
          <p class="note">Pasos orientativos según la modalidad de acceso («${esc(l.acc)}»). El procedimiento vigente es el que publica ${esc(l.inst)}.</p>
          ${(l.comp || []).length ? `<h3 style="margin:16px 0 6px">Compromisos si te lo otorgan</h3><ul class="bul">${l.comp.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}
          ${(l.serv || []).length ? `<h3 style="margin:16px 0 6px">Servicios incluidos</h3><ul class="bul">${l.serv.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}
          ${(l.ent || []).length ? `<h3 style="margin:16px 0 6px">Entidades que participan</h3><p>${esc(l.ent.join(', '))}</p>` : ''}
        </section>

        <section class="box" aria-labelledby="f-doc"><h2 id="f-doc">Documentos</h2>
          <ul class="docs">
            ${bases ? `<li><a href="${esc(bases)}" target="_blank" rel="noopener noreferrer">Bases o reglamento oficial<span class="vh"> (se abre en otra pestaña)</span></a></li>` : ''}
            ${ficha ? `<li><a href="${esc(ficha)}" target="_blank" rel="noopener noreferrer">Página oficial del instrumento<span class="vh"> (se abre en otra pestaña)</span></a></li>` : ''}
            ${contacto ? `<li><a href="${esc(contacto)}" target="_blank" rel="noopener noreferrer">Contacto de la institución<span class="vh"> (se abre en otra pestaña)</span></a></li>` : ''}
          </ul>
          <p class="note">La lista de documentos que hay que presentar está en las bases. El catálogo todavía no la tiene estructurada (pendiente de carga).</p>
        </section>

        <section class="box" aria-labelledby="f-src"><h2 id="f-src">Fuentes</h2>
          <ul class="srcs">${(l.fuentes || []).map(f => { const u = safeUrl(f.url); return `<li>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(f.titulo)}</a>` : esc(f.titulo)}<small>${esc(f.id)} · consultada el ${esc(fdl(f.consultada))}</small></li>`; }).join('') || '<li class="muted">Sin fuentes registradas.</li>'}</ul>
          <p class="note">Información verificada el <b>${esc(fdl(lastSrc || DATA.meta.corte))}</b>. Antes de postular, confirmá fechas y condiciones en la web oficial.</p>
        </section>
      </div>

      <aside aria-label="Acciones">
        <div class="box cta-box">
          ${ficha ? `<a class="btn warm" href="${esc(ficha)}" target="_blank" rel="noopener noreferrer">Ir a la web oficial de ${esc(l.inst)}<span class="vh"> (se abre en otra pestaña)</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg></a>` : ''}
          <p>La postulación se hace en el sitio de ${esc(I.nombre || l.inst)}. Este portal no recibe solicitudes.</p>
        </div>
        ${(sv => sv.length ? `<div class="box sv-side"><p class="sc-k">Servicios de apoyo</p><h2 style="font-size:18px">Te pueden ayudar con este instrumento</h2><ul class="docs">${sv.map(x => `<li><a href="#/servicio/${encodeURIComponent(x.id)}">${esc(x.tit)}</a> <span class="muted small">· ${esc(x.n)} · ${esc(svCosto(x))}</span></li>`).join('')}</ul></div>` : '')(svDeLinea(l))}
        ${rel.length ? `<div class="box"><h2 style="font-size:18px">También abiertos para este objetivo</h2><ul class="docs">${rel.map(r => `<li><a href="#/apoyo/${encodeURIComponent(r.id)}">${esc(r.ins)}</a> <span class="muted small">· ${esc(r.inst)}</span></li>`).join('')}</ul></div>` : ''}
      </aside>
    </div>`,
  after(app) {
    const box = $('#chk', app); if (!box) return;
    const v = $('#verdict', app);
    box.addEventListener('change', () => {
      const all = $$('input', box), n = all.filter(i => i.checked).length;
      v.className = 'verdict' + (n === all.length ? ' ok' : '');
      v.textContent = n === all.length ? `Marcaste ${n} de ${n}. Parece que calificás: revisá las bases y postulá en la web oficial.` : `Marcaste ${n} de ${all.length}. ${n ? 'Revisá los puntos sin marcar antes de postular.' : ''}`;
    });
  } };
}

/* ---------- 5. Agenda ---------- */
const DIA = 864e5;
const dDays = d => Math.round((d - REF) / DIA);
const cuanto = n => n <= 0 ? 'hoy' : n === 1 ? 'mañana' : n < 14 ? `en ${n} días` : n < 60 ? `en ${Math.round(n / 7)} semanas` : `en ${Math.round(n / 30)} meses`;
const gcal = (t, d) => { const f = x => `${x.getFullYear()}${String(x.getMonth() + 1).padStart(2, '0')}${String(x.getDate()).padStart(2, '0')}`; const e = new Date(d.getTime() + DIA);
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(t)}&dates=${f(d)}/${f(e)}`; };
function vAgenda(parts, q) {
  const f = { inst: q.get('inst') || '', nec: q.get('nec') || '' };
  let lane = q.get('ver') === 'cerrados' ? 'c' : 'a';
  const alerts = new Set(store.get('ui-avisos', []));
  const insts = [...new Set(L.map(l => l.inst))].sort();
  const pass = l => (!f.inst || l.inst === f.inst) && (!f.nec || (l.nec || []).includes(f.nec));
  const groups = () => {
    const g = { cp: [], ab: [], perm: [], ap: [], ad: [], sin: [] };
    L.filter(pass).forEach(l => { const s = estado(l); const it = { l, s };
      if (s.k === 'abierto') { if (s.z) { it.n = dDays(s.z); (it.n <= 60 ? g.cp : g.ab).push(it); } else g.perm.push(it); }
      else if (s.k === 'pronto') { it.n = dDays(s.a); (it.n <= 90 ? g.ap : g.ad).push(it); }
      else g.sin.push(it); });
    ['cp', 'ab', 'ap', 'ad'].forEach(k => g[k].sort((a, b) => a.n - b.n || a.l.ins.localeCompare(b.l.ins, 'es')));
    g.perm.sort((a, b) => a.l.ins.localeCompare(b.l.ins, 'es')); g.sin.sort((a, b) => a.l.ins.localeCompare(b.l.ins, 'es'));
    return g;
  };
  /* fila: la fecha clave manda (cuándo cierra si está abierto, cuándo abre si está cerrado) */
  const row = (it, mode) => { const { l, s, n } = it; const d = mode === 'cierra' ? s.z : s.a; const urg = mode === 'cierra' && n <= 21;
    const alertK = `${l.id}-abre`;
    return `<li class="ag-r${urg ? ' urg' : ''}" data-l="${esc(l.id)}">
      <div class="ag-k" aria-hidden="true"><b>${n <= 0 ? 'Hoy' : n}</b><span>${n <= 0 ? '' : n === 1 ? 'día' : 'días'}</span></div>
      <div class="ag-b"><h3><a href="#/apoyo/${encodeURIComponent(l.id)}">${titEmp(l)}</a></h3>
        ${daHTML(l)}
        ${mode === 'cierra' && l.nota ? `<p class="lc-n">${esc(notaTxt(l.nota))}</p>` : ''}
        <p class="ag-m">${esc(norm(l.lin).includes(norm(l.ins)) ? l.lin : l.ins + ' · ' + l.lin)} · lo ofrece ${esc(orgsTxt(l))}</p>
        <p class="lc-a">${lcAct(l)}</p></div>
      <div class="ag-w"><p class="ag-when"><b>${mode === 'cierra' ? 'Cierra' : 'Abre'} ${cuanto(n)}</b><span>${fdl(d)}${s.est ? ' ' + estTag : ''}</span></p>
        <p class="ag-act">${mode === 'abre' ? `<button class="ag-al" type="button" data-alert="${esc(alertK)}" aria-pressed="false">Avisame</button>` : ''}<a class="ag-gc" href="${esc(gcal((mode === 'cierra' ? 'Cierra: ' : 'Abre: ') + l.ins, d))}" target="_blank" rel="noopener noreferrer">Agendar<span class="vh"> en Google Calendar (se abre en otra pestaña)</span></a></p></div>
    </li>`; };
  const mini = it => `<li><a href="#/apoyo/${encodeURIComponent(it.l.id)}"><b>${titEmp(it.l)}</b><span>${esc(it.l.lin)} · ${esc(it.l.ins)} · ${esc(it.l.inst)}</span><em class="mini-e">${esc(estFrase(it.l).t)}</em></a></li>`;
  const miniL = its => `<ul class="ag-mini">${its.map((it, i) => mini(it).replace('<li>', i >= 8 ? '<li class="ag-x" hidden>' : '<li>')).join('')}</ul>${its.length > 8 ? `<button class="ag-more" type="button" aria-expanded="false">Ver los ${its.length}</button>` : ''}`;
  const block = (cls, h, sub, items, body) => items.length ? `<section class="ag-g ${cls}"><header><h2>${h}<span class="ag-c">${items.length}</span></h2>${sub ? `<p>${sub}</p>` : ''}</header>${body}</section>` : '';
  const byMonth = items => { const by = {}; items.forEach(it => { const k = it.s.a.getFullYear() * 12 + it.s.a.getMonth(); (by[k] = by[k] || []).push(it); });
    return Object.entries(by).map(([k, v]) => `<h3 class="ag-mo">${MES[k % 12]} ${Math.floor(k / 12)}</h3><ul class="ag-mini ag-md">${v.map(it => `<li><a href="#/apoyo/${encodeURIComponent(it.l.id)}"><em>${it.s.a.getDate()} ${MESC[it.s.a.getMonth()]}${it.s.est ? ' · estimado' : ''}</em><b>${titEmp(it.l)}</b><span>${esc(it.l.lin)} · ${esc(it.l.ins)} · ${esc(it.l.inst)}</span></a></li>`).join('')}</ul>`).join(''); };
  const laneA = g => block('ag-hot', 'Cierran pronto', 'Tenés menos de dos meses para presentarte.', g.cp, `<ul class="ag-l">${g.cp.map(it => row(it, 'cierra')).join('')}</ul>`)
    + block('', 'Abiertos con más tiempo', 'Cierran dentro de más de dos meses.', g.ab, `<ul class="ag-l">${g.ab.map(it => row(it, 'cierra')).join('')}</ul>`)
    + block('ag-perm', 'Abiertos sin fecha de cierre', 'Ventanilla permanente o cierre no publicado: se pueden pedir cuando lo necesites.', g.perm, miniL(g.perm))
    || '<p class="empty">No hay instrumentos abiertos con esos filtros.</p>';
  const laneC = g => block('ag-hot ag-soon', 'Abren pronto', 'Abren en los próximos tres meses: es el momento de preparar la postulación.', g.ap, `<ul class="ag-l">${g.ap.map(it => row(it, 'abre')).join('')}</ul>`)
    + block('', 'Más adelante en el año', 'Fechas estimadas a partir de la edición anterior, salvo que digan lo contrario.', g.ad, byMonth(g.ad))
    + block('ag-perm', 'Sin nueva fecha anunciada', 'Cerrados y sin apertura prevista por ahora.', g.sin, miniL(g.sin))
    || '<p class="empty">No hay instrumentos cerrados con esos filtros.</p>';
  /* línea de tiempo: seis meses desde la fecha de corte */
  const T0 = REF, T1 = new Date(REF.getFullYear(), REF.getMonth() + 6, REF.getDate()), SPAN = T1 - T0;
  const pct = d => Math.max(0, Math.min(100, (d - T0) / SPAN * 100));
  const tline = () => {
    const ws = DATA.calendario.filter(c => c.tipo !== 'ventanilla' && c.lineas.some(id => BY[id] && pass(BY[id])))
      .map(c => ({ c, a: c.desde ? D(c.desde) : T0, z: c.hasta ? D(c.hasta) : null }))
      .filter(w => w.a < T1 && (!w.z || w.z >= T0)).sort((x, y) => x.a - y.a || (x.z || T1) - (y.z || T1));
    if (!ws.length) return '';
    const months = []; for (let m = new Date(T0.getFullYear(), T0.getMonth() + 1, 1); m < T1; m = new Date(m.getFullYear(), m.getMonth() + 1, 1)) months.push(m);
    return `<section class="ag-tl" aria-labelledby="ag-tl-h"><header><h2 id="ag-tl-h">Los próximos seis meses</h2>
      <p class="ag-tl-lg"><span><i class="o"></i>Abierto</span><span><i class="p"></i>Abre más adelante</span><span><i class="e"></i>Fecha estimada</span></p></header>
      <div class="ag-tl-sc"><div class="ag-tl-in">
        <div class="ag-tl-ax" aria-hidden="true">${months.map(m => `<span style="left:${pct(m)}%">${MESC[m.getMonth()]}${m.getMonth() === 0 ? ' ' + m.getFullYear() : ''}</span>`).join('')}</div>
        <ol class="ag-tl-rows">${ws.map((w, i) => { const open = w.a <= T0; const l0 = pct(w.a), r0 = w.z ? pct(w.z) : 100;
          const lid = w.c.lineas.find(id => BY[id]); const when = `${open ? 'Abierto' : 'Abre el ' + fdl(w.a)}${w.z ? `, cierra el ${fdl(w.z)}` : ', sin fecha de cierre'}`;
          return `<li style="--i:${i}"><a href="#/apoyo/${encodeURIComponent(lid)}" data-l="${esc(lid)}" class="ag-bar ${open ? 'o' : 'p'}${w.c.tipo === 'estimada' ? ' e' : ''}${w.z ? '' : ' nz'}${(r0 - l0) * 6.4 < w.c.ins.length * 7 + 16 ? (l0 > 60 ? ' sh lft' : ' sh') : ''}" style="--l:${l0}%;--w:${Math.max(r0 - l0, 1.2)}%"><span class="ag-bl">${esc(w.c.ins)}</span><span class="vh">: ${when}</span></a></li>`; }).join('')}</ol>
        <span class="ag-hoy" aria-hidden="true"><b>Hoy</b></span>
      </div></div></section>`; };
  const counts = g => ({ a: g.cp.length + g.ab.length + g.perm.length, cp: g.cp.length, c: g.ap.length + g.ad.length + g.sin.length, ap: g.ap.length });
  const sum = n => `
    <button type="button" role="tab" id="ag-ta" aria-controls="ag-lane" aria-selected="${lane === 'a'}" data-lane="a"><span class="ag-sk">Abiertos</span><b data-n="${n.a}">${n.a}</b><span class="ag-sh"><i class="r"></i><b>${n.cp}</b> cierran pronto</span></button>
    <button type="button" role="tab" id="ag-tc" aria-controls="ag-lane" aria-selected="${lane === 'c'}" data-lane="c"><span class="ag-sk">Cerrados</span><b data-n="${n.c}">${n.c}</b><span class="ag-sh"><i class="g"></i><b>${n.ap}</b> abren pronto</span></button>
    <span class="ag-ind" aria-hidden="true"></span>`;
  const g0 = groups();
  return { title: 'Convocatorias', crumbs: [['#/agenda', 'Convocatorias']], html: `
    ${phead(`<p class="kick">Convocatorias</p><h1>Qué podés pedir hoy <span class="g">y qué se viene</span></h1>
        <p class="lede">Primero, lo que está abierto y cierra pronto. Después, lo que está cerrado y abre en los próximos meses. Datos al ${fdl(REF)}.</p>
        <div class="ib-root ib-sm" data-v="agenda"></div>`)}
    <div class="wrap ag2">
      <div class="ag-sum" role="tablist" aria-label="Estado de los instrumentos" data-lane="${lane}">${sum(counts(g0))}</div>
      <form class="ag-f" id="agf" aria-label="Filtrar la agenda">
        <label><span>Objetivo</span><select id="a-nec"><option value="">Todos</option>${DATA.necesidades.map(n => `<option value="${n.id}"${f.nec === n.id ? ' selected' : ''}>${esc(n.titulo)}</option>`).join('')}</select></label>
        <label><span>Institución</span><select id="a-inst"><option value="">Todas</option>${insts.map(i => `<option${f.inst === i ? ' selected' : ''}>${esc(i)}</option>`).join('')}</select></label>
      </form>
      <div id="ag-lane" class="ag-lane" role="tabpanel" aria-labelledby="${lane === 'a' ? 'ag-ta' : 'ag-tc'}" tabindex="-1">${lane === 'a' ? laneA(g0) : laneC(g0)}</div>
      <div id="ag-tlw">${tline()}</div>
      <p class="small muted ag-nota">«Avisame» es una simulación: no envía correos ni guarda datos fuera de este navegador. «Agendar» abre Google Calendar con la fecha cargada. Las fechas estimadas repiten la ventana de 2026 y no están confirmadas.</p>
    </div>`,
  after(app) {
    const reduce = RM.matches;
    const box = $('.ag-sum', app), panel = $('#ag-lane', app);
    const paint = () => $$('[data-alert]', app).forEach(b => { const on = alerts.has(b.dataset.alert); b.setAttribute('aria-pressed', on); b.textContent = on ? '✓ Te avisamos' : 'Avisame'; });
    const url = () => { const p = new URLSearchParams(); if (lane === 'c') p.set('ver', 'cerrados'); if (f.nec) p.set('nec', f.nec); if (f.inst) p.set('inst', f.inst); history.replaceState(null, '', '#/agenda' + (p.toString() ? '?' + p : '')); };
    const swap = (html, dir) => { if (reduce) { panel.innerHTML = html; paint(); return; }
      panel.classList.add('out', ...(dir ? [dir] : [])); setTimeout(() => { panel.innerHTML = html; paint(); panel.classList.remove('out'); panel.classList.add('in', ...(dir ? [dir] : [])); requestAnimationFrame(() => requestAnimationFrame(() => panel.classList.remove('in', 'l', 'r'))); }, 160); };
    const redraw = (dir = '') => { const g = groups(), n = counts(g);
      box.innerHTML = sum(n); box.dataset.lane = lane; bindTabs();
      panel.setAttribute('aria-labelledby', lane === 'a' ? 'ag-ta' : 'ag-tc');
      swap(lane === 'a' ? laneA(g) : laneC(g), dir); $('#ag-tlw', app).innerHTML = tline(); grow(); url(); };
    const bindTabs = () => $$('[data-lane]', box).forEach(b => { b.onclick = () => { if (b.dataset.lane === lane) return; lane = b.dataset.lane; redraw(lane === 'c' ? 'l' : 'r'); };
      b.onkeydown = e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); lane = lane === 'a' ? 'c' : 'a'; redraw(lane === 'c' ? 'l' : 'r'); $(`[data-lane="${lane}"]`, box).focus(); } }; });
    /* la línea de tiempo se dibuja una sola vez, al entrar en pantalla */
    const grow = () => { const tl = $('.ag-tl', app); if (!tl || reduce) return; tl.classList.add('pre');
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { requestAnimationFrame(() => tl.classList.remove('pre')); io.disconnect(); } }), { threshold: .2 }); io.observe(tl); };
    /* los totales cuentan una vez al llegar */
    if (!reduce) $$('[data-n]', box).forEach(b => { const N = +b.dataset.n, t0 = performance.now(); const st = t => { const k = Math.min(1, (t - t0) / 700); b.textContent = Math.round(N * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); });
    /* pasar por una barra resalta su fila y viceversa */
    const hl = (id, on) => $$(`[data-l="${CSS.escape(id)}"]`, app).forEach(el => el.classList.toggle('hl', on));
    const root = $('.view', app) || app;
    root.addEventListener('pointerover', e => { const t = e.target.closest('[data-l]'); if (t) hl(t.dataset.l, true); });
    root.addEventListener('pointerout', e => { const t = e.target.closest('[data-l]'); if (t) hl(t.dataset.l, false); });
    $('#a-nec', app).onchange = e => { f.nec = e.target.value; redraw(); };
    $('#a-inst', app).onchange = e => { f.inst = e.target.value; redraw(); };
    panel.addEventListener('click', e => { const m = e.target.closest('.ag-more'); if (m) { const sec = m.closest('.ag-g'); const open = m.getAttribute('aria-expanded') !== 'true';
        $$('.ag-x', sec).forEach(x => { x.hidden = !open; }); m.setAttribute('aria-expanded', open); m.textContent = open ? 'Ver menos' : `Ver los ${$$('.ag-mini li', sec).length}`; return; }
      const b = e.target.closest('[data-alert]'); if (!b) return;
      const k = b.dataset.alert; if (alerts.has(k)) alerts.delete(k); else alerts.add(k);
      store.set('ui-avisos', [...alerts]); paint(); toast(alerts.has(k) ? 'Listo: te avisaríamos una semana antes (simulado).' : 'Quitamos el aviso.'); });
    bindTabs(); paint(); grow();
  } };
}

/* ---------- 6. Instituciones ---------- */
function vInst() {
  return { title: 'Instituciones', crumbs: [['#/instituciones', 'Instituciones']], html: `
    ${phead(`<p class="kick">Directorio</p><h1><span class="g">Quién</span> hace qué</h1>
        <p class="lede">Las ${DATA.instituciones.length} instituciones cuyos instrumentos reúne este portal, con para qué conviene acudir a cada una.</p>`)}<div class="wrap">
      <ul class="inst-g">
      ${DATA.instituciones.map(i => { const u = safeUrl(i.url); const col = /^#[0-9a-f]{6}$/i.test(i.color) ? i.color : '#888'; return `<li class="inst-c" style="--i:${col}">
        <p class="sig"><i class="dot" aria-hidden="true" style="--i:${col};background:${col}"></i>${esc(i.sigla)}</p>
        <h2>${esc(i.nombre)}</h2>
        <p class="rol">${esc(i.rol)}</p>
        <p class="acudir">${esc(i.acudir)}</p>
        <div class="nums"><span><b>${esc(i.lineas)}</b>líneas</span><span><b>${esc(i.disponibles)}</b>abiertas al corte</span></div>
        <ul class="mini-needs" aria-label="Objetivos que cubre">${(i.nec || []).map(n => `<li>${esc(NEED[n] || n)}</li>`).join('')}</ul>
        <div class="row"><a class="btn sm" href="#/buscar?inst=${encodeURIComponent(i.id)}">Ver sus instrumentos</a>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">Sitio oficial<span class="vh"> de ${esc(i.sigla)} (se abre en otra pestaña)</span></a>` : ''}</div>
      </li>`; }).join('')}
      </ul>
    </div>` };
}

/* ---------- 7. Asesor ---------- */
const DEPTOS = ['Artigas', 'Canelones', 'Cerro Largo', 'Colonia', 'Durazno', 'Flores', 'Florida', 'Lavalleja', 'Maldonado', 'Montevideo', 'Paysandú', 'Río Negro', 'Rivera', 'Rocha', 'Salto', 'San José', 'Soriano', 'Tacuarembó', 'Treinta y Tres'];
function vAsesor(parts, q) {
  const l = BY[q.get('l')];
  return { title: 'Hablar con un asesor', crumbs: [['#/asesor', 'Hablar con un asesor']], html: `
    ${phead(`<p class="kick">Derivación</p><h1><span class="g">Hablar</span> con un asesor</h1>
        <p class="lede">Contanos qué necesitás y te derivamos a quien pueda ayudarte a elegir el instrumento y preparar la postulación.</p>`)}<div class="wrap" style="max-width:820px">
      <div class="mock" role="note"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" style="flex:none;fill:none;stroke:currentColor;stroke-width:2"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.5"/></svg>
        <div><b>Esto es una maqueta.</b> El formulario no envía ni guarda nada. Sirve para probar qué datos pediría la derivación y cómo se vería la respuesta.</div></div>
      <div id="as-out">
      <form class="form box" id="asf" novalidate>
        ${l ? `<div class="field"><span class="fl">Consulta sobre</span><p style="margin:0"><b>${esc(l.ins)}</b> · ${esc(l.inst)} <a href="#/apoyo/${encodeURIComponent(l.id)}" class="small">volver a la ficha</a></p></div>` : ''}
        <div class="field"><label for="as-tema">¿Sobre qué querés hablar?</label>
          <select id="as-tema" required aria-describedby="as-tema-e"><option value="">Elegí un tema</option>${DATA.necesidades.map(n => `<option${l && l.nec[0] === n.id ? ' selected' : ''}>${esc(n.titulo)}</option>`).join('')}<option>Todavía no sé qué necesito</option></select>
          <p class="err" id="as-tema-e" hidden>Elegí un tema.</p></div>
        <div class="two">
          <div class="field"><label for="as-tam">Tamaño de la empresa</label><select id="as-tam">${SIZES.map(s => `<option>${esc(s.t)}</option>`).join('')}</select></div>
          <div class="field"><label for="as-dep">Departamento</label><select id="as-dep" required aria-describedby="as-dep-e"><option value="">Elegí un departamento</option>${DEPTOS.map(d => `<option>${esc(d)}</option>`).join('')}</select><p class="err" id="as-dep-e" hidden>Elegí un departamento.</p></div>
        </div>
        <div class="field"><label for="as-msg">Contanos tu situación</label>
          <textarea id="as-msg" required aria-describedby="as-msg-h as-msg-e" placeholder="Ej.: somos un taller de 6 personas y queremos cambiar una máquina."></textarea>
          <small id="as-msg-h">No incluyas datos personales ni de terceros.</small><p class="err" id="as-msg-e" hidden>Escribí unas líneas sobre lo que necesitás.</p></div>
        <div class="field"><label for="as-mail">Correo de contacto</label><input id="as-mail" type="email" autocomplete="off" aria-describedby="as-mail-h as-mail-e" placeholder="nombre@empresa.com.uy"><small id="as-mail-h">En esta maqueta no se guarda ni se envía.</small><p class="err" id="as-mail-e" hidden>Revisá el formato del correo.</p></div>
        <div class="field"><span class="fl">¿Cómo preferís el contacto?</span><div class="row">${['Correo', 'Teléfono', 'Videollamada', 'Presencial en un Centro Pyme'].map((o, i) => `<label class="check"><input type="radio" name="as-pref"${i === 0 ? ' checked' : ''}> ${esc(o)}</label>`).join('')}</div></div>
        <div class="row"><button class="btn warm plus" type="submit">Simular envío</button><span class="small muted">No se envía nada.</span></div>
      </form></div>
    </div>`,
  after(app) {
    $('#asf', app).addEventListener('submit', e => {
      e.preventDefault();
      const chk = [['as-tema', v => !!v], ['as-dep', v => !!v], ['as-msg', v => v.trim().length >= 10], ['as-mail', v => !v || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)]];
      let first = null;
      chk.forEach(([id, ok]) => { const el = $('#' + id, app); const good = ok(el.value); el.setAttribute('aria-invalid', !good); $('#' + id + '-e', app).hidden = good; if (!good && !first) first = el; });
      if (first) { first.focus(); return; }
      const dep = $('#as-dep', app).value, tema = $('#as-tema', app).value;
      $('#as-out', app).innerHTML = `<div class="ok-box" role="status" tabindex="-1" id="as-ok"><h2>Simulación completada</h2>
        <p>En la versión real, tu consulta sobre <b>${esc(tema)}</b> se derivaría a una persona asesora de la red de atención a empresas en <b>${esc(dep)}</b>, que te contactaría por el medio que elegiste.</p>
        <p class="small">Hipótesis de diseño: la red de derivación (por ejemplo, Centros Pymes de ANDE u oficinas de cada institución) y los tiempos de respuesta están por definir. No se envió ni se guardó ningún dato.</p>
        <div class="row"><a class="btn sm" href="#/diagnostico?nuevo=1">Hacer el diagnóstico</a><a class="btn sec2 sm" href="#/">Volver al inicio</a></div></div>`;
      $('#as-ok', app).focus();
    });
  } };
}

function vNoEncontrado() {
  return { title: 'Página no encontrada', crumbs: [['#/', 'No encontrada']], html: `${phead(`<h1><span class="g">No encontramos</span> esa página</h1><p class="lede">Puede que el enlace esté incompleto. <a href="#/">Volvé al inicio</a> o <a href="#/buscar">buscá un instrumento</a>.</p>`)}<div class="wrap"></div>` };
}

boot();
