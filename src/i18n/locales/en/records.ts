export const records = {
  columns: {
    query: "Query",
    taxonomy: "Taxonomy",
    taxon: "Proposed taxon",
    rule: "Rule",
    composition: "Composition",
  },
  sort: {
    by: {
      query: "Sort by Query",
      taxonomy: "Sort by Taxonomy",
      taxon: "Sort by Proposed taxon",
    },
    status: {
      query: "Sorted by Query, {order}",
      taxonomy: "Sorted by Taxonomy, {order}",
      taxon: "Sorted by Proposed taxon, {order}",
    },
    reset: "Original order",
  },
  item: { noMatch: "No significant match" },
  composition: {
    bits: "bits",
    label: "Composition: {beans}",
    empty: "Composition: no consensus beans",
    more: { other: "{count} more" },
  },
  // The numbers are rendered in their own table cells, in the order the message puts them.
  stats: {
    records: { other: "{total} records" },
    filteredRecords: { other: "{shown} of {total} records" },
    grouped: { other: "{total} in {groups} groups" },
    filteredGrouped: { other: "{shown} of {total} in {groups} groups" },
  },
  pager: {
    label: "Groups",
    count: { other: "{count} groups" },
    previous: "Previous group",
    next: "Next group",
  },
  wrap: {
    notice: { one: "{count} suggestion", other: "{count} suggestions" },
    title: "Group by prefix",
    description: "Split each query at a character and group the records by the part before it.",
    label: "Wrap character",
    placeholder: "Type a character",
    hint: 'Groups queries by the text before this character, e.g. "{character}" groups {query} under {subject} (press Enter)',
    clear: "Clear wrap character",
    apply: "Press Enter to apply",
    suggested: "Suggested",
    space: "space",
    use: { other: 'Use "{character}" as wrap character ({count} groups)' },
    groups: { other: "{count} groups" },
    before: "Before",
    after: "After",
  },
  tree: {
    title: "Taxonomy tree",
    help: "Expand the lineages with the arrows; click a name to show only the records under it.",
    empty: "No taxonomy in this result.",
    expand: "Expand {name}",
    collapse: "Collapse {name}",
    filterBy: "Filter by {path}",
  },
  // One entry per `BeanSelectionRules.RuleKind`; `RULE_INFO` is this object.
  rules: {
    unanimous: {
      label: "Unanimous",
      summary: "Only one consensus bean",
      explanation:
        "Every reference hit that reached the consensus agrees on a single taxon, so that taxon is proposed directly.",
    },
    majority: {
      label: "Majority",
      summary: "Twice the occurrences of the second most frequent taxon",
      explanation:
        "Several taxa compete. The most frequent one is proposed because it has at least twice the occurrences of the runner-up.",
    },
    ambiguous: {
      label: "Ambiguous",
      summary: "No taxon reaches twice the occurrences of the runner-up",
      explanation:
        "Several taxa compete and none has at least twice the occurrences of the runner-up, so no more specific taxon is proposed than the consensus one.",
    },
    unresolved: {
      label: "Unresolved",
      summary: "No consensus beans",
      explanation:
        "The record has no consensus beans (no significant match, or the engine reported none), so no taxon can be proposed from them.",
    },
  },
  ruleBadge: {
    label: "Rule: {rule}. Show how rules work",
    modalTitle: "How the proposed taxon is chosen",
    intro:
      "Each record keeps the consensus beans (candidate taxa and how many reference hits support each). The rule tells how the most probable taxon was picked among them.",
  },
  filter: {
    label: "Filter records",
    placeholder: "Filter records… e.g. {example}",
    placeholderMore: "Add a filter…",
    clear: "Clear filters",
    remove: "Remove filter {filter}",
    insert: "Insert {prefix}",
    prefixes: {
      query: "Query",
      taxonomy: "Taxonomy",
      rank: "Rank",
      rule: "Rule",
      identity: "Identity",
      bitScore: "Bit score",
    },
    suggestions: {
      q: "Query suggestions",
      t: "Taxonomy suggestions",
      rank: "Rank suggestions",
      rule: "Rule suggestions",
    },
    matched: "Matched",
    unmatched: "Unmatched",
    taxonomyTree: "Taxonomy tree",
    chip: {
      q: "Query: {value}",
      t: "Taxonomy: {value}",
      rank: "Rank: {value}",
      rule: "Rule: {value}",
      id: "Identity {op} {value}%",
      bits: "Bit score {op} {value}",
      matched: "Matched only",
      unmatched: "Unmatched only",
    },
  },
};
