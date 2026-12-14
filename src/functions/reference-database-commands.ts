import { Translate, translateEnglish } from "@/i18n";
import { ReferenceDatabase } from "@/types/ReferenceDatabase";

export const DEFAULT_OUTPUT_DIR = "./blutils-db";

export interface CliCommand {
  title: string;
  description: string;
  command: string;
}

/**
 * The ordered CLI steps that take a catalog entry to a classified result.
 *
 * The paths follow the output layout of `blu build-db download`:
 * `<DIR>/<blastDatabaseName>/<blastDatabaseName>` is the BLAST database and
 * `<DIR>/<blastDatabaseName>.blutils.json` the Blutils taxonomy database.
 */
export function buildCliCommands(
  database: Pick<ReferenceDatabase, "id" | "blastDatabaseName" | "taxon">,
  outputDir: string,
  t: Translate = translateEnglish
): CliCommand[] {
  const dir = (outputDir.trim() || DEFAULT_OUTPUT_DIR).replace(/\/+$/, "");
  const name = database.blastDatabaseName;

  return [
    {
      title: t("databases.cli.steps.install.title"),
      description: t("databases.cli.steps.install.description"),
      command: "cargo install blutils-cli",
    },
    {
      title: t("databases.cli.steps.check.title"),
      description: t("databases.cli.steps.check.description"),
      command: "blu check linux",
    },
    {
      title: t("databases.cli.steps.download.title"),
      description: t("databases.cli.steps.download.description"),
      command: `blu build-db download ${database.id} -o ${dir || "/"}`,
    },
    {
      title: t("databases.cli.steps.classify.title"),
      description: t("databases.cli.steps.classify.description"),
      // One option per line, joined with the shell line continuation.
      command: [
        "blu blastn run-with-consensus query.fna",
        `-d ${dir}/${name}/${name}`,
        `-t ${dir}/${name}.blutils.json`,
        `--taxon ${database.taxon}`,
        "--strategy cautious",
        "--blast-out-file blast.out",
        "--blutils-out-file result",
      ].join(" \\\n    "),
    },
  ];
}
