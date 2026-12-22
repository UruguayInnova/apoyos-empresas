"""Arma data/servicios.json a partir de las fichas verificadas (fuentes oficiales).
Cada servicio lleva sus fuentes y la fecha de consulta. Lo que la fuente no dice queda como 'No informado'."""
import json, sys
HOY = '2026-12-22'
NI = 'No informado en la fuente oficial'
G = 'https://www.gub.uy/tramites/'
S = []
def s(**k):
    k.setdefault('filtros', {}); k.setdefault('costo', NI); k.setdefault('plazo', NI)
    k.setdefault('marco_normativo', []); k.setdefault('notas', [])
    k['fuentes'] = [{'url': u, 'consultada': HOY} for u in k.pop('fuentes')]
    k['id'] = 'SRV-%03d' % (len(S) + 1); S.append(k)

ORG = {'MIEM-DINAPYME': 'Ministerio de Industria, Energía y Minería · Dinapyme',
       'MIEM-DNI': 'Ministerio de Industria, Energía y Minería · Dirección Nacional de Industrias',
       'MIEM-DNPI': 'Ministerio de Industria, Energía y Minería · Propiedad Industrial (DNPI)',
       'MIEM-DNE': 'Ministerio de Industria, Energía y Minería · Dirección Nacional de Energía',
       'MEF': 'Ministerio de Economía y Finanzas', 'MEF-COMAP': 'Ministerio de Economía y Finanzas · COMAP',
       'MEF-ZF': 'Ministerio de Economía y Finanzas · Área Zonas Francas', 'DNA': 'Dirección Nacional de Aduanas',
       'DGI': 'Dirección General Impositiva', 'MTSS': 'Ministerio de Trabajo y Seguridad Social',
       'MIDES': 'Ministerio de Desarrollo Social', 'MINTUR': 'Ministerio de Turismo',
       'MEC-BN': 'Ministerio de Educación y Cultura · Biblioteca Nacional', 'ARCE': 'Agencia Reguladora de Compras Estatales',
       'UXXI': 'Uruguay XXI', 'VUCE': 'VUCE (gestionada por Uruguay XXI)', 'ANDE': 'Agencia Nacional de Desarrollo',
       'AGESIC': 'Agesic', 'INIA': 'Instituto Nacional de Investigación Agropecuaria', 'INACOOP': 'Instituto Nacional del Cooperativismo'}
def o(sig): return {'sigla': sig.split('-')[0], 'nombre': ORG[sig]}

# ---------- Formalización e identidad ----------
s(nombre='Usuario gub.uy (identidad digital)', organismo=o('AGESIC'), categoria='Digital y formalización',
  que_entrega='Una identidad digital para hacer en línea los trámites del Estado. Es la puerta de entrada a casi todos los servicios de esta base.',
  para_quien='Cualquier persona mayor de 18 años que haga trámites por su empresa.',
  requisitos=['Nombre y apellido', 'Documento de identidad', 'Correo electrónico personal y activo, no usado en otro usuario', 'Ser mayor de 18 años'],
  como_acceder={'canal': ['En línea', 'Presencial (para validar identidad)'], 'pasos': ['Crear el usuario en línea', 'Para trámites que piden más seguridad, validar la identidad en un Punto de Atención a la Ciudadanía, MIDES, DGI u otra oficina habilitada'], 'url_tramite': G + 'identidad-digital-usuario-gubuy-creacion-usuario-gubuy'},
  costo='Gratuito', contacto='info@agesic.gub.uy', fuentes=[G + 'identidad-digital-usuario-gubuy-creacion-usuario-gubuy'], actualizado='28/09/2026')

s(nombre='Inscripción de empresa unipersonal', organismo=o('DGI'), categoria='Digital y formalización',
  que_entrega='Tu alta como contribuyente ante DGI para empezar a facturar como empresa unipersonal.',
  para_quien='Personas físicas que van a iniciar una actividad económica.', filtros={'formas': ['Unipersonal']},
  requisitos=['Formulario 0351 de inscripción, con firma autógrafa o electrónica avanzada', 'Formulario 0354 si tenés más de un local'],
  como_acceder={'canal': ['En línea', 'Presencial'], 'pasos': ['Entrar con usuario y contraseña de DGI', 'Gestión de empresas › Inscribir o reiniciar empresa › Unipersonal', 'Completar los datos y confirmar'], 'url_tramite': G + 'inscripcion-empresa-unipersonal'},
  costo='Timbre profesional de $270 (vigente en 2026)', plazo='En línea: dentro del mes de inicio de actividades, o hasta 10 días antes si empezás el mes siguiente. Presencial: hasta 10 días antes del inicio.',
  contacto='Local DGI Montevideo: Fernández Crespo 1534, Sector RUT', fuentes=[G + 'inscripcion-empresa-unipersonal'], actualizado='01/12/2026',
  notas=['No cumplir los plazos genera sanciones.'])

s(nombre='Inscripción en Monotributo', organismo=o('DGI'), categoria='Digital y formalización',
  que_entrega='Formalizarte con un régimen simplificado que unifica aportes e impuestos en un pago.',
  para_quien='Personas físicas con actividad de pequeña dimensión que cumplen las condiciones del régimen de Monotributo.', filtros={'formas': ['Unipersonal'], 'tamanos': ['micro']},
  requisitos=['Formulario 0351 con firma autógrafa o electrónica avanzada', 'Domicilio fiscal completo (calle, número y entrecalles, o padrón)'],
  como_acceder={'canal': ['En línea', 'Presencial'], 'pasos': ['Entrar con usuario y contraseña de DGI', 'Gestión de empresas › Inscribir o reiniciar empresa › Unipersonal › Monotributo - Común', 'Completar los datos'], 'url_tramite': G + 'inscripcion-empresa-unipersonal-monotributo'},
  costo='Timbre profesional de $270 (vigente en 2026)', plazo='Igual que la unipersonal: dentro del mes de inicio o hasta 10 días antes.',
  fuentes=[G + 'inscripcion-empresa-unipersonal-monotributo'], actualizado='27/11/2026',
  notas=['Los topes de facturación y actividades admitidas del Monotributo no figuran en la ficha: verificarlos en DGI/BPS.'])

