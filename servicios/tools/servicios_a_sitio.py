"""Genera la versión del sitio (lector/data/servicios.json) a partir de data/servicios.json.
Suma la capa orientada a la empresa: título en su voz, necesidades (mismos ids que el catálogo),
perfil (tamaños, etapas, sectores) y la ilustración de su categoría."""
import json, sys
src, dst = sys.argv[1], sys.argv[2]
B = json.load(open(src, encoding='utf-8'))
E, M, P, G = 'emprendimiento', 'micro', 'pequena', 'mediana'
CAPA = {  # id: (título para la empresa, necesidades, tamaños|None, etapas|None, sectores|None, solo)
 'SRV-001': ('Hacer los trámites del Estado en línea', ['empezar', 'gestion'], None, None, None, None),
 'SRV-002': ('Formalizarte como empresa unipersonal', ['empezar'], [E, M, P], ['idea', 'marcha'], None, None),
 'SRV-003': ('Formalizarte con Monotributo', ['empezar'], [E, M], ['idea', 'marcha'], None, None),
 'SRV-004': ('Formalizarte con Monotributo Social', ['empezar'], [E, M], ['idea', 'marcha'], None, None),
 'SRV-005': ('Crear una sociedad simplificada (SAS)', ['empezar', 'crecer'], [E, M, P], ['idea', 'marcha', 'escala'], None, None),
 'SRV-006': ('Acreditar que tu empresa es pyme', ['gestion', 'vender', 'exportar', 'empezar'], [E, M, P, G], None, None, None),
 'SRV-007': ('Registrarte para venderle al Estado', ['vender'], None, None, None, None),
 'SRV-008': ('Tener ventaja al venderle al Estado', ['vender'], [E, M, P, G], None, None, None),
 'SRV-009': ('Hacer tus trámites de comercio exterior en un solo lugar', ['exportar'], None, None, None, None),
 'SRV-010': ('Exportar envíos chicos sin pagar tributos', ['exportar'], [E, M, P], None, None, None),
 'SRV-011': ('Despachar más rápido en Aduana', ['exportar'], [P, G, 'grande'], None, None, None),
 'SRV-012': ('Certificar en línea el origen de tu producto', ['exportar'], None, None, None, None),
 'SRV-013': ('Declarar vos el origen de tu producto', ['exportar'], None, None, None, None),
 'SRV-014': ('Importar insumos sin tributos para producir y exportar', ['exportar', 'tecnologia'], None, None, None, None),
 'SRV-015': ('Recuperar tributos cuando exportás', ['exportar', 'financiar'], None, None, None, None),
 'SRV-016': ('Recibir orientación para exportar', ['exportar'], None, None, None, None),
 'SRV-017': ('Conocer tu mercado de destino', ['exportar'], None, None, None, None),
 'SRV-018': ('Ver quién exporta qué y a dónde', ['exportar', 'vender'], None, None, None, None),
 'SRV-019': ('Consultar los aranceles de tu producto', ['exportar'], None, None, None, None),
 'SRV-020': ('Saber en qué países tenés preferencias arancelarias', ['exportar'], None, None, None, None),
 'SRV-021': ('Medir si tu empresa está lista para exportar', ['exportar'], None, ['marcha', 'operacion', 'exporta'], None, None),
 'SRV-022': ('Seguir paso a paso el camino para exportar', ['exportar'], None, None, None, None),
 'SRV-023': ('Formarte para llegar a nuevos mercados desde tu departamento', ['exportar', 'vender', 'talento'], None, None, None, None),
 'SRV-024': ('Vender al exterior por internet', ['exportar', 'vender', 'tecnologia'], None, None, None, None),
 'SRV-025': ('Aprender lo básico para exportar', ['exportar', 'talento'], None, None, None, None),
 'SRV-026': ('Mostrar tu empresa a compradores del exterior', ['exportar', 'vender'], None, None, None, None),
 'SRV-027': ('Ir a ferias y rondas de negocios en el exterior', ['exportar', 'vender'], None, None, None, None),
 'SRV-028': ('Usar la Marca País en tus productos', ['exportar', 'vender'], None, None, None, None),
 'SRV-029': ('Pagar menos impuestos cuando invertís', ['financiar', 'crecer', 'tecnologia'], [P, G, 'grande'], None, None, None),
 'SRV-030': ('Obtener el dictamen para importar los bienes de tu proyecto', ['crecer', 'tecnologia'], [P, G, 'grande'], None, None, None),
 'SRV-031': ('Instalarte en un parque industrial o tecnológico', ['crecer'], [P, G, 'grande'], None, None, None),
 'SRV-032': ('Descontar aportes patronales si estás en un parque industrial', ['crecer', 'financiar'], [P, G, 'grande'], None, None, None),
 'SRV-033': ('Operar desde una zona franca', ['crecer', 'exportar'], [P, G, 'grande'], None, None, None),
 'SRV-034': ('Cobrar por la energía que ahorraste', ['sostenible', 'financiar'], None, None, None, None),
 'SRV-035': ('Proteger tu marca', ['innovar', 'vender', 'empezar'], None, None, None, None),
 'SRV-036': ('Proteger tu invento o tu diseño', ['innovar'], None, None, None, None),
 'SRV-037': ('Registrar los derechos de tu obra', ['innovar'], None, None, ['Editorial', 'Audiovisual y videojuegos'], None),
 'SRV-038': ('Figurar en el directorio de empresas industriales', ['vender'], None, None, ['Industria manufacturera, otras ramas', 'Metalmecánica', 'Alimentos y bebidas', 'Forestal maderero'], None),
 'SRV-039': ('Enterarte de ferias y capacitaciones para artesanos', ['vender', 'redes'], None, None, None, 'art'),
 'SRV-040': ('Respaldar tu evento con la declaratoria turística', ['vender'], None, None, ['Turismo'], None),
 'SRV-041': ('Consultar si una práctica comercial respeta la libre competencia', ['gestion'], None, None, None, None),
 'SRV-042': ('Encontrar personal para tu empresa', ['talento'], None, None, None, None),
 'SRV-043': ('Recibir un subsidio cuando contratás', ['talento', 'financiar'], None, None, None, None),
 'SRV-044': ('Tener un asesor para tu empresa en tu departamento', ['gestion', 'empezar', 'financiar', 'crecer'], [E, M, P, G], None, None, None),
 'SRV-045': ('Ordenar las finanzas de tu negocio', ['gestion', 'financiar', 'empezar'], [E, M, P], None, None, None),
 'SRV-046': ('Hacer en línea los trámites de tu cooperativa', ['gestion', 'redes'], None, None, None, 'coop'),
 'SRV-047': ('Seguir el clima y el agua para tu producción', ['tecnologia', 'sostenible'], None, None, ['Agropecuario y forestal'], None),
}
ILU = {'Digital y formalización': 'formalizacion', 'Calidad y certificación': 'certificacion', 'Compras públicas': 'compras',
       'Comercio exterior': 'comex', 'Información e inteligencia comercial': 'informacion', 'Formación': 'formacion',
       'Promoción y marca': 'promocion', 'Asesoramiento': 'asesoramiento', 'Inversión e incentivos fiscales': 'inversion',
       'Localización e infraestructura': 'localizacion', 'Propiedad intelectual': 'propiedad', 'Registros sectoriales': 'registros',
       'Empleo y talento': 'empleo'}
