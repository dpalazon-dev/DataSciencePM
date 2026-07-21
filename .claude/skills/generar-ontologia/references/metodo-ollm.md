# Método OLLM adaptado (End-to-End Ontology Learning with LLMs, Lo et al., NeurIPS 2024)

Este documento destila las ideas del paper que **sí transfieren** a un flujo in-context
con Claude Code (sin finetuning) y las que **no**. Léelo cuando necesites justificar una
decisión de diseño o afinar la poda.

## Qué es una ontología aquí

Un grafo dirigido etiquetado donde los nodos son **conceptos** y las aristas son
relaciones **taxonómicas** (`is-a` / `subclass-of`), con un nodo **raíz** que es el
"concepto de todos los conceptos". El paper se limita a conceptos + relaciones
taxonómicas (no axiomas, no relaciones arbitrarias). Nosotros hacemos lo mismo por
defecto: es lo que hace la ontología fiable, editable e interpretable.

Los ciclos existen en la práctica (Wikipedia los tiene). El paper **no** asume aciclicidad.
Nosotros los detectamos e informamos, pero no bloqueamos por ellos.

## La idea central (y por qué gana)

El paper compara tres enfoques:

1. **Composición de subtareas** (extraer relaciones aisladas: descubrir conceptos, luego
   extraer aristas una a una, p.ej. patrones de Hearst, REBEL). Problema: optimizar cada
   subtarea no optimiza la ontología final; baja cobertura.
2. **Prompting ingenuo** (pedir a un LLM la ontología entera de una pasada). Problema:
   conceptos repetidos, integridad estructural pobre, jerarquía poco fiable. Es su
   *baseline*, y queda peor.
3. **OLLM = modelar subgrafos por documento** y agregarlos. Es lo que gana.

**La lección para nosotros:** no extraigas relaciones sueltas ni le pidas a un solo prompt
que "resuma todo el corpus junto". En su lugar, para **cada documento** induce el subgrafo
relevante — las rutas `raíz -> tema -> subtema -> ... -> concepto` a las que ese documento
pertenece — y **agrega** después. Modelar la ruta completa da al LLM el sesgo inductivo
jerárquico correcto y captura interacciones de orden superior entre 3+ nodos.

## Linealización de rutas

El subgrafo se representa como **lista de rutas** desde la raíz hasta cada concepto hoja,
en texto plano: `A -> B -> C`. Es la representación más natural para que el LLM la emita y
la lea, y hace explícita la jerarquía. Ejemplo (Figura 2 del paper, página "Hybridity"):

```
Main topic classifications -> Human behavior -> Human activities -> Culture -> Sociology of culture
Main topic classifications -> Humanities -> Politics -> Politics by issue -> Politics and race
```

`N` = longitud máxima de ruta a considerar (profundidad). El paper usa N=4 para Wikipedia
(el menor N donde >99% de las aristas aparecen en algún subgrafo) y N=3 para arXiv. Elige N
según cuán profunda sea tu taxonomía; empieza en 3–4.

## Agregación

Suma los subgrafos de todos los documentos en un grafo con peso:

    w(u,v) = nº de SUBGRAFOS que contienen la arista (u,v)

Ojo: es **por subgrafo/documento**, no por ocurrencia. Que 5 documentos distintos
coloquen `Culture -> Sociology of culture` es señal fuerte; que un documento la repita 5
veces, no. `build_ontology.py` ya lo implementa así (deduplica dentro de cada subgrafo).

## Poda (post-procesado determinista, Sección 3.2)

En orden. Todo esto lo hace `build_ontology.py`; aquí está el porqué:

1. **Self-loop** — quita `(u,u)`. Sin sentido taxonómico.
2. **Inverse-edge** — si existen `(u,v)` y `(v,u)`, conserva la de mayor peso. Convierte
   relaciones bidireccionales (ambiguas sobre quién es el padre) en unidireccionales.
