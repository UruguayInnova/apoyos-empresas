"""Genera el Excel a partir de data/servicios.json (el JSON es la fuente; el Excel no se edita a mano)."""
import json, sys
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill
from openpyxl.utils import get_column_letter
d = json.load(open(sys.argv[1], encoding='utf-8'))
wb = Workbook(); ws = wb.active; ws.title = 'Servicios'
COLS = [('ID', 10), ('Servicio', 34), ('Organismo', 16), ('Categoría', 20), ('Qué te da', 50), ('Para quién', 40),
        ('Forma jurídica', 14), ('Sector', 16), ('Tamaño', 14), ('Requisitos', 55), ('Canal', 16), ('Cómo acceder', 50),
        ('Enlace al trámite', 40), ('Costo', 26), ('Plazo', 26), ('Normativa', 24), ('Contacto', 34), ('Ficha oficial actualizada', 12),
        ('Fuentes', 40), ('Consultado', 11), ('Notas', 45)]
ws.append([c for c, _ in COLS])
for i, (_, w) in enumerate(COLS, 1): ws.column_dimensions[get_column_letter(i)].width = w
J = lambda v: '\n'.join(v) if isinstance(v, list) else (v or '')
for s in d['servicios']:
    f, ca = s.get('filtros', {}), s['como_acceder']
    ws.append([s['id'], s['nombre'], s['organismo']['sigla'], s['categoria'], s['que_entrega'], s['para_quien'],
               J(f.get('formas')) or 'Todas', J(f.get('sectores')) or 'Todos', J(f.get('tamanos')) or 'Todos',
               '\n'.join('• ' + r for r in s['requisitos']), J(ca['canal']), '\n'.join(f'{n}. {p}' for n, p in enumerate(ca['pasos'], 1)),
               ca.get('url_tramite', ''), s['costo'], s['plazo'], J(s['marco_normativo']), s.get('contacto', ''), s.get('actualizado', ''),
               J([x['url'] for x in s['fuentes']]), s['fuentes'][0]['consultada'], J(s['notas'])])
for c in ws[1]: c.font = Font(bold=True, color='FFFFFF'); c.fill = PatternFill('solid', fgColor='1F4E5F')
for row in ws.iter_rows(min_row=2):
    for c in row: c.alignment = Alignment(wrap_text=True, vertical='top')
ws.freeze_panes = 'C2'; ws.auto_filter.ref = ws.dimensions
m = wb.create_sheet('Acerca de')
for k, v in [('Base', d['meta']['titulo']), ('Consultado', d['meta']['consultado']), ('Servicios', d['meta']['servicios']),
             ('Criterio', d['meta']['criterio']), ('Fuente de verdad', 'data/servicios.json. Este Excel se genera con tools/json_a_excel.py: los cambios se hacen en el JSON.')]:
    m.append([k, v])
m.column_dimensions['A'].width = 18; m.column_dimensions['B'].width = 110
wb.save(sys.argv[2]); print('ok', sys.argv[2])
