/* Explorar: lista de 8 objetivos (sin gráfico circular). Cada fila dice cuántos apoyos se pueden pedir hoy;
   el panel va al costado en escritorio y debajo en mobile. */
'use strict';
const CAT = {
  arrancar: { s: 'Validar la idea, formalizarte, primeros pasos', t: 'Tengo una idea y quiero empezar', d: 'Probá tu idea, formalizate y da los primeros pasos.', nec: ['empezar'], ic: 'empezar' },
  financiar: { s: 'Préstamos, garantías e inversión', t: 'Necesito financiamiento', d: 'Préstamos, garantías, fondos e inversión para tener capital y pasar a otra escala.', nec: ['financiar', 'crecer'], ic: 'financiar' },
  innovar: { s: 'Desarrollarlo, prototiparlo, probarlo', t: 'Quiero un producto nuevo o mejor', d: 'Desarrollá un producto nuevo o mejorá el que tenés: prototipalo y probalo con clientes.', nec: ['innovar'], ic: 'innovar' },
  tecnologia: { s: 'Maquinaria, software y digitalización', t: 'Necesito sumar tecnología', d: 'Comprá maquinaria, digitalizá procesos o sumá software.', nec: ['tecnologia'], ic: 'tecnologia' },
  gestion: { s: 'Procesos, calidad y energía', t: 'Quiero ordenar y bajar costos', d: 'Mejorá procesos, costos y calidad, certificá o ahorrá energía con menos impacto ambiental.', nec: ['gestion', 'sostenible'], ic: 'gestion' },
  equipo: { s: 'Capacitar o sumar personas', t: 'Necesito gente preparada', d: 'Cursos e idiomas para tu equipo y nuevos puestos.', nec: ['talento'], ic: 'talento' },
  vender: { s: 'Más clientes, también el Estado', t: 'Quiero vender más', d: 'Llegá a más clientes, también al Estado, y trabajá en red o en cadenas de valor.', nec: ['vender', 'redes'], ic: 'vender' },
  exportar: { s: 'Plan, ferias y nuevos mercados', t: 'Quiero vender afuera', d: 'Armá tu plan, andá a ferias y abrí mercados afuera.', nec: ['exportar'], ic: 'exportar' }
};
const CAT_ORD = Object.keys(CAT);
const ICON = {
  empezar: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  financiar: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M7 9.5v5M17 9.5v5"/>',
  innovar: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/>',
  tecnologia: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  gestion: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="m9 13 2 2 4-4"/>',
  talento: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>',
  vender: '<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  exportar: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/>'
};
const icon = id => `<span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24">${ICON[id] || ''}</svg></span>`;
const MEC_T = [['transferencia no reembolsable', 'Plata que no se devuelve'], ['credito o financiamiento', 'Préstamo'], ['capital o coinversion', 'Inversión en tu empresa'], ['garantia', 'Garantía para que el banco te preste'], ['incentivo fiscal', 'Descuento de impuestos'], ['prestacion directa', 'Asesoría o servicio a bajo costo'], ['acceso a infraestructura', 'Usar laboratorios o equipos'], ['instrumento de demanda', 'Vender al Estado o resolver un desafío'], ['premio', 'Premio'], ['informacion, orientacion', 'Orientación']];
const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const mecTxt = l => { const n = norm(l.mec || ''); const m = MEC_T.find(([k]) => n.includes(k)); return m ? m[1] : (l.mec || ''); };
const SIZE = { emprendimiento: 'emprendimientos', micro: 'micro', pequena: 'pequeñas', mediana: 'medianas', grande: 'grandes', cooperativa: 'cooperativas', artesano: 'personas artesanas' };
const paraQuien = l => {
  const p = l.perf || [], sz = ['micro', 'pequena', 'mediana', 'grande'].filter(x => p.includes(x)), out = [];
  const y = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1] : (a[0] || '');
  if (sz.length === 4) out.push('empresas de todo tamaño'); else if (sz.length) out.push('empresas ' + y(sz.map(x => SIZE[x])));
  ['emprendimiento', 'cooperativa', 'artesano'].forEach(x => { if (p.includes(x)) out.push(SIZE[x]); });
  return out.length > 1 ? out.slice(0, -1).join('; ') + '; ' + out[out.length - 1] : (out[0] || '');
};
const byCat = c => L.filter(l => l.nec.some(n => CAT[c].nec.includes(n)));
const abiertos = ls => ls.filter(l => l.est === 'disponible');

