import { ViewType } from "@/types/ViewType";
import { useI18n } from "@/i18n";

interface Props {
  total: number;
  /** Records left after filtering; when below `total`, reads "<shown> of <total>". */
  shown?: number;
  groups: number;
  groupedBy: ViewType;
}

const PLACEHOLDER = /\{(\w+)\}/;

export function ResultsPaginationStats({ total, shown, groups, groupedBy }: Props) {
  const { t } = useI18n();
  const filtered = shown !== undefined && shown !== total;
  const values: Record<string, number | undefined> = { shown, total, groups };

  // The numbers stay as placeholders so each one gets its own cell, wherever
  // the language puts it in the sentence.
  const message =
    groupedBy === ViewType.Table
      ? t(filtered ? "records.stats.filteredRecords" : "records.stats.records", { count: total })
      : t(filtered ? "records.stats.filteredGrouped" : "records.stats.grouped", { count: groups });

  return (
    <div>
      <table className="text-gray-400 dark:text-gray-600 text-sm">
        <tbody>
          <tr className="flex gap-2">
            {message.split(PLACEHOLDER).map((part, index) => {
              // `split` with one capture group alternates text and placeholder names.
              if (index % 2 === 1) {
                return (
                  <td key={index} className="text-gray-600 dark:text-gray-400 font-bold">
                    {values[part]}
                  </td>
                );
              }
              const text = part.trim();
              return text ? <td key={index}>{text}</td> : null;
            })}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
