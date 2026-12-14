import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Spinner } from "flowbite-react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { CodeBlock } from "@/components/CodeBlock";
import { useI18n } from "@/i18n";
import {
  applyDocParams,
  DocParamValues,
  isInteractive,
  parseDocParams,
  stripDocParams,
} from "./doc-params";
import {
  DEFAULT_DOC_SLUG,
  DOCS_RAW_BASE,
  DOC_PAGES,
  DOC_TITLE_KEYS,
  docDir,
  getDocPage,
  resolveDocAsset,
  slugForDocLink,
} from "./docs-config";

const HOME = process.env.PUBLIC_URL;
const docPath = (slug: string) => `${HOME}/docs/${slug}`;

const FIELD_CLASS = "bg-gray-100 dark:bg-gray-700";

// The text of a hast node (a fenced block's `code` element).
function hastText(node: any): string {
  if (!node) return "";
  if (node.type === "text") return node.value;
  return (node.children ?? []).map(hastText).join("");
}

// In-book links navigate inside the viewer; external ones open a new tab.
const baseComponents: Components = {
  a: ({ node, href, children, ...props }) => {
    const internalSlug = slugForDocLink(href);
    if (internalSlug) {
      return <Link to={docPath(internalSlug)}>{children}</Link>;
    }
    const isExternal = !!href && /^https?:\/\//i.test(href);
    return (
      <a
        href={href}
        {...(isExternal ? { target: "_blank", rel: "noreferrer" } : {})}
        {...props}
      >
        {children}
      </a>
    );
  },
};

export function Docs() {
  const { t, rich, locale } = useI18n();
  const { page } = useParams<{ page: string }>();
  const slug = page ?? DEFAULT_DOC_SLUG;
  const doc = getDocPage(slug);

  const [content, setContent] = useState<string>("");
  // The folder the shown chapter came from: the locale's, or "" for the
  // English one (also when a translation does not exist yet).
  const [contentDir, setContentDir] = useState<string>("");
  // What the reader typed for the page parameters. Keyed by default value, so
  // a directory typed on one page carries over to the next.
  const [paramValues, setParamValues] = useState<DocParamValues>({});
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading"
  );

  useEffect(() => {
    if (!doc) {
      setStatus("error");
      return;
    }

    let cancelled = false;
    setStatus("loading");

    const load = (dir: string) =>
      fetch(`${DOCS_RAW_BASE}${dir}${doc.file}`).then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.text().then((text) => ({ text, dir }));
      });

    // The chapter in the reader's language, else the English one.
    const localized = docDir(locale);
    (localized ? load(localized).catch(() => load("")) : load(""))
      .then(({ text, dir }) => {
        if (cancelled) return;
        setContent(text);
        setContentDir(dir);
        setStatus("ready");
      })
      .catch(() => {
        if (cancelled) return;
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [doc, locale]);

  const params = useMemo(() => parseDocParams(content), [content]);
  const markdown = useMemo(() => stripDocParams(content), [content]);

  // Every fenced block renders as the viewer's code block. Those marked
  // `interactive` also follow the page parameters.
  const markdownComponents = useMemo<Components>(
    () => ({
      ...baseComponents,
      // Relative images load from the public repo, next to the chapter shown.
      img: ({ node, src, alt, ...props }) => (
        <img src={resolveDocAsset(src as string, contentDir)} alt={alt ?? ""} loading="lazy" {...props} />
      ),
      pre: ({ node }) => {
        const code = (node as any)?.children?.[0];
        const text = hastText(code).replace(/\n$/, "");
        const segments = isInteractive(code?.data?.meta)
          ? applyDocParams(text, params, paramValues).map((segment) => ({
              text: segment.text,
              highlight: segment.param,
            }))
          : [{ text }];
        const firstLine = segments
          .map((segment) => segment.text)
          .join("")
          .split("\n")[0];

        return <CodeBlock code={segments} copyLabel={t("docs.copyCode", { firstLine })} className="not-prose my-6" />;
      },
    }),
    [params, paramValues, t, contentDir]
  );

  // Scroll back to the top whenever the page changes.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [slug]);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10 md:flex-row">
      <aside className="shrink-0 md:w-64">
        <nav className="md:sticky md:top-6">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-300">
            {t("docs.sidebar.heading")}
          </p>
          <ul className="flex flex-col gap-1">
            {DOC_PAGES.map((item) => {
              const active = item.slug === slug;
              return (
                <li key={item.slug}>
                  <Link
                    to={docPath(item.slug)}
                    aria-current={active ? "page" : undefined}
                    className={
                      "block border-l-2 px-3 py-2 text-sm transition-colors " +
                      (active
                        ? "border-brand-500 bg-brand-100 font-medium text-ink dark:bg-brand-900/50 dark:text-gray-100"
                        : "border-transparent text-gray-600 hover:border-gray-300 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800")
                    }
                  >
                    {DOC_TITLE_KEYS[item.slug] ? t(DOC_TITLE_KEYS[item.slug]) : item.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      <article className="min-w-0 grow">
        {status === "loading" && (
          <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
            <Spinner /> {t("docs.loading")}
          </div>
        )}

        {status === "error" && (
          <div className="rounded-lg border border-gray-200 bg-surface p-6 dark:border-gray-700 dark:bg-surface-dark">
            <h2 className="mb-2 text-lg font-semibold">
              {t("docs.error.title")}
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              {rich("docs.error.body", {
                link: (
                  <a
                    href="https://github.com/LepistaBioinformatics/blutils/tree/main/docs/book"
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-brand-600 hover:underline dark:text-brand-400"
                  >
                    GitHub
                  </a>
                ),
              })}
            </p>
          </div>
        )}

        {status === "ready" && contentDir !== docDir(locale) && (
          <p className="mb-4 text-xs text-gray-600 dark:text-gray-400">{t("docs.englishOnly")}</p>
        )}

        {status === "ready" && params.length > 0 && (
          <section
            aria-label={t("docs.params.label")}
            className="mb-8 rounded-lg border border-gray-200 bg-surface p-4 dark:border-gray-700 dark:bg-surface-dark md:sticky md:top-4 md:z-10"
          >
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {t("docs.params.hint")}
            </p>
            <div className="mt-3 flex flex-wrap gap-4">
              {params.map((param) => {
                const id = `doc-param-${param.default}`;
                return (
                  <div key={param.default} className="min-w-[12rem] flex-1">
                    <label
                      htmlFor={id}
                      className="mb-1 block text-xs font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-300"
                    >
                      {param.label}
                    </label>
                    <input
                      id={id}
                      type="text"
                      value={paramValues[param.default] ?? param.default}
                      onChange={(event) =>
                        setParamValues((prev) => ({ ...prev, [param.default]: event.target.value }))
                      }
                      placeholder={param.default}
                      spellCheck={false}
                      className={`w-full rounded-lg border-0 px-3 py-2 font-mono text-sm text-gray-900 placeholder:text-gray-400 focus:ring-1 focus:ring-gray-400 dark:text-gray-100 ${FIELD_CLASS}`}
                    />
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {status === "ready" && (
          <div className="prose prose-slate max-w-none dark:prose-invert prose-a:text-brand-600 prose-a:no-underline hover:prose-a:underline dark:prose-a:text-brand-400 prose-code:before:content-none prose-code:after:content-none prose-img:rounded-lg prose-img:border prose-img:border-gray-200 dark:prose-img:border-gray-700">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={markdownComponents}
            >
              {markdown}
            </ReactMarkdown>
          </div>
        )}
      </article>
    </div>
  );
}
