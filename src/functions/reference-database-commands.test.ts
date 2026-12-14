import catalog from "@/constants/reference-databases.json";
import { ReferenceDatabaseCatalog } from "@/types/ReferenceDatabase";
import { buildCliCommands, DEFAULT_OUTPUT_DIR } from "./reference-database-commands";

const { databases } = catalog as ReferenceDatabaseCatalog;
const ncbi16s = databases.find((database) => database.id === "ncbi-16s")!;

describe("buildCliCommands", () => {
  test("returns the four steps in order for ncbi-16s", () => {
    const steps = buildCliCommands(ncbi16s, "./blutils-db");

    expect(steps.map((step) => step.title)).toEqual([
      "Install the CLI",
      "Check the host",
      "Download and build the database",
      "Classify your sequences",
    ]);
    expect(steps.map((step) => step.command)).toEqual([
      "cargo install blutils-cli",
      "blu check linux",
      "blu build-db download ncbi-16s -o ./blutils-db",
      "blu blastn run-with-consensus query.fna \\\n    -d ./blutils-db/16S_ribosomal_RNA/16S_ribosomal_RNA \\\n    -t ./blutils-db/16S_ribosomal_RNA.blutils.json \\\n    --taxon bacteria \\\n    --strategy cautious \\\n    --blast-out-file blast.out \\\n    --blutils-out-file result",
    ]);
  });

  test("the descriptions carry the prerequisites and the next step", () => {
    const [, check, download, classify] = buildCliCommands(ncbi16s, "./blutils-db");

    expect(check.description).toMatch(/NCBI BLAST\+ must be installed/);
    expect(download.description).toMatch(/curl/);
    expect(download.description).toMatch(/tar/);
    expect(download.description).toMatch(/NCBI taxonomy dump/);
    expect(download.description).toMatch(/large download/);
    expect(classify.description).toMatch(/query\.fna is your FASTA/);
    expect(classify.description).toMatch(/Explorer page/);
  });

  test("the paths follow the output directory", () => {
    const [, , download, classify] = buildCliCommands(ncbi16s, "/data/refs");

    expect(download.command).toBe("blu build-db download ncbi-16s -o /data/refs");
    expect(classify.command).toContain("-d /data/refs/16S_ribosomal_RNA/16S_ribosomal_RNA ");
    expect(classify.command).toContain("-t /data/refs/16S_ribosomal_RNA.blutils.json ");
  });

  test.each(["/data/refs/", "/data/refs//", "  /data/refs/  "])("strips the trailing slash of %j", (outputDir) => {
    const [, , download, classify] = buildCliCommands(ncbi16s, outputDir);

    expect(download.command).toBe("blu build-db download ncbi-16s -o /data/refs");
    expect(classify.command).toContain("-d /data/refs/16S_ribosomal_RNA/16S_ribosomal_RNA ");
  });

  test.each(["", "   "])("an empty output directory (%j) falls back to the default", (outputDir) => {
    expect(buildCliCommands(ncbi16s, outputDir)).toEqual(buildCliCommands(ncbi16s, DEFAULT_OUTPUT_DIR));
    expect(DEFAULT_OUTPUT_DIR).toBe("./blutils-db");
  });

  test("the filesystem root stays the root", () => {
    const [, , download, classify] = buildCliCommands(ncbi16s, "/");

    expect(download.command).toBe("blu build-db download ncbi-16s -o /");
    expect(classify.command).toContain("-d /16S_ribosomal_RNA/16S_ribosomal_RNA ");
  });

  test("uses the id, BLAST database name and taxon of the entry", () => {
    const fungi = databases.find((database) => database.id === "ncbi-its-fungi")!;
    const [, , download, classify] = buildCliCommands(fungi, "out");

    expect(download.command).toBe("blu build-db download ncbi-its-fungi -o out");
    expect(classify.command).toBe(
      "blu blastn run-with-consensus query.fna \\\n    -d out/ITS_RefSeq_Fungi/ITS_RefSeq_Fungi \\\n    -t out/ITS_RefSeq_Fungi.blutils.json \\\n    --taxon fungi \\\n    --strategy cautious \\\n    --blast-out-file blast.out \\\n    --blutils-out-file result"
    );
  });
});

describe("reference database catalog", () => {
  test("has a version, a taxonomy source and at least one database", () => {
    expect(typeof catalog.version).toBe("number");
    expect(catalog.taxonomy.name).toBeTruthy();
    expect(databases.length).toBeGreaterThan(0);
  });

  test("ids are unique, lowercase and provider-prefixed", () => {
    const ids = databases.map((database) => database.id);

    expect(new Set(ids).size).toBe(ids.length);
    databases.forEach((database) => {
      expect(database.id).toBe(database.id.toLowerCase());
      expect(database.id.startsWith(`${database.provider}-`)).toBe(true);
    });
  });

  test("every taxon is a value accepted by --taxon", () => {
    databases.forEach((database) => {
      expect(["bacteria", "fungi", "eukaryotes"]).toContain(database.taxon);
    });
  });

  test("every URL is https", () => {
    const urls = [
      catalog.taxonomy.archiveUrl,
      catalog.taxonomy.md5Url,
      ...databases.flatMap((database) => [database.archiveUrl, database.md5Url, database.metadataUrl]),
    ];

    urls.forEach((url) => expect(url).toMatch(/^https:\/\//));
  });

  test("every entry has the text fields the page renders", () => {
    databases.forEach((database) => {
      expect(database.marker).toBeTruthy();
      expect(database.group).toBeTruthy();
      expect(database.description).toBeTruthy();
      expect(database.blastDatabaseName).toBeTruthy();
    });
  });
});
