import { FormEvent, useEffect, useId, useMemo, useState } from "react";
import { HiChevronDown, HiX } from "react-icons/hi";
import { suggestWrapCharacters, wrapKey } from "@/functions/suggest-wrap-characters";
import { useI18n } from "@/i18n";

interface Props {
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  /** Queries to analyze for suggestions. */
  queries: string[];
}

const CHIP =
  "inline-flex items-center gap-2 rounded-lg px-2 py-1 text-sm transition-colors";
const CHIP_IDLE =
  "bg-gray-100 text-gray-700 hover:bg-gray-200 hover:text-gray-900 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600";
const CHIP_ACTIVE = "bg-gray-800 text-white dark:bg-gray-200 dark:text-gray-900";

// The example of the input's tooltip: read names are data, shown as they are.
const HINT_EXAMPLE = { character: ".", query: "SRR20752596.1_size_54", subject: "SRR20752596" };

/**
 * Wrap character for the subject view: queries are grouped by the text before
 * it (e.g. "." groups SRR20752596.1_size_54 under SRR20752596). Offers the
 * separators that actually group the loaded queries, plus a free input, and
 * previews the effect on a real query.
 *
 * It stays closed as one compact row showing the character in use. While no
 * character is chosen and the queries suggest some, the row says so, to invite
 * the reader to open it.
 */
export function WrapCharacterControl({ value, onChange, queries }: Props) {
  const { t } = useI18n();
  // Rendered twice (sidebar on md+, above the content on phones): unique ids.
  const inputId = useId();
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value ?? "");
  useEffect(() => setDraft(value ?? ""), [value]);

  const suggestions = useMemo(() => suggestWrapCharacters(queries), [queries]);

  // Preview with the active character, or the best suggestion before one is chosen.
  const previewCharacter = value ?? suggestions[0]?.character;
  const sample = previewCharacter
    ? queries.find((query) => query.includes(previewCharacter))
    : undefined;

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    onChange(draft === "" ? undefined : draft);
  };

  const display = (character: string) => (character === " " ? t("records.wrap.space") : character);

  return (
    <div className="mx-2 rounded-lg bg-white/70 text-gray-700 dark:bg-gray-800/70 dark:text-gray-300">
      <button
        type="button"
        data-testid="wrap-toggle"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((current) => !current)}
        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 dark:hover:bg-gray-800"
      >
        <span className="min-w-0 grow truncate">{t("records.wrap.title")}</span>
        {value !== undefined ? (
          <span className="shrink-0 rounded bg-gray-800 px-1.5 font-mono font-semibold text-white dark:bg-gray-200 dark:text-gray-900">
            {display(value)}
          </span>
        ) : (
          suggestions.length > 0 && (
            <span
              data-testid="wrap-notice"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-100 px-2 py-0.5 text-[11px] font-semibold text-brand-700 dark:bg-brand-900/60 dark:text-brand-200"
            >
              <span aria-hidden className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand-500" />
              </span>
              {t("records.wrap.notice", { count: suggestions.length })}
            </span>
          )
        )}
        <HiChevronDown
          aria-hidden
          className={`h-4 w-4 shrink-0 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div id={panelId} className="px-2.5 pb-2.5 pt-1">
          <p className="mb-2 text-[11px] leading-snug text-gray-500 dark:text-gray-400">
            {t("records.wrap.description")}
          </p>

          <form onSubmit={onSubmit} className="flex flex-col gap-1">
            <label htmlFor={inputId} className="text-xs font-medium text-gray-700 dark:text-gray-300">
              {t("records.wrap.label")}
            </label>
            <div className="flex items-center gap-1.5">
              <input
                id={inputId}
                type="text"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder={t("records.wrap.placeholder")}
                title={t("records.wrap.hint", HINT_EXAMPLE)}
                className="w-full rounded-lg border-0 bg-gray-100 px-2.5 py-1.5 font-mono text-sm text-gray-900 placeholder:font-sans placeholder:text-gray-400 focus:ring-1 focus:ring-gray-400 dark:bg-gray-700 dark:text-gray-100"
              />
              {value !== undefined && (
                <button
                  type="button"
                  aria-label={t("records.wrap.clear")}
                  className="shrink-0 rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-700 dark:hover:text-white"
                  onClick={() => onChange(undefined)}
                >
                  <HiX aria-hidden className="h-4 w-4" />
                </button>
              )}
            </div>
            <span className="text-[11px] text-gray-400">{t("records.wrap.apply")}</span>
          </form>

          {suggestions.length > 0 && (
            <div className="mt-2">
              <p className="mb-1 text-xs font-medium text-gray-700 dark:text-gray-300">{t("records.wrap.suggested")}</p>
              <div className="flex flex-wrap gap-1.5">
                {suggestions.map((suggestion) => {
                  const active = value === suggestion.character;
                  return (
                    <button
                      key={suggestion.character}
                      type="button"
                      aria-pressed={active}
                      aria-label={t("records.wrap.use", {
                        character: suggestion.character,
                        count: suggestion.groups,
                      })}
                      className={`${CHIP} ${active ? CHIP_ACTIVE : CHIP_IDLE}`}
                      onClick={() => onChange(active ? undefined : suggestion.character)}
                    >
                      <span
                        className={`rounded px-1.5 font-mono font-semibold ${
                          active ? "bg-white/20" : "bg-white dark:bg-gray-800"
                        }`}
                      >
                        {display(suggestion.character)}
                      </span>
                      <span className="text-xs">{t("records.wrap.groups", { count: suggestion.groups })}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {previewCharacter && sample && (
            <dl
              data-testid="wrap-preview"
              className="mt-2 grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 text-[11px] text-gray-500 dark:text-gray-400"
            >
              <dt>{t("records.wrap.before")}</dt>
              <dd className="break-all font-mono">{sample}</dd>
              <dt>{t("records.wrap.after")}</dt>
              <dd className="break-all font-mono font-semibold text-gray-800 dark:text-gray-200">
                {wrapKey(sample, previewCharacter)}
              </dd>
            </dl>
          )}
        </div>
      )}
    </div>
  );
}
