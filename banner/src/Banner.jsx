/* Banner de instituciones · Uruguay Innova · Apoyos a empresas
   React + Framer Motion. Se reproduce una vez al entrar en pantalla (y otra con «Ver de nuevo»):
   1. «entra»:  cada institución, de a una y en orden alfabético, entra al centro con su rol principal
                y después se apila a la izquierda (pila con separación: los logos no se tapan)
   2. «plus»:   con las 8 apiladas aparece el «+» amarillo del sitio: cada una aporta lo suyo, tu empresa suma todo
   3. «final»:  el «+» abre la pila y los logos se expanden en una fila unida por «+»: en un solo lugar
   Todos los logos tienen el mismo tamaño, el mismo tiempo y la misma animación.
   Se animan solo transform y opacity, sobre posiciones precalculadas (sin saltos de layout).
   Con «reducir movimiento» se muestra directamente el cierre. */
import React, { useEffect, useState, useCallback, useRef, useLayoutEffect } from 'react';
import { LazyMotion, domAnimation, m as motion, AnimatePresence, useReducedMotion, useInView } from 'framer-motion';

// orden alfabético por sigla
const INST = [
  { id: 'ANDE', f: 'ande', rol: 'Desarrollo empresarial', n: 'Agencia Nacional de Desarrollo' },
  { id: 'ANII', f: 'anii', rol: 'Innovación', n: 'Agencia Nacional de Investigación e Innovación' },
  { id: 'INACOOP', f: 'inacoop', rol: 'Coopera\u00adtivismo', n: 'Instituto Nacional del Cooperativismo' },
  { id: 'INEFOP', f: 'inefop', rol: 'Formación de talento', n: 'Instituto Nacional de Empleo y Formación Profesional' },
  { id: 'INIA', f: 'inia', rol: 'Investigación agropecuaria', n: 'Instituto Nacional de Investigación Agropecuaria' },
  { id: 'LATU', f: 'latu', rol: 'Tecnología y calidad', n: 'Laboratorio Tecnológico del Uruguay' },
  { id: 'MIEM', f: 'miem', rol: 'Industria nacional', n: 'Ministerio de Industria, Energía y Minería' },
  { id: 'URUGUAY XXI', f: 'uruguayxxi', rol: 'Internacio\u00adnalización', n: 'Uruguay XXI' },
];
const N = INST.length;
const limpio = t => t.replace(/\u00ad/g, '');
/* variantes por sección: ms por logo, ms por frase del «+», frases */
const CFG = {
  home: {
    uno: 1800, plus: 2600,
    plusH: [<><b>{N} instituciones articuladas.</b></>, <>Un solo foco: <b>potenciar el desarrollo de tu empresa.</b></>],
    fin: <>Todos los instrumentos y líneas de apoyo empresarial de Uruguay, <b>en un solo lugar</b></>,
  },
  buscar: {
    uno: 650, plus: 2400,
    plusH: [<><b>{N} instituciones articuladas</b>, una sola búsqueda</>],
    fin: <>Buscá por lo que necesita tu empresa: <b>todas las instituciones a la vez</b></>,
  },
  agenda: {
    uno: 650, plus: 2400,
    plusH: [<><b>{N} instituciones articuladas</b> en un mismo calendario</>],
    fin: <>Las convocatorias de las {N} instituciones, <b>en un solo lugar</b></>,
  },
};

/* el «+» amarillo del sitio (el del diagnóstico): trazos redondeados y un punto azul en el cruce */
function Plus({ size = 64, dot = true }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true" style={{ display: 'block' }}>
      <path d="M20 7v26M7 20h26" stroke="#ffcd00" strokeWidth="9" strokeLinecap="round" fill="none" />
      {dot && <circle cx="20" cy="20" r="3.4" fill="#1a2d66" />}
    </svg>
  );
}
const ease = [0.22, 1, 0.36, 1];
/* el mismo «+», dibujado trazo por trazo */
function PlusDraw({ size }) {
  return (
    <motion.svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true" style={{ display: 'block' }}
      initial={{ rotate: -45 }} animate={{ rotate: 0 }} transition={{ duration: 0.9, ease }}>
      <motion.path d="M20 7v26" stroke="#ffcd00" strokeWidth="9" strokeLinecap="round" fill="none"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.45, ease }} />
      <motion.path d="M7 20h26" stroke="#ffcd00" strokeWidth="9" strokeLinecap="round" fill="none"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.25, duration: 0.45, ease }} />
      <motion.circle cx="20" cy="20" r="3.4" fill="#1a2d66" style={{ transformOrigin: '20px 20px' }}
        initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.6, type: 'spring', stiffness: 300, damping: 16 }} />
    </motion.svg>
  );
}
const settle = { type: 'spring', stiffness: 120, damping: 22 };   // sin rebote: tono institucional
const BW = 200, BH = 72;                                          // caja de cada logo (sin escalar)

/* posiciones precalculadas según el ancho del escenario.
   Todo va centrado: el logo que entra y su rol, uno debajo del otro; el «+» y la frase; el cierre.
   Los que ya pasaron se acumulan en una fila compacta abajo a la izquierda, uno al lado del otro. */
