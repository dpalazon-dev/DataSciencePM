# Notas de sesión — decisiones pendientes

> Registro para retomar el trabajo. El contenedor de Claude Code (web) es efímero: lo
> único que persiste entre sesiones es lo commiteado. Revisar este archivo al reanudar.

## ⏳ PENDIENTE: qué hacer con la skill `generar-ontologia` en el repo

**Estado:** decisión **aplazada** por el usuario (2026-07-21).

**Contexto:**
- La skill `generar-ontologia` (en `.claude/skills/generar-ontologia/`) es una **herramienta
  para el Claude Code personal del usuario**, no contenido del repo. Ya se le entregó como
  archivo `.skill` independiente y la instalará en su perfil.
- El repo está destinado a albergar la **ontología generada + los markdowns por concepto**
  (el conocimiento destilado), no necesariamente la herramienta que los produce.
- Tensión a resolver: el primer planteamiento del repo mencionaba alojar *"agents con
  skills, hooks y commands"*, lo que justificaría dejarla; pero el usuario aclaró que esta
  skill concreta es para su Claude Code.

**Opciones (decidir cuando lleguen los CSVs):**
1. **Quitarla del repo** (`git rm .claude/skills/generar-ontologia` + commit). Repo limpio
   para la ontología + markdowns. La skill vive en el Claude Code del usuario y en el
   historial git.
2. **Dejarla también en el repo**, alineado con la visión inicial de alojar skills.

**Cuándo revisitar:** cuando el usuario pase los CSVs del scraping para generar la ontología.

## ⏳ PENDIENTE: esquema del markdown por nodo

Al generar la ontología habrá que definir la **estructura fija de cada archivo markdown**
por topic/subtopic/concept/methodology (qué campos alberga cada archivo de conocimiento del
almacén descargable). Aún sin definir. Decidir: ¿una plantilla única para todos los nodos, o
plantillas distintas por tipo (methodology vs concept vs best-practice)?

## ✔️ DECIDIDO

- **Taxonomía en modo mixto** (backbone `Raíz→Tema→Subtema→Concepto` mezcla is-a y part-of,
  como en OLLM), no is-a estricto. Confirmado por el usuario (2026-07-21).
- **Idioma de la documentación:** inglés (conversación en español).

## Flujo previsto

1. (Hecho) Crear y validar la skill `generar-ontologia` a partir de OLLM + LLM4Onto + LLMs4OL.
2. (Pendiente) Usuario pasa los CSVs del web scraping.
3. (Pendiente) Generar la ontología con la skill; revisar; afinar poda.
4. (Pendiente) Definir el esquema del markdown por nodo y generar los markdowns → al repo.
5. (Pendiente) Resolver la decisión de la skill en el repo (arriba).
6. (Futuro) Script tipo `dspm i <variante>` para instalar/descargar el conocimiento en un
   proyecto nuevo de Data Science.
