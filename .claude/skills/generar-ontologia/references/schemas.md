# Esquemas de datos

## Subgrafo por documento (entrada de `build_ontology.py`)

Un archivo `.json` por documento (o una lista en un `.json`, o un `.jsonl`). Campos:

```json
{
  "doc_id": "identificador-unico-del-documento",
  "source": "ruta/url/título de la fuente (para trazabilidad)",
  "leaf_concepts": ["Concepto hoja A", "Concepto hoja B"],
  "paths": [
    ["Raíz", "Tema", "Subtema", "Concepto hoja A"],
    ["Raíz", "Otro tema", "Concepto hoja B"]
  ],
  "relations": [
    {"head": "Concepto hoja A", "relation": "usa", "tail": "Concepto hoja B"}
  ]
}
```

- `paths` (recomendado): rutas linealizadas desde la raíz hasta cada concepto que el
  documento trata. Es el formato principal del backbone taxonómico (is-a).
- `edges` (alternativa/complemento): lista de `{"parent": "...", "child": "..."}` si te
  resulta más cómodo emitir aristas sueltas. Se pueden combinar con `paths`.
- `leaf_concepts`: los conceptos "sobre los que trata" el documento. Útil para trazar y
  para revisión; no es imprescindible para la agregación.
- `relations` (opcional, NO taxonómico): triples tipados `{head, relation, tail}` a nivel
  de tipo/concepto, al estilo del paradigma HT-R-O de LLM4Onto. Son la heterarquía `H_R`:
  relaciones que NO son is-a (usa, ataca, forma-parte-de, causa...). Solo se agregan si
  se corre `build_ontology.py --relations`. `head` y `tail` deberían ser conceptos que
  también aparecen en la taxonomía (el script avisa de los que no).

Cada arista y cada relación cuenta **una vez por documento** aunque aparezca varias veces
en el mismo subgrafo (deduplicación intra-subgrafo automática).

## Mapa de alias de nodos (`aliases.json`, opcional)

Deduplicación semántica de conceptos: variantes de superficie → etiqueta canónica.

```json
{
  "ML": "Machine Learning",
  "machine-learning": "Machine Learning",
  "Aprendizaje automático": "Machine Learning"
}
```

## Mapa de alias de relaciones (`relation_aliases.json`, opcional)

Estandarización de relaciones no taxonómicas: fusiona etiquetas semánticamente
idénticas a una canónica (el paso de estandarización de HT-R-O). Se pasa con
`build_ontology.py --relation-aliases`.

```json
{
  "employs": "uses",
  "utiliza": "uses",
  "makes use of": "uses"
}
```

## Vocabulario semilla / categorías preferidas (`seed_vocab.json`, opcional)

Cuando el dominio es conocido, aporta categorías de alto nivel preferidas (la "Core
Ontology List" de LLM4Onto) para anclar la inducción y frenar la proliferación de
etiquetas (el problema de "answer-set mapping" de LLMs4OL). No lo consume ningún script;
lo usa el LLM en la Fase 1 como guía de nombrado.

```json
{
  "root": "Data Science Project Management",
  "preferred_top_categories": ["Process Methodology", "Data Governance", "MLOps",
                               "Project Management Practices", "Modeling"],
  "drop_if_generic": true
}
```

## Ontología agregada (salida de `build_ontology.py`)

```json
{
  "root": "Raíz",
  "nodes": ["..."],
  "edges": [{"parent": "A", "child": "B", "weight": 12}],
  "relations": [{"head": "A", "relation": "usa", "tail": "C", "weight": 4}],
  "params": {"alpha": 0.0, "min_weight": null, "beta": 0.7,
             "relations": true, "min_rel_weight": null},
  "stats": {
    "n_subgraphs": 120,
    "nodes_raw": 340, "edges_raw": 410,
    "nodes_final": 210, "edges_final": 260,
    "relations_raw": 55, "relations_final": 40,
    "relation_endpoints_off_backbone": [],
    "has_cycles": false, "example_cycle": null,
    "roots_detected": ["Raíz"]
  }
}
```

- `edges`: backbone taxonómico (is-a), con peso = nº de documentos que respaldan la arista.
- `relations`: heterarquía no taxonómica (solo si se corrió con `--relations`).
- `stats.roots_detected`: nodos sin padre; idealmente solo la raíz. Más de uno señala
  huérfanos de cima que conviene revisar.
- `stats.relation_endpoints_off_backbone`: extremos de relación que no están en la
  taxonomía; revísalos (nombre inconsistente, o concepto que falta en el backbone).
