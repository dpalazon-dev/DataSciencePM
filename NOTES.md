# Notas de sesión — decisiones pendientes

> Registro para retomar el trabajo. El contenedor de Claude Code (web) es efímero: lo
> único que persiste entre sesiones es lo commiteado. Revisar este archivo al reanudar.

## 📊 Corpus analizado (2026-07-21)

Export de Apify `website-content-crawler` sobre **datascience-pm.com**. Columnas: `url`,
`markdown`. 114 filas, ~758k caracteres.

- **74 artículos de contenido real.** Calidad alta: markdown limpio, con jerarquía de
  headings y enlaces internos.
- **40 filas de ruido a filtrar antes de inducir:** `/category/*`, `/author/*` (9 páginas
  paginadas), `/tag/*`, `/blog/`, `/videos/`, `/about/`, `/channel/*`, `terms-of-service`
  (32k de texto legal) y `privacy-policy`. Regex de descarte:
  `^/$|^/about/|^/author/|^/category/|^/tag/|^/blog/|^/videos/|^/channel/|privacy-policy|terms-of-service`
- **Seed vocabulary regalado por el sitio:** sus propias categorías sirven de primer nivel
  ya validado por un humano experto — `agile`, `artificial-intelligence`, `life-cycle`,
  `product-management`, `project-management`, `team`.
- **Grafo de relaciones preexistente:** 1.811 enlaces internos (~1.130 descontando archivos
  de categoría/autor) sobre 87 destinos distintos. Su centralidad da criterio de poda
  gratis. Más enlazados: `scrum` (44), `data-driven-scrum` (39), `crisp-dm-2` (37),
  `agile-data-science` (35), `kanban` (31), `data-science-process` (30).

⚠️ El usuario esperaba ~500 registros y el export trae 114. **Verificar si faltan crawls**
antes de generar: la taxonomía saldrá calcada del material que entre.

## ✔️ DECIDIDO

- **Esquema del markdown por nodo: definido.** Ver [knowledge/SCHEMA.md](knowledge/SCHEMA.md).
  Resumen de las decisiones que contiene:
  - **Híbrido:** frontmatter idéntico en todos los nodos (lo consume el tooling) + secciones
    de cuerpo según el tipo (lo consume el lector). Evita secciones vacías sin romper la
    automatización.
  - **Tipos:** `topic`, `subtopic`, `methodology`, `role`, `practice`, `concept`. `role`
    salió del análisis del corpus (~11 artículos, clúster limpio) y no estaba previsto.
    `comparison` **no** es un tipo: los artículos «X vs Y» alimentan la sección de
    distinciones de los dos nodos que comparan.
  - **Directorio plano** `knowledge/<id>.md`, sin carpetas por tema. La taxonomía se
    re-induce y cambia; carpetas con forma de taxonomía moverían archivos y romperían todos
    los enlaces relativos en cada pasada.
  - **`ontology/` es fuente única de verdad** de la estructura. `parents` y `related` en el
    frontmatter son desnormalizaciones **generadas**, nunca editadas a mano.
  - **Enlaces relativos markdown**, no wikilinks: el almacén se instala en proyectos que no
    son bóvedas de Obsidian, y GitHub renderiza los wikilinks rotos.
- **Granularidad objetivo: ~70 nodos** (fina, no consolidada). 74 artículos no dan 74 nodos:
  el mapeo registro↔nodo es muchos-a-muchos en ambas direcciones. Fina porque el objetivo es
  instalar rebanadas, y consolidar después es fácil mientras que partir un nodo escrito no.
- **Skill `generar-ontologia`: NO va en el repo.** Es una herramienta del Claude Code
  personal del usuario (la tiene instalada en local, entregada como `.skill`). El repo
  aloja el **conocimiento generado** (ontología + markdowns), no la herramienta que lo
  produce. Eliminada del repo el 2026-07-21 (sigue en el historial git y como `.skill`).
- **Taxonomía en modo mixto** (backbone `Raíz→Tema→Subtema→Concepto` mezcla is-a y part-of,
  como en OLLM), no is-a estricto. Confirmado por el usuario (2026-07-21).
- **Idioma de la documentación:** inglés (conversación en español).

## ⏳ PENDIENTE

- **Confirmar si faltan CSVs** (ver aviso arriba).

## 🔒 APLAZADO — no tocar todavía

- **`dspm i <variante>` y todo lo que dependa de él.** Se define **lo último**, cuando exista
  la ontología y los markdowns. Decisión del usuario (2026-07-21): no dejar que una
  herramienta futura y sin definir condicione el esquema.
  - Se retiró del frontmatter el campo `variants`, que existía solo para alimentarlo.
  - Añadirlo después es barato: es una clave plana de frontmatter, se puede inyectar en N
    archivos sin tocar ningún cuerpo. No es motivo para decidir ahora.

## Flujo previsto

1. (Hecho) Crear y validar la skill `generar-ontologia` (OLLM + LLM4Onto + LLMs4OL) →
   entregada al Claude Code del usuario; fuera del repo.
2. (Hecho) Usuario pasa el CSV del web scraping; corpus analizado.
3. (Hecho) Definir el esquema del markdown por nodo → `knowledge/SCHEMA.md`.
4. (Pendiente) Filtrar el ruido y generar la ontología con la skill, usando las categorías
   del sitio como seed vocab; revisar; afinar poda con la centralidad de enlaces.
5. (Pendiente) Generar los markdowns conforme al esquema → `knowledge/`.
6. (Futuro) Script tipo `dspm i <variante>` para instalar/descargar el conocimiento en un
   proyecto nuevo de Data Science.