s(nombre='Monotributo Social MIDES', organismo=o('MIDES'), categoria='Digital y formalización',
  que_entrega='Formalizar ante BPS y DGI una actividad independiente con aportes reducidos, sin pagar timbre.',
  para_quien='Personas mayores de 18 años en situación de vulnerabilidad social con una actividad independiente, individual o asociativa.', filtros={'formas': ['Unipersonal', 'Emprendimiento asociativo'], 'tamanos': ['micro']},
  requisitos=['Ser mayor de 18 años', 'Estar en situación de vulnerabilidad social (lo evalúa MIDES)', 'Actividad independiente (no se admite servicio doméstico, construcción ni trabajo en relación de dependencia)', 'Cédula y fecha de nacimiento tuya y de tu núcleo familiar'],
  como_acceder={'canal': ['En línea', 'Presencial'], 'pasos': ['Iniciar la solicitud en línea o en una oficina MIDES', 'MIDES evalúa la solicitud'], 'url_tramite': G + 'inscripcion-monotributo-social-mides'},
  costo='Gratuito', plazo='Alrededor de un mes. Vigencia: cuatro años.', marco_normativo=['Ley 18.874'],
  contacto='MIDES, 18 de Julio 1453 · tel. 2400 0302 int. 1564 y 1343 · oficinas MIDES en todo el país', fuentes=[G + 'inscripcion-monotributo-social-mides'], actualizado='13/06/2023',
  notas=['La ficha oficial no se actualiza desde 2023: confirmar condiciones vigentes.'])

s(nombre='Inscripción de una SAS (Sociedad por Acciones Simplificada)', organismo=o('DGI'), categoria='Digital y formalización',
  que_entrega='Constituir e inscribir una sociedad simplificada. La modalidad SAS digital se hace entera en línea.',
  para_quien='Emprendimientos que quieren operar como sociedad con socios o inversores.', filtros={'formas': ['SAS']},
  requisitos=['Usuario gub.uy y firma electrónica avanzada (para SAS digital)', 'Formulario 0351 con la fecha y número de inscripción en DGR (otras modalidades)', 'Domicilio fiscal completo'],
  como_acceder={'canal': ['En línea', 'Presencial'], 'pasos': ['SAS digital: entrar por "Registro de una SAS - Persona física" en gub.uy', 'Otras modalidades: inscribir en DGI dentro de los 30 días de constituida'], 'url_tramite': G + 'inscripcion-sociedad-acciones-simplificadas-sas'},
  costo='Timbre profesional de $270 (vigente en 2026) en la inscripción ante DGI', plazo='Dentro de los 30 días corridos desde la constitución.', marco_normativo=['Ley 19.820'],
  fuentes=[G + 'inscripcion-sociedad-acciones-simplificadas-sas'], actualizado='22/09/2026',
  notas=['El programa "Empresa en el Día" terminó el 31/12/2025.'])

s(nombre='Certificado Pyme', organismo=o('MIEM-DINAPYME'), categoria='Calidad y certificación',
  que_entrega='Un certificado que acredita que tu empresa es micro, pequeña o mediana. Lo piden casi todos los programas de Dinapyme, TU Exporta y otros apoyos.',
  para_quien='Micro, pequeñas y medianas empresas de cualquier sector y forma jurídica.', filtros={'tamanos': ['micro', 'pequeña', 'mediana']},
  requisitos=['Formulario 6906 de DGI (datos registrales)', 'Formulario de situación del contribuyente de BPS (salvo monotributistas y literal E)', 'SA y SAS: Formulario B del BCU (beneficiarios finales)', 'Estatuto o contrato social (SRL, cooperativas, asociaciones civiles)', 'Planilla de Control de Trabajo del MTSS, si tenés personal', 'Última declaración jurada anual ante DGI, si la presentás'],
  como_acceder={'canal': ['En línea'], 'pasos': ['Entrar con usuario gub.uy', 'Completar el formulario web y enviarlo', 'Guardar el número de trámite que llega por correo'], 'url_tramite': G + 'certificado-pyme'},
  costo='Gratuito', marco_normativo=['Decreto 504/007'], contacto='certificados.dinapyme@miem.gub.uy · Rincón 719 piso 2, of. 210 · L a V 10 a 16 h',
  fuentes=[G + 'certificado-pyme'], actualizado='16/09/2026',
  notas=['Categorías del Decreto 504/007: micro 1 a 4 personas y ventas hasta 2 M UI; pequeña 5 a 19 y hasta 10 M UI; mediana 20 a 99 y hasta 75 M UI.', 'Se renueva por el mismo trámite. Los ya emitidos se descargan en "Consulta de Certificado Pyme".'])

# ---------- Compras públicas ----------
s(nombre='Registro Único de Proveedores del Estado (RUPE)', organismo=o('ARCE'), categoria='Compras públicas',
  que_entrega='Quedar habilitado para venderle al Estado. Es requisito para contratar con cualquier organismo público.',
  para_quien='Cualquier persona o empresa, nacional o extranjera, que quiera ser proveedora del Estado.',
  requisitos=['RUT, cédula, documento extranjero, código fiscal extranjero o NIE', 'Correo electrónico', 'Documentación de la empresa según su tipo (ARCE publica la lista por tipo de empresa)'],
  como_acceder={'canal': ['En línea', 'Presencial (verificación)'], 'pasos': ['Completar el registro en línea', 'Entrar al RUPE con el usuario que llega por correo y completar los datos', 'Llevar la documentación original a un Punto de Atención para verificarla (puede ir un tercero autorizado)'], 'url_tramite': G + 'inscripcion-proveedor-estado-registro-unico-proveedores-estado-rupe'},
  costo='Gratuito', marco_normativo=['Decreto 155/013', 'TOCAF'], contacto='Atención a proveedores: (+598) 2604 5360 · todos los días de 8 a 21 h',
  fuentes=[G + 'inscripcion-proveedor-estado-registro-unico-proveedores-estado-rupe'], actualizado='29/07/2025',
  notas=['Se hace una vez. El proveedor debe mantener sus datos al día.'])

s(nombre='Certificado de Compras Públicas para Mipymes', organismo=o('MIEM-DINAPYME'), categoria='Compras públicas',
  que_entrega='Ventaja al venderle al Estado: un margen de preferencia al comparar ofertas, según tu categoría, y una reserva de mercado del 10% del llamado.',
  para_quien='Mipymes con Certificado Pyme que venden o quieren vender al Estado.', filtros={'tamanos': ['micro', 'pequeña', 'mediana']},
  requisitos=['Certificado Pyme vigente', 'Usuario gub.uy u otra identidad digital', 'Estar inscripto en el programa de mejora de gestión, salvo que tengas ISO 9001 o equivalente'],
  como_acceder={'canal': ['En línea'], 'pasos': ['Entrar con usuario gub.uy', 'Completar y enviar la solicitud', 'El certificado llega por correo cuando lo aprueban'], 'url_tramite': G + 'certificado-compras-publicas-mipymes'},
  costo='Gratuito', marco_normativo=['Ley de creación del Programa de Contratación Pública para el Desarrollo, arts. 43 y 44', 'Decreto 371/010', 'Decreto 164/013'],
  contacto='certificados.dinapyme@miem.gub.uy · Rincón 719 piso 2, of. 210', fuentes=[G + 'certificado-compras-publicas-mipymes'], actualizado='10/02/2026',
  notas=['Como contrapartida, la empresa hace un diagnóstico de gestión y un plan de mejora.'])

