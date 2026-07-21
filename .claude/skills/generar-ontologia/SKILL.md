---
name: generar-ontologia
description: Construye una ontología a partir de documentos — un backbone taxonómico (conceptos + relaciones is-a con una raíz) y, opcionalmente, relaciones no taxonómicas tipadas — combinando el método OLLM (Lo et al., NeurIPS 2024) con el paradigma HT-R-O de LLM4Onto y la formalización de OL de LLMs4OL, adaptados a un flujo in-context sin finetuning. Úsala siempre que el usuario quiera generar, extraer, inducir o construir una ontología, taxonomía, jerarquía de conceptos, grafo de conocimiento, esquema de dominio o estructura de temas/subtemas a partir de documentos, papers, CSVs de scraping, notas o cualquier corpus; cuando mencione "ontología", "taxonomía", "jerarquía de conceptos", "árbol de temas", "grafo de conocimiento", "term typing", "relaciones entre conceptos" o "estructurar conocimiento" a partir de fuentes; o cuando tenga documentos y quiera un esqueleto navegable de conceptos y relaciones. Triggers: "/ontologia", "genera una ontología de esto", "construye la taxonomía a partir de estos documentos", "estructura estos temas en una jerarquía", "saca los conceptos y sus relaciones", "extrae el grafo de conocimiento de estos papers".
---

# Generar ontología desde documentos (OLLM + HT-R-O + LLMs4OL)

Construye una ontología a partir de un corpus: un **backbone taxonómico** (conceptos como
nodos, `is-a` como aristas, una raíz) y, si el usuario lo quiere, una **heterarquía de
relaciones no taxonómicas** tipadas (`usa`, `ataca`, `parte-de`...).

## Principios (por qué el flujo es así)

Los tres papers de referencia coinciden en dos principios; síguelos siempre:

1. **Deja hablar a los datos.** Construye desde el texto crudo, documento a documento. No
   trabajes sobre resúmenes intermedios que pierden estructura.
2. **Descompón para no alucinar.** El fallo característico es pedir a un solo prompt la
   ontología entera del corpus (produce conceptos repetidos y jerarquía poco fiable), o
   extraer relaciones sueltas sin contexto. En su lugar **induce un subgrafo por documento
   y agrégalos**. Cada tarea pequeña y anclada al texto reduce la alucinación.

Lee `references/metodo-ollm.md` para el backbone (agregación, poda, el problema de
sobreajuste a alta frecuencia). Lee `references/llm4onto-llms4ol.md` para las extensiones
(vocabulario semilla, relaciones no taxonómicas HT-R-O, clustering de tipos). Lee
`references/schemas.md` para los formatos exactos. Los pasos deterministas están en
`scripts/`; **no reimplementes esa lógica, invócala**.

## Qué produce (primitivas de OL)

Siguiendo LLMs4OL, una ontología se compone de tipos **T**, una taxonomía **H_T** (is-a) y
una heterarquía **H_R** (relaciones no taxonómicas). Esta skill produce **T** y **H_T**
siempre, y **H_R** de forma opcional. Los axiomas (**A**) quedan fuera de alcance.

## Cuándo NO usar esta skill

- El usuario quiere **resumir/destilar** contenido, no estructurarlo → es otra tarea.
- Ya existe la ontología y solo quiere **rellenar documentación** por nodo → paso posterior.
- Quiere **axiomas** o reglas de inferencia formales (OWL con restricciones ricas) → esto
  cubre conceptos, is-a y relaciones tipadas simples; dilo y ofrece eso como base.

## Flujo

Trabaja en un directorio de salida (por defecto `ontology/`, con `ontology/subgraphs/`).

### Fase 0 — Alcance, raíz, profundidad y (si aplica) vocabulario semilla

Fija y confirma con el usuario si hay ambigüedad:

- **Dominio**: qué abarca la ontología.
- **Raíz**: el concepto tope, "el concepto de todos los conceptos". Toda ruta ancla aquí.
- **N (profundidad máxima de ruta)**: empieza en 3–4 (OLLM usa 4 para Wikipedia, 3 para
  arXiv). N menor = subgrafos más simples y fiables.
- **¿Relaciones no taxonómicas?** Por defecto **no** (el backbone suele bastar para un
  almacén de documentación). Actívalas si el usuario quiere un grafo de conocimiento
  navegable con relaciones tipadas (ver Fase 5).
- **Vocabulario semilla (opcional pero recomendado si el dominio es conocido).** Aporta
  categorías de alto nivel preferidas — la "Core Ontology List" de LLM4Onto — en
  `seed_vocab.json`. Ancla la inducción y frena la proliferación de etiquetas (el problema
  de "answer-set mapping" de LLMs4OL, donde el LLM inventa decenas de variantes del mismo
  tipo). Sin dominio conocido, ver "Descubrimiento de tipos" abajo.

### Fase 1 — Inducción de subgrafos por documento

Para **cada documento** (o fila de CSV, o fuente scrapeada), lee su contenido y emite el
subgrafo relevante: rutas linealizadas `Raíz -> Tema -> ... -> Concepto` a las que el
documento pertenece. Guarda un `.json` por documento en `ontology/subgraphs/`
(esquema en `references/schemas.md`).

Reglas de inducción:

- **Ancla toda ruta en la raíz.** Una ruta que no empieza en la raíz genera huérfanos de
  cima.
- **Rutas de longitud ≤ N.** No inventes niveles intermedios para "rellenar".
- **Nombra explícito y consistente.** El estilo de nombrado claro y desambiguado
  (p.ej. "Mathematical categories", no "categories") es parte de la calidad. Si tienes
  `seed_vocab.json`, **prefiere sus categorías** para los niveles altos.
