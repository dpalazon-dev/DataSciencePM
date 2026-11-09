# Notas de sesión — decisiones pendientes

> Registro para retomar el trabajo. El contenedor de Claude Code (web) es efímero: lo
> único que persiste entre sesiones es lo commiteado. Revisar este archivo al reanudar.

## 📊 Corpus analizado (2026-07-21)

Dos exports de Apify `website-content-crawler`. Columnas: `url`, `markdown`.

| Export | Filas | Contenido útil | Qué es |
|---|---|---|---|
| `...08-50-40-120` | 114 | 74 | Crawl completo de **datascience-pm.com** |
| `...09-55-26-533` | 6 | 5 | Fuentes externas autorizadas sobre ciclos de vida |

**Corpus final: 79 documentos, ~678k caracteres.** Script de preparación en el scratchpad
(`prep_corpus.py`): filtra ruido, recorta bibliografía y escribe un `.md` por documento.

- **74 artículos de contenido real** en el primario. Calidad alta: markdown limpio, con
  jerarquía de headings y enlaces internos.
- **5 documentos suplementarios:** Wikipedia CRISP-DM y SEMMA, Microsoft Azure TDSP,
  ml4devs (MLOps/ciclo de vida ML), MachineLearningMastery. Se descartó el de IBM SPSS
  Modeler (698 chars): folleto de producto sin contenido de dominio.
- **Recortada la cola bibliográfica** de los artículos de Wikipedia (~9,7k chars). Apify los
  aplana y deja la lista de referencias sin cabecera; la marca fiable es el backlink
  `#cite_ref-` (las citas del cuerpo usan `#cite_note-`). Sin recortar, los títulos de
  papers y los nombres de autores entran como conceptos fantasma.
- ⚠️ **Sesgo del corpus hacia ciclos de vida.** ~33 de los 74 artículos primarios son de
  metodología, y los 5 suplementarios caen todos en esa misma rama. Como el peso de arista
  es el nº de documentos que la respaldan, un umbral de poda uniforme conservará esa rama
  con más detalle que `Teams and Roles` o `Product Management`. Refleja el corpus, no
  necesariamente el dominio. Vigilar en la Fase 4.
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

✔️ **Resuelto:** faltaba el segundo export, aportado por el usuario el 2026-07-21. La cifra
de ~500 registros que se manejaba era una estimación de memoria; el corpus real son 120
filas entre los dos exports. (Se había inferido que el primer crawl estaba completo porque
llegaba a páginas legales y agotaba la paginación de archivos — inferencia razonable pero
errónea: faltaba un crawl distinto, de otros dominios.)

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
- ~~**Granularidad objetivo: ~70 nodos**~~ — **superada dos veces.** Era una conjetura previa
  a ver la inducción; la cobertura documental fijó el grafo en 192 conceptos, y después la
  granularidad del *almacén* se separó de la del *grafo*: 192 conceptos, 6 guías. Ver
  «Cambio de granularidad» más abajo. El mapeo registro↔concepto sigue siendo muchos-a-muchos
  en ambas direcciones, que era la parte correcta de la nota original.
- **Skill `generar-ontologia`: NO va en el repo.** Es una herramienta del Claude Code
  personal del usuario (la tiene instalada en local, entregada como `.skill`). El repo
  aloja el **conocimiento generado** (ontología + markdowns), no la herramienta que lo
  produce. Eliminada del repo el 2026-07-21 (sigue en el historial git y como `.skill`).
- **Taxonomía en modo mixto** (backbone `Raíz→Tema→Subtema→Concepto` mezcla is-a y part-of,
  como en OLLM), no is-a estricto. Confirmado por el usuario (2026-07-21).
- **Idioma de la documentación:** inglés (conversación en español).

## ✅ ONTOLOGÍA GENERADA (2026-07-21)

**Fase 0.** Raíz `Data Science Project Management`, N=4, relaciones no taxonómicas
activadas, seed vocab en [ontology/seed_vocab.json](ontology/seed_vocab.json) con las 6
categorías del sitio renombradas. `project-management` pasó a `Project Practices` para que
ninguna categoría de primer nivel reformulara la raíz y lo atrajera todo.

**Fase 1.** 74 documentos inducidos por 8 subagentes en paralelo → 961 rutas, 906
relaciones, 597 etiquetas. Los agentes leyeron los subgrafos de sus hermanos y se alinearon
solos: solo 12 grupos de variantes mecánicas. Salida impecable — una sola raíz, sin ciclos,
cero extremos de relación fuera del backbone.

**Fase 2 (iterativa, 2 rondas).** [ontology/aliases.json](ontology/aliases.json).
- Ronda 1: siglas vs expansión, singular/plural, familias MVP y MLOps, roles sinónimos.
- Ronda 2, tras revisar la visualización: **sinónimos de categorías intermedias**, que era
  donde estaba el daño real. Fragmentaban la señal de sus hijos y los tiraban bajo el
  umbral. Detectados por solapamiento de conjuntos de hijos (Jaccard). Rescataron
  `Centralized Data Science Consultants`, `PRINCE2` y `PMP`, y consolidaron los 10 roles de
  datos, antes partidos entre `Data Science Roles` y `Data Science Team Roles`.

**Fase 3.** `--min-weight 2 --relations --min-rel-weight 2` → **192 nodos, 204 aristas is-a,
93 relaciones tipadas** (tras integrar el tercer export; antes de él eran 163/175/69).

Elección de poda **por cobertura documental, no por número de nodos**: con `min-weight 2`
ningún artículo del corpus se queda sin un concepto donde alojar su contenido (0/74);
con 3 se pierden 2 artículos y con 4, tres. Esto **revisa la estimación previa de ~70
nodos**, que era una conjetura hecha antes de ver la inducción.

⚠️ **`--beta` (umbral relativo top-p) descartado por inspección.** El método lo recomienda
para proteger la cola larga, pero en este grafo fragmenta: beta=0.3 produce 72 huérfanos de
cima y beta=0.5, noventa y nueve. Al cortar la arista de un hijo hacia su único padre, el
hijo conserva su propia descendencia y se convierte en raíz suelta. Afinar α y β por
inspección es lo que prescribe el método; la inspección dice que aquí β no sirve.

**Fase 4.** Revisión contra los 5 modos de fallo: sin colapso plano (6 ramas, 4-18 hijos),
sin ciclos, sin cadenas de un solo documento, una sola raíz, duplicados resueltos en la
ronda 2.

**Fase 5.** Relaciones inducidas en la Fase 1 (paradigma HT-R-O). No hizo falta
`relation_aliases.json`: 895 de 906 triples usaron ya las 9 etiquetas preferidas. Las 5
acuñadas (`causes`, `requires`, `also known as`, `extends`, `prevents`) NO se fusionaron —
`causes`/`prevents` son opuestas y `requires`/`extends` son distintas de `uses`.

## 📥 TERCER EXPORT — integración quirúrgica (2026-07-21)

`...10-10-03-667.csv`, 371 filas. **Alcance confirmado por el usuario: gestión de proyectos,
metodologías, ciclos de vida y frameworks.** NO es una enciclopedia de MLOps ni de tooling.

Integrado **por lista blanca explícita** (no por filtro de ruido: con material tan
heterogéneo, enumerar lo que entra es más seguro que enumerar lo que sale):

| Dominio | Filas | Integradas |
|---|---|---|
| `ml-ops.org` | 9 | **8** (la raíz es página índice) |
| `github.com` | 194 | **1** (README de `Azure-TDSP-ProjectTemplate`) |
| `domino.ai` | 95 | 0 — blog de vendor |
| `mlops.community` | 73 | 0 — buena parte fuera de dominio |

Descartadas 403 filas. Las 194 de GitHub son la **interfaz web** del repo: listados de
directorio por SHA de commit, páginas de commit, PRs. `awesome-mlops` (78k chars) es una
lista de enlaces: induciría un concepto por herramienta enlazada.

Corpus **74 → 88 documentos** (83 agregables). Si se hubiera integrado todo lo no-ruido,
datascience-pm.com habría caído del 93% al 18% del corpus y la ontología habría dejado de
ser de gestión de proyectos.