# ---------- Comercio exterior ----------
s(nombre='VUCE · Ventanilla Única de Comercio Exterior', organismo=o('VUCE'), categoria='Comercio exterior',
  que_entrega='Una sola plataforma para los trámites de exportación e importación de todos los organismos (permisos, certificados, registros, TU Exporta, admisión temporaria).',
  para_quien='Empresas que importan o exportan, y sus despachantes.',
  requisitos=['Registro de la empresa en VUCE', 'Firma electrónica de la empresa o certificado notarial para el registro'],
  como_acceder={'canal': ['En línea'], 'pasos': ['Registrarte en vuce.gub.uy', 'Buscar el trámite en la Guía de trámites', 'Iniciar el trámite desde "Acceder a VUCE"'], 'url_tramite': 'https://vuce.gub.uy/'},
  costo='El registro no informa costo. Cada trámite tiene el costo que fije su organismo.', contacto='info@vuce.gub.uy · (+598) 2916 6878 · Rincón 518 entrepiso · L a V 10 a 16 h',
  fuentes=['https://vuce.gub.uy/'], actualizado='21/12/2026', notas=['VUCE también ofrece capacitaciones sobre la plataforma.'])

s(nombre='TU Exporta · régimen simplificado de exportación para micro y pequeñas empresas', organismo=o('VUCE'), categoria='Comercio exterior',
  que_entrega='Exportar envíos chicos con despacho simplificado, sin tributos ni gravámenes, 100% en línea y con un procedimiento especial si te devuelven la mercadería.',
  para_quien='Micro y pequeñas empresas que venden al exterior operaciones de hasta US$ 2.000.', filtros={'tamanos': ['micro', 'pequeña']},
  requisitos=['Ser micro o pequeña empresa (Ley 16.201)', 'Certificado Pyme vigente', 'Cada operación de hasta US$ 2.000', 'Registro en VUCE y firma electrónica'],
  como_acceder={'canal': ['En línea'], 'pasos': ['Registrarte en VUCE', 'Gestionar tu firma electrónica', 'Iniciar el trámite TU Exporta en VUCE (hay instructivo en tuexporta.gub.uy)'], 'url_tramite': 'https://tuexporta.gub.uy/'},
  costo='Exoneración de todos los tributos y gravámenes de la exportación', marco_normativo=['Ley 19.765', 'Decreto 270/019'],
  fuentes=['https://tuexporta.gub.uy/', 'https://www.uruguayxxi.gub.uy/es/quiero-exportar/herramientas/'],
  notas=['"Exporta Fácil" es el nombre del régimen en otros países. En Uruguay el equivalente es TU Exporta.'])

s(nombre='Operador Económico Calificado (OEC)', organismo=o('DNA'), categoria='Comercio exterior',
  que_entrega='Certificación de Aduanas que da a tu empresa un trato preferente: menos controles, despacho más ágil y reconocimiento en acuerdos con otras aduanas.',
  para_quien='Empresas de la cadena logística del comercio exterior (exportadores, importadores, despachantes, transportistas, depósitos) con buen historial aduanero.',
  requisitos=['Cumplir los requisitos de la Resolución General 02/2024 de Aduanas (seguridad de la cadena, historial de cumplimiento, solvencia)'],
  como_acceder={'canal': ['En línea', 'Presencial'], 'pasos': ['Consultar al equipo OEC de Aduanas', 'Presentar la solicitud y someterse a la validación'], 'url_tramite': 'https://www.aduanas.gub.uy/'},
  costo=NI, marco_normativo=['Decreto 51/014', 'Resolución General DNA 02/2024'], contacto='oec@aduanas.gub.uy',
  fuentes=['https://www.aduanas.gub.uy/innovaportal/v/12035/1/innova.front/operador-economico-calificado.html'],
  notas=['La página oficial no devolvió el detalle al descargarla de forma automática: los requisitos se resumen de la normativa y conviene confirmarlos con oec@aduanas.gub.uy.'])

s(nombre='Certificado de Origen Digital (COD)', organismo=o('MEF'), categoria='Comercio exterior',
  que_entrega='Certificado de origen electrónico para acceder a las preferencias arancelarias de los acuerdos comerciales, sin papel y en menos tiempo.',
  para_quien='Exportadores que venden a países con acuerdo comercial vigente (Argentina, Brasil, Paraguay, Chile, México, Colombia y otros).',
  requisitos=['Que el producto cumpla las reglas de origen del acuerdo', 'Tramitarlo ante una entidad habilitada para emitir certificados (cámaras empresariales)'],
  como_acceder={'canal': ['En línea'], 'pasos': ['Consultar las reglas de origen del acuerdo', 'Solicitar el COD a una entidad emisora habilitada (Cámara de Industrias, Cámara Nacional de Comercio y Servicios, Cámara Mercantil, Unión de Exportadores)'], 'url_tramite': 'https://www.cod.gub.uy/'},
  costo='Lo fija cada entidad emisora: no informado', contacto='info@cod.gub.uy',
  fuentes=['https://www.gub.uy/ministerio-economia-finanzas/politicas-y-gestion/certificacion-origen-digital'],
  notas=['Con Argentina y Brasil el COD es obligatorio (papel solo por excepción). Con Chile, México y Colombia es opcional para exportar desde Uruguay.'])

s(nombre='Autocertificación de origen', organismo=o('MEF'), categoria='Comercio exterior',
  que_entrega='Declarar vos mismo el origen en la factura para acceder a las preferencias arancelarias, sin pasar por una entidad emisora.',
  para_quien='Exportadores que venden bajo el acuerdo MERCOSUR–Unión Europea (desde el 1/5/2026) o bajo el ACE 18 del MERCOSUR (desde el 1/10/2026).',
  requisitos=['Que el producto cumpla las reglas de origen del acuerdo', 'Usar el texto y los datos que exige cada acuerdo'],
  como_acceder={'canal': ['Declaración en documentos comerciales'], 'pasos': ['Revisar la normativa de origen del acuerdo', 'Incluir la declaración de origen en la factura comercial'], 'url_tramite': 'https://www.gub.uy/ministerio-economia-finanzas/politicas-y-gestion/autocertificacion-origen'},
  costo='Gratuito (no interviene una entidad emisora)', fuentes=['https://www.gub.uy/ministerio-economia-finanzas/politicas-y-gestion/autocertificacion-origen'], actualizado='17/04/2026')

