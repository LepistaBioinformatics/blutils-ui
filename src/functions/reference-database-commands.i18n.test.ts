import { Locale, Translate, translate } from "@/i18n";
import { buildCliCommands } from "./reference-database-commands";

const database = { id: "ncbi-16s", blastDatabaseName: "16S_ribosomal_RNA", taxon: "bacteria" as const };
const translator =
  (locale: Locale): Translate =>
  (key, params) =>
    translate(locale, key, params);

describe("buildCliCommands with a translator", () => {
  test("without one the steps read in English", () => {
    expect(buildCliCommands(database, "./blutils-db").map((step) => step.title)).toEqual([
      "Install the CLI",
      "Check the host",
      "Download and build the database",
      "Classify your sequences",
    ]);
  });

  test("titles and descriptions follow the language", () => {
    const steps = buildCliCommands(database, "./blutils-db", translator("pt-BR"));

    expect(steps.map((step) => step.title)).toEqual([
      "Instale a CLI",
      "Verifique o ambiente",
      "Baixe e monte o banco de dados",
      "Classifique suas sequências",
    ]);
    expect(steps[0].description).toBe("Instala o binário blu com o Cargo, o gerenciador de pacotes do Rust.");
    expect(steps[3].description).toBe(
      "query.fna é o seu arquivo FASTA. O JSON de resultado pode ser carregado na página Explorar deste visualizador."
    );
  });

  test.each<Locale>(["pt-BR", "es", "zh-CN"])("the commands are the same in %s as in English", (locale) => {
    const english = buildCliCommands(database, "/data/refs").map((step) => step.command);
    expect(buildCliCommands(database, "/data/refs", translator(locale)).map((step) => step.command)).toEqual(
      english
    );
  });

  test("es and zh-CN translate the step titles", () => {
    expect(buildCliCommands(database, "", translator("es"))[2].title).toBe("Descarga y construye la base de datos");
    expect(buildCliCommands(database, "", translator("zh-CN"))[3].title).toBe("对序列进行分类");
  });
});
