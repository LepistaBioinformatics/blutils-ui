import { AbundanceItem, isOtherItem, taxonLabel, Weighting } from "@/functions/chart-data";
import { useChartFormat, useChartTooltip } from "./ChartTooltip";

interface Props {
  items: AbundanceItem[];
  weighting: Weighting;
  /** Called with the taxon name; rows only act as buttons when it returns true for `canOpen`. */
  onOpen?: (name: string) => void;
  canOpen?: (name: string) => boolean;
}

/** One horizontal bar per taxon (single series: magnitude only), largest first. */
export function AbundanceBars({ items, weighting, onOpen, canOpen }: Props) {
  const { containerRef, bind, node } = useChartTooltip();
  const { t, number, value: formatValue, percent } = useChartFormat();
  const max = Math.max(...items.map((item) => item.value), 1);

  return (
    <div ref={containerRef} className="relative" role="list" aria-label={t("charts.abundance.label")}>
      {items.map((item) => {
        const isOther = isOtherItem(item.name);
        const name = taxonLabel(item.name, t);
        const openable = !isOther && !!onOpen && (canOpen?.(item.name) ?? true);
        const params = { name, value: formatValue(item.value, weighting), share: percent(item.share) };
        const content = (
          <>
            <span className="w-48 shrink-0 truncate text-right text-sm text-gray-700 dark:text-gray-300" title={name}>
              {name}
            </span>
            <span className="relative h-3.5 flex-1">
              <span
                data-testid="abundance-bar"
                className="absolute inset-y-0 left-0 rounded-r"
                style={{
                  width: `${(item.value / max) * 100}%`,
                  background: isOther ? "var(--series-other)" : "var(--series-1)",
                }}
              />
            </span>
            <span className="w-28 shrink-0 text-right text-xs tabular-nums text-gray-600 dark:text-gray-400">
              {number(item.value)} · {percent(item.share)}
            </span>
          </>
        );
        const tooltip = bind(
          <>
            <div className="font-semibold">{name}</div>
            <div>
              {formatValue(item.value, weighting)} · {percent(item.share)}
            </div>
            {openable && <div className="opacity-75">{t("charts.abundance.openHint")}</div>}
          </>
        );
        return (
          <div role="listitem" key={item.name}>
            {openable ? (
              <button
                type="button"
                aria-label={t("charts.abundance.open", params)}
                onClick={() => onOpen!(item.name)}
                className="flex w-full items-center gap-3 rounded-md px-1 py-1 hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 dark:hover:bg-gray-800"
                {...tooltip}
              >
                {content}
              </button>
            ) : (
              <div aria-label={t("charts.mark.label", params)} className="flex items-center gap-3 px-1 py-1" tabIndex={0} {...tooltip}>
                {content}
              </div>
            )}
          </div>
        );
      })}
      {node}
    </div>
  );
}