s(nombre='Admisión temporaria (régimen general)', organismo=o('MEF'), categoria='Comercio exterior',
  que_entrega='Importar insumos sin pagar tributos cuando los vas a transformar, reparar o agregarles valor y después exportar.',
  para_quien='Empresas que importan insumos para producir bienes que se exportan, con ocupación efectiva de mano de obra.',
  requisitos=['Constancia del vínculo contractual con el proveedor', 'Certificación notarial de vigencia de la sociedad y representación (no más de 60 días)', 'Nota de solicitud firmada por la empresa', 'Factura proforma'],
  como_acceder={'canal': ['En línea (VUCE)'], 'pasos': ['Iniciar el trámite en línea con tu usuario', 'Completar el formulario según el manual', 'Responder las observaciones en la bandeja de VUCE'], 'url_tramite': G + 'admision-temporaria-regimen-general'},
  costo='Gratuito', contacto='Asesoría de Política Comercial, MEF · Colonia 1206 piso 2 · tel. 1712 4310 / 4311 · L a V 12 a 17 h',
  fuentes=[G + 'admision-temporaria-regimen-general'], actualizado='04/11/2026')

s(nombre='Inclusión de productos en la devolución de tributos a la exportación', organismo=o('MEF'), categoria='Comercio exterior',
  que_entrega='Que tu producto entre en la lista de devolución de tributos a la exportación, para recuperar parte de los tributos internos.',
  para_quien='Empresas exportadoras cuyo producto todavía no está en la lista del Decreto 19/014.',
  requisitos=['Nota de solicitud con datos de la empresa y su representante', 'Planilla con la estructura de costos del producto y su NCM', 'Que los insumos importados (CIF) no superen el 80% del valor FOB del producto'],
  como_acceder={'canal': ['En línea', 'Presencial'], 'pasos': ['Completar el formulario y adjuntar la documentación', 'Firmar electrónicamente', 'El MEF evalúa y, si corresponde, prepara el decreto de inclusión'], 'url_tramite': G + 'devolucion-tributos-exportacion'},
  costo='Gratuito', marco_normativo=['Decreto 487/997', 'Decreto 19/014'], contacto='Mesa de Entrada MEF · Colonia 1089 PB · 10 a 16 h',
  fuentes=[G + 'devolucion-tributos-exportacion'], actualizado='11/09/2026',
  notas=['Uruguay XXI ofrece una plataforma que muestra las devoluciones vigentes por NCM.'])

# ---------- Inteligencia comercial y promoción (Uruguay XXI) ----------
UX = 'https://www.uruguayxxi.gub.uy/es/quiero-exportar/'
ux_ct = 'info@uruguayxxi.gub.uy · (598) 2915 3838 · Rincón 518-528, Montevideo'
s(nombre='Asesoramiento a exportadores', organismo=o('UXXI'), categoria='Asesoramiento',
  que_entrega='Acompañamiento en los pasos para internacionalizar tu empresa y conexión con el resto del ecosistema exportador.',
  para_quien='Empresas de bienes y servicios que exportan o quieren empezar a exportar.',
  requisitos=['Completar el formulario de contacto'], como_acceder={'canal': ['En línea'], 'pasos': ['Completar el formulario de consulta en la web de Uruguay XXI'], 'url_tramite': UX + 'servicios/asesoramiento/'},
  costo='Gratuito (según la web, salvo actividades que indiquen lo contrario)', contacto=ux_ct, fuentes=[UX + 'servicios/asesoramiento/'])
s(nombre='Centro de Información para exportadores', organismo=o('UXXI'), categoria='Información e inteligencia comercial',
  que_entrega='Informes de países, sectores y departamentos, fichas producto–destino, estadísticas de exportación e importación y monitor macroeconómico.',
  para_quien='Empresas que analizan mercados de destino.', requisitos=['Ninguno: acceso libre'],
  como_acceder={'canal': ['En línea'], 'pasos': ['Entrar al Centro de Información y buscar por país, sector o producto'], 'url_tramite': 'https://www.uruguayxxi.gub.uy/es/centro-informacion/exportador/'},
  costo='Gratuito', contacto=ux_ct, fuentes=['https://www.uruguayxxi.gub.uy/es/quiero-exportar/herramientas/'])
s(nombre='Sistema de estadísticas de comercio exterior', organismo=o('UXXI'), categoria='Información e inteligencia comercial',
  que_entrega='Datos actualizados de montos, productos, destinos y empresas exportadoras, para ver quién exporta qué y a dónde.',
  para_quien='Empresas que buscan mercados, competidores o socios.', requisitos=['Ninguno: acceso libre'],
  como_acceder={'canal': ['En línea'], 'pasos': ['Entrar a la herramienta y filtrar por producto o destino'], 'url_tramite': 'https://herramientas.uruguayxxi.gub.uy/sistema_de_estadistica/'},
  costo='Gratuito', contacto=ux_ct, fuentes=[UX + 'herramientas/'])
s(nombre='Plataforma de aranceles y devoluciones', organismo=o('UXXI'), categoria='Información e inteligencia comercial',
  que_entrega='Aranceles intra y extra zona y devoluciones de tributos, desglosados por NCM.',
  para_quien='Empresas que calculan el costo de entrar a un mercado.', requisitos=['Conocer el código NCM del producto'],
  como_acceder={'canal': ['En línea'], 'pasos': ['Buscar el producto por NCM'], 'url_tramite': 'https://herramientas.uruguayxxi.gub.uy/aranceles/'},
  costo='Gratuito', contacto=ux_ct, fuentes=[UX + 'herramientas/'])
s(nombre='Sistema de acuerdos comerciales', organismo=o('UXXI'), categoria='Información e inteligencia comercial',
  que_entrega='Mapa de los acuerdos internacionales vigentes de Uruguay con cada país.',
  para_quien='Empresas que evalúan en qué mercados tienen preferencias arancelarias.', requisitos=['Ninguno: acceso libre'],
  como_acceder={'canal': ['En línea'], 'pasos': ['Entrar a la herramienta y elegir el país'], 'url_tramite': 'https://herramientas.uruguayxxi.gub.uy/acuerdos/'},
  costo='Gratuito', contacto=ux_ct, fuentes=[UX + 'herramientas/'])
s(nombre='Test de potencial exportador', organismo=o('UXXI'), categoria='Información e inteligencia comercial',
  que_entrega='Un autodiagnóstico detallado de las capacidades de tu empresa para exportar.',
  para_quien='Empresas que todavía no exportan o exportan poco.', filtros={'etapas': ['emprendimiento', 'crecimiento']}, requisitos=['Completar el test en línea'],
  como_acceder={'canal': ['En línea'], 'pasos': ['Responder el test'], 'url_tramite': 'https://herramientas.uruguayxxi.gub.uy/test_exportador/'},
  costo='Gratuito', contacto=ux_ct, fuentes=[UX + 'herramientas/'])
s(nombre='Ruta del Exportador', organismo=o('UXXI'), categoria='Información e inteligencia comercial',
  que_entrega='Guía paso a paso, actualizada y confiable, del proceso de internacionalización de tu empresa.',
  para_quien='Empresas que empiezan a exportar.', requisitos=['Ninguno: acceso libre'],
  como_acceder={'canal': ['En línea'], 'pasos': ['Recorrer la guía en línea', 'Consultar al equipo por correo si tenés dudas'], 'url_tramite': 'https://www.uruguayxxi.gub.uy/es/ruta-del-exportador/'},
  costo='Gratuito', contacto='rutadelexportador@uruguayxxi.gub.uy · (598) 2915 3838', fuentes=['https://www.uruguayxxi.gub.uy/es/ruta-del-exportador/'])
