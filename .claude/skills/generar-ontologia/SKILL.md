---
name: generar-ontologia
description: Construye una ontología taxonómica (conceptos + relaciones is-a con una raíz) a partir de un conjunto de documentos, aplicando el método OLLM (Lo et al., NeurIPS 2024) adaptado a un flujo in-context sin finetuning. Úsala siempre que el usuario quiera generar, extraer, inducir o construir una ontología, taxonomía, jerarquía de conceptos, grafo de conocimiento o estructura de temas/subtemas a partir de documentos, papers, CSVs de scraping, notas o cualquier corpus; cuando mencione "ontología", "taxonomía", "jerarquía de conceptos", "árbol de temas" o "estructurar conocimiento" a partir de fuentes; o cuando tenga documentos y quiera un esqueleto taxonómico navegable. Triggers: "/ontologia", "genera una ontología de esto", "construye la taxonomía a partir de estos documentos", "estructura estos temas en una jerarquía", "saca los conceptos y sus relaciones is-a".
---

# Generar ontología desde documentos (OLLM adaptado)

Construye una ontología taxonómica — conceptos como nodos, relaciones `is-a` como aristas,
un concepto raíz — a partir de un corpus de documentos. No extrae relaciones sueltas ni le
pide a un solo prompt que resuma todo junto (los dos enfoques que el paper demuestra
inferiores). En su lugar **induce un subgrafo por documento y los agrega**, que es lo que
gana en el paper.

Lee `references/metodo-ollm.md` para el porqué de cada decisión (idea central, agregación,
poda, el problema de sobreajuste a alta frecuencia y sus palancas in-context). Lee
`references/schemas.md` para el formato exacto de entrada/salida. Los pasos deterministas
(agregación + poda) están en `scripts/build_ontology.py`; la visualización en
`scripts/visualize_ontology.py`. No reimplementes esa lógica: invócala.

## Cuándo NO usar esta skill

- El usuario quiere **resumir/destilar** contenido, no estructurarlo en jerarquía → esa es
  otra tarea (síntesis).
- Ya existe la ontología y solo quiere **rellenar documentación** por nodo → eso es un paso
  posterior, no la construcción del grafo.
- Quiere relaciones **no taxonómicas** arbitrarias (causa-de, parte-de con semántica rica,
  atributos). El paper — y esta skill — se limitan a conceptos + `is-a`. Dilo y ofrece el
  esqueleto taxonómico como base.

## Flujo

Trabaja en un directorio de salida (por defecto `ontology/`). Crea `ontology/subgraphs/`
para los subgrafos por documento.

### Fase 0 — Alcance, raíz y profundidad

Antes de tocar documentos, fija tres cosas y confírmalas con el usuario si hay ambigüedad:

- **Dominio**: qué abarca la ontología (p.ej. "gestión de proyectos de Data Science").
- **Raíz**: el concepto tope, "el concepto de todos los conceptos" del dominio (p.ej.
  "Data Science Project Management"). Toda ruta ancla aquí.
- **N (profundidad máxima de ruta)**: cuán profunda es la taxonomía esperada. Empieza en
  3–4 (el paper usa 4 para Wikipedia, 3 para arXiv). N menor = subgrafos más simples y
  fiables; N mayor = más matiz pero más ruido.

### Fase 1 — Inducción de subgrafos por documento

Para **cada documento** (o fila de CSV, o fuente scrapeada), lee su contenido y emite el
**subgrafo relevante**: las rutas linealizadas `Raíz -> Tema -> Subtema -> ... -> Concepto`
a las que ese documento pertenece, más los conceptos hoja de los que trata. Guarda un
`.json` por documento en `ontology/subgraphs/` con el esquema de `references/schemas.md`.

Reglas de inducción:

- **Ancla toda ruta en la raíz.** Una ruta que no empieza en la raíz produce huérfanos de
  cima al agregar.
- **Rutas de longitud ≤ N.** No inventes niveles intermedios para "rellenar"; usa solo los
  que el documento justifica.