3. **Umbral absoluto (α)** — elimina aristas con peso por debajo del cuantil α. Quita ruido
   global: aristas que casi nadie respalda. `--min-weight k` es la variante intuitiva
   (descarta aristas vistas en menos de `k` documentos).
4. **Umbral relativo / top-p por padre (β)** — para cada nodo, ordena sus hijos por peso;
   poda la cola de hijos débiles **frente a sus hermanos**. Análogo a top-p sampling.
   Esto es lo que evita que un padre acumule decenas de hijos espurios de baja señal.
5. **Cleanup** — elimina nodos que quedaron sin aristas.

α y β se **afinan**. El paper hace grid search sobre un set de validación maximizando
Continuous F1. Sin ground truth, afínalos por inspección (ver "Modos de fallo").

## El problema clave: sobreajuste a conceptos de alta frecuencia

Es el hallazgo más importante para nosotros. Al entrenar directamente, el modelo memoriza
las relaciones de alto nivel (frecuentes) e **infra-representa** las de cola larga (los
conceptos específicos, que son mucho más diversos). Resultado: la ontología colapsa hacia
3–4 categorías genéricas y pierde especificidad.

El paper lo arregla con un **regularizador de pérdida enmascarada** que reescala cada
concepto por su frecuencia. Nosotros **no** finetuneamos, así que el equivalente in-context
tiene tres palancas:

- **Inducir subgrafos por documento** (no todo el corpus junto): garantiza que cada
  concepto de cola larga tenga su propia representación en vez de perderse en un resumen
  global dominado por lo frecuente.
- **Deduplicación semántica** de sinónimos: si el mismo concepto aparece con redacciones
  distintas entre fuentes, fusionarlo evita partir su señal y que quede bajo el umbral.
- **Umbral relativo (β)**, no solo absoluto: protege lo específico bajo cada padre en vez
  de borrar en bloque todo lo poco frecuente globalmente.

Si al revisar ves la taxonomía aplanada en pocas ramas genéricas, es este fallo: baja β,
baja el umbral absoluto, y revisa que la deduplicación no haya sido demasiado agresiva.

## Deduplicación: semántica, no literal

El paper evalúa con embeddings (no igualdad de texto) precisamente porque el matching
literal es poco fiable: "Machine Learning" vs "machine-learning" vs "ML" son el mismo nodo.
En nuestro flujo, la fusión de sinónimos la hace el LLM produciendo un mapa
`alias -> canónico` (`aliases.json`), que `build_ontology.py` aplica. Criterio de fusión:
mismo referente conceptual, no mera similitud de tema. Ante la duda, **no** fusiones
(fusionar de más borra distinciones reales).

## Qué NO transferimos del paper

- El **finetuning** de Mistral 7B con LoRA y el regularizador de máscara. Requiere
  entrenamiento; lo sustituimos por las palancas in-context de arriba.
- Las **métricas de evaluación** (Fuzzy F1, Continuous F1, Graph F1, Motif distance) asumen
  una ontología ground-truth. Sin ella, evaluamos por inspección crítica. Si el usuario
  aporta un ground-truth, esas métricas se pueden reimplementar, pero no es el caso base.

## Modos de fallo a vigilar al revisar la ontología

- **Colapso plano**: pocas ramas genéricas, poca profundidad → problema de alta frecuencia
  (ver arriba). Baja β / umbral absoluto / revisa dedup.
- **Duplicados**: el mismo concepto en dos nodos con redacción distinta → dedup insuficiente.
- **Huérfanos de cima**: nodos sin padre que no son la raíz → rutas que no llegaban a la
  raíz; revisa la inducción de subgrafos (¿ancló cada ruta en la raíz?).
- **Cadenas espurias de un solo documento**: ramas largas soportadas por un único subgrafo →
  sube `--min-weight`.
- **Ciclos**: se informan; elimínalos solo si tu caso de uso exige un árbol estricto.
