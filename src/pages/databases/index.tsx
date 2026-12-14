import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Spinner } from "flowbite-react";
import { HiOutlineExternalLink } from "react-icons/hi";
import catalog from "@/constants/reference-databases.json";
import { CodeBlock } from "@/components/CodeBlock";
import { useI18n } from "@/i18n";
import { buildCliCommands, DEFAULT_OUTPUT_DIR } from "@/functions/reference-database-commands";
import {
  ReferenceDatabase,
  ReferenceDatabaseCatalog,
  ReferenceDatabaseMetadata,
} from "@/types/ReferenceDatabase";

const DATABASE_PARAM = "db";
const ALL_MARKERS = "All";

const { databases } = catalog as ReferenceDatabaseCatalog;
const MARKERS = Array.from(new Set(databases.map((database) => database.marker)));

// Same neutral field, eyebrow and segmented control as the explorer and docs.
const INPUT_CLASS =
  "w-full rounded-lg border-0 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:ring-1 focus:ring-gray-400 dark:text-gray-100";
const FIELD_CLASS = "bg-gray-100 dark:bg-gray-700";
const TAG_CLASS =
  "rounded bg-gray-100 px-1.5 text-xs font-semibold uppercase tracking-wide text-gray-600 dark:bg-gray-700 dark:text-gray-300";
const EYEBROW_CLASS =
  "mb-2 block text-xs font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-300";
const PANEL_CLASS =
  "rounded-lg border border-gray-200 bg-surface p-6 dark:border-gray-700 dark:bg-surface-dark";

type MetadataState =
  | { id: string; status: "loading" }
  | { id: string; status: "error" }
  | { id: string; status: "ready"; data: ReferenceDatabaseMetadata };

function matchesText(database: ReferenceDatabase, text: string) {
  const needle = text.trim().toLowerCase();
  if (!needle) return true;
  return [database.id, database.marker, database.group, database.description].some((field) =>
    field.toLowerCase().includes(needle)
  );
}

function formatBytes(bytes: number, formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string) {
  const units = ["B", "kB", "MB", "GB", "TB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1000 && unit < units.length - 1) {
    value /= 1000;
    unit += 1;
  }
  const digits = unit === 0 ? 0 : 1;
  return `${formatNumber(value, { minimumFractionDigits: digits, maximumFractionDigits: digits })} ${units[unit]}`;
}

function Figure({ label, value }: { label: string; value: string | undefined }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">{label}</dt>
      <dd className="font-medium">{value ?? "—"}</dd>
    </div>
  );
}

