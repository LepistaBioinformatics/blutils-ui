// Mirror of the reference database catalog shipped by the engine
// (modules/blutils/core/assets/reference-databases.json, copied byte-for-byte
// to src/constants/reference-databases.json).

export type ReferenceDatabaseProvider = "ncbi";

export type ReferenceDatabaseTaxon = "bacteria" | "fungi" | "eukaryotes";

export interface TaxonomySource {
  provider: ReferenceDatabaseProvider;
  name: string;
  archiveUrl: string;
  md5Url: string;
}

export interface ReferenceDatabase {
  id: string;
  provider: ReferenceDatabaseProvider;
  marker: string;
  group: string;
  description: string;
  blastDatabaseName: string;
  /** Suggested value for `blu blastn run-with-consensus --taxon`. */
  taxon: ReferenceDatabaseTaxon;
  archiveUrl: string;
  md5Url: string;
  metadataUrl: string;
}

export interface ReferenceDatabaseCatalog {
  version: number;
  taxonomy: TaxonomySource;
  databases: ReferenceDatabase[];
}

/**
 * The fields the viewer reads from the provider metadata JSON served at
 * `metadataUrl` (NCBI `<name>-nucl-metadata.json`). Every field is optional:
 * the file is outside our control.
 */
export interface ReferenceDatabaseMetadata {
  dbname?: string;
  description?: string;
  "number-of-letters"?: number;
  "number-of-sequences"?: number;
  "last-updated"?: string;
  "bytes-total"?: number;
  "bytes-total-compressed"?: number;
}
