import { useEffect, useState } from "react";
import { MdCheck, MdCopyAll } from "react-icons/md";
import { useI18n } from "@/i18n";

const FEEDBACK_MS = 2000;

/**
 * Always-visible, keyboard-accessible copy button for command blocks.
 * `label` names what is copied (e.g. "Copy command: Install the CLI").
 */
export function CopyButton({ text, label }: { text: string; label: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), FEEDBACK_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => {
        navigator.clipboard.writeText(text);
        setCopied(true);
      }}
      className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium text-gray-600 hover:bg-gray-200 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:text-white"
    >
      {copied ? <MdCheck aria-hidden /> : <MdCopyAll aria-hidden />}
      <span aria-live="polite">{copied ? t("shell.copy.done") : t("shell.copy.idle")}</span>
    </button>
  );
}