**Restricción de alcance en el briefing de inducción.** Se dio a los agentes lista explícita
de lo que descartar por la regla "None": herramientas y vendors (MLflow, Kubeflow,
SageMaker), librerías, mecánica de despliegue, arquitecturas de modelo, formatos de
serialización. Sin ella, ml-ops.org habría metido una enciclopedia de tooling.

⚠️ **Bug corregido en la preparación del corpus.** El recorte de bibliografía cortaba en
cualquier cabecera «Further reading», y ml-ops.org las usa como recuadro DENTRO de cada
sección. Se había comido 17k chars —media página— de `three-levels-of-ml-software`. Ahora
exige cabecera de nivel 1-3 **y** posición en el último 40% del documento.

**Fase 2, ronda 3:** `Proof of Concept` → `(PoC)`; `Project Artifacts` → `Project
Deliverables` (tenía un único hijo, mismo padre, mismo referente); `Project Failure Causes`
→ `Project Risk` (hijos intercambiables, 5 docs vs 1). Rescataron `Project Charter` y
`Deployment Gap`. **No aparecieron sinónimos de categoría nuevos**: dar el vocabulario
canónico en el briefing previno el problema en origen, en vez de arreglarlo después.

⚠️ **`Process Model Phases` tiene ahora 24 hijos con dos granularidades mezcladas:** las
fases clásicas de CRISP-DM (peso 9-15) junto a doce pasos finos del workflow de ml-ops.org
(peso exactamente 2, solo esos dos documentos). Está en alcance —son fases de ciclo de
vida— pero es candidato a separar en un `ML Workflow Phases` si al revisar molesta.

## 🔎 FORMA DEL GRAFO DE RELACIONES (2026-07-21)

Descubierto al intentar visualizarlo, vía `scripts/build_relation_graph.py`. Es conocimiento
sobre la ontología, no sobre el visor:

- **Solo 84 de los 192 conceptos tienen alguna relación tipada.** Los otros 108 existen solo
  en la taxonomía.
- **13 componentes conexas**, no una. Las dos mayores **no se tocan jamás**: 40 conceptos
  alrededor de CRISP-DM y Scrum, y 20 alrededor de CRISP-ML(Q) y el ciclo de vida ML. El
  corpus de ml-ops.org formó su propia isla — no se enlazó con el material original por
  ninguna relación tipada. Si se quiere un grafo cohesionado, ahí falta trabajo de inducción.
- **Grado muy sesgado:** CRISP-DM toca 16, Scrum 10, y 63 de los 84 se quedan en grado 1 o 2.
- **Solo 19 relaciones cruzan de rama**; las otras 74 se quedan dentro de una.

**Consecuencia de diseño:** esto no es una red navegable. La taxonomía es una jerarquía y se
lee como árbol; las relaciones son 93 anotaciones mayoritariamente locales, y su forma
correcta es una tabla. Se descartaron tres intentos de vista de grafo (circle packing,
capas, ego) antes de aceptarlo.

## 🧹 LIMPIEZA PENDIENTE DE LA ONTOLOGÍA (2026-07-21)

Descubierta al escribir las seis guías. **Escribir las guías resultó ser el mejor validador
que ha tenido la ontología**, porque obliga a decir algo sustantivo sobre cada concepto —
algo que ninguna métrica del grafo puede comprobar. Seis agentes trabajando en paralelo y sin
verse llegaron a los mismos hallazgos.

**1. Nodos contenedor sin referente en el corpus.** Ningún artículo los nombra; existen
porque los agentes de Fase 1 los inventaron para agrupar y sobrevivieron a la poda por
respaldo formal (dos documentos «respaldan» la arista sin que ninguno use la etiqueta):

`Process Models` · `Life Cycle Concepts` · `Agile Practices` · `Agile Frameworks` ·
`Process Model Phases` · `Data Driven Scrum Activities` · `Data Driven Scrum Events` ·
`Data Driven Scrum Artifacts` · `Iteration Practices` · `Project Deliverables` ·
`Project Planning` · `Team Process Categories` · `Product Management Practices` ·
`Project Management Practices`

Ojo: **son útiles como estructura** aunque no se nombren — dan las secciones de las guías. La
decisión no es borrarlos sin más, sino marcarlos como organizativos y no exigirles prosa.

**2. Alias de rol que la deduplicación no cazó.** Mi detector de Fase 2 buscaba solapamiento
de hijos o parecido de cadena, y estos no comparten ninguna de las dos cosas — solo son lo
mismo si lees los artículos:

| Un solo referente | Etiquetas en el grafo |
|---|---|
| Facilitador del proceso | `Process Expert` · `Scrum Master` · `Process Master` · `Agile Coach` |
| Ingeniero de ML | `Machine Learning Engineer` · `Data Science Developer` |
| Arquitecto | `Data Architect` · `Data Science Architect` |
| Ciclo de vida | `Data Science Workflow` es sinónimo de `Data Science Life Cycle` |

**3. Conceptos más delgados de lo que el grafo sugiere.** `Model Types` (la única mención lo
excluye explícitamente del alcance), `AI Governance Framework` (es una segunda definición de
Responsible AI, no una cosa aparte).

**4. Defectos de las fuentes, ya resueltos en las guías pero no en el grafo.**
`data-science-life-cycle.md` llama «Validation» a la quinta fase de CRISP-DM contra todas las
demás fuentes; `data-science-management.md` se contradice solo entre cinco y seis fases; la
errata «Obtain, **Scrum**, Explore…» de OSEMN apareció dos veces, cazada de forma
independiente en inducción y en redacción.

**Criterio nuevo para una ronda 4.** Las rondas 1-3 preguntaban «¿son dos etiquetas el mismo
concepto?». La ronda 4 debe preguntar **«¿tiene este nodo un referente en el texto, o es solo
un cajón?»** — y tratar cada respuesta distinto: fusionar los alias, marcar los contenedores
como organizativos.

⚠️ Si se toca el grafo, **las seis guías se escribieron contra él**: `MAPPING.md` y las anclas
de `knowledge/` dependen de las etiquetas actuales. Regenerar mapa y anclas después, y correr
`scripts/check_guides.py`.

## 🔍 AUDITORÍA DE LAS SEIS GUÍAS (2026-07-22)

Primera lectura completa de la prosa por una sola persona. Hasta ahora nadie las había leído
enteras: las escribieron seis subagentes en paralelo y solo estaban verificadas
estructuralmente.

**La prosa aguanta.** Prescriptiva de verdad, densa, sin relleno ni hedging, con el registro
que manda SCHEMA.md. La duplicación literal entre guías es casi nula — el solape de
9-gramas es bibliografía compartida, no texto repetido. Que seis agentes sin verse
produjeran esto no era esperable.

**Lo roto estaba debajo: el 61% de las referencias cruzadas aterrizaba mal (35 de 57).**
`check_guides.py` decía «all internal links resolve» y era cierto — el ancla existía, pero
en otro sitio. `methodology.md#crisp-dm` abría en *At a glance*;
`methodology.md#agile-data-science`, en la bibliografía.

Dos causas en `add_concept_anchors.py`, ambas arregladas:

1. **No miraba los slugs de los encabezados.** `## CRISP-DM` ya produce `#crisp-dm`; el
   script inyectaba un segundo `#crisp-dm`. **15 IDs duplicados**, y como el navegador
   resuelve el primero del documento, la copia inservible capturaba todos los enlaces
   entrantes. `check_guides.py` no podía verlo: acumulaba las anclas en un `set`.
2. **Anclaba en la primera mención, no donde se discute.** La primera mención de cualquier
   concepto prominente es una viñeta de *At a glance*, que resume la guía entera y no dice
   nada de ese concepto.

Reglas nuevas: si un encabezado ya da el slug, no se emite ancla (19 conceptos); la sección
dueña es la que más lo menciona, con el **encabezado pesando por encima de la frecuencia**
(«Appoint a product owner» gana a la tabla de variantes, que repite más las palabras); *At a
glance* y *Sources* nunca son elegibles. Y las anclas se **regeneran**, no se acumulan: el
script las borra todas antes de colocar, así que es idempotente.

**Resultado: 0 duplicados, 0 aterrizajes erróneos, 116 anclas colocadas + 19 delegadas a
encabezados.**

