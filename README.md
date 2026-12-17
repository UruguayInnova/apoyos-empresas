# Apoyos a empresas · Uruguay Innova

Prototipo estático para encontrar los apoyos públicos para empresas en Uruguay, ordenados por necesidad.

## Qué hay

| Carpeta | Qué es |
|---|---|
| `/` | **Lector de necesidades**: inicio con «¿Qué necesita tu empresa?», un diagnóstico de cuatro preguntas (qué querés lograr, qué necesitás, cómo te presentás y rubro) que termina en los apoyos que te sirven; buscador, agenda, fichas e instituciones. |
| `/onepage/` | Versión en una sola página. |

Los datos están en `data/edicion.json` (y `onepage/data/edicion.json`). La fecha de referencia de la edición es el 15 de diciembre de 2026.

## Cómo verlo

No necesita compilación ni dependencias: es HTML, CSS y JavaScript sin frameworks. Las únicas cargas externas son las fuentes de Google Fonts.

```bash
python3 -m http.server 8000
```

Después abrí http://localhost:8000 y http://localhost:8000/onepage/.

También funciona en GitHub Pages: Settings → Pages → Deploy from a branch → `main` / root.

## Notas

- Las fotos son imágenes ilustrativas.
- La marca U+I (logo y siglas) necesita autorización antes de compartir el sitio públicamente.
