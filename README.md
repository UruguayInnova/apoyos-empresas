# Apoyos a empresas · Uruguay Innova

Prototipo estático para encontrar los apoyos públicos para empresas en Uruguay, ordenados por necesidad.

## Qué hay

Un solo sitio, el **lector de necesidades**. Tiene:
- un inicio con «¿Qué necesita tu empresa?»;
- un diagnóstico de cuatro preguntas que termina en los apoyos que te sirven: qué querés lograr, qué necesitás, cómo te presentás y sector;
- los apoyos por etapas;
- una agenda de lo que abre y cierra;
- la ficha de cada apoyo y de cada programa;
- las instituciones.

| Carpeta | Qué es |
|---|---|
| `/` | El sitio: `index.html`, `app.js`, `styles.css` e imágenes en `img/`. |
| `data/edicion.json` | Los datos que usa el sitio. Fecha de referencia: 21 de diciembre de 2026. |
| `tools/` | Herramientas que generan `data/edicion.json` a partir del catálogo v5: el conversor `v5_a_edicion.py`, los títulos de las líneas nuevas y la capa editorial (`editorial_v5.json`, con «qué te da», requisitos y condiciones en voz de empresa). |

Para regenerar los datos:

```bash
python3 tools/v5_a_edicion.py <catalogo_v5.json> data/edicion.json data/edicion.json tools/titulos_nuevos_v5.json tools/editorial_v5.json
```

## Cómo verlo

No necesita compilación ni dependencias: es HTML, CSS y JavaScript sin frameworks. Las únicas cargas externas son las fuentes de Google Fonts.

```bash
python3 -m http.server 8000
```

Después abrí http://localhost:8000.

También funciona en GitHub Pages: Settings → Pages → Deploy from a branch → `main` / root.

## Servicios públicos de apoyo

La carpeta `servicios/` tiene la base de servicios abiertos del Estado: VUCE, TU Exporta, Marca País, COMAP, parques industriales, Certificado Pyme, RUPE, entre otros. Ver `servicios/README.md`.

En el sitio, los servicios son un complemento de los instrumentos:

- **Buscador** (`#/buscar`, y desde el inicio): sin IA. Busca palabras, raíces y sinónimos en apoyos y servicios. Primero muestra los apoyos y debajo los servicios relacionados.
- **Servicios** (`#/servicios`): las 47 tarjetas, con filtro por categoría y por texto. La ficha de cada servicio está en `#/servicio/SRV-xxx`.
- **Ruta del diagnóstico**: debajo de los apoyos aparecen los servicios que coinciden con las respuestas (objetivo, tamaño, etapa, sector, cooperativa o artesano).
- **Ficha de cada apoyo**: sugiere los servicios que ayudan a pedirlo (por ejemplo, el Certificado Pyme cuando la línea lo exige).
- **Micrográficos animados** (`img/m/`): cada servicio tiene una pieza de trazo fino que, al entrar en pantalla, se dibuja, enfoca la parte clave con un visor y arma sus anotaciones (dato clave, código, organismo, requisitos y canal). Se reproduce una vez y se repite al pasar el mouse; con «reducir movimiento» queda quieta. Se generan con `python3 -I servicios/tools/micrograficos.py data/servicios.json img/m`.

`data/servicios.json` se genera desde la base: `python3 -I servicios/tools/servicios_a_sitio.py servicios/data/servicios.json data/servicios.json`.

## Notas

- Las fotos son imágenes ilustrativas.
- La marca U+I (logo y siglas) necesita autorización antes de compartir el sitio públicamente.

## Banner de instituciones (React + Framer Motion)

- `banner/src/Banner.jsx`: las instituciones entran de a una, en orden alfabético, con su rol principal, y se acumulan en una fila compacta abajo a la izquierda. Efectos: revelado con máscara y foco, concepto palabra por palabra, «+» dibujado con halo y un brillo sobre la fila final. Con las 8 apiladas aparece el «+» amarillo del sitio («8 instituciones articuladas.» y «Un solo foco: potenciar el desarrollo de tu empresa.»). El «+» abre la pila y los logos se expanden en una fila unida por «+»: «en un solo lugar».
- Todas las instituciones tienen el mismo tamaño, el mismo tiempo y la misma animación. El orden alfabético es el criterio fijo.
- Variantes según el atributo `data-v` del contenedor `.ib-root`: `home` (portada, debajo de «Encontrá tu apoyo»), `buscar` (buscador) y `agenda` (convocatorias).
- Arranca cuando el banner entra en pantalla, y solo la primera vez en la sesión. Tiene botones «Saltar» y «Ver de nuevo». Con «reducir movimiento» muestra directamente el cierre.
- Compilar (genera `banner.js`):

```bash
cd banner && npm install && npx esbuild src/main.jsx --bundle --minify --format=iife --jsx=automatic --define:process.env.NODE_ENV='"production"' --target=es2019 --outfile=../banner.js
```

- Logos en `img/inst/`: `-c` color, `-k` negro, `-m` blanco.
  - ANII se re-vectorizó desde el logo oficial de anii.org.uy.
  - LATU usa el SVG oficial de latu.org.uy.
  - El resto se vectorizó con `logos/vectorizar.py` (usa potrace).
