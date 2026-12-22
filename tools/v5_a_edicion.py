"""Convierte Catalogo_Apoyos_UNE_v5.json al data/edicion.json del lector.

Conserva lo editorial de la edición anterior (títulos para empresas `tit`, perfiles, capítulos, fotos,
necesidades e instituciones) y toma del v5 todo lo factual: estado, fechas, montos, requisitos,
condiciones, canales y fuentes. Las ventanas estimadas salen de `estimaciones_historicas` del v5.

Uso: python3 -I v5_a_edicion.py CATALOGO_V5 EDICION_ANTERIOR SALIDA [TITULOS_NUEVOS.json]
"""
import json, re, sys, datetime as dt

v5 = json.load(open(sys.argv[1], encoding='utf-8'))
prev = json.load(open(sys.argv[2], encoding='utf-8'))
SAL = sys.argv[3]
TIT_NUEVOS = json.load(open(sys.argv[4], encoding='utf-8')) if len(sys.argv) > 4 else {}
EDIT = json.load(open(sys.argv[5], encoding='utf-8')) if len(sys.argv) > 5 else {}  # capa editorial: da, req, cond, contra, max, para

CORTE = dt.date.fromisoformat(v5['metadatos']['corte'])
FIN = dt.date(CORTE.year + 1, 12, 31)
PREV = {l['id']: l for l in prev['lineas']}
INS = {i['id']: i for i in v5['instrumentos']}
FUE = {f['id']: f for f in v5['fuentes']}

ESTADOS = {
    'abierto': ('Abierto ahora', 'disponible'), 'ventanilla_permanente': ('Ventanilla permanente', 'disponible'),
    'servicio_disponible': ('Servicio disponible', 'disponible'), 'incluida_en_plan': ('Incluida en un plan', 'disponible'),
    'proxima_apertura': ('Próxima apertura', 'proximo'), 'anunciada_sin_fecha': ('Anunciado sin fecha', 'proximo'),
    'por_evento': ('Según evento', 'proximo'), 'cerrado': ('Cerrado al corte', 'cerrado'),
    'revisar': ('A confirmar', 'cerrado'), 'por_verificar': ('A confirmar', 'cerrado'),
}
NEC = [  # misma regla que la edición anterior: finalidades y mecanismos
    ('empezar', ['Validar y poner en marcha el negocio'], []),
    ('financiar', ['Acceder a financiamiento e inversión'], ['Crédito o financiamiento reembolsable', 'Garantía o reducción de riesgo/costo financiero', 'Capital o coinversión']),
    ('innovar', ['Innovar', 'Valorización del conocimiento'], []), ('tecnologia', ['Adecuación Tecnológica'], []),
    ('gestion', ['Gestión y organización'], []), ('talento', ['Talento y competencias'], []),
    ('vender', ['Desarrollar ventas y mercado nacional'], []), ('exportar', ['Internacionalizar'], []),
    ('sostenible', ['Sostenibilidad, resiliencia y eficiencia ambiental'], []), ('crecer', ['Crecer y escalar'], []),
    ('redes', ['Fortalecer cooperación, redes y encadenamientos'], []),
]
TIPOS = {
    'dinero': ['Transferencia no reembolsable / subsidio', 'Premio o reconocimiento', 'Incentivo fiscal'],
    'credito': ['Crédito o financiamiento reembolsable', 'Garantía o reducción de riesgo/costo financiero', 'Capital o coinversión'],
    'asesoria': ['Prestación directa o servicio subsidiado', 'Información, orientación o derivación'],
    'mercado': ['Instrumento de demanda, Desafíos y regulación', 'Acceso a infraestructura, plataforma, licencia o activo'],
}
sin_cod = lambda s: re.sub(r'^[A-Z]\d+\s+', '', s).strip()

def fmt(m, u):
    if m is None: return None
    s = f"{m:,.0f}".replace(',', '.')
    return {'UYU': f'$ {s}', 'USD': f'USD {s}', 'UI': f'{s} UI', 'EUR': f'€ {s}'}.get(u, f"{s} {u or ''}".strip())

