"""Micrográficos animados de los servicios públicos.
Inspirados en el efecto «micrographic» (anotaciones técnicas chicas que se acomodan alrededor del punto
focal de la imagen). Cada pieza explica el servicio en una secuencia corta que se reproduce una vez:
  1. se dibuja el pictograma con trazo fino
  2. un visor de esquinas se cierra sobre la parte clave
  3. la parte clave se dibuja en celeste y aparece el punto amarillo
  4. sale la línea guía y se arma el bloque de anotaciones (dato clave, código, organismo, canal)
La animación vive en styles.css (clases .mg-*) y la dispara app.js al entrar la tarjeta en pantalla;
como imagen suelta o con «reducir movimiento» se ve el estado final, quieto.
El dato clave sale del campo «kp» de servicios.json; no se inventa.
Uso: python3 -I micrograficos.py <lector/data/servicios.json> <carpeta img/m>"""
import json, sys, os, re, hashlib
SRC, OUT = sys.argv[1], sys.argv[2]
N, NO, C, A, L, T = '#25408d', '#1a2d66', '#00a3e0', '#ffcd00', '#c9cfe8', '#56626d'
W, H = 400, 170

# (base, parte clave, punto de anclaje) en una grilla de 24
P = {
 'identidad': ('<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M10.5 5h3"/>', '<circle cx="12" cy="10.5" r="2"/><path d="M9 16c.6-1.8 1.7-2.6 3-2.6s2.4.8 3 2.6"/>', (12, 12.5)),
 'formalizacion': ('<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M14 10h4.5M14 13h3.5"/>', '<circle cx="8.5" cy="11" r="2"/><path d="M5.5 16c.5-1.6 1.6-2.4 3-2.4s2.5.8 3 2.4"/>', (8.5, 13)),
 'sociedad': ('<path d="M5 3h10l4 4v14H5z"/><path d="M15 3v4h4M8 10h8M8 13h6"/>', '<path d="M8 17.5c1-1 1.6.6 2.6-.4s1.4.3 2.2-.2"/>', (10.5, 17.3)),
 'certificacion': ('<path d="M5 3h11v13H5z"/><path d="M8 7h5M8 10h4"/>', '<path d="M15.5 12l4 1.4v3c0 2.4-1.8 4-4 4.8-2.2-.8-4-2.4-4-4.8v-3z"/><path d="m14 16.4 1.2 1.2 2.3-2.4"/>', (15.5, 16.5)),
 'compras': ('<path d="M3 9 12 4l9 5z"/><path d="M6 11v6M10 11v6M14 11v6M18 11v6M3 20h18"/>', '<path d="M4 17.5h16"/>', (12, 17.5)),
 'comex': ('<rect x="2.5" y="11" width="13" height="7.5" rx=".8"/><path d="M5.5 12.5v4.5M8.5 12.5v4.5M11.5 12.5v4.5M2 21h20"/>', '<path d="M14 7c2.5-3 5.5-3.4 7.5-2"/><path d="m21.5 3.3.2 2.6-2.5.4"/>', (18, 5)),
 'aduana': ('<path d="M4 20V8h3v12M2 20h20"/><rect x="13" y="14" width="6" height="4" rx=".6"/>', '<path d="M7 11h14"/>', (14, 11)),
 'origen': ('<path d="M4 3h10l3 3v6M4 3v18h7M7 8h6M7 11h5"/>', '<circle cx="16.5" cy="16.5" r="4.5"/><path d="M12 16.5h9"/>', (16.5, 16.5)),
 'informacion': ('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 8h18M7 17v-3M11 17v-6M15 17v-4"/>', '<path d="M19 17v-7"/>', (19, 13.5)),
 'mapa': ('<path d="M3 6.5 8.5 4.5l7 2 5.5-2v13l-5.5 2-7-2-5.5 2z"/><path d="M8.5 4.5v13M15.5 6.5v13"/>', '<path d="M12 9.5c1 0 1.8.8 1.8 1.8 0 1.4-1.8 3.2-1.8 3.2s-1.8-1.8-1.8-3.2c0-1 .8-1.8 1.8-1.8z"/>', (12, 11.5)),
 'test': ('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.5h6V4M13.5 9.5h3M13.5 14.5h3"/>', '<path d="m8 9 1.2 1.2L11.5 8M8 14l1.2 1.2 2.3-2.2"/>', (9.7, 11.5)),
 'taller': ('<rect x="3" y="3.5" width="18" height="11" rx="1.5"/><path d="M6.5 7.5h7M6.5 10.5h5M6 21c.4-2 1.4-3 3-3s2.6 1 3 3M12 21c.4-2 1.4-3 3-3s2.6 1 3 3"/>', '<path d="m15.5 8.5 1.5 1.5 2.5-3"/>', (17.5, 8.5)),
 'formacion': ('<rect x="2.5" y="4" width="19" height="12.5" rx="1.5"/><path d="M9 20h6M12 16.5V20"/>', '<path d="m10.3 7.6 4.2 2.6-4.2 2.6z"/>', (12, 10.2)),
 'catalogo': ('<path d="M12 6.5C9.5 5 6 5 3 6v13c3-1 6.5-1 9 .5 2.5-1.5 6-1.5 9-.5V6c-3-1-6.5-1-9 .5z"/><path d="M12 6.5v13M5.5 9.5h4M5.5 12.5h4"/>', '<path d="M14.5 9.5h4M14.5 12.5h4"/>', (16.5, 11)),
 'promocion': ('<path d="M3 9h18l-2-4H5z"/><path d="M4 9v11h16V9M7 13h5v4H7zM14.5 13h3M14.5 16h2.5"/>', '<path d="M6 5V2.5h3l-.8.9.8.9H6"/>', (7.3, 3.5)),
 'marca_pais': ('<path d="M3 5h11l5 7-5 7H3z"/><path d="M10.5 10h3M10.5 13.5h2"/>', '<circle cx="7" cy="12" r="1.3"/>', (7, 12)),
 'asesoramiento': ('<path d="M3 5h12v8H8l-3.5 3v-3H3z"/><path d="M6 8h6M6 10.5h4"/>', '<path d="M18 9h3v8h-1.5v3l-3-3H11v-2"/>', (17, 13)),
 'finanzas': ('<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8.5 12.5h1M11.5 12.5h1M14.5 12.5h1M8.5 15.5h1M11.5 15.5h1M14.5 15.5h1M8.5 18.5h1M11.5 18.5h1"/>', '<rect x="8" y="5.5" width="8" height="3.5" rx=".6"/>', (12, 7.2)),
 'coop': ('<path d="M2.5 19V12l4.5-3.5 4.5 3.5v7M12.5 19V12l4.5-3.5 4.5 3.5v7M2 19h20"/>', '<path d="M7 5.5h10"/>', (12, 5.5)),
 'empleo': ('<circle cx="8" cy="7.5" r="3"/><path d="M2.5 20c.5-3.8 2.6-5.6 5.5-5.6s5 1.8 5.5 5.6"/>', '<rect x="14.5" y="11" width="7" height="6" rx="1"/><path d="M16.5 11V9.5h3V11"/>', (18, 13.5)),
 'subsidio': ('<circle cx="8" cy="7.5" r="3"/><path d="M2.5 20c.5-3.8 2.6-5.6 5.5-5.6s5 1.8 5.5 5.6"/>', '<rect x="14" y="9" width="7.5" height="7.5" rx="1.5"/><path d="m15.8 14.8 4-4"/>', (17.8, 12.8)),
 'inversion': ('<path d="M2.5 20v-7l4-2.5V13l4-2.5V13l4-2.5V20zM2 20h20"/>', '<path d="M17 20V5"/>', (17, 9)),
 'localizacion': ('<path d="M2.5 17.5 9 15l12.5 1.5-6 3.5z"/><path d="M8 15v-4l2.5-1.5V15"/>', '<path d="M17 2.5c1.7 0 3 1.3 3 3 0 2.3-3 5-3 5s-3-2.7-3-5c0-1.7 1.3-3 3-3z"/>', (17, 5.5)),
 'energia': ('<rect x="5" y="3" width="11" height="18" rx="2"/><path d="M16 12h2.5a2 2 0 0 1 2 2v1.5"/>', '<path d="m11.5 6-3 5.5h3l-1 5 3.5-6h-3z"/>', (11, 11)),
 'marca': ('<path d="M3 6h11l5 6-5 6H3z"/><circle cx="7" cy="12" r="1.3"/>', '<path d="M10.5 14V10h1.8a1.3 1.3 0 0 1 0 2.6h-1.8M12.4 12.6l1.4 1.4"/>', (12, 12)),
 'propiedad': ('<path d="M9.5 19h5M10.5 21.5h3"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>', '<path d="M10 9.5l1 2.5 1-2.5 1 2.5 1-2.5"/>', (12, 10.7)),
 'autor': ('<path d="M5 3.5h12a1 1 0 0 1 1 1V18H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H18v-3"/>', '<path d="M8.5 7.5h6M8.5 10.5h4"/>', (11.5, 9)),
 'registros': ('<path d="M3 7h6l2 2h10v11H3z"/><path d="M5 4h8v3"/>', '<path d="M7 13h6M7 16h9"/>', (11.5, 14.5)),
 'artesania': ('<path d="M9 3h6v2c2.6 1.3 4 3.6 3.6 6.6-.4 3.4-3 5.4-6.6 5.4s-6.2-2-6.6-5.4C5 8.6 6.4 6.3 9 5z"/><path d="M9 20h6"/>', '<path d="M6 10h12"/>', (12, 10)),
 'turismo': ('<rect x="4" y="8" width="16" height="11" rx="2"/><path d="M9 8V5h6v3M7 19v2M17 19v2"/>', '<path d="M4 12h16"/>', (12, 12)),
 'clima': ('<path d="M6.5 15a3.5 3.5 0 0 1 .6-7 5 5 0 0 1 9.4 1.2A3 3 0 0 1 16.5 15z"/>', '<path d="M8 18l-1 2.5M12 18l-1 2.5M16 18l-1 2.5"/>', (11.5, 19.2)),
}
CODE = {'Digital y formalización': 'FRM', 'Calidad y certificación': 'CRT', 'Compras públicas': 'CPP', 'Comercio exterior': 'CEX',
        'Información e inteligencia comercial': 'INF', 'Formación': 'FOR', 'Promoción y marca': 'PRM', 'Asesoramiento': 'ASE',
        'Inversión e incentivos fiscales': 'INV', 'Localización e infraestructura': 'LOC', 'Propiedad intelectual': 'PIN',
        'Registros sectoriales': 'REG', 'Empleo y talento': 'EMP'}
