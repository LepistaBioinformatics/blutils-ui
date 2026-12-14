import { GroupConfidence, Weighting } from "@/functions/chart-data";
import { BeanSelectionRules } from "@/types/BeanSelectionRules";
import { useChartFormat, useChartTooltip } from "./ChartTooltip";

interface Props {
  groups: GroupConfidence[];
  weighting: Weighting;
  label: (name: string) => string;
}

const RULE_COLOR: Record<BeanSelectionRules.RuleKind, string> = {
  unanimous: "var(--rule-unanimous)",
  majority: "var(--rule-majority)",
  ambiguous: "var(--rule-ambiguous)",
  unresolved: "var(--rule-unresolved)",
};

/** Per group: identity spread (min–max line, quartile box, median) and the rule mix. */
export function ConfidenceChart({ groups, weighting, label }: Props) {
  const { containerRef, bind, node } = useChartTooltip();
  const { t, decimal, value: formatValue, percent } = useChartFormat();
  const finite = groups.filter((g) => g.identity.n > 0);
  const lo = Math.floor(Math.min(...finite.map((g) => g.identity.min), 100) / 5) * 5;
  const hi = 100;
  const x = (value: number) => `${((value - lo) / (hi - lo || 1)) * 100}%`;

  return (
    <div ref={containerRef} className="relative">
      <div className="mb-2 flex flex-wrap items-center gap-4 text-xs text-gray-600 dark:text-gray-400" aria-label={t("charts.legend")}>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-6 rounded-sm bg-gray-400 dark:bg-gray-500" /> {t("charts.confidence.legendIdentity")}
        </span>
        {BeanSelectionRules.RULE_KINDS.map((kind) => (
          <span key={kind} className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: RULE_COLOR[kind] }} />
            {t(`records.rules.${kind}.label`)}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-[12rem_1fr_10rem] items-center gap-x-4 gap-y-1.5 text-sm" role="table" aria-label={t("charts.confidence.label")}>
        <div role="row" className="contents text-xs uppercase tracking-wide text-gray-400">
          <span role="columnheader">{t("charts.confidence.group")}</span>
          <span role="columnheader" className="flex justify-between">
            <span>{lo}%</span>
            <span>{t("charts.confidence.identity")}</span>
            <span>{hi}%</span>
          </span>
          <span role="columnheader">{t("charts.confidence.ruleMix")}</span>
        </div>
        {groups.map((group) => {
          const id = group.identity;
          const total = group.weight || 1;
          const spread = {
            group: label(group.name),
            median: decimal(id.median),
            q1: decimal(id.q1),
            q3: decimal(id.q3),
            min: decimal(id.min),
            max: decimal(id.max),
            n: id.n,
          };
          return (
            <div role="row" key={group.name} className="contents">
              <span role="cell" className="truncate text-gray-700 dark:text-gray-300" title={label(group.name)}>
                {label(group.name)}
              </span>
              <span
                role="cell"
                tabIndex={0}
                aria-label={t(id.n ? "charts.confidence.identityLabel" : "charts.confidence.noMatchedLabel", spread)}
                className="relative h-4 outline-none focus-visible:ring-2 focus-visible:ring-gray-400"
                {...bind(
                  id.n ? (
                    <>
                      <div className="font-semibold">{label(group.name)}</div>
                      <div>{t("charts.confidence.tooltipMedian", spread)}</div>
                      <div>{t("charts.confidence.tooltipRange", spread)}</div>
                    </>
                  ) : (
                    t("charts.confidence.noMatched")
                  )
                )}
              >
                {id.n > 0 && (
                  <>
                    <span className="absolute top-1/2 h-px -translate-y-1/2 bg-gray-400" style={{ left: x(id.min), width: `calc(${x(id.max)} - ${x(id.min)})` }} />
                    <span className="absolute inset-y-0.5 rounded-sm bg-gray-300 dark:bg-gray-600" style={{ left: x(id.q1), width: `max(2px, calc(${x(id.q3)} - ${x(id.q1)}))` }} />
                    <span data-testid="identity-median" className="absolute inset-y-0 w-0.5 bg-gray-900 dark:bg-gray-100" style={{ left: x(id.median) }} />
                  </>
                )}
              </span>
              <span role="cell" className="flex h-3.5 gap-0.5 overflow-hidden rounded">
                {BeanSelectionRules.RULE_KINDS.filter((kind) => group.rules[kind] > 0).map((kind) => (
                  <span
                    key={kind}
                    data-testid="rule-segment"
                    tabIndex={0}
                    aria-label={t("charts.mark.label", {
                      name: t(`records.rules.${kind}.label`),
                      value: formatValue(group.rules[kind], weighting),
                      share: percent(group.rules[kind] / total),
                    })}
                    className="h-full outline-none focus-visible:ring-2 focus-visible:ring-gray-400"
                    style={{ width: `${(group.rules[kind] / total) * 100}%`, background: RULE_COLOR[kind] }}
                    {...bind(
                      <>
                        <div className="font-semibold">{t(`records.rules.${kind}.label`)}</div>
                        <div>
                          {formatValue(group.rules[kind], weighting)} · {percent(group.rules[kind] / total)}
                        </div>
                      </>
                    )}
                  />
                ))}
              </span>
            </div>
          );
        })}
      </div>
      {node}
    </div>
  );
}