s(nombre='Más Comercio · talleres y mentorías en el interior', organismo=o('UXXI'), categoria='Formación',
  que_entrega='Talleres y mentorías en los 19 departamentos para que empresas y emprendimientos de bienes y servicios crezcan hacia nuevos mercados. Hay una edición para mujeres.',
  para_quien='Emprendimientos y empresas de todo el país, con foco en el interior.', requisitos=['Inscribirte cuando abre la edición de tu departamento'],
  como_acceder={'canal': ['Presencial', 'En línea (inscripción)'], 'pasos': ['Elegir tu departamento en la web', 'Anotarte en "¡Quiero que me avisen!" para la próxima edición'], 'url_tramite': 'https://www.uruguayxxi.gub.uy/es/mas-comercio/'},
  costo=NI, contacto=ux_ct, fuentes=['https://www.uruguayxxi.gub.uy/es/mas-comercio/'])
s(nombre='Capacitación en e-commerce y exportación por marketplaces', organismo=o('UXXI'), categoria='Formación',
  que_entrega='Formación para vender al exterior por marketplaces globales o por la web de tu empresa: preexportación, logística cross-border y marketing digital.',
  para_quien='Empresas con productos aptos para comercio electrónico transfronterizo.', requisitos=['Completar el formulario de interés'],
  como_acceder={'canal': ['En línea'], 'pasos': ['Completar el formulario en la página de e-commerce'], 'url_tramite': UX + 'ecommerce/'},
  costo=NI, contacto=ux_ct, fuentes=[UX + 'ecommerce/'])
s(nombre='Guía del exportador y videos de formación', organismo=o('UXXI'), categoria='Formación',
  que_entrega='Material práctico sobre los aspectos básicos del proceso exportador y grabaciones de los webinars para exportadores.',
  para_quien='Empresas que se preparan para exportar.', requisitos=['Ninguno: acceso libre'],
  como_acceder={'canal': ['En línea'], 'pasos': ['Descargar la guía o ver los videos desde Herramientas'], 'url_tramite': UX + 'herramientas/'},
  costo='Gratuito', contacto=ux_ct, fuentes=[UX + 'herramientas/'])
s(nombre='Catálogo para Compradores Internacionales', organismo=o('UXXI'), categoria='Promoción y marca',
  que_entrega='Mostrar tu empresa en el catálogo que Uruguay XXI ofrece a compradores del exterior.',
  para_quien='Empresas exportadoras o con capacidad exportadora.', requisitos=['Completar el formulario de registro'],
  como_acceder={'canal': ['En línea'], 'pasos': ['Completar el registro en la web de Uruguay XXI'], 'url_tramite': UX + 'registro-para-catalogo-de-compradores-internacionales/'},
  costo=NI, contacto=ux_ct, fuentes=[UX + 'registro-para-catalogo-de-compradores-internacionales/', 'https://www.uruguayxxi.gub.uy/es/catalogo-compradores/'])
s(nombre='Promoción comercial: ferias, misiones y rondas de negocios', organismo=o('UXXI'), categoria='Promoción y marca',
  que_entrega='Participar en ferias internacionales, misiones comerciales y rondas de negocios organizadas por Uruguay XXI.',
  para_quien='Empresas exportadoras o con producto listo para exportar.', requisitos=['Postular a cada actividad según su convocatoria'],
  como_acceder={'canal': ['En línea'], 'pasos': ['Seguir la agenda de Uruguay XXI y postular a cada actividad'], 'url_tramite': UX + 'servicios/promocion/'},
  costo='Depende de cada actividad: no informado de forma general', contacto=ux_ct, fuentes=[UX + 'servicios/promocion/'])
s(nombre='Licenciamiento de Marca País "Uruguay"', organismo=o('UXXI'), categoria='Promoción y marca',
  que_entrega='Usar la Marca País en tus productos y comunicación, con certificación de LSQA, y entrar a la comunidad de empresas socias con sus beneficios.',
  para_quien='Empresas y organizaciones que quieran asociar su marca al país.',
  requisitos=['Completar el formulario de postulación', 'Firmar el convenio de licencia de uso', 'Certificar con LSQA los cuatro pilares: origen, sustentabilidad, liderazgo y gestión, y capacidad exportadora'],
  como_acceder={'canal': ['En línea'], 'pasos': ['Completar el formulario "Hacete socio"', 'Hacer el proceso de certificación con LSQA', 'Firmar el convenio de licencia'], 'url_tramite': 'https://www.uruguayxxi.gub.uy/es/marca-pais/hacete-socio/'},
  costo='No informado (la certificación la realiza LSQA)', marco_normativo=['Decreto 107/024'], contacto=ux_ct,
  fuentes=['https://www.uruguayxxi.gub.uy/es/marca-pais/hacete-socio/'])

# ---------- Inversión e incentivos ----------
s(nombre='Promoción de inversiones · COMAP (Decreto 268/020)', organismo=o('MEF-COMAP'), categoria='Inversión e incentivos fiscales',
  que_entrega='Beneficios fiscales para tus proyectos de inversión: exoneración de IRAE y otras franquicias según los indicadores del proyecto.',
  para_quien='Empresas contribuyentes de IRAE que presentan un proyecto de inversión.',
  requisitos=['Acreditar representación o titularidad', 'Proyecto de inversión con los indicadores del régimen', 'Firma electrónica u holográfica y timbre profesional'],
  como_acceder={'canal': ['En línea', 'Presencial'], 'pasos': ['Usar el simulador de beneficios de la COMAP', 'Iniciar el trámite en línea y adjuntar los documentos', 'Firmar y pagar el timbre'], 'url_tramite': G + 'presentacion-proyectos-inversion-decreto-n-268020'},
  costo='Timbre profesional de la declaración jurada', marco_normativo=['Ley 16.906', 'Decreto 268/020', 'Decreto 329/025'],
  contacto='consultas.comap@mef.gub.uy · Colonia 1089 · 0800 8612', fuentes=[G + 'presentacion-proyectos-inversion-decreto-n-268020', 'https://www.gub.uy/ministerio-economia-finanzas/comap'], actualizado='04/11/2026',
  notas=['Los proyectos del indicador I+ completan además un formulario en la web de ANII.', 'Desde el 19/10/2026 la declaración jurada de cumplimiento se presenta por la Ventanilla Única de Inversiones (VUI/VUCE).'])