- **Nombra los conceptos de forma explícita y consistente.** El paper observa que el estilo
  de nombrado claro (p.ej. "Mathematical categories" en vez del sentido coloquial de
  "categories") es parte de la calidad. Prefiere nombres canónicos y desambiguados.
- **No fuerces un solo camino.** Un documento puede pertenecer a varias ramas; emite varias
  rutas.
- **Modela la ruta completa, no aristas sueltas.** La jerarquía entera de cada ruta es el
  sesgo inductivo que hace que esto funcione.

**Escala con subagentes.** Si hay muchos documentos, reparte la Fase 1 entre subagentes
(cada uno procesa un lote y escribe sus `.json`). Es la fase cara y es vergonzosamente
paralela. Dales el esquema de salida y la raíz/N acordados.

### Fase 2 — Normalización semántica (deduplicación)

Reúne todas las etiquetas de nodo de los subgrafos. Agrupa las que se refieren al **mismo
concepto** con redacción distinta ("ML" / "machine-learning" / "Aprendizaje automático") y
produce `ontology/aliases.json` (`alias -> canónico`). Es deduplicación **semántica**, no
literal: el matching por texto exacto parte conceptos que deberían ser uno y hunde su señal
bajo el umbral de poda.

Criterio: fusiona solo mismo referente conceptual, no mera cercanía temática. Ante la duda,
**no** fusiones — fusionar de más borra distinciones reales.

### Fase 3 — Agregar y podar (determinista)

Invoca el script. No repliques su lógica.

```bash
python scripts/build_ontology.py \
  --subgraphs ontology/subgraphs \
  --aliases ontology/aliases.json \
  --root "TU RAÍZ" \
  --beta 0.0 \
  --out ontology/ontology.json
```

Suma los subgrafos (peso = nº de documentos que respaldan cada arista) y aplica la poda de
OLLM: self-loops, aristas inversas, umbral absoluto (`--alpha` cuantil o `--min-weight`
entero), umbral relativo top-p por padre (`--beta`), y limpieza de huérfanos. Ver
`references/metodo-ollm.md §Poda` para qué hace cada palanca.

Empieza sin poda agresiva (`--beta 0`, sin `--min-weight`) para ver el grafo bruto, y luego
sube gradualmente según los modos de fallo que observes.

### Fase 4 — Visualizar y revisar críticamente

```bash
python scripts/visualize_ontology.py --ontology ontology/ontology.json \
  --out-mmd ontology/ontology.mmd --out-md ontology/ontology.md
```

Genera el diagrama Mermaid y el árbol indentado. Revísalo contra los **modos de fallo**
(detallados en `references/metodo-ollm.md`):

- **Colapso plano** (pocas ramas genéricas, poca profundidad) → es el sobreajuste a alta
  frecuencia del paper. Baja `--beta`, baja el umbral absoluto, revisa que la dedup no fue
  demasiado agresiva.
- **Duplicados** que la dedup no fusionó → amplía `aliases.json` y re-corre la Fase 3.
- **Huérfanos de cima** (`stats.roots_detected` con más de la raíz) → rutas mal ancladas en
  Fase 1.
- **Cadenas de un solo documento** → sube `--min-weight`.
- **Ciclos** (se informan) → elimínalos solo si necesitas un árbol estricto.

Itera Fases 2–4 hasta que la ontología sea fiel y navegable. La poda se **afina** por
inspección; no hay un valor "correcto" universal de α/β.

## Artefactos de salida

Al terminar, el directorio de salida contiene:

- `ontology/ontology.json` — el grafo canónico (nodos + aristas is-a con peso). Es la fuente
  de verdad para pasos posteriores (p.ej. generar un markdown por nodo).
- `ontology/subgraphs/*.json` — subgrafos por documento (trazabilidad: qué fuente respalda
  qué rama).
- `ontology/aliases.json` — mapa de deduplicación aplicado.
- `ontology/ontology.mmd` y `ontology/ontology.md` — visualización para revisión humana.

Reporta al usuario: nº de documentos procesados, nodos/aristas antes y después de podar,
parámetros de poda usados, y los avisos (ciclos, raíces múltiples) para que decida si afinar.
