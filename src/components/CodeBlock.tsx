import { CopyButton } from "./CopyButton";

export interface CodeSegment {
  text: string;
  /** Marks a value the reader chose, shown in the accent color. */
  highlight?: boolean;
}

/**
 * The one code block of the viewer: a neutral field with the code and a copy
 * button. Used for the commands of the Databases page and for every fenced
 * block of the documentation.
 */
export function CodeBlock({
  code,
  copyLabel,
  className = "",
}: {
  code: string | CodeSegment[];
  /** Accessible name of the copy button. */
  copyLabel: string;
  className?: string;
}) {
  const segments = typeof code === "string" ? [{ text: code }] : code;
  const text = segments.map((segment) => segment.text).join("");

  return (
    <div className={`flex items-start gap-2 rounded-lg bg-gray-100 p-3 dark:bg-gray-700 ${className}`}>
      <pre className="min-w-0 grow overflow-x-auto whitespace-pre font-mono text-sm text-gray-900 dark:text-gray-100">
        <code>
          {segments.map((segment, index) =>
            segment.highlight ? (
              <span key={index} className="font-semibold text-brand-600 dark:text-brand-300">
                {segment.text}
              </span>
            ) : (
              segment.text
            )
          )}
        </code>
      </pre>
      <CopyButton text={text} label={copyLabel} />
    </div>
  );
}