s(nombre='Dictamen de competitividad con la industria nacional', organismo=o('MIEM-DNI'), categoria='Inversión e incentivos fiscales',
  que_entrega='El dictamen que dice si un bien que vas a importar compite con la industria nacional. Lo necesitás para los beneficios de tu proyecto COMAP.',
  para_quien='Empresas con un proyecto de inversión en COMAP que importan bienes.',
  requisitos=['Proyecto de inversión ingresado en COMAP', 'Nota de solicitud a la Dirección Nacional de Industrias', 'Solicitud e informe de la Cámara de Industrias', 'Facturas o proformas de los bienes'],
  como_acceder={'canal': ['En línea'], 'pasos': ['Iniciar el trámite en línea', 'Subir la documentación', 'La resolución llega por correo'], 'url_tramite': G + 'dictamen-competitividad-industria-nacional'},
  costo='Gratuito', plazo='Pedirlo con 20 días de antelación. Si te observan, tenés 10 días hábiles para responder.',
  contacto='Edificio Ancap piso 4 · tel. 2840 1234', fuentes=[G + 'dictamen-competitividad-industria-nacional'], actualizado='03/10/2025')
s(nombre='Usuario de parque industrial o parque científico-tecnológico', organismo=o('MIEM-DNI'), categoria='Localización e infraestructura',
  que_entrega='La declaración de usuario de un parque, que habilita los beneficios fiscales del régimen de parques (entre ellos crédito por aportes patronales).',
  para_quien='Empresas que se instalan en un parque industrial o científico-tecnológico habilitado.',
  requisitos=['Nota de solicitud', 'Acreditar personería jurídica y representación', 'Plan de negocios', 'Viabilidad de implantación de la intendencia y certificado de habitabilidad', 'Declaración conjunta con el instalador del parque aceptándote como usuario', 'Detalle de actividades, personal y capital', 'Autorización ambiental de DINACEA, si corresponde'],
  como_acceder={'canal': ['En línea'], 'pasos': ['Elegir la ley del parque (19.784 o 17.547)', 'Presentar la solicitud con la documentación'], 'url_tramite': G + 'usuario-parque-industrial-parque-cientifico-tecnologico'},
  costo='Gratuito', marco_normativo=['Ley 19.784', 'Ley 17.547'], fuentes=[G + 'usuario-parque-industrial-parque-cientifico-tecnologico', G + 'usuario-parque-industrial-parque-cientifico-tecnologico-empresas-localizadas-parques-habilitados-bajo-ley-ndeg-19784'], actualizado='04/11/2025')
s(nombre='Crédito por aportes patronales para usuarios de parques industriales', organismo=o('MIEM-DNI'), categoria='Inversión e incentivos fiscales',
  que_entrega='Crédito fiscal por los aportes patronales del personal del proyecto promovido, durante 5 años desde la instalación.',
  para_quien='Empresas habilitadas como usuarias de parque industrial con un proyecto de inversión aprobado que incluya este beneficio.',
  requisitos=['Resolución del MIEM que te habilita como usuaria del parque', 'Proyecto de inversión aprobado con este beneficio', 'Planilla de Control de Trabajo del MTSS vigente', 'Nota indicando los meses que solicitás'],
  como_acceder={'canal': ['En línea'], 'pasos': ['Registrarte como cliente de la Dirección Nacional de Industrias', 'Solicitar el certificado indicando los meses'], 'url_tramite': G + 'emision-certificados-exoneracion-aportes-patronales-usuarios-parques-industriales'},
  costo='0,2 UR por certificado', fuentes=[G + 'emision-certificados-exoneracion-aportes-patronales-usuarios-parques-industriales'], actualizado='14/07/2026')
s(nombre='Zonas francas · contrato de usuario', organismo=o('MEF-ZF'), categoria='Localización e infraestructura',
  que_entrega='La autorización de tu contrato como usuario de zona franca, para operar con el régimen de zona franca.',
  para_quien='Empresas que se instalan como usuarias directas o indirectas de una zona franca. El trámite lo inicia el desarrollador de la zona.',
  requisitos=['Plan de negocios en papel y digital', 'Contrato con el desarrollador en 3 ejemplares con firmas certificadas por escribano', 'Solicitud firmada por el desarrollador'],
  como_acceder={'canal': ['En línea', 'Presencial'], 'pasos': ['Acordar el contrato con el desarrollador de la zona franca', 'El desarrollador presenta la solicitud', 'Pasa por las asesorías financiero-contable, notarial y técnica'], 'url_tramite': G + 'solicitud-autorizacion-contratos-usuarios-zonas-francas-constitucion-modificacion-rescision'},
  costo='Timbre profesional en los escritos', contacto='Uruguay 948 esq. Río Branco · tel. 2908 7853', fuentes=[G + 'solicitud-autorizacion-contratos-usuarios-zonas-francas-constitucion-modificacion-rescision'], actualizado='27/11/2025')
s(nombre='Certificados de Eficiencia Energética (CEE)', organismo=o('MIEM-DNE'), categoria='Inversión e incentivos fiscales',
  que_entrega='Un reconocimiento económico por las medidas de eficiencia energética que ya implementaste, calculado sobre la energía ahorrada.',
  para_quien='Usuarios finales de energía (empresas incluidas) que implementaron medidas de eficiencia y son sus propietarios.',
  requisitos=['Ser propietario de las medidas implementadas', 'Que la medida lleve al menos un año implementada', 'Postular dentro de una convocatoria abierta', 'Usuario gub.uy'],
  como_acceder={'canal': ['En línea'], 'pasos': ['Esperar la convocatoria', 'Postular en línea con la documentación de la medida'], 'url_tramite': G + 'certificados-eficiencia-energetica-cee'},
  costo='Gratuito', contacto='daee@miem.gub.uy', fuentes=[G + 'certificados-eficiencia-energetica-cee'], actualizado='27/07/2026',
  notas=['Funciona por convocatorias: puede convenir también incluirlo en el catálogo de instrumentos.'])

# ---------- Registros y propiedad intelectual ----------
s(nombre='Registro de marcas', organismo=o('MIEM-DNPI'), categoria='Propiedad intelectual',
  que_entrega='La titularidad y el uso exclusivo de tu marca.',
  para_quien='Cualquier persona física o jurídica que quiera proteger una marca.',
  requisitos=['Usuario registrado en el sistema de la DNPI', 'Datos del titular, documento o RUT y domicilio en Uruguay', 'Conocer las clases de Niza a proteger', 'Logo en jpg o tif, máximo 512 kb'],
  como_acceder={'canal': ['En línea'], 'pasos': ['Hacer antes una búsqueda fonética en la base pública de marcas', 'Pagar la tasa en línea', 'Completar la solicitud y adjuntar documentos'], 'url_tramite': G + 'registro-marcas'},
  costo='Tasa según tipo de marca y cantidad de clases. Las pymes pueden pedir 80% de descuento.', contacto='DNPI, Rincón 719 PB · 9:30 a 15 h · tel. 2840 1234',
  fuentes=[G + 'registro-marcas'], actualizado='04/08/2026')
