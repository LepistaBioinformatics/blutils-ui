import type { MessageKey } from "@/i18n";

// The Blutils documentation lives as Markdown in the public engine repo
// (LepistaBioinformatics/blutils) under docs/book. It is fetched at runtime and
// rendered with react-markdown, so the viewer always reflects the published
// docs. Pin DOCS_REPO_REF to a tag instead of "main" to freeze a version.
export const DOCS_REPO_REF = "main";

// REACT_APP_DOCS_BASE points the viewer at another copy of docs/book (with a
// trailing slash), e.g. a local server, to preview unpublished docs.
export const DOCS_RAW_BASE =
  process.env.REACT_APP_DOCS_BASE ||
  `https://raw.githubusercontent.com/LepistaBioinformatics/blutils/${DOCS_REPO_REF}/docs/book/`;

export interface DocPage {
  /** URL segment under /docs */
  slug: string;
  /** Markdown file name in docs/book */
  file: string;
  /** English label; the sidebar shows its translation (DOC_TITLE_KEYS) */
  title: string;
}

// Ordered table of contents — mirrors the numbered files in docs/book.
export const DOC_PAGES: DocPage[] = [
  { slug: "overview", file: "README.md", title: "Overview" },
  {
    slug: "create-database",
    file: "01_create_blutils_database.md",
    title: "Create the database",
  },
  {
    slug: "run-blast",
    file: "02_run_blast_and_generate_consensus_identities.md",
    title: "Run BLAST & consensus",
  },
  {
    slug: "online-viewer",
    file: "03_blutils_online_viewer.md",
    title: "Online viewer",
  },
];

/** The message that translates each page's sidebar label, by slug. */
export const DOC_TITLE_KEYS: Record<string, MessageKey> = {
  overview: "docs.chapters.overview",
  "create-database": "docs.chapters.createDatabase",
  "run-blast": "docs.chapters.runBlast",
  "online-viewer": "docs.chapters.onlineViewer",
};

export const DEFAULT_DOC_SLUG = DOC_PAGES[0].slug;

const FILE_TO_SLUG: Record<string, string> = Object.fromEntries(
  DOC_PAGES.map((page) => [page.file, page.slug])
);

export function getDocPage(slug?: string): DocPage | undefined {
  return DOC_PAGES.find((page) => page.slug === (slug ?? DEFAULT_DOC_SLUG));
}

/**
 * The folder of docs/book that holds the chapters of a locale, with a trailing
 * slash: the root for English, a sub-folder named after the locale otherwise.
 */
export function docDir(locale: string): string {
  return locale === "en" ? "" : `${locale}/`;
}

/**
 * Resolve a relative asset reference (e.g. `./images/x.png`) from a doc against
 * the raw docs base so images load from the public repo. `dir` is the folder
 * of the chapter (see `docDir`): translated chapters reach the shared images
 * with `../images/x.png`.
 */
export function resolveDocAsset(src?: string, dir = ""): string | undefined {
  if (!src) return src;
  if (/^(https?:|data:|mailto:)/i.test(src)) return src;
  const path = (dir + src.replace(/^\.?\//, "")).split("/");
  // collapse `folder/..` pairs; a `..` that would leave docs/book is dropped
  const resolved = path.reduce<string[]>((parts, part) => {
    if (part === "..") parts.pop();
    else if (part !== ".") parts.push(part);
    return parts;
  }, []);
  return DOCS_RAW_BASE + resolved.join("/");
}

/**
 * Map an in-repo Markdown link (e.g. `./02_run_...md`) to the matching docs
 * slug, so internal links navigate within the viewer. Returns undefined for
 * links that are not part of the book.
 */
export function slugForDocLink(href?: string): string | undefined {
  if (!href) return undefined;
  const file = href.replace(/^\.?\//, "").split(/[#?]/)[0];
  return FILE_TO_SLUG[file];
}
