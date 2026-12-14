export const results = {
  views: { label: "View", table: "Table", byTaxonomy: "By taxonomy", bySubject: "By subject" },
  // Rendered with CSS `capitalize`.
  display: { label: "Display", list: "list", charts: "charts" },
  reset: { label: "Reset", title: "Close this result and load another file" },
  empty: "No records match the filter.",
  // Name of the group of records without a proposed taxon.
  unidentified: "Unidentified",
  list: { records: "Records", groupRecords: "Group records" },
  loader: {
    title: "Open your results",
    description: "Load the {file} your Blutils run produced to explore the taxonomic consensus.",
    choose: "Choose your result file",
    chooseHint: "{file} from your run",
    changeHint: "Click to choose a different file",
    submit: "View results",
    sample: {
      prompt: "New to Blutils? {action} {note}",
      action: "Load a sample dataset",
      note: "(ZymoBIOMICS mock, ITS, relaxed)",
    },
    errors: {
      invalidFile: "That file isn't a valid Blutils result. Make sure it's the {file} your run produced.",
      sample: "Couldn't load the sample dataset. Please try again.",
      url: "Couldn't load the result file. Check the URL and try again.",
    },
  },
  modal: {
    noMatch: "No significant match",
    sections: {
      proposedTaxon: "Proposed taxon",
      composition: "Composition",
      taxonomy: "Taxonomy",
      details: "Details",
      rule: "Rule",
      beans: { other: "Consensus beans ({count})" },
    },
    mostProbable: "Most probable: {taxon}",
    details: {
      run: "Run",
      reachedRank: "Reached rank",
      maxAllowedRank: "Max allowed rank",
      singleMatch: "Single match",
      mutated: "Mutated",
      yes: "Yes",
      no: "No",
    },
    accessions: "Accessions",
  },
};