MONO = 'font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace"'
esc = lambda t: t.replace('&', '&amp;').replace('<', '&lt;')
plen = lambda g: re.sub(r'<(path|rect|circle)\b', r'<\1 pathLength="1"', g)

def tile(s):
    h = hashlib.sha256(s['id'].encode()).digest()
    uid = s['id'].lower()
    base, key, (ax, ay) = P[s['ilu']]
    S, ox, oy = 4.4, 74, 32                     # pictograma 24 → 106 px
    px, py = ox + ax * S, oy + ay * S           # punto focal
    kp = esc(s['kp']); org = esc(s['org']['sigla'].upper()[:14]); code = CODE.get(s['cat'], 'SRV')
    canal = 'EN LÍNEA' if any('nea' in c for c in s['canal']) else 'PRESENCIAL'
    req = f'{len(s["req"])} REQUISITOS' if len(s['req']) > 1 else ('1 REQUISITO' if s['req'] else 'SIN REQUISITOS')
    tx, ty = 236, 52                            # bloque de anotaciones
    o = [f'<defs><pattern id="g{uid}" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="{L}"/></pattern></defs>',
         f'<rect width="{W}" height="{H}" fill="#f7f9fb"/><rect width="{W}" height="{H}" fill="url(#g{uid})" opacity=".9"/>']
    # marcas de registro del cuadro (fijas, muy tenues)
    o.append(f'<path class="mg-r" d="M14 22v-8h8M{W-22} 14h8v8M14 {H-22}v8h8M{W-22} {H-14}h8v-8" stroke="{L}" stroke-width="1.2" fill="none" stroke-linecap="round"/>')
    # 1. pictograma base (trazo fino)
    o.append(f'<g class="mg-b" transform="translate({ox} {oy}) scale({S})" fill="none" stroke="{NO}" stroke-width=".36" stroke-linecap="round" stroke-linejoin="round">{plen(base)}</g>')
    # 2. visor que se cierra sobre la parte clave
    r, k = 19, 7
    o.append(f'<g class="mg-f" stroke="{NO}" stroke-width="1.3" fill="none" stroke-linecap="round">'
             f'<path d="M{px-r} {py-r+k}v{-k}h{k}M{px+r-k} {py-r}h{k}v{k}M{px+r} {py+r-k}v{k}h{-k}M{px-r+k} {py+r}h{-k}v{-k}"/></g>')
    # 3. parte clave
    o.append(f'<circle class="mg-d" cx="{px}" cy="{py}" r="10" fill="{A}" opacity=".55"/>')
    o.append(f'<g class="mg-k" transform="translate({ox} {oy}) scale({S})" fill="none" stroke="{C}" stroke-width=".52" stroke-linecap="round" stroke-linejoin="round">{plen(key)}</g>')
    # 4. línea guía y anotaciones
    o.append(f'<path class="mg-l" pathLength="1" d="M{px+r+2} {py-r-2}L{tx-30} {ty-4}H{tx-8}" stroke="{NO}" stroke-width=".9" fill="none"/>')
    o.append(f'<circle class="mg-l2" cx="{tx-8}" cy="{ty-4}" r="2.2" fill="{NO}"/>')
    lines = [(f'<text {MONO} x="{tx}" y="{ty}" font-size="12.5" font-weight="800" letter-spacing=".4" fill="{NO}">{kp}</text>'),
             (f'<path d="M{tx} {ty+8}h{min(150, max(40, int(len(s["kp"])*7.6)))}" stroke="{A}" stroke-width="3" stroke-linecap="round"/>'),
             (f'<text {MONO} x="{tx}" y="{ty+26}" font-size="7.6" letter-spacing="1" fill="{T}">{s["id"]} · {code}</text>'),
             (f'<text {MONO} x="{tx}" y="{ty+38}" font-size="7.6" letter-spacing="1" fill="{T}">{org}</text>'),
             (f'<text {MONO} x="{tx}" y="{ty+50}" font-size="7.6" letter-spacing="1" fill="{T}">{req} · {canal}</text>')]
    o += [f'<g class="mg-t mg-t{i}">{l}</g>' for i, l in enumerate(lines)]
    # glifos chicos que se acomodan cerca del foco (△ ○ +), como en el efecto micrographic
    gx, gy = px + r + 8, py + r + 2
    o.append(f'<g class="mg-g" stroke="{NO}" stroke-width=".9" fill="none"><path d="M{gx} {gy}l3.5 -6 3.5 6z"/>'
             f'<circle cx="{gx+15}" cy="{gy-3}" r="2.6"/><path d="M{px+r+8} {py-r-4}h6M{px+r+11} {py-r-7}v6"/></g>')
    o.append(f'<g class="mg-g mg-g2">' + ''.join(f'<circle cx="{tx+i*6}" cy="{H-24}" r="{1.5 if h[i] % 3 == 0 else .8}" fill="{C if h[i] % 3 == 0 else NO}" opacity=".7"/>' for i in range(14)) + '</g>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" class="mg" role="img" aria-hidden="true">{"".join(o)}</svg>'

d = json.load(open(SRC, encoding='utf-8'))
os.makedirs(OUT, exist_ok=True)
for s in d['servicios']:
    open(os.path.join(OUT, s['id'] + '.svg'), 'w', encoding='utf-8').write(tile(s))
print(len(d['servicios']), 'micrográficos →', OUT)