- **Filtra el ruido (regla "None" de LLM4Onto).** Descarta términos genéricos, ambiguos o
  irrelevantes al dominio en vez de forzarlos a un nodo. Un concepto vago contamina más de
  lo que aporta.
- **Modela la ruta completa, no aristas sueltas.** La jerarquía entera de cada ruta es el
  sesgo inductivo que hace que esto funcione.
- **Apóyate en ejemplos.** Term typing es la tarea más difícil (LLMs4OL): un par de
  ejemplos de rutas bien formadas del dominio, en tu razonamiento, mejora la consistencia
  frente a ir "a ciegas".

**Escala con subagentes.** Con muchos documentos, reparte la Fase 1 (es cara y
vergonzosamente paralela). Da a cada subagente el esquema, la raíz/N y el `seed_vocab.json`.

### Fase 2 — Normalización semántica (deduplicación iterativa)

Reúne todas las etiquetas de nodo. Agrupa las que se refieren al **mismo concepto** con
redacción distinta y produce `ontology/aliases.json` (`alias -> canónico`). Es dedup
**semántica**, no literal: el match por texto exacto parte conceptos que son uno y hunde su
señal bajo el umbral de poda (justo el problema de answer-set mapping).

Hazlo **iterativo** (el "multi-round dialogue" de LLM4Onto): tras una primera pasada, revisa
si quedan pares equivalentes y amplía el mapa, hasta que no encuentres más. Criterio: fusiona
solo mismo referente conceptual, no mera cercanía temática. Ante la duda, **no** fusiones.

### Fase 3 — Agregar y podar el backbone (determinista)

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
entero), umbral relativo top-p por padre (`--beta`), limpieza de huérfanos. Ver
`references/metodo-ollm.md §Poda`. Empieza sin poda agresiva y sube gradualmente según los
modos de fallo.

### Fase 4 — Visualizar y revisar críticamente

```bash
python scripts/visualize_ontology.py --ontology ontology/ontology.json \
  --out-mmd ontology/ontology.mmd --out-md ontology/ontology.md
```

Revisa contra los **modos de fallo** (detallados en `references/metodo-ollm.md`):

- **Colapso plano** (pocas ramas genéricas) → sobreajuste a alta frecuencia. Baja `--beta`,
  baja el umbral absoluto, revisa que la dedup no fue demasiado agresiva.
- **Duplicados** sin fusionar → amplía `aliases.json` y re-corre Fase 3.
- **Huérfanos de cima** (`stats.roots_detected` > raíz) → rutas mal ancladas en Fase 1.
- **Cadenas de un solo documento** → sube `--min-weight`.
- **Ciclos** (se informan) → elimínalos solo si necesitas un árbol estricto.

Itera Fases 2–4 hasta que sea fiel y navegable. La poda se **afina** por inspección.

### Fase 5 — (Opcional) Relaciones no taxonómicas (paradigma HT-R-O)

Solo si el usuario quiere relaciones más allá de is-a. Sigue HT-R-O de LLM4Onto en tres
pasos (ver `references/llm4onto-llms4ol.md`):

1. **Extrae triples anclados al texto.** Al inducir cada subgrafo (Fase 1), añade el campo
   `relations`: triples `{head, relation, tail}` entre conceptos que el documento afirma
   explícitamente (p.ej. `APT Organization —use→ Malware`). Head y tail deben ser conceptos
   que también aparecen en las rutas (nivel de tipo, no menciones sueltas).
2. **Estandariza las relaciones.** Distintos documentos expresan la misma relación con
   palabras distintas (`usa` / `utiliza` / `employs`). Construye `relation_aliases.json`
   (`etiqueta -> canónica`) para fusionarlas — es el paso de estandarización de HT-R-O.
3. **Agrega.** Re-corre el build con relaciones:

```bash
python scripts/build_ontology.py \
  --subgraphs ontology/subgraphs --aliases ontology/aliases.json \
  --root "TU RAÍZ" --relations --relation-aliases ontology/relation_aliases.json \
  --min-rel-weight 1 --out ontology/ontology.json
```

Las relaciones se agregan por frecuencia y **no** se podan con las reglas del backbone (son
heterarquía, no jerarquía). El script avisa de extremos de relación que no están en la
taxonomía (`relation_endpoints_off_backbone`): revísalos. La visualización las muestra como
aristas discontinuas etiquetadas y en una sección aparte.

## Descubrimiento de tipos sin esqueleto (opcional)

Si NO hay raíz ni categorías en mente y el corpus es grande, descubre los tipos por
clustering antes de la Fase 1 (método de LLM4Onto): extrae términos/frases nominales →
agrúpalos por significado. `scripts/cluster_terms.py` lo hace con embeddings + Affinity
Propagation si están las deps; si no, degrada a agrupamiento por LLM (imprime cómo). Nombra
cada cluster como un tipo canónico (prefiere clusters finos: fusionar es más fácil que
dividir) y úsalos como categorías de la Fase 1.

## Artefactos de salida

- `ontology/ontology.json` — grafo canónico (nodos + is-a con peso; `relations` si se
  activó). Fuente de verdad para pasos posteriores (p.ej. un markdown por nodo).
- `ontology/subgraphs/*.json` — subgrafos por documento (trazabilidad).
- `ontology/aliases.json` — dedup de conceptos. `ontology/relation_aliases.json` — dedup de
  relaciones (si aplica). `ontology/seed_vocab.json` — categorías semilla (si se usó).
- `ontology/ontology.mmd` / `ontology.md` — visualización para revisión.

Reporta al usuario: documentos procesados, nodos/aristas (y relaciones) antes/después de
podar, parámetros usados, y los avisos (ciclos, raíces múltiples, extremos de relación
fuera del backbone) para que decida si afinar.