function explorarHTML() {
  const rows = CAT_ORD.map((c, i) => {
    const ls = byCat(c), a = abiertos(ls).length;
    return `<li style="--k:${i}"><button type="button" class="ob${a ? '' : ' zero'}" data-c="${c}" aria-pressed="false" aria-controls="ex-panel" tabindex="${i ? -1 : 0}">
      ${icon(CAT[c].ic)}<span class="t"><b>${esc(CAT[c].t)}</b><small>${esc(CAT[c].s)}</small></span>
      <span class="n">${a ? `<b>${a}</b><small>${a === 1 ? 'abierto' : 'abiertos'} hoy</small>` : '<small>Abre pronto</small>'}</span></button></li>`;
  }).join('');
  return `
  <section class="sec ex" id="explorar" aria-labelledby="h-ex">
    <div class="wrap">
      <div class="sec-h split" data-reveal><h2 id="h-ex">Elegí lo que <span class="g">necesitás</span></h2><p class="lede">Cada necesidad muestra qué podés pedir hoy, qué abre pronto y dónde se tramita.</p></div>
      <div class="ex-g">
        <ul class="obs" aria-label="Necesidades de tu empresa" aria-describedby="ex-keys">${rows}</ul>
        <p class="vh" id="ex-keys">Flechas arriba y abajo para moverte entre necesidades, Enter para ver sus apoyos, Escape para volver.</p>
        <div class="ex-panel" id="ex-panel"></div>
      </div>
      <p class="vh" role="status" id="ex-status"></p>
    </div>
  </section>`;
}