ILU_ID = {'SRV-001': 'identidad', 'SRV-005': 'sociedad', 'SRV-011': 'aduana', 'SRV-012': 'origen', 'SRV-013': 'origen', 'SRV-014': 'aduana', 'SRV-015': 'aduana',
  'SRV-017': 'mapa', 'SRV-020': 'mapa', 'SRV-021': 'test', 'SRV-022': 'mapa', 'SRV-023': 'taller', 'SRV-026': 'catalogo', 'SRV-028': 'marca_pais',
  'SRV-032': 'inversion', 'SRV-034': 'energia', 'SRV-035': 'marca', 'SRV-037': 'autor', 'SRV-039': 'artesania', 'SRV-040': 'turismo',
  'SRV-043': 'subsidio', 'SRV-045': 'finanzas', 'SRV-046': 'coop', 'SRV-047': 'clima'}
KP = {'SRV-001': 'GRATIS', 'SRV-002': 'TIMBRE $ 270', 'SRV-003': 'TIMBRE $ 270', 'SRV-004': 'SIN TIMBRE', 'SRV-005': 'SAS DIGITAL', 'SRV-006': 'GRATIS · EN LÍNEA', 'SRV-007': 'GRATIS · 1 VEZ', 'SRV-008': 'RESERVA 10%', 'SRV-009': '1 VENTANILLA', 'SRV-010': 'HASTA US$ 2.000', 'SRV-011': 'TRATO PREFERENTE', 'SRV-012': 'SIN PAPEL', 'SRV-013': 'UE · MERCOSUR', 'SRV-014': 'SIN TRIBUTOS', 'SRV-015': 'CIF ≤ 80% FOB', 'SRV-016': 'ACOMPAÑAMIENTO', 'SRV-017': 'PAÍSES · SECTORES', 'SRV-018': 'QUIÉN EXPORTA QUÉ', 'SRV-019': 'POR NCM', 'SRV-020': 'ACUERDOS VIGENTES', 'SRV-021': 'AUTODIAGNÓSTICO', 'SRV-022': 'PASO A PASO', 'SRV-023': '19 DEPARTAMENTOS', 'SRV-024': 'MARKETPLACES', 'SRV-025': 'ACCESO LIBRE', 'SRV-026': 'COMPRADORES', 'SRV-027': 'FERIAS · MISIONES', 'SRV-028': '4 PILARES', 'SRV-029': 'EXONERA IRAE', 'SRV-030': '20 DÍAS ANTES', 'SRV-031': 'PARQUE HABILITADO', 'SRV-032': '5 AÑOS', 'SRV-033': 'ZONA FRANCA', 'SRV-034': 'SEGÚN EL AHORRO', 'SRV-035': '-80% PYME', 'SRV-036': 'INVENTO · DISEÑO', 'SRV-037': '0,75 UR', 'SRV-038': 'CERTIFICADO 1 AÑO', 'SRV-039': 'GRATIS', 'SRV-040': '90 DÍAS ANTES', 'SRV-041': 'GRATIS', 'SRV-042': 'GRATIS', 'SRV-043': 'HASTA 80%', 'SRV-044': 'EN TU DEPARTAMENTO', 'SRV-045': 'GRATIS', 'SRV-046': 'COOPERATIVAS', 'SRV-047': 'CLIMA · AGUA'}
DISP = {'SRV-023': 'Por ediciones en cada departamento', 'SRV-027': 'Según la agenda de cada actividad', 'SRV-034': 'Por convocatorias del MIEM'}
NI = B['meta']['no_informado']
out = []
for s in B['servicios']:
    tit, nec, perf, et, sec, solo = CAPA[s['id']]
    req = [r for r in s['requisitos'] if not r.startswith('Ninguno')]
    libre = len(req) < len(s['requisitos'])
    costo = s['costo']
    out.append({'id': s['id'], 'tit': tit, 'n': s['nombre'], 'org': s['organismo'], 'cat': s['categoria'], 'ilu': ILU_ID.get(s['id'], ILU[s['categoria']]), 'disp': DISP.get(s['id'], ''), 'kp': KP[s['id']],
                'da': s['que_entrega'], 'para': s['para_quien'], 'req': req, 'libre': libre,
                'canal': s['como_acceder']['canal'], 'pasos': s['como_acceder']['pasos'], 'url': s['como_acceder'].get('url_tramite', ''),
                'costo': '' if costo == NI else costo, 'gratis': costo.startswith('Gratuito'), 'plazo': '' if s['plazo'] == NI else s['plazo'],
                'norma': s['marco_normativo'], 'contacto': s.get('contacto', ''), 'act': s.get('actualizado', ''),
                'fuentes': s['fuentes'], 'notas': s['notas'], 'lin': s.get('vinculo_catalogo', ''),
                'nec': nec, 'perf': perf, 'et': et, 'sec': sec, 'solo': solo})
assert len(out) == len(CAPA)
json.dump({'meta': {'consultado': B['meta']['consultado'], 'servicios': len(out), 'criterio': B['meta']['criterio']}, 'servicios': out},
          open(dst, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(out), 'servicios →', dst)