function geo(W) {
  if (W >= 760) {
    const H = 250, gap = 26, s = Math.min(1, (W - (N - 1) * gap) / N / BW);
    const rowY = 112, step = BW * s + gap;
    const x0 = (W - (N * BW * s + (N - 1) * gap)) / 2;
    const ks = Math.min(0.36, (W * 0.7 / N - 18) / BW);
    return {
      mob: false, H,
      center: { x: (W - BW) / 2, y: 30, s: 1 },
      rolY: 118,
      // acumulados: centrados, ocupan el 70 % del ancho, con el mismo espacio entre ellos
      stack: i => { const sw = W * 0.7 / N; return { x: W * 0.15 + (i + 0.5) * sw - BW * ks / 2, y: H - BH * ks - 2, s: ks }; },
      plusX: W / 2, plusY: 82, phY: 140,
      row: i => ({ x: x0 + i * step, y: rowY, s }),
      sep: i => ({ x: x0 + i * step - gap / 2, y: rowY + (BH * s) / 2 }),
      rolRow: i => ({ x: x0 + i * step, y: rowY + BH * s + 6, w: BW * s }),
    };
  }
  const H = 350, cw = W / 4, s = Math.min(0.62, (cw - 10) / BW);
  const ks = Math.min(0.26, (W * 0.7 / 4 - 10) / BW);
  return {
    mob: true, H,
    center: { x: (W - BW * 0.95) / 2, y: 34, s: 0.95 },
    rolY: 116,
    // en el celular: dos filas de 4, centradas en el 70 % del ancho y con el mismo espacio
    stack: i => { const sw = W * 0.7 / 4; return { x: W * 0.15 + ((i % 4) + 0.5) * sw - BW * ks / 2, y: H - 2 * (BH * ks + 8) + Math.floor(i / 4) * (BH * ks + 8), s: ks }; },
    plusX: W / 2, plusY: 92, phY: 140,
    row: i => ({ x: (i % 4) * cw + (cw - BW * s) / 2, y: 112 + Math.floor(i / 4) * 112, s }),
    sep: () => null,
    rolRow: i => ({ x: (i % 4) * cw + 3, y: 112 + Math.floor(i / 4) * 112 + BH * s + 4, w: cw - 6 }),
  };
}

