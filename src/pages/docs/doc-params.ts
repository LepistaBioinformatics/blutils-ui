// Interactive commands in the book.
//
// A Markdown page declares the values a reader may want to change with HTML
// comments, which GitHub does not render:
//
//   <!-- blutils:param label="Database directory" default="blutils_db" -->
//
// and opts a fenced block in with the word `interactive` after the language:
//
//   ```bash interactive
//   blu build-db download ncbi-16s -o blutils_db
//   ```
//
// The viewer shows one input per parameter and replaces every occurrence of a
// default inside the opted-in blocks with what the reader typed. The Markdown
// keeps its real, runnable defaults, so it reads the same on GitHub. Defaults
// must therefore be distinctive strings (a path, an accession), not a word or
// a number that also appears elsewhere in those blocks.

export interface DocParam {
  label: string;
  default: string;
}

/** What the reader typed, keyed by the parameter default. */
export type DocParamValues = Record<string, string>;

export interface CommandSegment {
  text: string;
  /** True when the text is a parameter value rather than fixed command text. */
  param: boolean;
}

const DECLARATION = /<!--\s*blutils:param\s+label="([^"]+)"\s+default="([^"]+)"\s*-->[ \t]*\n?/g;

/** The parameters a page declares, in order, one per default. */
export function parseDocParams(markdown: string): DocParam[] {
  const params: DocParam[] = [];
  for (const [, label, value] of Array.from(markdown.matchAll(DECLARATION))) {
    if (!params.some((param) => param.default === value)) {
      params.push({ label, default: value });
    }
  }
  return params;
}

/** The page without its declarations: react-markdown would print them as text. */
export function stripDocParams(markdown: string): string {
  return markdown.replace(DECLARATION, "");
}

/** Whether a fenced block's info string (after the language) opts in. */
export function isInteractive(meta?: string | null): boolean {
  return !!meta && meta.split(/\s+/).includes("interactive");
}

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Split a command into fixed text and parameter values. An empty input falls
 * back to the default. Longer defaults win, and the text is scanned once, so a
 * typed value is never replaced again.
 */
export function applyDocParams(
  text: string,
  params: DocParam[],
  values: DocParamValues
): CommandSegment[] {
  if (params.length === 0) return [{ text, param: false }];

  const defaults = params.map((param) => param.default).sort((a, b) => b.length - a.length);
  const pattern = new RegExp(defaults.map(escapeRegExp).join("|"), "g");

  const segments: CommandSegment[] = [];
  let last = 0;
  for (const match of Array.from(text.matchAll(pattern))) {
    const index = match.index as number;
    if (index > last) segments.push({ text: text.slice(last, index), param: false });
    segments.push({ text: values[match[0]]?.trim() || match[0], param: true });
    last = index + match[0].length;
  }
  if (last < text.length) segments.push({ text: text.slice(last), param: false });
  return segments;
}