function explorar() {
  $('#explorar-slot').outerHTML = explorarHTML();
  const root = $('#explorar'), ob = $$('.ob', root), panel = $('#ex-panel', root), olist = $('.obs', root);
  const S = { c: null };
  const mob = () => matchMedia('(max-width:899px)').matches;
  const st = m => { $('#ex-status', root).textContent = m; };
  /* entrada: las filas llegan de a una, una sola vez */
  if (!RM.matches && 'IntersectionObserver' in window) {
    olist.classList.add('pre');
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { olist.classList.remove('pre'); io.disconnect(); } }, { threshold: .2 });
    io.observe(olist);
  }

  const item = l => {
    const t = timing(l), u = safeUrl(l.post?.ficha) || safeUrl(l.post?.bases) || safeUrl(l.fuentes?.[0]?.url), pq = paraQuien(l);
    const when = l.est === 'disponible' ? (t.k === 'cierra' ? t.txt : t.txt) : t.txt;
    return `<li><details class="ap"><summary><span class="ap-h"><b>${esc(l.ins)}</b>${l.lin && norm(l.lin) !== norm(l.ins) ? `<span class="ap-l">${esc(l.lin)}</span>` : ''}</span>
      <small><span class="mt">${esc(mecTxt(l))}</span><span class="w ${t.k}">${esc(when)}${t.est ? ' <span class="tag-est">Estimada</span>' : ''}</span><span class="it">${esc(sig(l.inst))}</span></small><span class="ap-more" aria-hidden="true">Ver detalle</span></summary>
      <div class="ap-b">${l.res ? `<p>${esc(l.res)}</p>` : ''}
        ${pq ? `<p class="ap-k"><b>Para</b> ${esc(pq)}</p>` : ''}
        ${(l.req || []).length ? `<p class="ap-k"><b>Requisitos principales</b></p><ul class="ap-req">${l.req.slice(0, 3).map(r => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}
        ${u ? `<a class="btn sm" href="${esc(u)}" target="_blank" rel="noopener">Ver en el sitio de ${esc(sig(l.inst))}<span class="vh"> (abre en otra pestaña)</span> ↗</a>` : ''}</div></details></li>`;
  };
  const list = (ls, lim) => `<ul class="ap-list">${ls.map((l, k) => item(l).replace('<li>', `<li${lim && k >= lim ? ' class="hide"' : ''} style="--k:${Math.min(k, 8)}">`)).join('')}</ul>`;
  /* primero lo que cierra pronto, después alfabético por nombre del apoyo (nunca agrupado por institución) */
  const sortLs = ls => [...ls].sort((a, b) => { const ta = timing(a), tb = timing(b); return (ta.k === 'cierra' ? 0 : 1) - (tb.k === 'cierra' ? 0 : 1) || a.ins.localeCompare(b.ins, 'es'); });

  const intro = () => {
    panel.innerHTML = `<div class="ex-intro"><p class="ex-pk">Para empezar</p><h3>Elegí lo que necesitás</h3>
      <p>Tocá una necesidad de la lista para ver qué podés pedir hoy, qué abre pronto y dónde se tramita.</p>
      <p class="small muted">Datos al ${fdl(REF)}. Un mismo apoyo puede servir para más de una necesidad.</p></div>`;
  };

  const render = () => {
    const c = S.c, C = CAT[c], all = byCat(c), hoy = sortLs(abiertos(all)), pronto = sortLs(all.filter(l => l.est === 'proximo')), cerr = sortLs(all.filter(l => l.est === 'cerrado'));
    const LIM = 5;
    panel.innerHTML = `
      <button type="button" class="ex-back">← Otras necesidades</button>
      <div class="ex-ph"><span class="ex-ic">${icon(C.ic)}</span><div><h3 id="ex-h" tabindex="-1">${esc(C.t)}</h3><p>${esc(C.d)}</p></div></div>
      <p class="ex-sum"><b>${hoy.length}</b> para pedir hoy <span>· ${plur(all.length, 'apoyo', 'apoyos')} en total</span></p>
      ${hoy.length ? list(hoy, LIM) + (hoy.length > LIM ? `<button type="button" class="btn line sm ex-all">Ver los ${hoy.length}</button>` : '')
        : `<p class="ex-zero">Por ahora no hay apoyos abiertos para esta necesidad. ${pronto.length ? plur(pronto.length, 'abre pronto', 'abren pronto') + '.' : 'Mirá los cerrados: suelen volver a abrir.'}</p>`}
      ${pronto.length ? `<details class="ex-more"${hoy.length ? '' : ' open'}><summary>Abre pronto <span>(${pronto.length})</span></summary>${list(pronto)}</details>` : ''}
      ${cerr.length ? `<details class="ex-more"><summary>Cerrados al corte <span>(${cerr.length})</span> · pueden volver a abrir</summary>${list(cerr)}</details>` : ''}
      <p class="ex-note">Datos al ${fdl(REF)}. La institución confirma si tu empresa califica.</p>`;
    $('.ex-back', panel).addEventListener('click', () => close(true));
    const all5 = $('.ex-all', panel);
    if (all5) all5.addEventListener('click', () => { const hid = $$('.ap-list > li.hide', panel); hid.forEach(x => x.classList.remove('hide')); all5.remove(); const s = hid[0] && $('summary', hid[0]); if (s) s.focus(); });
  };

  const paint = () => {
    root.classList.toggle('has', !!S.c);
    ob.forEach(b => b.setAttribute('aria-pressed', S.c === b.dataset.c));
  };
  /* el panel cambia sin reiniciarse desde cero: se puede interrumpir con clics rápidos */
  const enter = () => {
    if (RM.matches || !panel.animate) return;
    const o = +getComputedStyle(panel).opacity;
    panel.getAnimations().forEach(x => x.cancel());
    panel.animate([{ opacity: Math.min(o, .4), transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.22,1,.36,1)' });
  };
  const roving = b => { ob.forEach(x => x.tabIndex = -1); if (b) b.tabIndex = 0; };
  const url = () => { const h = S.c ? '#obj-' + S.c : '#explorar'; if (location.hash !== h) history.replaceState(null, '', h); };

  function select(c, opt = {}) {
    if (S.c === c && !opt.force) { close(true); return; }
    S.c = c; paint(); render(); enter(); url();
    roving(ob.find(x => x.dataset.c === c));
    const all = byCat(c);
    st(`${CAT[c].t}: ${abiertos(all).length} para pedir hoy de ${plur(all.length, 'apoyo', 'apoyos')}.`);
    if (opt.still) return;
    if (mob()) {
      const y = panel.getBoundingClientRect().top + scrollY - 76;
      scrollTo({ top: y, behavior: RM.matches ? 'auto' : 'smooth' });
    }
    $('#ex-h', panel).focus({ preventScroll: true });
  }
  function close(refocus) {
    const b = ob.find(x => x.dataset.c === S.c);
    S.c = null; paint(); intro(); enter(); url(); st('Elegí una necesidad para ver qué apoyos hay.');
    if (refocus && b) { if (mob()) olist.scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'center' }); b.focus({ preventScroll: mob() }); }
  }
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
  root.addEventListener('keydown', e => { if (e.key === 'Escape' && S.c && !e.target.closest('details[open] summary')) { e.preventDefault(); close(true); } });
  intro();
  const h = /^#obj-(\w+)$/.exec(location.hash);
  if (h && CAT[h[1]]) { select(h[1], { still: true }); requestAnimationFrame(() => root.scrollIntoView({ block: 'start' })); }
}

boot();