def perfiles(l, ins):
    txt = ' '.join(filter(None, [l.get('publico'), l.get('tamano'), l['nombre'], ins['nombre']])).lower()
    tam = (l.get('tamano') or '').lower(); p = set()
    if ins['organismo_responsable'] == 'INACOOP' or 'cooperativ' in txt: p.add('cooperativa')
    if 'emprend' in txt or 'startup' in txt or (l.get('madurez') or '').lower().startswith(('idea', 'puesta')): p.add('emprendimiento')
    for k, v in (('micro', 'micro'), ('peque', 'pequena'), ('mediana', 'mediana'), ('grande', 'grande')):
        if k in tam: p.add(v)
    if 'artesan' in txt: p.add('artesano')
    # los apoyos propios de cooperativas (INACOOP o con «cooperativ» en el nombre) no se muestran a empresas comunes
    if 'cooperativa' in p and (ins['organismo_responsable'] == 'INACOOP' or 'cooperativ' in (l['nombre'] + ins['nombre']).lower()):
        p -= {'micro', 'pequena', 'mediana', 'grande'}
    return sorted(p or {'micro', 'pequena', 'mediana', 'grande'})

roles, canales, montos = {}, {}, {}
for r in v5['roles']:
    if r['rol'] != 'responsable': roles.setdefault(r['linea_id'], []).append(r['organismo'])
for c in v5['canales']:
    canales.setdefault(c['linea_id'], []).append(c)
for m in v5['montos']:
    montos.setdefault(m['linea_id'], []).append(m)

EDX = {e['id']: e for e in v5['ediciones']}
ELX = {(x['edicion_id'], x['linea_id']): x for x in v5['ediciones_lineas']}
TARJ = {t['linea_id']: t for t in v5['vistas']['tarjetas_linea']}
REG = {}
for r in v5['reglas']: REG.setdefault(r['linea_id'], []).append(r)
NO_ORG = re.compile(r'instituciones|centros|microfin|empresas|cooperativas|universidad|bancos|incubadora|federaci|entidades|consultor|proveedores|organizaciones', re.I)
def via_de(c):
    if not c or c.get('alcance') != 'Intermediario': return None
    r = (c.get('receptor') or c.get('tipo') or '')
    if re.search(r'microfinanz', r, re.I): return 'microfinancieras'
    if re.search(r'banco|brou', r, re.I): return 'bancos'
    if re.search(r'adherid', r, re.I): return 'instituciones adheridas'
    if not r: return None
    return r if r.split()[0].isupper() else r[:1].lower() + r[1:]
def nota_de(lid):
    for r in REG.get(lid, []):
        if r['caracter'] == 'Condición consignada' and len(r['texto']) <= 140 and re.search(r'sujet|disponibilidad de fondos|cupo|agotar', r['texto'], re.I):
            return r['texto']
    return None
