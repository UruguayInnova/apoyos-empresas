/* Monta el banner en cada .ib-root (data-v = home | buscar | agenda) que aparezca (el sitio es una SPA sin React:
   la portada vuelve a dibujarse al navegar, así que se observa el DOM). */
import React from 'react';
import { createRoot } from 'react-dom/client';
import Banner from './Banner.jsx';

const roots = new Map();
function scan() {
  document.querySelectorAll('.ib-root:not([data-on])').forEach(el => {
    el.dataset.on = '1';
    const r = createRoot(el); r.render(<Banner v={el.dataset.v || 'home'} />); roots.set(el, r);
  });
  roots.forEach((r, el) => { if (!el.isConnected) { r.unmount(); roots.delete(el); } });
}
new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