s(nombre='Registro de patentes, modelos de utilidad y diseños industriales', organismo=o('MIEM-DNPI'), categoria='Propiedad intelectual',
  que_entrega='Protección legal de tus invenciones, mejoras funcionales o diseños ornamentales.',
  para_quien='Empresas e inventores con un desarrollo nuevo.',
  requisitos=['Resumen de hasta 100 palabras', 'Memoria descriptiva (invención y modelo de utilidad)', 'Planos, dibujos o fórmulas', 'Título y reivindicaciones'],
  como_acceder={'canal': ['En línea'], 'pasos': ['Conviene pedir antes una búsqueda de antecedentes', 'Pagar la tasa de solicitud', 'Completar la solicitud en línea (solo días hábiles)'], 'url_tramite': G + 'registro-patentes'},
  costo='Tasa de solicitud, más tasas de publicación y examen de fondo', fuentes=[G + 'registro-patentes'], actualizado='12/11/2026')
s(nombre='Registro de derechos de autor', organismo=o('MEC-BN'), categoria='Propiedad intelectual',
  que_entrega='La inscripción de tu obra o de contratos de cesión de derechos, con certificado.',
  para_quien='Autores, editoriales y productoras de contenidos.', filtros={'sectores': ['Editorial', 'Audiovisual', 'Industrias creativas']},
  requisitos=['Documento de identidad (mayor de edad o acompañado)', 'Dos ejemplares de la obra, impresos o en pendrive', 'Formulario de inscripción (persona física o jurídica)', 'Comprobante de pago'],
  como_acceder={'canal': ['Presencial con agenda en línea'], 'pasos': ['Agendar en línea', 'Ir con la documentación a 18 de Julio 1790'], 'url_tramite': G + 'registro-derechos-autor'},
  costo='75% de 1 UR, más el edicto en el Diario Oficial', plazo='El certificado se entrega 30 días después de publicado el edicto.', marco_normativo=['Ley 9.739', 'Ley 17.616', 'Decreto 154/004'],
  contacto='derechosdeautor@bibna.gub.uy · tel. 2400 5025 int. 222', fuentes=[G + 'registro-derechos-autor'], actualizado='02/12/2026',
  notas=['Desde marzo de 2025 el registro de software se hace en el MIEM.'])
s(nombre='Directorio de Empresas Industriales (DEI)', organismo=o('MIEM-DNI'), categoria='Registros sectoriales',
  que_entrega='Tu inscripción en el directorio industrial, con un certificado DEI válido por un año y visibilidad ante quienes buscan proveedores.',
  para_quien='Obligatorio para empresas con actividad principal en las divisiones CIIU 10 a 33 y 60 a 63. Voluntario para el resto.', filtros={'sectores': ['Industria manufacturera']},
  requisitos=['Usuario gub.uy', 'RUT y formulario 6906 de DGI', 'Correo electrónico', 'Información de los productos fabricados (descripción, NCM, certificaciones, porcentaje nacional)'],
  como_acceder={'canal': ['En línea'], 'pasos': ['Entrar al DEI con el RUT', 'Completar el formulario', 'El DEI valida y envía el certificado'], 'url_tramite': G + 'directorio-empresas-industriales-dei'},
  costo='Gratuito', marco_normativo=['Decreto 059/014', 'Decreto 354/017'], contacto='directorio.industrial@miem.gub.uy · tel. 2840 1234 int. 2125',
  fuentes=[G + 'directorio-empresas-industriales-dei'], actualizado='02/03/2026', notas=['El certificado DEI puede ser exigido en otros trámites del MIEM.'])
s(nombre='Registro Nacional de Artesanos e Instituciones', organismo=o('MIEM-DINAPYME'), categoria='Registros sectoriales',
  que_entrega='Recibir convocatorias a ferias, eventos de diseño y capacitaciones para el sector artesanal.',
  para_quien='Artesanos productores, diseñadores, comerciantes e instituciones del sector artesanías (no alimentos).', filtros={'sectores': ['Artesanías']},
  requisitos=['Usuario gub.uy', 'Trabajar en el área de artesanías'],
  como_acceder={'canal': ['En línea'], 'pasos': ['Entrar con usuario gub.uy', 'Completar el formulario'], 'url_tramite': G + 'registro-nacional-artesanos-instituciones'},
  costo='Gratuito', contacto='artesanias@miem.gub.uy · tel. 2840 1234 int. 3138 / 3118', fuentes=[G + 'registro-nacional-artesanos-instituciones'], actualizado='06/03/2026')
s(nombre='Declaratoria de interés turístico', organismo=o('MINTUR'), categoria='Promoción y marca',
  que_entrega='El respaldo del Ministerio de Turismo a tu evento o actividad como beneficiosa para el turismo.',
  para_quien='Organizadores de actividades, eventos o reuniones que promuevan el turismo.', filtros={'sectores': ['Turismo']},
  requisitos=['Datos de la actividad (nombre, edición, fechas, lugar)', 'Temática, objetivos y antecedentes', 'Alcance: medios de promoción y participantes esperados', 'Apoyos institucionales e impacto en el territorio'],
  como_acceder={'canal': ['En línea', 'Presencial'], 'pasos': ['Completar el formulario en línea', 'Enviar para análisis'], 'url_tramite': G + 'declaratoria-interes-turistico'},
  costo='Gratuito', plazo='Hasta 90 días antes del comienzo de la actividad.', marco_normativo=['Ley 19.253, art. 9 lit. H'],
  contacto='MINTUR · Rambla 25 de Agosto esq. Yacaré · (+598 2) 1885', fuentes=[G + 'declaratoria-interes-turistico'], actualizado='28/05/2026')
s(nombre='Consulta a la Comisión de Defensa de la Competencia', organismo=o('MEF'), categoria='Asesoramiento',
  que_entrega='Una respuesta formal sobre si una práctica comercial (tuya o de un tercero) se ajusta a las normas de libre competencia.',
  para_quien='Cualquier persona o empresa.', requisitos=['RUT', 'Descripción de la conducta a consultar', 'Datos de contacto'],
  como_acceder={'canal': ['En línea', 'Presencial'], 'pasos': ['Presentar la consulta en línea o en Misiones 1423 piso 2'], 'url_tramite': G + 'consultas-comision-promocion-defensa-competencia'},
  costo='Gratuito', contacto='competencia@mef.gub.uy', fuentes=[G + 'consultas-comision-promocion-defensa-competencia'], actualizado='16/09/2026')

