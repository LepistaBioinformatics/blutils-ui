export const charts = {
  panel: {
    label: "Charts",
    chart: "Chart",
    count: "Count",
    rank: "Rank",
    kinds: {
      abundance: "Abundance",
      sunburst: "Lineage",
      confidence: "Confidence",
      composition: "Composition",
      heatmap: "Heatmap",
      summary: "Summary",
    },
    // lowercase: the buttons capitalize them with CSS
    weighting: { records: "records", reads: "reads" },
    weightingHint: {
      records: "One per query",
      reads: "Weight each query by the reads in its name (size_N)",
    },
  },
  // lowercase: the selector capitalizes them with CSS
  ranks: {
    domain: "domain",
    phylum: "phylum",
    class: "class",
    order: "order",
    family: "family",
    genus: "genus",
    species: "species",
  },
  // Placeholder names of aggregated taxa, shown where a taxon name would be.
  taxon: {
    noMatch: "No Match",
    unclassified: {
      domain: "Unclassified Domain",
      phylum: "Unclassified Phylum",
      class: "Unclassified Class",
      order: "Unclassified Order",
      family: "Unclassified Family",
      genus: "Unclassified Genus",
      species: "Unclassified Species",
    },
    rest: "Other",
    otherCount: "Other ({count})",
  },
  // `{n}` is the formatted number; `count` only selects the plural form.
  value: {
    records: { one: "{n} record", other: "{n} records" },
    reads: { other: "{n} reads" },
  },
  legend: "Legend",
  mark: {
    label: "{name}: {value}, {share}",
    share: "{name}: {share}",
    subjectShare: "{subject}: {share} · {value}",
  },
  abundance: {
    label: "Abundance by taxon",
    open: "{name}: {value}, {share}. Open the group",
    openHint: "Click to open the group",
  },
  sunburst: {
    zoomNav: "Sunburst zoom",
    all: "All",
    filterBy: "Filter by {taxon}",
    label: "Lineage sunburst",
    labelOf: "Lineage sunburst of {taxon}",
    zoom: "{name}: {value}, {share}. Zoom in",
  },
  composition: {
    label: "Composition per subject",
    row: "{subject} composition",
    segment: "{taxon}: {share} of {subject}",
  },
  heatmap: {
    label: "Share of each taxon per subject",
    legendMax: "{share} of a subject",
    cell: "{taxon} in {subject}: {share}",
  },
  confidence: {
    label: "Confidence per group",
    legendIdentity: "Identity (quartiles, median, min–max)",
    group: "Group",
    identity: "identity",
    ruleMix: "Rule mix",
    identityLabel: "{group} identity: median {median}%, quartiles {q1}–{q3}%, range {min}–{max}%",
    noMatchedLabel: "{group}: no matched records",
    tooltipMedian: "Median {median}% · IQR {q1}–{q3}%",
    tooltipRange: "Range {min}–{max}% · n={n}",
    noMatched: "No matched records",
  },
  summary: {
    label: "Summary per subject",
    subject: "Subject",
    records: "Records",
    reads: "Reads",
    matched: "Matched",
    meanIdentity: "Mean identity",
    ruleMix: { records: "Rule mix (records)", reads: "Rule mix (reads)" },
  },
};
