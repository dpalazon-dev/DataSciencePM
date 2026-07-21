# Notas de sesión — decisiones pendientes

> Registro para retomar el trabajo. El contenedor de Claude Code (web) es efímero: lo
> único que persiste entre sesiones es lo commiteado. Revisar este archivo al reanudar.

## ⏳ PENDIENTE: esquema del markdown por nodo

Al generar la ontología habrá que definir la **estructura fija de cada archivo markdown**
por topic/subtopic/concept/methodology (qué campos alberga cada archivo de conocimiento del
almacén descargable). Aún sin definir. Decidir: ¿una plantilla única para todos los nodos, o
plantillas distintas por tipo (methodology vs concept vs best-practice)?

## ✔️ DECIDIDO

- **Skill `generar-ontologia`: NO va en el repo.** Es una herramienta del Claude Code
  personal del usuario (la tiene instalada en local, entregada como `.skill`). El repo
  aloja el **conocimiento generado** (ontología + markdowns), no la herramienta que lo
  produce. Eliminada del repo el 2026-07-21 (sigue en el historial git y como `.skill`).
- **Taxonomía en modo mixto** (backbone `Raíz→Tema→Subtema→Concepto` mezcla is-a y part-of,
  como en OLLM), no is-a estricto. Confirmado por el usuario (2026-07-21).
- **Idioma de la documentación:** inglés (conversación en español).

## Flujo previsto

1. (Hecho) Crear y validar la skill `generar-ontologia` (OLLM + LLM4Onto + LLMs4OL) →
   entregada al Claude Code del usuario; fuera del repo.
2. (Pendiente) Usuario pasa los CSVs del web scraping.
3. (Pendiente) Generar la ontología con la skill; revisar; afinar poda.
4. (Pendiente) Definir el esquema del markdown por nodo y generar los markdowns → al repo.
5. (Futuro) Script tipo `dspm i <variante>` para instalar/descargar el conocimiento en un
   proyecto nuevo de Data Science.