lineas, nuevas, sin_tit = [], [], []
for l in v5['lineas']:
    ins = INS[l['instrumento_id']]; old = PREV.get(l['id'], {})
    etq, grp = ESTADOS[l['estado']]
    fins = [l['finalidad']] + [sin_cod(x) for x in l.get('otras_finalidades') or []]
    mecs = [l['mecanismo']] + list(l.get('complementos') or [])
    ms = montos.get(l['id'], [])
    base = [m for m in ms if m['edicion_id'] is None] or [m for m in ms if m['edicion_id'] == l.get('edicion_preferida_id')] or ms
    vistos, mt = set(), []
    for m in base:
        t = fmt(m['importe'], m['unidad']); k = (t, m['concepto'])
        if t and k not in vistos: vistos.add(k); mt.append({'t': t, 'c': m['concepto']})
    contra = l.get('contrapartida')
    if contra and ' detalle ' in ' ' + contra: contra = contra.split('detalle', 1)[1].strip()
    sol = next((c for c in canales.get(l['id'], []) if c['uso'] == 'solicitud' and c.get('url')), None)
    tit = old.get('tit') or TIT_NUEVOS.get(l['id'])
    if l['id'] not in PREV: nuevas.append(l['id'])
    if not tit: sin_tit.append(l['id'])
    rec = {
        'id': l['id'], 'ins': ins['nombre'], 'lin': l['nombre'], 'tit': tit, 'inst': ins['organismo_responsable'],
        'res': l.get('descripcion'), 'est': grp, 'estl': etq, 'vig': l.get('evidencia_estado'),
        'nec': [n for n, f, m in NEC if set(fins) & set(f) or set(mecs) & set(m)],
        'tipos': [k for k, v in TIPOS.items() if set(mecs) & set(v)],
        'perf': old.get('perf') or perfiles(l, ins),
        'pub': l.get('publico'), 'sector': l.get('sector'), 'mec': l['mecanismo'], 'fin': l['finalidad'],
        'acc': l.get('modalidad'), 'apoyos': [sin_cod(a) for a in l.get('apoyos') or []],
        'req': l.get('requisitos') or [], 'cond': l.get('condiciones') or [], 'serv': l.get('servicios') or [],
        'comp': l.get('compromisos') or [], 'contra': contra, 'plazo': l.get('plazo'),
        'ent': roles.get(l['id'], []), 'max': fmt(l.get('tope'), l.get('unidad')) or (lambda b: fmt(b['importe'], b['unidad']) if b else None)(max((m for m in base if m.get('importe')), key=lambda m: m['importe'], default=None)),
        'montos': mt[:6],
        'post': {'ficha': l.get('ficha'), 'bases': l.get('bases'), 'contacto': sol['url'] if sol else None},
        'fuentes': [{'id': f, 'titulo': FUE[f].get('titulo'), 'url': FUE[f].get('url'), 'consultada': FUE[f].get('consulta')}
                    for f in (l.get('fuentes_ids') or []) if f in FUE][:4],
        'cap': old.get('cap', []),
    }
    edp = EDX.get(l.get('edicion_preferida_id')) or {}
    tj = TARJ.get(l['id'], {})
    canal = next((c for c in canales.get(l['id'], []) if c['uso'] == 'solicitud'), None)
    rec.update({
        'iid': l['instrumento_id'], 'cert': tj.get('certeza_fechas') or edp.get('certeza_fechas'),
        'a': tj.get('apertura') or edp.get('apertura') or l.get('apertura_registrada'),
        'z': tj.get('cierre') or edp.get('cierre') or l.get('cierre_registrado'),
        'hz': tj.get('hora_cierre') or edp.get('hora_cierre'),
        'via': via_de(canal), 'nota': nota_de(l['id']),
        'edf': (ELX.get((edp.get('id'), l['id'])) or {}).get('ficha') or l.get('ficha'),
        'orgs': [o for o in roles.get(l['id'], []) if not NO_ORG.search(o) and ',' not in o and not o.upper().startswith(ins['organismo_responsable'].upper()) and not re.search(r'intermediari|inversores', o, re.I)][:2],
        'hoy': bool(tj.get('mostrar_para_pedir_hoy')),
    })
    for k, v in (EDIT.get(l['id']) or {}).items():
        if k in ('da', 'req', 'cond', 'contra', 'max', 'para'): rec[k] = v
    if not rec['tit']: rec.pop('tit')
    lineas.append(rec)

# ---------- calendario
EL = {}
for x in v5['ediciones_lineas']: EL.setdefault(x['edicion_id'], []).append(x['linea_id'])
IDS = {l['id'] for l in lineas}; CAPS = {l['id']: l['cap'] for l in lineas}
D = lambda s: dt.date.fromisoformat(s) if s else None
cal = []
def base(e, lids):
    ins = INS[e['instrumento_id']]; lids = [x for x in lids if x in IDS]
    return {'id': e['id'], 'ins': ins['nombre'], 'inst': ins['organismo_responsable'], 'lineas': lids,
            'cap': sorted({c for x in lids for c in CAPS.get(x, [])})}
