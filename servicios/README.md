# Servicios públicos de apoyo a empresas

Esta base reúne los servicios abiertos del Estado uruguayo: bienes públicos que una empresa obtiene con solo presentarse o registrarse, sin competir en una convocatoria. Los instrumentos con convocatoria siguen en `data/edicion.json`.

## Archivos

- `data/servicios.json` es la **fuente de verdad**. Si hay que cambiar algo, se cambia acá.
- `data/servicios.xlsx` se genera desde el JSON. No lo edites a mano.
- `tools/gubuy.py` busca trámites en gub.uy y extrae sus fichas.
- `tools/construir_base.py` arma el JSON a partir de las fichas verificadas.
- `tools/json_a_excel.py` genera el Excel.

## Campos de cada servicio

| Campo | Contenido |
|---|---|
| `id`, `nombre`, `organismo` (sigla y nombre), `categoria` | Identificación |
| `que_entrega` | Qué obtiene la empresa, contado en su voz |
| `para_quien` | Población objetivo, en texto |
| `filtros` | `formas`, `sectores`, `tamanos`, `etapas`. Si un filtro falta, el servicio vale para todas |
| `requisitos` | Lista de lo que piden para acceder |
| `como_acceder` | `canal` (en línea o presencial), `pasos` y `url_tramite` |
| `costo`, `plazo`, `marco_normativo`, `contacto` | Lo que diga la fuente oficial |
| `fuentes` | URLs oficiales y fecha de consulta |
| `actualizado` | Fecha de la última actualización de la ficha oficial |
| `notas` | Advertencias y datos para verificar |
| `vinculo_catalogo` | ID de la línea del catálogo de instrumentos, si existe |

Si la fuente no dice algo, el campo queda como *"No informado en la fuente oficial"*. Nunca se completa con supuestos.

## Actualizar

```bash
python3 -I tools/gubuy.py ficha certificado-pyme      # revisar una ficha de gub.uy
python3 -I tools/construir_base.py data/servicios.json
python3 -I tools/json_a_excel.py data/servicios.json data/servicios.xlsx
```
