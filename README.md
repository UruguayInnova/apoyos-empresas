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

## Notas

- Las fotos son imágenes ilustrativas.
- La marca U+I (logo y siglas) necesita autorización antes de compartir el sitio públicamente.