export function Databases() {
  const { t, formatNumber } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const [text, setText] = useState("");
  const [marker, setMarker] = useState(ALL_MARKERS);
  const [outputDir, setOutputDir] = useState(DEFAULT_OUTPUT_DIR);
  const [metadata, setMetadata] = useState<MetadataState | null>(null);

  const selectedId = searchParams.get(DATABASE_PARAM);
  const selected = databases.find((database) => database.id === selectedId);

  const visible = databases.filter(
    (database) => (marker === ALL_MARKERS || database.marker === marker) && matchesText(database, text)
  );

  const select = (id: string) =>
    setSearchParams((prev) => {
      const params = new URLSearchParams(prev);
      params.set(DATABASE_PARAM, id);
      return params;
    });

  useEffect(() => {
    if (!selected) return;

    const { id, metadataUrl } = selected;
    // A response that arrives after the selection changed is dropped.
    let cancelled = false;
    setMetadata({ id, status: "loading" });

    fetch(metadataUrl)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((data: ReferenceDatabaseMetadata) => {
        if (!cancelled) setMetadata({ id, status: "ready", data });
      })
      .catch(() => {
        if (!cancelled) setMetadata({ id, status: "error" });
      });

    return () => {
      cancelled = true;
    };
  }, [selected]);

  // Until the effect for a new selection runs, the state still holds the
  // previous database: treat that as loading rather than showing its figures.
  const current = selected && metadata?.id === selected.id ? metadata : null;
  const figures = current?.status === "ready" ? current.data : undefined;

  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-10">
      <h1 className="text-2xl font-semibold">{t("databases.title")}</h1>
      <p className="mt-2 text-gray-600 dark:text-gray-400">
        {t("databases.intro")}
      </p>

      <div className="mt-8 flex flex-col gap-8 lg:flex-row">
        <section aria-label={t("databases.catalog.label")} className="shrink-0 lg:w-96">
          <label htmlFor="database-filter" className={EYEBROW_CLASS}>
            {t("databases.catalog.filter.label")}
          </label>
          <input
            id="database-filter"
            type="search"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="16S, fungi, ncbi-its…"
            className={`${INPUT_CLASS} ${FIELD_CLASS}`}
          />

          <div
            role="group"
            aria-label={t("databases.catalog.filter.byMarker")}
            className="mt-3 inline-flex flex-wrap rounded-2xl bg-gray-100 p-0.5 dark:bg-gray-700"
          >
            {[ALL_MARKERS, ...MARKERS].map((item) => {
              const active = item === marker;
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setMarker(item)}
                  className={
                    "whitespace-nowrap rounded-full px-3 py-1 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 " +
                    (active
                      ? "bg-white font-semibold text-gray-900 shadow-sm dark:bg-gray-900 dark:text-white"
                      : "text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white")
                  }
                >
                  {item === ALL_MARKERS ? t("databases.catalog.filter.allMarkers") : item}
                </button>
              );
            })}
          </div>

          {visible.length === 0 ? (
            <p className="mt-6 text-sm text-gray-600 dark:text-gray-400">{t("databases.catalog.empty")}</p>
          ) : (
            <ul aria-label={t("databases.catalog.list")} className="mt-4 flex flex-col gap-2">
              {visible.map((database) => {
                const active = database.id === selected?.id;
                return (
                  <li key={database.id}>
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => select(database.id)}
                      className={
                        "w-full border-l-2 px-3 py-3 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 " +
                        (active
                          ? "border-brand-500 bg-brand-100 text-ink dark:bg-brand-900/50 dark:text-gray-100"
                          : "border-transparent hover:border-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800")
                      }
                    >
                      <span className="flex flex-wrap items-center gap-2">
                        <span className={TAG_CLASS}>{database.marker}</span>
                        <span className="text-sm font-medium">{database.group}</span>
                      </span>
                      <span className="mt-1 block text-sm text-gray-600 dark:text-gray-400">
                        {database.description}
                      </span>
                      <span className="mt-1 block font-mono text-xs text-gray-600 dark:text-gray-400">
                        {database.id}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div className="min-w-0 grow">
          {!selected ? (
            <p className={`${PANEL_CLASS} text-gray-600 dark:text-gray-400`}>
              {t("databases.details.placeholder")}
            </p>
          ) : (
            <div className="flex flex-col gap-6">
              <section aria-label={t("databases.details.label")} className={PANEL_CLASS}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={TAG_CLASS}>{selected.marker}</span>
                  <h2 className="font-mono text-lg font-semibold">{selected.id}</h2>
                </div>
                <p className="mt-2 text-gray-700 dark:text-gray-300">{selected.description}</p>

                <dl className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
                  <Figure label={t("databases.details.provider")} value={selected.provider.toUpperCase()} />
                  <Figure label={t("databases.details.group")} value={selected.group} />
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
                      {t("databases.details.suggestedTaxon")}
                    </dt>
                    <dd className="font-mono font-medium">{selected.taxon}</dd>
                  </div>
                  {current?.status !== "error" && (
                    <>
                      <Figure
                        label={t("databases.details.sequences")}
                        value={
                          figures?.["number-of-sequences"] === undefined
                            ? undefined
                            : formatNumber(figures["number-of-sequences"])
                        }
                      />
                      <Figure
                        label={t("databases.details.compressedSize")}
                        value={
                          figures?.["bytes-total-compressed"] === undefined
                            ? undefined
                            : formatBytes(figures["bytes-total-compressed"], formatNumber)
                        }
                      />
                      <Figure label={t("databases.details.lastUpdate")} value={figures?.["last-updated"]?.slice(0, 10)} />
                    </>
                  )}
                </dl>

                {(!current || current.status === "loading") && (
                  <p role="status" className="mt-4 flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <Spinner size="sm" aria-hidden /> {t("databases.details.loading")}
                  </p>
                )}
                {current?.status === "error" && (
                  <p role="alert" className="mt-4 text-sm text-gray-600 dark:text-gray-400">
                    {t("databases.details.error")}
                  </p>
                )}

                <a
                  href={selected.archiveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:underline dark:text-brand-400"
                >
                  <HiOutlineExternalLink aria-hidden /> {t("databases.details.sourceArchive")}
                </a>
              </section>

              <section aria-labelledby="run-in-cli" className={PANEL_CLASS}>
                <h2 id="run-in-cli" className="text-lg font-semibold">
                  {t("databases.cli.title")}
                </h2>

                <label htmlFor="output-directory" className={`${EYEBROW_CLASS} mt-4`}>
                  {t("databases.cli.outputDirectory")}
                </label>
                <input
                  id="output-directory"
                  type="text"
                  value={outputDir}
                  onChange={(event) => setOutputDir(event.target.value)}
                  placeholder={DEFAULT_OUTPUT_DIR}
                  spellCheck={false}
                  className={`${INPUT_CLASS} ${FIELD_CLASS} font-mono sm:max-w-sm`}
                />

                <ol className="mt-6 flex flex-col gap-6">
                  {buildCliCommands(selected, outputDir, t).map((step, index) => (
                    <li key={index}>
                      <h3 className="text-sm font-semibold">
                        {t("databases.cli.stepHeading", { number: index + 1, title: step.title })}
                      </h3>
                      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{step.description}</p>
                      <CodeBlock
                        code={step.command}
                        copyLabel={t("databases.cli.copy", { title: step.title })}
                        className="mt-2"
                      />
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