⚠️ **Esto bloqueaba `tools/dspm`, no era cosmético.** El enrutador que va en el `CLAUDE.md`
del proyecto destino es una tabla de `guía#ancla`. Con las anclas rotas nacía degradado y se
perdía entero el valor de direccionar por concepto.

**Otros defectos, corregidos:**

- `methodology.md` — «add modern engineering practice … **which predates none of it**»:
  roto y del revés. Es CRISP-DM quien precede a esas prácticas.
- `practices.md` — el ancla `vertical-slicing` emitida dos veces en la misma sección.
- Tres conceptos que otras guías enlazaban pero que la prosa nunca nombraba
  (`feasibility assessment`, `minimum viable product`, `agile data science`). Arreglado
  nombrándolos, no re-plantando el ancla: si no aparece, es un hueco de cobertura real.
- **Deriva ortográfica:** `roles-and-collaboration.md` iba en americano (28 `-ize`) contra
  las otras cinco en británico. 26 palabras normalizadas, sin tocar las URLs. Ojo: las
  etiquetas de la ontología son americanas (`Centralized Data Science Team`), así que el
  matcher se hizo tolerante `-ise`/`-ize` — la ortografía de la prosa ya no puede esconder
  un concepto de su propia ancla. `roles-and-collaboration` pasó a 40/40 de cobertura: los
  tres «ausentes» eran falsos positivos del matcher viejo.

**`check_guides.py` endurecido.** Sección `ANCHOR HEALTH` nueva, que falla con IDs
duplicados y con anclas aparcadas en *At a glance* o *Sources*. Las dos cosas dejan todos los
enlaces resolviendo, que es justo por lo que pasaron desapercibidas. Además importa el
matcher de `add_concept_anchors` en vez de tener el suyo, más débil: tener dos fue lo que
produjo los tres falsos positivos.

**Cobertura: informativa, no bloqueante.** Lo que falta son mayoritariamente los nodos
contenedor de la ronda 4 pendiente. Hacerla fallar dejaría el verificador en rojo por un
defecto del grafo, no de la prosa.

### Decisión editorial abierta

`practices.md` § *Grade your own process* repite las cinco preguntas de madurez y los costes
del ad hoc de `methodology.md` § *Process maturity*. MAPPING.md asigna `Process Maturity` y
`Ad Hoc Data Science` **solo a methodology**. Son ~250 palabras en conceptos ajenos, y
`practices.md` está clavada en el tope de 2.500. Contra recortarlo: SCHEMA.md exige que cada
guía cargue sola y no presuponga que se ha leído una hermana. Sin resolver.

## ⏳ PENDIENTE

- **Dos extremos de relación fuera del backbone**, revisados y aceptados: `People Management`
  y `Software Engineer`. Sus dos padres candidatos son categorías genuinamente distintas
  (`Management Skills` vs `Data Science Management Practices`; `Software Engineering Roles`
  vs `Data Science Roles`), no sinónimos. Fusionarlas para rescatar al hijo sería fusionar
  de más. Se quedan documentados, no forzados.
- **Recapturar la página de TDSP de Microsoft.** `ext-learn-lifecycle` tiene URL de
  `learn.microsoft.com/.../data-science-process/lifecycle` pero el crawler trajo «Plan for
  AI adoption — Cloud Adoption Framework». El subgrafo es válido pero trata de otra cosa.
  TDSP no se pierde: está cubierto por `tdsp.md` del sitio primario.
- **Generar las seis guías** conforme a [knowledge/SCHEMA.md](knowledge/SCHEMA.md), desde
  `ontology.json` (estructura) y el corpus scrapeado (contenido).

## 🔄 CAMBIO DE GRANULARIDAD DEL ALMACÉN (2026-07-21)

**Antes:** un markdown por nodo de la ontología → 192 archivos.
**Ahora:** seis guías, una por rama de primer nivel, con los conceptos como encabezados
anclados.

**Por qué.** 192 archivos son una nube de fragmentos, la mayoría de tres frases. Quien busca
CRISP-DM lo quiere junto a los modelos con los que compite, no solo en su archivo. Lo único
que compraba el archivo-por-nodo era direccionabilidad, y **las anclas la dan igual**:
`life-cycle-models.md#crisp-dm` es tan preciso como `crisp-dm.md` y deja al lector dentro de
un documento coherente.

Señal que debí leer antes: el corpus son 79 artículos. Convertirlos en 192 fragmentos para
después querer reunificarlos indica que la granularidad estaba mal desde el principio.

**Reparto medido** (conceptos / artículos de respaldo): Life Cycle Models 42/47 · Project
Practices 42/~30 · Agile 37/34 · Teams and Roles 35/30 · AI and ML PM 22/17 · Product
Management 15/11.

**La ontología cambia de papel:** deja de ser el índice de archivos y pasa a ser el andamiaje
— jerarquía → secciones, peso de arista → orden, relaciones tipadas → referencias cruzadas
(las 19 que cruzan rama son los enlaces entre guías), subgrafos → procedencia.

## 🛠️ `tools/dspm` — construido (2026-07-22)

Deja de estar aplazado (ver sección siguiente, ya obsoleta). **Node, no Rust:** no había
toolchain de Rust ni Go en la máquina, y el consumidor de `dspm` es un proyecto de data
science. Decisión del usuario tras ver las opciones. **Cero dependencias** — Node 20+ trae
`parseArgs`, `readline/promises` y `fetch`, así que funciona desde el clon sin `npm install`
y el repo no gana un `node_modules`.

**Tres decisiones cerradas por el usuario:**

1. **Guías: clon primero, GitHub raw de respaldo.** (Yo recomendaba embeberlas; el usuario
   mantuvo su propuesta.) La descarga se anuncia, nunca es silenciosa.
2. **CLI mínimo, setup bien guiado.** Consecuencia directa: `--variant` **no existe**. El
   árbol es uno solo —el de `project-structure.md`, que prescribe explícitamente no
   inventarlo— y lo que se decide en el diálogo es metodología y framework.
3. **Interactivo si hay TTY, flags si no.** El modo no interactivo no es degradado: `dspm`
   lo va a lanzar un agente dentro de un proyecto muy a menudo.

**Lo que hace distinto a un scaffolder cualquiera:** no define nada por su cuenta. El árbol
de carpetas se **parsea** del bloque cercado de `project-structure.md`; la tabla de enrutado,
de `knowledge/README.md`; las fases de CRISP-DM, de la tabla de `phases.md`. La invariante
«el árbol no se inventa» pasa de promesa a mecánica: edita la guía y cambia el scaffold.

Además convierte en ficheros las dos reglas que la guía marca innegociables —
`data/{raw,processed}/.gitignore` y un README en `Sample_Data/` — en vez de dejarlas como
consejo. Y pregunta el charter **antes** de crear una sola carpeta, porque es lo que manda la
guía que instala.

**Comandos:** `init` (entrevista y scaffold) · `sync` (refresca guías y re-renderiza el
enrutador) · `phase` (lista o mueve). El bloque de `CLAUDE.md` va entre
`<!-- dspm:start -->` / `<!-- dspm:end -->`: re-ejecutar reemplaza, nunca duplica, y no toca
lo que el proyecto escribió alrededor. Con un solo marcador se niega a adivinar y falla.

**Tres bugs cazados al probarlo, que valen la pena recordar:**

- `project.md` prometía «dspm does not touch this» bajo *Notes* y `save()` reescribía el
  fichero entero. `dspm phase` habría sido un comando destructivo. Ahora todo lo que va
  debajo de `## Notes` se preserva literal.
- Las etiquetas (`CRISP-DM`, `Data Driven Scrum`) se guardaban en frontmatter pero no se
  releían → `undefined` en la tabla tras el primer `phase`. Ahora solo se persiste el id y
  la etiqueta se resuelve; una fuente de verdad, no dos.
- `toISOString()` es UTC y adelantaba la fecha un día por la noche.

### ⌨️ Selección de opciones — reescrita tras probarla el usuario (2026-07-22)

**El usuario probó el `init` interactivo y las flechas rompían el CLI.** Era el punto ciego
avisado: mis tests cubrían el diálogo por una costura, no por un TTY real.

La causa es de diseño, no de uso. La lista pintaba un `▸` de selección pero por debajo era
un `question()` de texto. **Parecía navegable y no lo era**, así que las flechas se iban a
readline (historial, cursor) y las secuencias de escape entraban como respuesta.

