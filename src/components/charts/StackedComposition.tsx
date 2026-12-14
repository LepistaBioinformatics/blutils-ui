import { Composition, taxonLabel, Weighting } from "@/functions/chart-data";
import { SERIES, SERIES_OTHER, useChartFormat, useChartTooltip } from "./ChartTooltip";

interface Props {
  data: Composition;
  weighting: Weighting;
}

/** One 100% bar per subject; the top taxa keep fixed colors, the rest is "Other". */
export function StackedComposition({ data, weighting }: Props) {
  const { containerRef, bind, node } = useChartTooltip();
  const { t, value: formatValue, percent } = useChartFormat();
  const other = t("charts.taxon.rest");
  const legend = [...data.taxa.map((name, i) => ({ name: taxonLabel(name, t), color: SERIES(i) })), { name: other, color: SERIES_OTHER }];

  return (
    <div ref={containerRef} className="relative">
      <ul aria-label={t("charts.legend")} className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-700 dark:text-gray-300">
        {legend.map((entry) => (
          <li key={entry.name} className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: entry.color }} />
            {entry.name}
          </li>
        ))}
      </ul>
      <div role="list" aria-label={t("charts.composition.label")} className="flex flex-col gap-1.5">
        {data.rows.map((row) => {
          const segments = [
            ...row.shares.map((share, i) => ({ name: taxonLabel(data.taxa[i], t), share, color: SERIES(i) })),
            { name: other, share: row.other, color: SERIES_OTHER },
          ].filter((s) => s.share > 0);
          return (
            <div role="listitem" key={row.subject} className="grid grid-cols-[10rem_1fr_7rem] items-center gap-3 text-sm">
              <span className="truncate text-gray-700 dark:text-gray-300" title={row.subject}>
                {row.subject}
              </span>
              <span className="flex h-5 gap-0.5 overflow-hidden rounded" aria-label={t("charts.composition.row", { subject: row.subject })}>
                {segments.map((segment) => (
                  <span
                    key={segment.name}
                    data-testid="composition-stack-segment"
                    tabIndex={0}
                    aria-label={t("charts.composition.segment", { taxon: segment.name, share: percent(segment.share), subject: row.subject })}
                    className="h-full outline-none first:rounded-l last:rounded-r focus-visible:ring-2 focus-visible:ring-gray-400"
                    style={{ width: `${segment.share * 100}%`, background: segment.color }}
                    {...bind(
                      <>
                        <div className="font-semibold">{segment.name}</div>
                        <div>
                          {t("charts.mark.subjectShare", {
                            subject: row.subject,
                            share: percent(segment.share),
                            value: formatValue(Math.round(segment.share * row.total), weighting),
                          })}
                        </div>
                      </>
                    )}
                  />
                ))}
              </span>
              <span className="text-right text-xs tabular-nums text-gray-500 dark:text-gray-400">
                {formatValue(row.total, weighting)}
              </span>
            </div>
          );
        })}
      </div>
      {node}
    </div>
  );
}
