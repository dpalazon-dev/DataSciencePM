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
  ]
}
```

- `paths` (recomendado): rutas linealizadas desde la raíz hasta cada concepto que el
  documento trata. Es el formato principal.
- `edges` (alternativa/complemento): lista de `{"parent": "...", "child": "..."}` si te
  resulta más cómodo emitir aristas sueltas. Se pueden combinar con `paths`.
- `leaf_concepts`: los conceptos "sobre los que trata" el documento. Útil para trazar y
  para revisión; no es imprescindible para la agregación.

Cada arista cuenta **una vez por documento** aunque aparezca en varias rutas del mismo
subgrafo (deduplicación intra-subgrafo automática).

## Mapa de alias (`aliases.json`, opcional)

Deduplicación semántica: variantes de superficie → etiqueta canónica.

```json
{
  "ML": "Machine Learning",
  "machine-learning": "Machine Learning",
  "Aprendizaje automático": "Machine Learning"
}
```

## Ontología agregada (salida de `build_ontology.py`)

```json
{
  "root": "Raíz",
  "nodes": ["..."],
  "edges": [{"parent": "A", "child": "B", "weight": 12}],
  "params": {"alpha": 0.0, "min_weight": null, "beta": 0.7},
  "stats": {
    "n_subgraphs": 120,
    "nodes_raw": 340, "edges_raw": 410,
    "nodes_final": 210, "edges_final": 260,
    "has_cycles": false, "example_cycle": null,
    "roots_detected": ["Raíz"]
  }
}
```

`stats.roots_detected` lista los nodos sin padre: idealmente solo la raíz. Más de uno
señala huérfanos de cima que conviene revisar.
