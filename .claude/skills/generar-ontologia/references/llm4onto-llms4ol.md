# LLM4Onto y LLMs4OL: extensiones al método base (OLLM)

`metodo-ollm.md` cubre el backbone de la skill (OLLM: subgrafo-por-documento +
agregación + poda). Este documento resume qué añaden otros dos papers y cómo se
integran. Léelo cuando vayas a usar categorías semilla, relaciones no taxonómicas o
descubrimiento de tipos por clustering.

## Las tres ideas que convergen (refuerzan el diseño)

Los tres papers coinciden en lo esencial; que coincidan es señal de que son principios,
no trucos:

1. **"Let the data speak"** (LLM4Onto, explícito). Construir desde texto crudo, no desde
   datos intermedios que pierden información. = la inducción por documento de OLLM.
2. **Descomponer para reducir alucinación** (los tres). OLLM modela subgrafos, no todo el
   corpus de una vez. LLM4Onto: HT-R-O "breaks down the holistic task into simpler units,
   minimizing hallucinations". LLMs4OL separa las tareas de OL. Por eso la skill trabaja
   por fases y por documento, nunca "resume todo junto".
3. **Umbral por frecuencia/tamaño** para quitar ruido. OLLM poda aristas poco frecuentes;
   LLM4Onto descarta clusters con menos de *n* entidades. Misma lógica: la señal está en
   lo que se repite entre fuentes.

## LLMs4OL (Babaei Giglou, D'Souza, Auer, ISWC 2023): el vocabulario y las tareas

Formaliza una ontología en primitivas: entradas léxicas **L**, tipos **T**, taxonomía de
tipos **H_T** (is-a), heterarquía de relaciones no taxonómicas **H_R**, y axiomas **A**.
Y descompone OL en tareas. La skill las mapea así:

| Primitiva / tarea LLMs4OL | Fase de la skill |
|---|---|
| Extracción de terminología (L) | Fase 1, sub-paso: extraer términos/frases nominales |
| Term typing (T) | Fase 1, sub-paso: agrupar términos en tipos (opcional `cluster_terms.py`) |
| Construcción de taxonomía (H_T) | Fases 1–3: rutas is-a + agregación + poda (OLLM) |
| Extracción de relaciones (H_R) | Fase 5 opcional: relaciones no taxonómicas (HT-R-O) |
| Descubrimiento de axiomas (A) | fuera de alcance (documéntalo si el usuario lo pide) |

Hallazgos empíricos que se traducen en guía práctica:

- **Term typing es la tarea MÁS difícil**, sobre todo en dominios especializados. No la
  trates como trivial: es donde más ayuda el vocabulario semilla y los ejemplos.
- **Problema de "answer-set mapping"**: el LLM genera texto libre para los tipos que no
  mapea 1:1 a un estándar (en el paper, GPT-3.5 generó 43 textos distintos para 4 tipos).
  → Consecuencia directa: **controla el vocabulario**. Usa categorías semilla cuando el
  dominio se conoce y deduplica agresivamente. Si no, la ontología se llena de variantes
  del mismo tipo y la señal se fragmenta.
- **Few-shot > zero-shot; modelos más capaces → mejor OL.** No finetuneamos, pero sí
  damos ejemplos en la inducción, corremos con un modelo capaz y añadimos una pasada de
  validación crítica.

## LLM4Onto (Ouyang, Tang, Huang): dos capacidades nuevas

### 1. Descubrimiento no supervisado de tipos (cuando no hay esqueleto)

Cuando no tienes taxonomía ni categorías en mente: extrae nouns/frases nominales →
filtra pronombres y términos sin semántica → embeddings → **Affinity Propagation** (no
fija K) → el LLM nombra cada cluster con una "Core Ontology List" de categorías preferidas
y la regla "devuelve **None** para términos genéricos, ambiguos o irrelevantes". Clusters
con menos de *n* miembros se descartan.

En la skill esto es `scripts/cluster_terms.py` (opcional; degrada a agrupamiento por LLM
si faltan deps). Detalle clave: LLM4Onto favorece clusters **finos**, porque un merge
posterior es más fácil que un split — luego un paso de diálogo multi-ronda fusiona los
clusters que resulten ser el mismo tipo.

### 2. Relaciones no taxonómicas: el paradigma HT-R-O

OLLM (y el backbone de la skill) son **solo is-a**. LLM4Onto añade relaciones tipadas
entre conceptos: triples `(head, relation, tail)`, p.ej. `APT Organization —use→ Malware`,
`Malware —connect→ Infrastructure`. Compara tres paradigmas y elige HT-R-O:

- **T-O** (texto→ontología directo): simple pero malo en texto largo.
- **R-O** (primero tipos de relación, luego triples con esas restricciones).
- **HT-R-O** (el elegido): (a) extrae triples a nivel de entidad ancladas en fragmentos de
  texto; (b) las eleva a nivel de tipo/ontología usando el mapa entidad→tipo; (c) mete
  TODOS los triples nivel-tipo de vuelta al LLM para **fusionar relaciones expresadas de
  forma distinta pero semánticamente idénticas** → relaciones estandarizadas y unificadas.

En la skill:
- El campo `relations` de cada subgrafo lleva los triples nivel-tipo (paso a+b, hechos por
  el LLM en la Fase 5).
- El paso (c), la estandarización, es `relation_aliases.json` aplicado por
  `build_ontology.py --relations --relation-aliases` (p.ej. `employs`/`utiliza` → `uses`).
- Las relaciones **no** se podan con las reglas del backbone (son heterarquía, no
  jerarquía); se agregan por frecuencia y se filtran con `--min-rel-weight`.

Mantén las relaciones **opcionales y apagadas por defecto**: para un almacén de
documentación por concepto, el backbone taxonómico suele bastar; las relaciones añaden
valor cuando el usuario quiere un grafo de conocimiento navegable, no solo un árbol.

## Resumen de palancas nuevas en la skill

- **Vocabulario semilla / categorías preferidas** (LLM4Onto Core Ontology List + LLMs4OL
  answer-set mapping) → `seed_vocab.json`, guía de la Fase 1.
- **Regla "None"**: descartar términos genéricos/irrelevantes en vez de forzarlos.
- **Dedup iterativo multi-ronda** de nodos y relaciones (LLM4Onto multi-round dialogue).
- **Clustering opcional** para descubrir tipos sin esqueleto → `cluster_terms.py`.
- **Relaciones no taxonómicas (HT-R-O)** → campo `relations` + `--relations` +
  `relation_aliases.json`.