# ---------- Empleo y talento ----------
s(nombre='Servicio Público de Empleo · Vía Trabajo', organismo=o('MTSS'), categoria='Empleo y talento',
  que_entrega='Búsqueda y preselección de personal con apoyo de un operador de empleo, publicación de vacantes y asesoramiento sobre subsidios a la contratación.',
  para_quien='Empresas formales de todo el país que buscan personal.',
  requisitos=['Estar inscripta en BPS, DGI y MTSS', 'Usuario registrado en Vía Trabajo'],
  como_acceder={'canal': ['En línea', 'Presencial'], 'pasos': ['Registrar la empresa en Vía Trabajo', 'Publicar la vacante o pedir una preselección', 'O ir a un Centro Público de Empleo de tu departamento'], 'url_tramite': G + 'servicio-publico-apoyo-empleo'},
  costo='Gratuito', contacto='soporteviatrabajo@mtss.gub.uy · Centros Públicos de Empleo en cada departamento', fuentes=[G + 'servicio-publico-apoyo-empleo'], actualizado='11/08/2025')
s(nombre='Subsidios a la contratación · Ley de Promoción del Empleo', organismo=o('MTSS'), categoria='Empleo y talento',
  que_entrega='Un subsidio (crédito ante BPS) sobre el salario de las personas que contrates de ciertos grupos: hasta 60% si contratás varones y 80% si contratás mujeres, según la modalidad.',
  para_quien='Empresas que van a contratar jóvenes de 15 a 29 años, personas mayores de 45 o personas con discapacidad.',
  requisitos=['Pedirlo antes de contratar: no aplica a trabajadores ya contratados', 'Hasta el 20% de la plantilla por cada grupo beneficiario', 'Gestionarlo a través de Vía Trabajo / Centros de Empleo'],
  como_acceder={'canal': ['En línea', 'Presencial'], 'pasos': ['Registrar la empresa en Vía Trabajo', 'Pedir asesoramiento sobre la modalidad que corresponde (primera experiencia, práctica para egresados, trabajo protegido, etc.)', 'Hacer la solicitud antes de la contratación'], 'url_tramite': G + 'servicio-publico-apoyo-empleo'},
  costo='Gratuito', marco_normativo=['Ley 19.973'], fuentes=['https://www.gub.uy/ministerio-trabajo-seguridad-social/comunicacion/noticias/beneficios-ofrece-empresas-ley-promocion-del-empleo', G + 'servicio-publico-apoyo-empleo'], actualizado='29/09/2023',
  notas=['Los montos en pesos que publica el MTSS son de 2023: no se copian aquí. Verificalos antes de informar.'])

# ---------- Asesoramiento territorial y cooperativas ----------
s(nombre='Centros Pymes en territorio', organismo=o('ANDE'), categoria='Asesoramiento',
  que_entrega='Un plan de trabajo a tu medida con asesorías técnicas y capacitación, y conexión con oportunidades, financiamiento y redes del ecosistema.',
  para_quien='Micro, pequeñas y medianas empresas y personas emprendedoras de todo el país, incluidas localidades chicas.', filtros={'tamanos': ['micro', 'pequeña', 'mediana']},
  requisitos=['Dejar tus datos en el formulario de ANDE o acercarte al Centro Pymes de tu departamento'],
  como_acceder={'canal': ['Presencial', 'En línea'], 'pasos': ['Ingresar tus datos en "Ingresá tus datos para recibir apoyo"', 'O elegir tu departamento en el mapa y contactar al Centro Pymes'], 'url_tramite': 'https://www.ande.org.uy/centros-pymes.html'},
  costo=NI, fuentes=['https://www.ande.org.uy/centros-pymes.html'], vinculo_catalogo='LIN-880F6C4E',
  notas=['Ya figura en el catálogo de instrumentos como LIN-880F6C4E. Es la derivación recomendada cuando ningún instrumento encaja.'])
s(nombre='Herramientas y recursos para tu negocio (ANDE)', organismo=o('ANDE'), categoria='Formación',
  que_entrega='Material y talleres gratuitos de educación financiera, medios de pago, salida de deudas, orientación para financiarte y herramientas para manejar las finanzas.',
  para_quien='Emprendimientos y pequeñas empresas.', filtros={'tamanos': ['micro', 'pequeña']}, requisitos=['Ninguno: acceso libre'],
  como_acceder={'canal': ['En línea'], 'pasos': ['Descargar los materiales desde la página de ANDE'], 'url_tramite': 'https://www.ande.org.uy/herramientas-y-recursos-para-tu-negocio.html'},
  costo='Gratuito (según la página: "herramientas gratuitas")', fuentes=['https://www.ande.org.uy/herramientas-y-recursos-para-tu-negocio.html'])
s(nombre='Servicios en línea para cooperativas (Cooperbit) y registro', organismo=o('INACOOP'), categoria='Asesoramiento',
  que_entrega='Registro de la cooperativa o entidad de economía social y solidaria, gestión de declaraciones juradas y prestación coactiva, modelos de actas y estatutos, y acceso a asesoramiento, formación y financiamiento.',
  para_quien='Cooperativas y entidades de la economía social y solidaria.', filtros={'formas': ['Cooperativa']},
  requisitos=['Ser cooperativa o entidad de la economía social y solidaria'],
  como_acceder={'canal': ['En línea'], 'pasos': ['Entrar a INACOOP en línea (Cooperbit)', 'Registrar la cooperativa o descargar los modelos'], 'url_tramite': 'https://www.inacoop.org.uy/'},
  costo=NI, fuentes=['https://www.inacoop.org.uy/'],
  notas=['FRECOOP, FONDES y PROCOOP son instrumentos con convocatoria: corresponden al catálogo de instrumentos.'])
s(nombre='Información agroclimática GRAS', organismo=o('INIA'), categoria='Información e inteligencia comercial',
  que_entrega='Monitoreo de clima, balance hídrico, NDVI, previsiones de heladas y estrés calórico, y banco de datos agroclimáticos actualizados.',
  para_quien='Empresas agropecuarias y agroindustriales.', filtros={'sectores': ['Agropecuario', 'Agroindustria']}, requisitos=['Ninguno: acceso libre (con condiciones de uso)'],
  como_acceder={'canal': ['En línea'], 'pasos': ['Entrar a la sección GRAS de INIA'], 'url_tramite': 'https://www.inia.uy/gras'},
  costo='Gratuito', contacto='INIA · Avda. Italia 6201 · tel. 2605 6021', fuentes=['https://www.inia.uy/gras'], actualizado='20/12/2026')

CATS = sorted({x['categoria'] for x in S})
out = {'meta': {'titulo': 'Servicios públicos de apoyo a empresas', 'consultado': HOY, 'servicios': len(S), 'categorias': CATS,
                'criterio': 'Servicios de acceso abierto (bienes públicos) que una empresa obtiene con solo presentarse o registrarse, sin competir en una convocatoria. Solo fuentes oficiales.',
                'no_informado': NI},
       'servicios': S}
json.dump(out, open(sys.argv[1], 'w'), ensure_ascii=False, indent=1)
print(len(S), 'servicios ·', CATS)
