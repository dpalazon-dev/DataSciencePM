#!/usr/bin/env python3
"""
cluster_terms.py — Descubrimiento NO supervisado de tipos por clustering, al estilo
de LLM4Onto (Ouyang et al.): agrupa términos/frases nominales semánticamente
similares SIN fijar el número de clusters, usando embeddings + Affinity Propagation.

Cuándo usarlo: en la Fase 1, cuando NO tienes un esqueleto taxonómico ni categorías
semilla y quieres "dejar hablar a los datos" para descubrir los tipos candidatos.
Cada cluster resultante es un tipo candidato que luego el LLM nombra (paso de
"ontology naming") y que se convierte en nodo de la taxonomía.

Entrada: lista de términos (archivo .txt con uno por línea, o .json con una lista).
Salida: JSON {cluster_id: [términos]} más el ejemplar (centro) de cada cluster.

Degradación elegante: requiere `scikit-learn` y `sentence-transformers`. Si no están
instalados, NO falla el flujo: imprime instrucciones para hacer el agrupamiento con
el propio LLM (que es un sustituto válido en un contexto in-context) y sale con
código 0.

Uso:
  python cluster_terms.py --terms terms.txt --out clusters.json [--preference -0.5]

`--preference` controla la granularidad (más negativo = menos clusters, más grandes;
menos negativo = más clusters, más finos). LLM4Onto favorece clusters finos porque
un merge posterior es más fácil que un split. Empieza sin fijarlo (usa la mediana).
"""
import argparse
import json
import os
import sys


def load_terms(path):
    with open(path, encoding="utf-8") as f:
        if path.endswith(".json"):
            data = json.load(f)
            return [str(t).strip() for t in data if str(t).strip()]
        return [line.strip() for line in f if line.strip()]


FALLBACK_MSG = """\
[cluster_terms] No están disponibles scikit-learn y/o sentence-transformers.
No pasa nada: el clustering por embeddings es OPCIONAL. Sustitúyelo por
agrupamiento con el LLM (válido en un flujo in-context):

  1. Reúne la lista de términos/frases nominales extraídos del corpus.
  2. Pide al modelo que los agrupe en tipos por SIGNIFICADO (no por texto),
     sin fijar el número de grupos, favoreciendo grupos finos (un merge
     posterior es más fácil que un split).
  3. Que descarte términos genéricos, ambiguos o irrelevantes al dominio
     (regla "None" de LLM4Onto) en vez de forzarlos a un grupo.
  4. Que nombre cada grupo con una etiqueta canónica del dominio; si aportas
     una "Core Ontology List" de categorías preferidas, que las prefiera.
  5. El resultado (grupo -> etiqueta) alimenta los nodos-tipo de la taxonomía.

Para instalar y usar el clustering automático:
  pip install scikit-learn sentence-transformers
"""


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--terms", required=True, help="Archivo .txt (uno por línea) o .json (lista)")
    ap.add_argument("--out", default="clusters.json")
    ap.add_argument("--model", default="all-MiniLM-L6-v2", help="Modelo de sentence-transformers")
    ap.add_argument("--preference", type=float, default=None,
                    help="Preferencia de Affinity Propagation (granularidad). Por defecto: mediana de similitudes")
    args = ap.parse_args()

    try:
        from sentence_transformers import SentenceTransformer
        from sklearn.cluster import AffinityPropagation
        import numpy as np
    except Exception:
        print(FALLBACK_MSG)
        sys.exit(0)

    terms = load_terms(args.terms)
    if not terms:
        print("[cluster_terms] no hay términos en la entrada")
        sys.exit(0)

    emb = SentenceTransformer(args.model).encode(terms, normalize_embeddings=True)
    sim = emb @ emb.T  # similitud coseno (embeddings normalizados)
    pref = args.preference if args.preference is not None else float(np.median(sim))
    ap_model = AffinityPropagation(affinity="precomputed", preference=pref, random_state=0)
    labels = ap_model.fit_predict(sim)

    clusters, exemplars = {}, {}
    for idx, lab in enumerate(labels):
        clusters.setdefault(int(lab), []).append(terms[idx])
    for lab, center_idx in enumerate(ap_model.cluster_centers_indices_):
        exemplars[int(lab)] = terms[center_idx]

    out = {"n_clusters": len(clusters), "preference": pref,
           "clusters": {str(k): {"exemplar": exemplars.get(k), "terms": v} for k, v in sorted(clusters.items())}}
    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
    print(f"[cluster_terms] {len(terms)} términos -> {len(clusters)} clusters (preference={pref:.3f}) -> {args.out}")
    print("[cluster_terms] siguiente paso: el LLM nombra cada cluster (exemplar + terms) como un tipo canónico.")


if __name__ == "__main__":
    main()