con_futura = {e['instrumento_id'] for e in v5['ediciones'] if e['estado_registrado'] in ('proxima_apertura', 'anunciada_sin_fecha')}
EDS = {e['id']: e for e in v5['ediciones']}
for e in v5['ediciones']:
    b = base(e, EL.get(e['id'], []))
    if not b['lineas']: continue
    ap, ci, st = D(e['apertura']), D(e['cierre']), e['estado_registrado']
    if st in ('abierto', 'proxima_apertura'):
        if ci and ci < CORTE: continue
        if not ap and st == 'proxima_apertura':
            cal.append({**b, 'tipo': 'anunciada', 'desde': None, 'hasta': None, 'nota': 'Próxima apertura anunciada, sin fecha publicada.'}); continue
        cal.append({**b, 'tipo': 'confirmada' if st == 'proxima_apertura' else 'abierta', 'desde': (ap or CORTE).isoformat(),
                    'hasta': ci.isoformat() if ci else None,
                    'nota': 'Fechas oficiales publicadas.' if e['certeza_fechas'] == 'fechas_publicadas' else 'Fechas a confirmar con la institución.'})
    elif st == 'ventanilla_permanente':
        cal.append({**b, 'tipo': 'ventanilla', 'desde': None, 'hasta': None, 'nota': 'Se puede presentar en cualquier momento.'})
    elif st == 'anunciada_sin_fecha':
        cal.append({**b, 'tipo': 'anunciada', 'desde': None, 'hasta': None, 'nota': 'La institución anunció una nueva edición sin fechas.'})
for h in v5['estimaciones_historicas']:
    e = EDS.get(h['edicion_origen_id'])
    if not e or e['instrumento_id'] in con_futura: continue
    a2, c2 = D(h['apertura_estimada']), D(h['cierre_estimado'])
    if not a2 or not c2 or c2 < CORTE or a2 > FIN: continue
    lids = [x.strip() for x in re.split(r'[;,·\s]+', h.get('lineas_origen') or '') if x.strip()] or EL.get(e['id'], [])
    b = base(e, lids)
    if not b['lineas']: continue
    ap, ci = D(e['apertura']), D(e['cierre'])
    cal.append({**b, 'id': e['id'] + '-est', 'tipo': 'estimada', 'desde': a2.isoformat(), 'hasta': c2.isoformat(),
                'nota': f"La edición anterior {'abrió el ' + ap.strftime('%d/%m') + ' y ' if ap else ''}{'cerró el ' + ci.strftime('%d/%m/%Y') if ci else 'no tiene cierre registrado'}. Sin fechas nuevas publicadas."})
vis, calf = {}, []
for e in sorted(cal, key=lambda e: (e['desde'] or '0000', e['ins'])):
    k = (e['ins'], e['tipo'], (e['desde'] or '')[:7], e['hasta'])
    if k in vis:
        p = vis[k]; p['lineas'] = sorted(set(p['lineas'] + e['lineas'])); p['cap'] = sorted(set(p['cap'] + e['cap'])); continue
    vis[k] = e; calf.append(e)

# ---------- instituciones
insts = []
for i in prev['instituciones']:
    ls = [l for l in lineas if l['inst'].upper() == i['id'].upper()]
    insts.append(dict(i, lineas=len(ls), disponibles=sum(l['est'] != 'cerrado' for l in ls),
                      nec=sorted({n for l in ls for n in l['nec']})))

out = {
    'meta': {'corte': CORTE.isoformat(), 'origen': f"Catálogo de apoyos a empresas, versión {v5['metadatos'].get('version_fuente')} (corte {CORTE.isoformat()})",
             'abiertas': sum(l['est'] == 'disponible' for l in lineas), 'proximas': sum(l['est'] == 'proximo' for l in lineas), 'lineas': len(lineas)},
    'necesidades': prev['necesidades'], 'capitulos': prev['capitulos'], 'fotos': prev['fotos'],
    'instituciones': insts, 'lineas': lineas, 'calendario': calf,
    'instrumentos': [{'id': i['id'], 'n': i['nombre'], 'inst': i['organismo_responsable']} for i in v5['instrumentos']],
}
json.dump(out, open(SAL, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('lineas', len(lineas), out['meta'], 'nuevas', nuevas, 'sin tit', sin_tit)
print('calendario', len(calf), {t: sum(e['tipo'] == t for e in calf) for t in ['abierta', 'confirmada', 'ventanilla', 'anunciada', 'estimada']})
print('quitadas', [k for k in PREV if k not in IDS])
