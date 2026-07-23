/**
 * Dependency sets by the job someone does, not by library.
 *
 * "scikit-learn or PyTorch or TensorFlow" is a question about libraries, and libraries are
 * the wrong unit: an analyst who picks scikit-learn still has to remember pandas, matplotlib,
 * a spreadsheet reader and a database driver, and the tool that asked was no help with any
 * of them. Nobody sits down thinking "I need scikit-learn"; they sit down doing analysis, or
 * building a pipeline, or fitting a forecast.
 *
 * So the unit is the role. Each set is what that work needs on day one, and the honest
 * status of these lists is worth stating: `project-structure.md` names scikit-learn,
 * TensorFlow, PyTorch, Airflow and matplotlib as the tooling the layout must accommodate,
 * and everything else here is conventional rather than derived from the corpus. That is a
 * different kind of claim from the folder tree, and it is not dressed up as the same one.
 *
 * Nothing is pinned. `project-structure.md` asks you to match versions between development
 * and production, but pinning at scaffold time bakes in whatever was current the day someone
 * ran `init`, which is worse than an honest instruction to pin once the project is real.
 */

export const STACKS = [
  {
    value: "analysis",
    label: "Analysis and reporting",
    hint: "querying, cleaning, charts — the analyst's day",
    python: ["pandas", "numpy", "matplotlib", "seaborn", "jupyter", "openpyxl", "sqlalchemy"],
    r: ["tidyverse", "here", "knitr", "rmarkdown", "DBI"],
  },
  {
    value: "classical-ml",
    label: "Classical ML on tabular data",
    hint: "the majority of real models: regression, trees, gradient boosting",
    python: ["pandas", "numpy", "matplotlib", "jupyter", "scikit-learn", "scipy", "joblib"],
    r: ["tidyverse", "tidymodels", "here", "knitr"],
  },
  {
    value: "deep-learning",
    label: "Deep learning",
    hint: "images, audio, or anything that wants a GPU",
    python: ["pandas", "numpy", "matplotlib", "jupyter", "torch", "torchvision", "scikit-learn"],
    note: "PyTorch by default; project-structure.md names TensorFlow as the alternative.",
  },
  {
    value: "nlp-llm",
    label: "Text and language models",
    hint: "classification, extraction, retrieval, generation",
    python: ["pandas", "numpy", "jupyter", "transformers", "sentence-transformers", "datasets", "scikit-learn"],
    note: "Vendor-neutral. Add the client for whichever hosted model you use.",
  },
  {
    value: "forecasting",
    label: "Forecasting and time series",
    hint: "demand, load, anything with a date column that matters",
    python: ["pandas", "numpy", "matplotlib", "jupyter", "statsmodels", "scikit-learn", "pmdarima"],
    r: ["tidyverse", "fable", "tsibble", "here"],
  },
  {
    value: "data-engineering",
    label: "Pipelines and data quality",
    hint: "moving and validating data others build on",
    python: ["pandas", "pyarrow", "sqlalchemy", "duckdb", "pydantic", "pandera"],
    note: "project-structure.md names Airflow, AWS Glue and Azure Data Factory as the orchestrators; add whichever you run.",
  },
  {
    value: "serving",
    label: "Shipping a model you built",
    hint: "your own model behind an interface, and knowing which run produced it",
    python: ["pandas", "numpy", "scikit-learn", "mlflow", "fastapi", "uvicorn", "pydantic"],
  },
  {
    /**
     * MLOps is a different job from serving, not a bigger version of it. Someone shipping
     * their own model needs a registry and a web framework; someone running models as a
     * practice needs orchestration, drift detection and schema validation for models they
     * did not build. ai-assisted-delivery.md describes exactly that work — validating that
     * incoming data matches the schema established at training time, watching for
     * distribution shift, automating the training pipeline so retraining can be triggered,
     * and versioning every model and dataset so a prediction traces back to what produced it.
     */
    value: "mlops",
    label: "Running models in production",
    hint: "pipelines, monitoring, drift and retraining — models you may not have built",
    python: ["pandas", "mlflow", "evidently", "pandera", "prefect", "fastapi", "uvicorn"],
    note: "ai-assisted-delivery.md#operating-a-model-in-production. Prefect stands in for whichever "
      + "orchestrator you run; project-structure.md names Airflow, AWS Glue and Azure Data Factory.",
  },
  {
    value: "minimal",
    label: "Just the basics for now",
    hint: "decide later; keeps the dependency file short",
    python: ["pandas", "numpy", "jupyter"],
    r: ["tidyverse", "here"],
  },
];

export const stackFor = (id) => STACKS.find((s) => s.value === id) ?? STACKS.at(-1);
export const stackLabel = (id) => stackFor(id).label;

/**
 * The packages a stack asks for in the project's language.
 *
 * A stack with no R list falls back to the minimal one rather than to nothing: there is no
 * R equivalent of `transformers` worth asserting, and inventing one would be worse than
 * admitting the set does not translate.
 */
export function packagesFor(stackId, language) {
  const stack = stackFor(stackId);
  if (language === "r") return stack.r ?? stackFor("minimal").r;
  const python = [...stack.python];
  // tests/ is a first-class folder in every layout dspm installs, so the runner is not
  // optional — it is part of the scaffold, not part of anyone's preference.
  if (!python.includes("pytest")) python.push("pytest");
  return python;
}