**Y había algo peor que el destrozo visual:** ante entrada inválida, `choose()` se callaba y
**aplicaba el default**. Una flecha no solo ensuciaba la pantalla: se convertía en una
elección silenciosa que el usuario no había hecho.

**Referencia pedida por el usuario: Cookiecutter v2.** Comprobado en su
[`prompt.py`](https://github.com/cookiecutter/cookiecutter/blob/main/cookiecutter/prompt.py):
`read_user_choice` usa `rich.prompt.Prompt.ask` con opciones numeradas (`1 - opción`), la
primera como default, y **vuelve a preguntar hasta que la respuesta es válida**. No usa
flechas. Su contrato es el robusto: funciona en terminal tonta, por SSH y con la entrada
redirigida.

**Solución: las dos interfaces sobre la misma lista.** Flechas cuando la terminal da modo
raw, y el número escrito funcionando a la vez (el contrato de Cookiecutter). Sin modo raw
degrada al prompt numerado solo. En ambos casos, **entrada inválida se repregunta, nunca se
convierte en el default**.

**Dos defectos más, encontrados releyendo, que ningún test habría dado:**

- Al confirmar quedaba la cabecera colgando y la pregunta salía dos veces. Ahora el widget
  entero colapsa a una línea: `Process model: CRISP-DM`.
- **El clásico del selector a mano:** una opción más larga que la terminal se parte en dos
  líneas físicas, y `moveCursor(-N)` cuenta mal — la lista se descuadra desde la segunda
  pulsación. Las pistas del repo son largas, así que pasaba con la ventana estrecha. Ahora
  la pista se recorta al ancho, y si no cabe una legible (< 12 caracteres) se quita entera
  en vez de dejar `"the …"`.

**Ahora sí es testeable.** `keyAction()` es pura (tecla → acción) y `ask.js` tiene costura de
streams, así que el camino de flechas se prueba de verdad con `PassThrough`: se le escriben
`\x1b[B`, `\x1b[B`, `\x1b[A`, `\r` y se comprueba que resuelve la opción correcta. Lo que
antes solo podía verse en pantalla ahora está cubierto.

### 🎨 Paso de diseño de UI del CLI (2026-07-22)

El usuario instaló `development-team/cli-ui-designer` de
[claude-code-templates](https://www.aitmpl.com/) para esta parte. **No servía:** su primera
línea dice que crea *"terminal-inspired **web interfaces** using modern web technologies"*.
Todo su contenido es HTML/CSS — `border-radius`, `@media (max-width: 768px)`, `localStorage`,
elementos «touch-friendly» — y sus tools son `Read/Write/Edit/Glob/Grep`, sin `Bash`, así que
ni puede ejecutar un CLI. Diseña páginas web con aspecto de terminal; nosotros escribimos un
programa de terminal.

**Sigue instalado en local pero FUERA del repo**, decisión del usuario (2026-07-22), por la
misma regla que sacó `generar-ontologia` en `c69821c`: el repo aloja el conocimiento y el
instalador que lo distribuye, no los asistentes que ayudan a escribir cualquiera de los dos.
`.claude/agents/` y `.claude/skills/` van al `.gitignore`; `.claude/launch.json` sí se
trackea, porque describe cómo ejecutar *este* proyecto, no cómo trabajar en él.

**Donde sí encajaría el agente es en `viewer/`**, la SPA de React — es literalmente su
especialidad.

**Pero revisar `dspm` con ojo de diseño destapó un defecto real que llevaba en todas las
pruebas sin que lo señalara: emitía ANSI aunque la salida no fuera una terminal.** Un
`dspm init > log.txt` metía `^[[1m` en el fichero. Importa más de lo normal aquí porque el
modo no interactivo es camino de primera clase: cuando un agente ejecute `dspm` dentro de un
proyecto, esa basura le entra en el contexto.

**Nuevo `src/ui.js`** con todas las decisiones visuales; nadie más escribe una secuencia de
escape. Lo único que me llevé del agente fue la idea de centralizar (sus variables CSS) y su
`⎿` para sublíneas. Tres reglas que el idioma web no contempla:

- **Color solo si alguien puede verlo.** Respeta [NO_COLOR](https://no-color.org) (presente y
  no vacío desactiva, valga lo que valga — `NO_COLOR=0` también) y `FORCE_COLOR`, que es como
  CI pide color sobre un pipe. Cierra con 22/39 en vez de reset total, para que un color
  anidado en negrita no apague la negrita al terminar.
- **Cada glifo con gemelo ASCII.** Una consola de Windows en code page antigua pinta `✓` como
  mojibake. Los fallbacks son **ASCII estricto**, no los caracteres cp437 que esa consola
  suele aguantar: si no me fío de que dibuje `✓`, fiarme de que dibuje `√` es la misma
  apuesta con pasos de más. Un test lo verifica sobre la tabla, no sobre esta máquina.
- **El ancho es desconocido y cambia.** Las rutas se acortan aquí: relativa al cwd si es más
  corta, `~` para el home, y elisión del medio como último recurso conservando ambos extremos
  — el principio dice dónde y el final dice qué.

Paleta ANSI de 16 colores con roles semánticos. **Acento en cian, no naranja** como habría
puesto una paleta web: ANSI de 16 no tiene naranja, y el cian se lee bien en temas claros y
oscuros.

También unificado el vocabulario: `phase` usaba `▸` y el selector `❯`. Ahora ambos usan
`sym("pointer")`.

### ❓ Rediseño de la entrevista (2026-07-22)

El usuario probó el interactivo: **funciona, pero las preguntas no valían**. Diagnóstico más
duro que «faltan preguntas»: **varias no cambiaban nada**. Preguntar algo cuyo resultado no
altera lo que se escribe es hacer trabajar al usuario para nada.

**Regla del rediseño: una pregunta o rellena una sección del charter, o cambia un fichero que
se escribe.** Quitó tanto como añadió.

**Tecnologías, sacadas de la guía y no inventadas.** `project-structure.md` ya enumera el
tooling que el layout debe acomodar («Python, R and SQL for analysis; scikit-learn,
TensorFlow or PyTorch for modelling; ... Docker for the runtime») y su escalera de entregables
da el «¿dónde acaba esto?». Y en su línea 97 **manda decidir explícitamente** si los notebooks
se versionan — eso es una pregunta que cambia el `.gitignore`, no una opinión mía.

Cada respuesta escribe algo, que es lo que le da derecho a existir:

| Respuesta | Escribe |
|---|---|
| Python | `requirements.txt` con el stack elegido + `pytest` (aquí `tests/` es de primer nivel) |
| R | `Code/install.R` |
| cualquiera | un `.gitignore` conforme al lenguaje |
| notebooks sin versionar | `notebooks/*.ipynb` en el `.gitignore` |
| API service o batch | `Code/deployment/Dockerfile` con imagen base pineada |

Estructura en 3 secciones numeradas (`1/3`, `2/3`, `3/3`) y **pantalla de revisión antes de
escribir**: se muestran las respuestas y se confirma. Es el momento barato de cazar un nombre
mal escrito, y hace que «no» signifique que no se escribe nada — coherente con la regla de la
guía de decidir qué es el proyecto antes de montarlo.

⚠️ **Accidente durante el desarrollo, y la barrera que salió de él.** Un script de demo mío
pasó la ruta como `undefined`; `init` resolvió a `.` y **scaffoldeó este mismo repo** — creó
`Code/`, `Docs/`, `data/`… y anexó el bloque enrutador al `CLAUDE.md` del repo. Revertido por
completo (`git checkout CLAUDE.md` + borrado de lo creado; nada preexistente se tocó porque
`writeNew` no pisa ficheros existentes).

**El fallo era de `dspm`, no solo del script.** `dspm init` sin ruta usa el cwd, y en modo no
interactivo lo hacía **sin preguntar**. Interactivamente la pantalla de revisión lo caza —
enseña la ruta resuelta y espera un sí — pero sin nadie a quien preguntar, nada lo paraba.
Ahora un run headless sin ruta **se niega** y pide o el destino o `--yes`. El test lleva
escrito de dónde salió.

### 📎 `@` en CLAUDE.md — investigado y DESCARTADO a propósito (2026-07-22)

El usuario pidió usar la sintaxis `@` para referenciar documentos, porque es lo que
recomiendan las guías de buenas prácticas. **Es cierto en general y falso para este caso.**

De la [documentación oficial](https://code.claude.com/docs/en/memory), literal:

> *"Imported files are expanded and loaded into context **at launch**."*
> *"Splitting into `@path` imports helps organization but **doesn't reduce context**, since
> imported files load at launch."*

**`@` carga con avidez.** Un `@.claude/dspm/methodology.md` × 6 metería ~30k tokens en cada
sesión del proyecto destino — exactamente el coste por el que recortamos las guías a 2.500
palabras. Medido: el bloque actual son **~360 tokens**; con `@` serían ~30.000. **83×.**

⚠️ **Esto es lo más probable que alguien «arregle» en el futuro** habiendo leído media guía.
Por eso el porqué va en un comentario HTML **dentro del bloque generado**, con un «Do not fix
this», y hay un test que falla si aparece una `@` desnuda.

**Lo que sí salió de la investigación y se ha aplicado:**

- **Los comentarios HTML se descartan antes de entrar en contexto.** Documentar el bloque
  sale gratis: 945 caracteres de razonamiento, 0 tokens. Nuestros marcadores
  `<!-- dspm:start -->` ya se beneficiaban sin saberlo.
- **El parser de imports se salta los code spans.** Las rutas entre backticks son seguras —
  y de ahí salió un bug real: un proyecto llamado `@acme/churn` generaba `# @acme/churn` en
  el encabezado, que Claude Code intenta importar. Ahora se entrecomilla si lleva `@`.
- **El énfasis mejora la adherencia** (`IMPORTANT`, `YOU MUST` según los docs). Aplicado a
  las dos reglas de datos, que son donde equivocarse mete datos reales en un historial de
  git — lo único aquí que no se deshace en silencio.
- **Criterio de poda de los docs:** *«¿quitar esta línea haría que Claude se equivoque?»*.
  Aplicado línea a línea al bloque.
- **Tope de 200 líneas** por CLAUDE.md. Nuestro bloque son 19 líneas de contexto real; el
  test falla si pasa de 40, porque el bloque vive dentro del fichero de otro.

**✅ Skills: montado (2026-07-22).** Los docs de buenas prácticas: *"CLAUDE.md is loaded
every session, so only include things that apply broadly. For domain knowledge or workflows
that are only relevant sometimes, use skills instead."* Las seis guías son exactamente eso.

**El reparto es por *cuándo* hace falta el conocimiento, no por tema:**

| Dónde | Qué | Coste |
|---|---|---|
| `CLAUDE.md` | metodología, fase actual, las dos reglas de datos | **~163 tokens, siempre** |
| skill `data-science-pm` | la tabla de enrutado a las seis guías | ~596 tokens, **solo si se dispara** |
| `.claude/dspm/*.md` | las guías | ~30k, solo la que se abra |

Permanente: **360 → 163 tokens**.

⚠️ **Decisión deliberada: las dos reglas de datos NO bajan a la skill.** Son las únicas cuyo
incumplimiento es irreversible —datos reales en un historial de git— y no pueden depender de
que un mecanismo perezoso se dispare. El resto sí.

**La `description` de la skill es todo el mecanismo de descubrimiento**: es contra lo que se
empareja el prompt. Por eso enumera las preguntas que responde en las palabras que usaría
alguien de verdad, y hay un test que falla si adelgaza o si pierde los términos clave.

Las guías se quedan en `.claude/dspm/`, no dentro del directorio de la skill: dspm es dueño
de esa carpeta y ahí vive `project.md`. La skill es un punto de entrada fino a ficheros que
no le pertenecen. `sync` y `phase` la refrescan — también declara la fase y se quedaría rancia.

### 🔀 stdout vs stderr (2026-07-22)

Salió de auditar `dspm` contra la skill `rust-cli-builder` que instaló el usuario. Su código
es de Rust y no sirve, pero sus principios son agnósticos, y de los cinco `dspm` ya cumplía
cuatro (NO_COLOR, exit codes 0/1/2, CLI separado de la lógica, errores con contexto).

**Fallaba el quinto: las 24 líneas de progreso iban a stdout y stderr recibía cero.**

Hoy era inocuo porque `dspm` no emite nada parseable. Dejaba de serlo en cuanto llegara
`--json` o `find`/`read`: un `dspm find X --json | jq` vendría contaminado con los `✓`. Se
arregla **antes** de elegir comandos precisamente por eso — después habría que tocar cada uno.

**Regla: todo lo que lee un humano va a stderr; stdout se reserva para datos.** Incluye los
prompts y el selector, que es lo que permite que un comando entreviste y emita datos a la vez.
`--help` y `--version` se quedan en stdout: son la respuesta a una pregunta, no estado.

Efecto colateral que conviene saber: **`dspm init > setup.log` ahora escribe un fichero
vacío**, porque `init` no produce datos. Es la convención funcionando, no una regresión —
`2> setup.log` es como se captura, igual que en git o cargo.

El color pasa a comprobarse contra stderr, no stdout: si no, una sesión interactiva con
stdout redirigido perdería el color justo cuando la terminal sí está mostrando el estado.

### 🧭 Superficie de comandos — entrevista y construcción (2026-07-22)

Elegida con el **método** de la skill `rust-cli-builder` (su código es Rust y no sirve; sus
rondas de entrevista sí). Tres decisiones del usuario: los cuatro grupos de comandos,
`--format` con `--json` de atajo, y **sin configuración** más allá de flags y `project.md`.

**`find` + `read`.** Devuelven la **sección**, no el fichero. Dos cosas los separan de un
buscador que solo lo parece:

- **Stemming a 5 caracteres.** «when do I stop **preparing** data» no casaba con la sección
  «Data **Preparation**» —la única que responde— y devolvía su segundo mejor resultado con
  toda la confianza. Cubre las terminaciones que difieren en este corpus:
  preparing/preparation, modelling/modeling, deploy/deployment.
- **Umbral de relevancia.** «kubernetes ingress controller tuning» devolvía cinco resultados
  encabezados por CRISP-DM, porque «controller» y «tuning» rozan «version control» y
  «hyperparameter tuning». Ahora una sección debe estar **titulada** con algo preguntado, o
  contener todos los términos. **Un buscador que siempre devuelve algo es un buscador que
  miente.**

Dentro de un proyecto leen **sus** guías instaladas, no el clon: son las que cita su
`CLAUDE.md` y las que revisó su equipo.

**`check`.** Lo único de `dspm` que puede tumbar un build.

- **Cada regla cita la sección de guía que la manda.** Separa enseñar de regañar, permite
  discutirla yendo al texto, e impide añadir una regla sin apuntar a lo que la justifica. Un
  test verifica que **todas las citas resuelven a un ancla real**, así que una regla no puede
  sobrevivir al consejo que la respaldaba.
- **Errores tumban, avisos no.** Errores = lo que las guías llaman innegociable o lo
  irreversible (datos reales en un historial de git). Eso es lo que permite meterlo en CI el
  primer día sin que el build se ponga rojo por un documento stub.
- **Reglas conscientes de la fase.** Un charter sin rellenar es un consejo el primer día y un
  defecto cuando ya se está modelando. Proyecto recién creado: 4 avisos, exit 0. Proyecto
  movido a Modeling con el charter vacío: 2 errores, exit 1.

**`checklist`.** Devuelve lo que la fase produce y la línea **Done when:** con la que
`phases.md` ya cierra cada fase — no tiene opinión propia. Si el modelo de proceso nombra una
fase que las guías no cubren (`Customer Acceptance` de TDSP, `Ideation` de Domino), **lo dice
en vez de responder desde la sección más parecida**.

⚠️ Bug cazado al probarlo: los ítems se truncaban a media frase («A KPI such as») porque la
guía envuelve las líneas y yo solo cogía la primera.

**`doc <tipo>`.** Cuatro documentos —`data-dictionary`, `experiment`, `model-card`, `runbook`—
transcritos de la guía, no inventados: § Data management enumera campo a campo qué registrar
de un dataset, y § Documentation dice qué debe contener cada uno de los otros tres. Una
plantilla inventada competiría en silencio con la guía que la herramienta distribuye, así que
cada una cita su fuente y un test verifica que el ancla resuelve. Van a la carpeta que dice el
árbol parseado, con test que falla si esa carpeta no está en el árbol. Cada prompt es un
`TODO` porque un encabezado vacío parece terminado de lejos y un TODO no —y así los cuenta
`check`. **Los comandos componen:** `check` avisa de que `Docs/Data` está vacío, `doc
data-dictionary` lo llena, y `check` se calla.

**Tests:** 41 casos en esta fase.

### 🔧 Los seis arreglos de la crítica sénior (2026-07-22)

Hechos por **5 agentes Sonnet 5 en paralelo, esfuerzo xhigh**, con **propiedad estricta de
ficheros**. #2 y #4 fueron al mismo agente porque ambos escriben `project.js`. Nadie tocó
`bin/dspm.js` ni `dspm.test.mjs` — el cableado y la integración a mano después.

| # | Arreglo | Resultado |
|---|---|---|
| 1 | El agente no sabía que el CLI existía (0 menciones) | CLAUDE.md lo **nombra** (10 líneas, tope 15); la skill **enseña** los ejemplos, gratis hasta que se dispara |
| 2 | `phase` predicaba registrar el porqué y no lo hacía | Tabla `## History` en project.md: cuándo, de dónde, a dónde, decisión y por qué. Sin razón → `unrecorded`, nunca blanco |
| 3 | Una regla en desacuerdo mataba `check` | `.dspmrc.json` con `off`/`warn` y **razón obligatoria**; la regla desactivada sigue visible |
| 4 | «¿Estamos todos con la misma guía?» sin respuesta | `guides_version`: SHA-256 de las seis guías, 12 hex |
| 5 | TDSP a un data scientist solo, que su guía desaconseja | `--template tdsp\|cookiecutter`. **10 carpetas vs 17**, innegociables intactos |
| 6 | `check` mide forma, no fondo | `dspm deep` prepara el juicio: texto real + rúbrica de la guía. **Cero red, cero API key** |

⚠️ **La estructura NO depende del framework** — la guía dice que backlog/tablero/incremento
van a un tracker y *«kept out of the repository»*. Y solo TDSP trae árbol; CRISP-DM y Domino
son modelos de fases. **El árbol es un tercer eje**, y la guía ya nombra las cuatro opciones.
Mi `--variant` eliminado no era el diseño correcto; `--template` sí, y sale de la guía.

**Dos fallos de integración que el reparto por ficheros provocó, y que cacé al final:**

1. **`init` no grababa `guides_version`.** El agente #2 lo necesitaba en `init.js`, que era
   propiedad del #5, que no sabía nada de versiones. Cerrado a mano.
2. **Tres tests de `dspm.test.mjs` rotos.** El #5 añadió una pregunta a la entrevista y mis
   tests la guionizan **por posición**, así que todo se desplazó uno. Nadie podía arreglarlo
   porque prohibí tocar ese fichero — correctamente. Lección: guionizar por posición es
   frágil ante cualquier pregunta nueva.

Bug propio encontrado de paso: `npm test` y el `CLAUDE.md` usaban `node --test test/`, que
**falla en Windows** (Node lo trata como módulo). Ahora glob explícito.

**Verificado a mano, no por los informes:** 18 citas en `src/` resuelven a anclas reales (0
muertas), cookiecutter conserva `Sample_Data`, `tests/`, charter y exit report, y `deep.js` no
tiene ni un `fetch` ni una API key.

**Tests:** 86 casos en esa fase.

### 🎛️ La entrevista pasa a ser un configurador (2026-07-22)

Feedback del usuario: *«No está pensada por un ingeniero de data / data scientist»*. Tenía
razón, y la causa era de origen: **construí la entrevista desde el vocabulario de las guías
hacia fuera**, no desde la mesa de quien hace el trabajo. Abría preguntando «Process model:
CRISP-DM / TDSP / Domino / CRISP-ML(Q)» — nombres de un libro de gestión. **Nadie elige TDSP;
eliges TDSP *porque* sois cuatro y va a producción.** Y no preguntaba ni cuánta gente hay ni
dónde están los datos, que es lo primero que sabe cualquiera que vaya a hacerlo.

**Preguntaba por la configuración en vez de por la situación.** Un configurador hace lo
contrario. Decisión del usuario: derivar todo y revisar al final.

Tres piezas separadas a propósito, porque mezclarlas fue lo que produjo el formulario:

| Fichero | Qué hace |
|---|---|
| `detect.js` | Lee lo que el directorio ya dice: lenguaje y stack de `pyproject.toml`/`requirements.txt`, si es un proyecto en marcha, si hay CI/Docker/DVC/MLflow. **Cada hecho recuperado es una pregunta que no se hace** |
| `situation.js` | Solo lo que un humano sabe: quién trabaja, dónde están los datos, si son delicados, qué tiene que existir al final, a qué sustituye, cuánto tiempo hay |
| `derive.js` | Convierte eso en configuración, **cada elección con la frase que la justifica** y, donde la guía lo zanja, con su cita |

**Dos cosas salen gratis de preguntar bien:**

- **El baseline.** `practices.md` exige una heurística no-ML contra la que comparar. Preguntado
  en abstracto no lo rellena nadie; preguntado como «¿a qué sustituye?» lo contesta casi todo
  el mundo sin darse cuenta.
- **Dónde suele torcerse.** Datos que hay que extraer esperan permisos, no código. Datos que
  aún no existen convierten el primer entregable en una respuesta de viabilidad — y «no lo
  construyas» es legítima.

**Las preguntas se adaptan:** a quien trabaja solo no se le pregunta quién más tiene que dar
el visto bueno. Eso es una pregunta hueca, y hacerla es como una herramienta anuncia que no
fue escrita para ti.

⚠️ **Dos bugs míos durante el rediseño, ambos instructivos:**

1. **Bucle infinito en la revisión.** Cambié «no» de «cancelar» a «abrir el menú de cambios»
   y dejé sin salida a quien simplemente no quiere. Ahora son tres opciones explícitas.
2. **El helper de tests se comía la memoria en vez de fallar.** `withScript` devuelve la misma
   respuesta cada vez que se pregunta una etiqueta, y `choose` re-pregunta ante entrada
   inválida: bucle infinito hasta agotar el heap, muriendo con un stack de V8 que no nombraba
   nada. Ahora, si una etiqueta se pregunta más de 4 veces, **dice qué respuesta está
   rechazando la herramienta**.

**Test guardián:** ninguna pregunta situacional puede nombrar una metodología, un framework
ni un layout. Es la regresión exacta que señaló el usuario, y ahora falla el suite.

**Tests:** 98 casos en esa fase.

### 🔁 Revisión de las preguntas y stacks por rol (2026-07-22)

Cuatro cosas pedidas por el usuario tras probar el configurador.

**1. `what has to exist at the end` — revisado como arquitecto.** Le faltaban dos respuestas
y le sobraba una:
- **No había opción para entregar datos.** Una tabla curada, un feature set. Es una parte
  enorme del trabajo real, y su ausencia era la señal de que la pregunta la escribió alguien
  pensando en modelos, no en un equipo de datos.
- **No había opción para «lo construyo yo, lo opera otro equipo».** Las guías llaman a eso el
  *deployment gap* y lo señalan como *«the largest cause of projects that were technically
  fine and delivered nothing»*. Ahora es respuesta de primera clase y dispara model card +
  runbook.
- `finding` y `notebook` derivaban a lo mismo → eran una pregunta con dos sombreros.

**2. `what does it replace` — revisado.** Ofrecía «nada, esto es nuevo», que casi nunca es
cierto y deja al proyecto sin baseline. Si nadie lo hace hoy, alguien está decidiendo igual, o
se está omitiendo la decisión: ambas cosas son baselines. Añadidos `judgement` y `vendor` (su
baseline lleva precio, lo que cambia si merece la pena batirlo).

**3. `how much time is there` — ELIMINADA.** El usuario no la entendía y tenía motivo: **casi
no hacía nada**, y lo poco que hacía no estaba fundado. Las guías nunca atan un framework a un
plazo. Lo atan a la **cadencia**: *«The useful test is whether you are trying to deliver
continuously or very frequently. If not ... take specific agile practices rather than a whole
framework.»* Sustituida por `how does this get delivered` (continuo / con puerta / sin
decidir), que sí decide.

**4. Stacks por rol, no por librería.** Nadie se sienta necesitando scikit-learn; se sienta a
hacer análisis, o a montar un pipeline. 8 conjuntos: analysis, classical-ml, deep-learning,
nlp-llm, forecasting, data-engineering, serving, minimal. Honestidad sobre su procedencia: la
guía nombra scikit-learn, TF, PyTorch, Airflow y matplotlib; **el resto es convencional, no
derivado del corpus**, y el comentario lo dice en vez de disfrazarlo.

**5. Merge de dependencias en vez de negarse.** Antes era `writeNew`: si había
`requirements.txt`, dspm no escribía nada — seguro e inútil. Ahora `deps.js`:
- **Nunca toca una línea existente.** Pins, extras, markers, comentarios y orden son
  decisiones de alguien; solo se añade al final.
- **Un paquete declarado lo está como sea que se escriba.** `scikit_learn>=1.3   # comentario`
  es scikit-learn y no se duplica.
- **Nunca destroza TOML.** Un `pyproject.toml` con `dynamic = ["dependencies"]` se deja
  **intacto byte a byte** y se reporta para pegar a mano. Y si hay pyproject, no se crea
  `requirements.txt`: una sola fuente de verdad.

**Tests:** 106 casos en esa fase.

### 🧾 Dos hallazgos al probar el configurador en terminal (2026-07-22)

**1. Faltaba el rol de MLOps.** Añadido como noveno stack — uno más de los 5-8 que pidió el
usuario, y se justifica: **MLOps no es «serving pero más grande», es otro trabajo**. Quien
despliega su propio modelo necesita registro y un framework web; quien opera modelos como
práctica necesita orquestación, detección de deriva y validación de esquema **de modelos que
no construyó**. Anclado en `ai-assisted-delivery.md#operating-a-model-in-production`, que
describe exactamente ese trabajo. `serving` se renombró a «Shipping a model you built» para
que la diferencia se lea en la propia opción.

**2. «No me ha preguntado por el framework o metodología».** El usuario aprobaba las
derivaciones pero echó en falta que se le preguntara. **No era desacuerdo de diseño: era un
fallo de la pantalla**, y tenía dos causas concretas:

- **Las seis filas iban numeradas y solo cuatro se podían cambiar.** `Baseline` y
  `Scaffolding` son consecuencias de otras respuestas, no elecciones. Numerarlas era una
  oferta que el menú de override no honraba. Ahora llevan `·` en vez de número.
- **Nada decía que fueran decisiones tomadas por él.** La pantalla se titulaba «What I would
  set up» y se leía como un anuncio. Ahora: **«Decisions I made for you»**, con dos líneas
  explícitas — que no se preguntó por método ni layout, y que las filas numeradas son suyas
  de cambiar.

**La lección, que vale más que el arreglo:** derivar en vez de preguntar es correcto, pero
**una decisión tomada en tu nombre tiene que llegar etiquetada como tal**, o es
indistinguible de una decisión tomada a tus espaldas. La afordancia estaba; la señal, no.

Además `withScript` admite ahora un array por etiqueta, para responder distinto en llamadas
sucesivas — lo necesitaba el bucle de la pantalla de revisión, que pregunta «¿crear?» una vez
para entrar al menú y otra al salir.

**Tests:** `node --test "tools/dspm/test/*.test.mjs"`, **108 casos** en 8 ficheros. Cubren lo que puede fallar de verdad —
que el scaffold siga coincidiendo con la guía, que re-ejecutar no apile bloques ni se coma
las notas, que la entrevista mapee bien. `ask.js` tiene una **costura de driver** porque
falsear un TTY sobre un pipe no es fiel: readline entra en modo terminal y se traga toda la
entrada en la primera pregunta. Se prueba mi lógica, no readline.

## 📚 Ingesta del DAMA-DMBOK2, ASUM-DM y CPMAI (2026-07-23)

Corpus ampliado de **88 → 199 documentos** (845.787 → 1.472.267 caracteres). La ontología
pasa de **192/204/93** a **425 nodos / 469 aristas is-a / 136 relaciones**, y de **seis a
siete ramas** de primer nivel.

### Los dos PDF que trajo el usuario

- **`Designing_Data_Governance_With_DAMA_DMBOK_Framewor.pdf` no es un libro.** Es un artículo
  de 11 páginas — Awit Lela Sigi, *Jurnal Teknobisnis* 2022, Vol. 8(2), 79-89 — que aplica el
  DMBOK a una eléctrica indonesia. **Descartado** por decisión del usuario: fuente secundaria
  sobre un libro que ya entra de primera mano. Mismo criterio que descartó el folleto de IBM
  SPSS Modeler.
- **`dama-dmbok-...-2nd-edition.pdf` sí lo es.** 17 capítulos, 1.581.248 caracteres útiles.

### Extracción: `pdftotext` **sin** `-layout`

Con `-layout` el texto sale **truncado por la derecha** — «regardless of whether they have a
formal D» / «Governance program exercise…» — y con 3.789 caracteres corruptos. Sin `-layout`:
sin truncado y solo 724 corruptos. **No usar `-layout` con este PDF.**

### El detalle que decide el troceo

`params.min_weight = 2` y el peso de arista es el nº de documentos que la respaldan. Luego
**si el DMBOK entra como un documento, todo concepto exclusivo suyo tiene peso 1 y la poda lo
elimina**: no aportaría un solo nodo. Trocear no es preferencia, es obligatorio.

Troceo elegido: **por sección, solo los capítulos en dominio** → 105 documentos, 581.120
caracteres, mediana 4,9k (la del corpus previo era 9,6k). 196 secciones sueltas habrían hecho
del DMBOK el 69% del recuento, así que se empaquetan secciones consecutivas del mismo bloque
de nivel 1 hasta ~6k.

### Alcance: 8 capítulos de 17 (decisión del usuario)

Entran **1, 2, 3, 13, 14, 15, 16, 17**. Quedan fuera **4-12** (arquitectura, modelado,
almacenamiento, seguridad, integración, contenido, MDM, DW/BI, metadatos): son ingeniería de
sistemas de datos, no gestión de proyectos. Con los 17 la ontología crecería tres o cuatro
ramas y el repo cambiaría de identidad; con ocho crece **una sola**, `Data Governance`, que es
lo que autoriza el invariante de CLAUDE.md.

Enrutado: cap. 1/2/3/13 → `Data Governance`; cap. 14 → `Life Cycle Models` + `AI and ML
Project Management`; cap. 15 → `Project Practices`; cap. 16/17 → `Teams and Roles`.

### Tres trampas del parseo, todas resueltas y todas reincidentes

1. **Las notas al pie pasan por cabeceras de sección.** `88 Sourced and used with permission…`
   casa con `^\d+(\.\d+)*\s+`. La nota 88 se llevó **21.765 caracteres** de contenido ajeno, y
   la 85 otros 17.816. Solución: exigir numeración **consecutiva** dentro del capítulo.
2. **Los rótulos de los diagramas de contexto también.** En el cap. 14, `2. Choose Data`,
   `3. Acquire & Ingest Data Source(s)` y `4. Develop Data Science Hypotheses &` ocuparon el
   turno de las secciones reales; `4.` se tragó **54.977 caracteres**. Solución: una cabecera
   real va seguida de prosa o de su propia subsección.
3. **Medir la prosa por longitud rompe otras.** Con umbral de 120 caracteres,
   `5. Kotter's Eight Stage Process` se rechazó porque su línea siguiente tiene 107, y todo el
   resto del cap. 17 cayó dentro de §4.8 (70.941 caracteres). Solución: **puntuación de
   frase**, no longitud.

### ASUM-DM, CPMAI y R&D

- **Research and Development ya estaba** en el corpus (`research-and-development.md`) y en
  [methodology.md](knowledge/methodology.md), citado como fuente en cuatro guías. Nada que hacer.
- **ASUM-DM** (0 menciones previas): datasheet oficial de IBM + artículo de Medium. Cinco
  fases — Analyze, Design, Configure & Build, Deploy, Operate & Optimize — con flujo
  transversal de gestión alineado a PMI/PRINCE2 y validación por V-model.
- **CPMAI** (0 menciones previas): tres fuentes. Seis fases sobre CRISP-DM, con **Model
  Operationalization** en lugar de Deployment. Nació en Cognilytica, hoy certificación del
  PMI. **El propio datascience-pm.com no lo cubre** — el sesgo de la fuente primaria lo
  explica, no es un olvido nuestro.
- Se añadió además el **Model Development Process** (Biecek, arXiv 1907.04461), que compara
  CRISP-DM, ASUM-DM y RUP.

⚠️ **Cuatro de esos seis documentos son resúmenes del fetch, no texto íntegro** (`extraction:
"web-summary"` en el manifiesto). PMI devuelve 403 y Cognilytica redirige a PMI. Los dos
íntegros son el datasheet de IBM y el paper de arXiv (`extraction: "full-text"`).

### Sesgo del corpus: **ha cambiado de sitio**

NOTES.md avisaba de sesgo hacia ciclos de vida. Ya no es el caso. Pesos de rama ahora:

| Rama | Peso | Antes |
|---|---|---|
| Project Practices | 144 | 56 |
| Teams and Roles | 117 | 37 |
| **Data Governance** | **89** | — |
| Life Cycle Models | 65 | 52 |
| AI and ML Project Management | 59 | 29 |
| Agile and Iterative Methods | 50 | 46 |
| Product Management | 30 | 15 |

`Life Cycle Models` pasa de **1ª a 4ª**. No porque haya perdido nada, sino porque los
capítulos 15/16/17 del DMBOK cargan `Project Practices` y `Teams and Roles`. **El sesgo ahora
es hacia gobierno y organización.** Vigilarlo al escribir las guías.

### Dos correcciones tras la primera pasada

- **Las dimensiones de calidad se perdieron enteras en la poda.** Solo las había listado en
  §1.3, luego peso 1 cada una. Pero un grep sobre el corpus muestra que el texto las nombra en
  **10 de los 17 documentos** del cap. 13. Corregido donde el texto lo respalda — no es
  inflado, era infrarreporte. Sobreviven las 8.
- **`Data Quality Frameworks` quedó como grupo hueco.** Strong-Wang e ISO 8000 aparecen en una
  sola sección cada uno; el grupo se eliminó y sus miembros cuelgan de donde toca.

### Relaciones: 213 etiquetas distintas → 23

La proliferación que avisa LLMs4OL («answer-set mapping»). Se creó
`ontology/relation_aliases.json` con **118 entradas**. ⚠️ **Solo se fusionan sinónimos de la
misma dirección**: el script no invierte `head`/`tail`, así que `part of` e `includes` siguen
separados aunque sean inversos — fusionarlos invertiría el sentido de la arista.

### Procedencia del libro (decisión del usuario)

Formato **libro + capítulo y sección**: `DAMA-DMBOK 2nd ed., ch. 3 Data Governance, §2.9-2.10`.
Sin URL, pero trazable. **Falta extender el formato de la tabla de Sources en
[knowledge/SCHEMA.md](knowledge/SCHEMA.md)**, que hoy asume URL.

⚠️ **Licencia:** el DMBOK es *all rights reserved* y este repo es público. `.corpus/` está en
`.gitignore`, así que el texto crudo no se publica, y las guías son prosa propia. Mantenerlo
así.

## ✍️ Las siete guías (2026-07-23)

Escrita `knowledge/data-governance.md` y reescritas las seis existentes contra el grafo nuevo.
`check_guides.py` pasa y los 122 tests del instalador también.

| Guía | Palabras | Cobertura |
|---|---|---|
| methodology | 2.496 | 33/33 |
| phases | 2.490 | 48/48 |
| project-structure | 2.487 | 45/45 |
| roles-and-collaboration | 2.494 | 97/101 |
| practices | 2.490 | 54/54 |
| ai-assisted-delivery | 2.498 | 51/51 |
| **data-governance** | **2.399** | **81/85** |

**Total 17.354 palabras ≈ 23k tokens**, y se cargan de una en una.

### El tope de 2.500 palabras ahora es el cuello de botella real

Las seis guías previas ya estaban en el tope — `practices.md` estaba **exactamente en 2.500**.
El corpus creció un 74% y la ontología un 121%, pero el presupuesto de prosa solo creció lo
que aporta una guía nueva. Consecuencia: **absorber ~150 conceptos nuevos en las seis
existentes fue recortar, no ampliar.** Cada guía quedó a menos de 15 palabras del tope.

**Si el grafo vuelve a crecer, ya no hay hueco.** Las opciones serán subir el tope (el
argumento original — «seis guías × 8.000 palabras = 75k tokens» — asume cargarlas todas, y
README dice explícitamente que se carga una), o partir alguna guía. No es una decisión que
convenga tomar en caliente a mitad de una ingesta.

### Por qué una séptima guía es legítima

⚠️ **CLAUDE.md y SCHEMA.md se contradecían.** CLAUDE.md decía que una séptima guía significa
que «la ontología creció una séptima rama»; SCHEMA.md dice que el mapeo rama→guía es
muchos-a-muchos y que una guía nueva se justifica «cuando una pregunta que el proyecto debe
responder no tiene casa, **no porque el grafo creciera**». Mandó SCHEMA.md, que es el
contrato. La justificación registrada es la suya: ninguna de las seis respondía quién decide
sobre el dato, qué política lo obliga, qué listón de calidad debe pasar ni qué ley de
privacidad aplica.

### Decisiones de reparto que no son obvias

- **Roles de gobierno → `roles-and-collaboration`, actividades de gobierno →
  `data-governance`.** Partir por rol-vs-actividad mantiene la convención que ya existía
  (Data Science Roles, AI Roles y Scrum Roles ya vivían juntos).
- **`Operating Models` → roles**, fusionado con las estructuras de equipo que ya había: el
  DMBOK y el corpus original describen la misma familia (centralizado / descentralizado /
  híbrido / federado) con dos vocabularios.
- **`practices.md` pierde «ethics» de su línea de propósito** pero conserva `Data Science
  Ethics`. La ética *del dato* (privacidad, consentimiento, PII) se fue a `data-governance`;
  la ética *del proyecto* (sesgo del modelador, transparencia, malinterpretación) se queda.

### Tres trampas del validador, todas reincidentes

1. **El matcher va línea a línea.** `plain()` procesa una línea cada vez, así que un concepto
   partido por el salto de línea del markdown **nunca casa**. Pasó con «Knowledge / Discovery
   in Databases» y con «integrate and align / data». Si un concepto aparece como ausente y
   juras que está escrito, busca el salto de línea.
2. **El plural no es libre.** `mention()` permite una `s` final opcional, pero no `y→ies`:
   «data policies» no casa con `Data Policy`, y «operating model» no casa con
   `Operating Models`. Hay que escribir la forma exacta al menos una vez.
3. **Comprimir `Sources` borra conceptos.** Cuatro conceptos de `methodology.md` solo estaban
   mencionados en la bibliografía. Al acortarla desaparecieron de la cobertura — y era lo
   correcto, porque `add_concept_anchors.py` considera `Sources` **inelegible**: un ancla ahí
   manda al lector a la bibliografía en vez de al tema. Se rescribieron en el cuerpo.

### Los tests del instalador citan las guías literalmente

`deep.test.mjs` afirma que `dspm deep` cita *textualmente* una frase de `practices.md`.
Reescribí «is a KPI» → «is a key performance indicator» para satisfacer al matcher de
conceptos y **rompí el test**. El test tiene razón y el arreglo fue revertir la frase, no
tocar el test: la cobertura del concepto ya la daba la mención completa dos párrafos después.
**Antes de reescribir una frase de una guía, comprobar que ningún test la cita.**

### Ausencias que son correctas

8 conceptos sin ancla, todos **nodos contenedor** que inventó la inducción para agrupar
(`Governance Activities`, `Data Practices`, `Change Models`, `Data Management Roles`…). Ningún
artículo del corpus los nombra, así que no hay prosa donde anclarlos. `check_guides.py` ya lo
trata como informativo. No inventarles una sección.

### Procedencia del libro, ya aplicada

`SCHEMA.md` extendido: las fuentes web siguen siendo enlaces markdown, las de libro se citan
`DAMA-DMBOK 2nd ed., ch. 3 Data Governance, §2.9-2.10`. Sin URL y sin fingir que la hay.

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
