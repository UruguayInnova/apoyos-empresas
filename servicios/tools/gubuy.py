"""Lee el catálogo oficial de trámites de gub.uy: búsqueda por palabras y ficha estructurada de un trámite."""
import re, html, json, sys, urllib.request, urllib.parse, time
UA = {'User-Agent': 'apoyos-empresas-relevamiento/1.0'}
def get(url, tries=3):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
                return r.status, r.read().decode('utf-8', 'replace')
        except urllib.error.HTTPError as e:
            if e.code == 404: return 404, ''
            time.sleep(2 * (i + 1))
        except Exception:
            time.sleep(2 * (i + 1))
    return 0, ''
def txt(s):
    s = re.sub(r'(?s)<(script|style|noscript).*?</\1>', '', s)
    s = re.sub(r'<(br|/p|/li|/h[1-6]|/div|/tr)[^>]*>', '\n', s)
    s = re.sub(r'<li[^>]*>', '\n- ', s)
    s = re.sub(r'<[^>]+>', '', s)
    s = html.unescape(s).replace('\xa0', ' ')
    return '\n'.join(l.strip() for l in s.split('\n') if l.strip())
def buscar(q, paginas=1):
    out = []
    for p in range(paginas):
        st, s = get('https://www.gub.uy/tramites/buscar?' + urllib.parse.urlencode({'search_api_fulltext': q, **({'page': p} if p else {})}))
        for slug, t in re.findall(r'href="https://www\.gub\.uy/tramites/([a-z0-9-]{6,})"[^>]*>\s*(?:<[^>]+>\s*)*([^<]{4,})', s):
            if slug not in ('buscar',) and (slug, t.strip()) not in out: out.append((slug, t.strip()))
    return out
def _cut(t, a, ends):
    i = t.find(a)
    if i < 0: return ''
    i += len(a); k = min([x for x in (t.find(e, i) for e in ends) if x >= 0] or [len(t)])
    return t[i:k].strip(' -\n')
def ficha(slug):
    url = f'https://www.gub.uy/tramites/{slug}'
    st, s = get(url + '?min=true')
    if st != 200: return {'slug': slug, 'url': url, 'error': st}
    t = txt(s)
    t = '\n'.join(l for l in t.split('\n') if l.strip('- '))
    upd = re.search(r'Última actualización:\s*([\d/]+)', t)
    tit = re.search(r'^-?\s*(.*?) \| Trámites', t, re.M)
    cab = _cut(t, 'LinkedIn\n', ['\n'])
    titulo = tit.group(1).strip() if tit else ''
    org = cab.replace(titulo, '').strip() if titulo and cab.endswith(titulo) else cab
    t2 = re.sub(r'Las Entidades Públicas no podrán exigir.*?\n(Incumplimiento del Decreto 353/23 - Recepción de denuncia\n)?', '', t, flags=re.S)
    END = ['Iniciar Trámite en Línea', 'Iniciar trámite en línea', '\nRequisitos\n', 'Otros datos de interés', '\nCostos\n', 'Vías disponibles', '¿Qué se necesita?', '¿Cómo se hace?', '¿Dónde y cuándo', 'Enlaces relacionados', 'Los campos indicados']
    intro = _cut(t2, cab + '\n', END) if cab else ''
    costo = re.search(r'Costos\n(.*?)\n', t2)
    vias = _cut(t2, 'Vías disponibles para realizar el trámite', ['Todas las vías', '¿Qué se necesita?'])
    return {'slug': slug, 'url': url, 'titulo': titulo, 'organismo': org, 'actualizado': upd.group(1) if upd else None,
            'en_linea': 'Iniciar Trámite en Línea' in t or 'Iniciar trámite en línea' in t,
            'que_es': intro[:3000], 'requisitos': _cut(t2, '\nRequisitos\n', END[3:] + ['Iniciar Trámite']) [:2500],
            'otros': _cut(t2, 'Otros datos de interés', ['Iniciar Trámite', '\nCostos\n', 'Vías disponibles'])[:2000],
            'costo': costo.group(1).strip() if costo else None, 'vias': [v for v in vias.split('\n') if v.strip()],
            'como': _cut(t2, '¿Cómo se hace?', ['¿Dónde y cuándo', 'Enlaces relacionados', 'Los campos indicados', 'Enviar una consulta'])[:2500],
            'donde': _cut(t2, '¿Dónde y cuándo se realiza?', ['Enlaces relacionados', 'Los campos indicados', 'Enviar una consulta'])[:1200]}
if __name__ == '__main__':
    if sys.argv[1] == 'buscar':
        for q in sys.argv[2:]:
            print('##', q)
            for slug, t in buscar(q): print('  ', slug, '|', t)
    else:
        print(json.dumps([ficha(x) for x in sys.argv[2:]], ensure_ascii=False, indent=1))