export default function Banner({ base = 'img/inst/', v = 'home' }) {
  const C = CFG[v] || CFG.home;
  const reduce = useReducedMotion();
  const [run, setRun] = useState(0);
  const ref = useRef(null), stRef = useRef(null);
  const visto = useInView(ref, { once: true, amount: 0.45 });
  const [W, setW] = useState(0);
  const seen = () => { try { return !!sessionStorage.getItem('ib-' + v); } catch (e) { return false; } };
  const [sc, setSc] = useState(() => (reduce || seen()) ? { k: 'final' } : { k: 'entra', i: -1 });

  useLayoutEffect(() => {
    const el = stRef.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el); setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (reduce || (run === 0 && seen())) { setSc({ k: 'final' }); return; }
    if (!visto) return;
    try { sessionStorage.setItem('ib-' + v, '1'); } catch (e) { /* sin almacenamiento: se anima siempre */ }
    const T = [], at = (ms, s) => T.push(setTimeout(() => setSc(s), ms));
    setSc({ k: 'entra', i: -1 });
    INST.forEach((_, i) => at(250 + i * C.uno, { k: 'entra', i }));
    let t = 250 + N * C.uno;
    C.plusH.forEach((_, j) => { at(t, { k: 'plus', j }); t += C.plus; });
    at(t, { k: 'final' });
    return () => T.forEach(clearTimeout);
  }, [run, reduce, v, visto]);

  const replay = useCallback(() => setRun(r => r + 1), []);
  const skip = useCallback(() => setSc({ k: 'final' }), []);
  const fin = sc.k === 'final';
  const G = geo(W || 1100);

  // dónde está cada logo según la escena
  const pos = i => {
    if (sc.k === 'entra') {
      if (i > sc.i) return { ...G.center, o: 0, dy: 14, clip: 100, blur: 8 };
      if (i === sc.i) return { ...G.center, o: 1, clip: 0, blur: 0 };
      return { ...G.stack(i), o: 0.7 };
    }
    if (sc.k === 'plus') return { ...G.stack(i), o: 1 };
    return { ...G.row(i), o: 1 };
  };
  const cur = sc.k === 'entra' && sc.i >= 0 ? INST[sc.i] : null;

  return (
    <LazyMotion features={domAnimation} strict>
      <section ref={ref} className={'ib ib-' + v} aria-label="Instituciones que ofrecen los apoyos">
        <p className="ib-k"><span>Uruguay Innova · Apoyos a empresas</span>
          {!reduce && (fin
            ? <button type="button" className="ib-re" onClick={replay}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10a6 6 0 1 0 1.8-4.3M4 3.5v3h3" /></svg>Ver de nuevo</button>
            : <button type="button" className="ib-re" onClick={skip}>Saltar</button>)}
        </p>
        {/* resumen accesible estático: la animación no es la única forma de leerlo */}
        <p className="ib-sr">{INST.map(it => it.n + ' (' + limpio(it.rol) + ')').join(', ')}.</p>
        <div className="ib-st" ref={stRef} style={{ height: G.H, visibility: W ? 'visible' : 'hidden' }}>
          {INST.map((it, i) => {
            const p = pos(i);
            const props = fin
              ? { href: '#/buscar?inst=' + encodeURIComponent(it.id), title: 'Ver los apoyos de ' + it.n, 'aria-label': limpio(it.rol) + ': ver los apoyos de ' + it.n }
              : { tabIndex: -1, 'aria-hidden': true };
            const color = sc.k === 'entra' && i === sc.i;
            return (
              <motion.a key={it.id} className={'ib-lg' + (fin ? ' on' : '')} {...props}
                style={{ width: BW, height: BH, transformOrigin: '0 0' }}
                initial={false}
                animate={{ x: p.x, y: p.y + (p.dy || 0), scale: p.s, opacity: p.o, clipPath: `inset(0% ${p.clip || 0}% 0% 0%)`, filter: `blur(${p.blur || 0}px)` }}
                transition={reduce || !W ? { duration: 0 } : { ...settle, opacity: { duration: 0.5, ease }, clipPath: { duration: 1, ease }, filter: { duration: 0.9, ease }, delay: fin ? i * 0.07 : 0 }}>
                <img src={base + it.f + '-k.svg'} alt="" style={{ opacity: color ? 0 : 1 }} />
                <img className="c" src={base + it.f + '-c.svg'} alt="" style={{ opacity: color ? 1 : undefined }} />
              </motion.a>
            );
          })}

          <AnimatePresence>
            {cur && (
              <motion.p key={'r' + cur.id + run} className="ib-rolc" aria-hidden="true"
                style={{ left: 0, right: 0, top: G.rolY }}
                initial={{ opacity: 1 }} exit={{ opacity: 0, y: -6, transition: { duration: 0.3, ease } }}>
                <span className="r">{limpio(cur.rol).split(' ').map((w, k) => (
                  <span className="w" key={k}><motion.span initial={{ y: '105%' }} animate={{ y: '0%' }} transition={{ delay: 0.35 + k * 0.09, duration: 0.7, ease }}>{w}</motion.span></span>
                ))}</span>
                <motion.span className="ln" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.6, duration: 0.7, ease }} />
                <motion.span className="n" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.75, duration: 0.6 }}>{cur.n}</motion.span>
              </motion.p>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {sc.k === 'plus' && (
              <motion.div key="bp" className="ib-bp" aria-hidden="true" style={{ left: G.plusX, top: G.plusY }}
                initial={{ opacity: 1 }} exit={{ scale: 0.4, opacity: 0, transition: { duration: 0.4, ease } }}>
                <motion.span className="ib-halo" initial={{ scale: 0.3, opacity: 0.55 }} animate={{ scale: 2.4, opacity: 0 }} transition={{ delay: 0.55, duration: 1.4, ease }} />
                <PlusDraw size={G.mob ? 60 : 72} />
              </motion.div>
            )}
          </AnimatePresence>
          <AnimatePresence mode="wait">
            {sc.k === 'plus' && (
              <motion.p key={'ph' + sc.j} className="ib-h ib-ph" aria-hidden="true"
                style={{ left: 0, right: 0, top: G.phY }}
                initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -10, filter: 'blur(6px)' }}
                transition={{ duration: 0.7, ease, delay: sc.j ? 0 : 0.7 }}>{C.plusH[sc.j]}</motion.p>
            )}
          </AnimatePresence>

          {fin && (
            <>
              <motion.p className="ib-h fin ib-fh" initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 0.8, ease, delay: reduce ? 0 : 0.6 }}>{C.fin}</motion.p>
              {!reduce && <motion.span className="ib-shine" aria-hidden="true" style={{ top: G.row(0).y - 10, height: G.mob ? 230 : 110 }}
                initial={{ x: '-30%', opacity: 0 }} animate={{ x: '130%', opacity: [0, 1, 1, 0] }} transition={{ delay: 1.3, duration: 1.6, ease: 'easeInOut' }} />}
              {INST.map((it, i) => {
                const q = i > 0 && G.sep(i);
                const r = G.rolRow(i);
                return (
                  <React.Fragment key={'f' + it.id}>
                    {q && <motion.span className="ib-sp" aria-hidden="true" style={{ left: q.x, top: q.y }} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: reduce ? 0 : 0.45 + i * 0.07, duration: 0.45, ease }}><Plus size={14} dot={false} /></motion.span>}
                    <motion.span className="ib-rol" aria-hidden="true" style={{ left: r.x, top: r.y, width: r.w }} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      transition={{ delay: reduce ? 0 : 0.7 + i * 0.07, duration: 0.5 }}>{it.rol}</motion.span>
                  </React.Fragment>
                );
              })}
            </>
          )}
        </div>
      </section>
    </LazyMotion>
  );
}
