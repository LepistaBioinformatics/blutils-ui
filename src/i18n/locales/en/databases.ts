export const databases = {
  title: "Reference databases",
  intro:
    "Marker databases Blutils can download and build for you. Pick one to see what it holds and the commands to use it.",
  catalog: {
    label: "Catalog",
    filter: { label: "Filter databases", byMarker: "Filter by marker", allMarkers: "All" },
    list: "Databases",
    empty: "No database matches this filter.",
  },
  details: {
    label: "Database details",
    placeholder: "Select a database to see its details and the commands to run it in the CLI.",
    provider: "Provider",
    group: "Group",
    suggestedTaxon: "Suggested --taxon",
    sequences: "Sequences",
    compressedSize: "Compressed size",
    lastUpdate: "Last update",
    loading: "Loading live figures…",
    error: "Live figures could not be loaded from the provider. The commands below still work.",
    sourceArchive: "Source archive",
  },
  cli: {
    title: "Run it in the CLI",
    outputDirectory: "Output directory",
    stepHeading: "{number}. {title}",
    copy: "Copy command: {title}",
    steps: {
      install: {
        title: "Install the CLI",
        description: "Installs the blu binary with Cargo, the Rust package manager.",
      },
      check: {
        title: "Check the host",
        description: "NCBI BLAST+ must be installed; this verifies the tools blu depends on.",
      },
      download: {
        title: "Download and build the database",
        description:
          "Downloads the BLAST archive, verifies its MD5 and builds the Blutils taxonomy database. Needs curl and tar, and also fetches the NCBI taxonomy dump (a large download).",
      },
      classify: {
        title: "Classify your sequences",
        description:
          "query.fna is your FASTA file. The result JSON can be loaded in the Explorer page of this viewer.",
      },
    },
  },
};
