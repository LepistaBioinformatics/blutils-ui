import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes, useLocation } from "react-router-dom";
import { renderWithRouter } from "@/test-utils";
import catalog from "@/constants/reference-databases.json";
import { Databases } from ".";

const METADATA_16S = {
  dbname: "16S_ribosomal_RNA",
  description: "16S ribosomal RNA (Bacteria and Archaea type strains)",
  "number-of-letters": 40064577,
  "number-of-sequences": 27657,
  "last-updated": "2026-12-10T00:00:00",
  "bytes-total": 18424015,
  "bytes-total-compressed": 72941745,
};

const URL_16S = "https://ftp.ncbi.nlm.nih.gov/blast/db/16S_ribosomal_RNA-nucl-metadata.json";
const URL_ITS_FUNGI = "https://ftp.ncbi.nlm.nih.gov/blast/db/ITS_RefSeq_Fungi-nucl-metadata.json";

const COMMANDS_HEADING = "Run it in the CLI";
const LOADING = /Loading live figures/;
const FAILURE = /Live figures could not be loaded/;

function jsonResponse(body: unknown, init: { ok?: boolean; status?: number } = {}) {
  return {
    ok: init.ok ?? true,
    status: init.status ?? 200,
    json: () => Promise.resolve(body),
  } as unknown as Response;
}

// Shows the current query string so URL updates can be asserted.
function LocationProbe() {
  const { search } = useLocation();
  return <output data-testid="search">{search}</output>;
}

function renderDatabases(route = "/databases") {
  return renderWithRouter(
    <Routes>
      <Route
        path="/databases"
        element={
          <>
            <Databases />
            <LocationProbe />
          </>
        }
      />
    </Routes>,
    { route }
  );
}

function listedIds() {
  const list = screen.queryByRole("list", { name: "Databases" });
  if (!list) return [];
  return within(list)
    .getAllByRole("button")
    .map((button) => catalog.databases.find((database) => button.textContent!.endsWith(database.id))!.id);
}

function entry(id: string) {
  return within(screen.getByRole("list", { name: "Databases" })).getByRole("button", {
    name: new RegExp(`${id}$`),
  });
}

function details() {
  return screen.getByRole("region", { name: "Database details" });
}

function commands() {
  return screen.getByRole("region", { name: COMMANDS_HEADING });
}

let fetchSpy: jest.SpyInstance;

beforeEach(() => {
  fetchSpy = jest.spyOn(global, "fetch").mockImplementation(() => Promise.resolve(jsonResponse(METADATA_16S)));
});

describe("Databases page — catalog list", () => {
  test("lists every catalog entry with marker, group, description and id", () => {
    renderDatabases();

    expect(screen.getByRole("heading", { level: 1, name: "Reference databases" })).toBeInTheDocument();
    expect(listedIds()).toEqual(catalog.databases.map((database) => database.id));

    const first = entry("ncbi-16s");
    expect(first).toHaveTextContent("16S");
    expect(first).toHaveTextContent("Bacteria and Archaea");
    expect(first).toHaveTextContent("16S ribosomal RNA from Bacteria and Archaea type strains");
  });

  test("without a selection there are no details, no commands and no request", () => {
    renderDatabases();

    expect(screen.getByText(/Select a database/)).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Database details" })).not.toBeInTheDocument();
    expect(screen.queryByText(COMMANDS_HEADING)).not.toBeInTheDocument();
    expect(screen.queryByText(/cargo install/)).not.toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});

describe("Databases page — filtering", () => {
  test("the text filter matches id, marker, group and description, case-insensitive", () => {
    renderDatabases();
    const filter = screen.getByRole("searchbox", { name: "Filter databases" });

    userEvent.type(filter, "FUNGI");
    expect(listedIds()).toEqual(["ncbi-its-fungi", "ncbi-18s-fungi", "ncbi-28s-fungi"]);

    userEvent.clear(filter);
    userEvent.type(filter, "ncbi-ssu");
    expect(listedIds()).toEqual(["ncbi-ssu-eukaryotes"]);

    userEvent.clear(filter);
    userEvent.type(filter, "type strains");
    expect(listedIds()).toEqual(["ncbi-16s"]);

    userEvent.clear(filter);
    userEvent.type(filter, "lsu");
    expect(listedIds()).toEqual(["ncbi-lsu-prokaryotes", "ncbi-28s-fungi", "ncbi-lsu-eukaryotes"]);

    userEvent.clear(filter);
    expect(listedIds()).toHaveLength(catalog.databases.length);
  });

  test("the marker chips are the distinct markers of the catalog plus 'All'", () => {
    renderDatabases();
    const chips = within(screen.getByRole("group", { name: "Filter by marker" })).getAllByRole("button");

    expect(chips.map((chip) => chip.textContent)).toEqual(["All", "16S", "LSU", "ITS", "18S", "28S", "SSU"]);
    expect(chips[0]).toHaveAttribute("aria-pressed", "true");
  });

  test("picking a marker chip narrows the list; 'All' restores it", () => {
    renderDatabases();
    const group = within(screen.getByRole("group", { name: "Filter by marker" }));

    userEvent.click(group.getByRole("button", { name: "ITS" }));
    expect(listedIds()).toEqual(["ncbi-its-fungi", "ncbi-its-eukaryotes"]);
    expect(group.getByRole("button", { name: "ITS" })).toHaveAttribute("aria-pressed", "true");
    expect(group.getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "false");

    userEvent.click(group.getByRole("button", { name: "All" }));
    expect(listedIds()).toHaveLength(catalog.databases.length);
  });

  test("the marker chip and the text filter combine", () => {
    renderDatabases();

    userEvent.click(
      within(screen.getByRole("group", { name: "Filter by marker" })).getByRole("button", { name: "ITS" })
    );
    userEvent.type(screen.getByRole("searchbox", { name: "Filter databases" }), "eukaryotes");

    expect(listedIds()).toEqual(["ncbi-its-eukaryotes"]);
  });

  test("a filter with no match shows the empty state", () => {
    renderDatabases();

    userEvent.type(screen.getByRole("searchbox", { name: "Filter databases" }), "no-such-marker");

    expect(screen.getByText("No database matches this filter.")).toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "Databases" })).not.toBeInTheDocument();
  });
});

describe("Databases page — selection", () => {
  test("clicking an entry selects it, sets ?db= and shows details and commands", async () => {
    renderDatabases();

    userEvent.click(entry("ncbi-16s"));

    expect(screen.getByTestId("search")).toHaveTextContent("?db=ncbi-16s");
    expect(entry("ncbi-16s")).toHaveAttribute("aria-pressed", "true");
    expect(entry("ncbi-its-fungi")).toHaveAttribute("aria-pressed", "false");
    expect(within(details()).getByRole("heading", { name: "ncbi-16s" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: COMMANDS_HEADING })).toBeInTheDocument();
    expect(screen.queryByText(/Select a database/)).not.toBeInTheDocument();

    await within(details()).findByText("27,657");
  });

  test("opening /databases?db=<id> selects that database", async () => {
    renderDatabases("/databases?db=ncbi-its-fungi");

    expect(entry("ncbi-its-fungi")).toHaveAttribute("aria-pressed", "true");
    const panel = within(details());
    expect(panel.getByRole("heading", { name: "ncbi-its-fungi" })).toBeInTheDocument();
    expect(
      panel.getByText("Internal transcribed spacer region (ITS) from Fungi type and reference material")
    ).toBeInTheDocument();
    expect(panel.getByText("NCBI")).toBeInTheDocument();
    expect(panel.getByText("Fungi")).toBeInTheDocument();
    expect(panel.getByText("fungi")).toBeInTheDocument();
    const archive = panel.getByRole("link", { name: /Source archive/ });
    expect(archive).toHaveAttribute("href", "https://ftp.ncbi.nlm.nih.gov/blast/db/ITS_RefSeq_Fungi.tar.gz");
    expect(archive).toHaveAttribute("target", "_blank");
    expect(archive).toHaveAttribute("rel", "noreferrer");

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy).toHaveBeenCalledWith(URL_ITS_FUNGI);
    await waitFor(() => expect(panel.queryByText(LOADING)).not.toBeInTheDocument());
  });

  test("an unknown ?db= selects nothing", () => {
    renderDatabases("/databases?db=silva-138");

    expect(screen.getByText(/Select a database/)).toBeInTheDocument();
    expect(screen.queryByText(COMMANDS_HEADING)).not.toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
    within(screen.getByRole("list", { name: "Databases" }))
      .getAllByRole("button")
      .forEach((button) => expect(button).toHaveAttribute("aria-pressed", "false"));
  });

  test("selecting keeps the other query parameters", async () => {
    renderDatabases("/databases?ref=docs");

    userEvent.click(entry("ncbi-16s"));

    expect(screen.getByTestId("search")).toHaveTextContent("?ref=docs&db=ncbi-16s");
    await within(details()).findByText("27,657");
  });

  test("the selected database stays open when the filter hides it from the list", async () => {
    renderDatabases("/databases?db=ncbi-16s");
    await within(details()).findByText("27,657");

    userEvent.type(screen.getByRole("searchbox", { name: "Filter databases" }), "fungi");

    expect(listedIds()).not.toContain("ncbi-16s");
    expect(within(details()).getByRole("heading", { name: "ncbi-16s" })).toBeInTheDocument();
  });
});

describe("Databases page — live metadata", () => {
  test("shows a placeholder while loading, then sequences, size and last update", async () => {
    let resolve!: (response: Response) => void;
    fetchSpy.mockImplementation(() => new Promise<Response>((r) => (resolve = r)));
    renderDatabases("/databases?db=ncbi-16s");
    const panel = within(details());

    expect(panel.getByText(LOADING)).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledWith(URL_16S);
    // the commands do not wait for the metadata
    expect(within(commands()).getByText("blu check linux")).toBeInTheDocument();

    resolve(jsonResponse(METADATA_16S));

    expect(await panel.findByText("27,657")).toBeInTheDocument();
    expect(panel.getByText("72.9 MB")).toBeInTheDocument();
    expect(panel.getByText("2026-12-10")).toBeInTheDocument();
    expect(panel.queryByText(LOADING)).not.toBeInTheDocument();
    expect(panel.queryByText(FAILURE)).not.toBeInTheDocument();
  });

  test("a metadata file without the figures shows dashes, not an error", async () => {
    fetchSpy.mockImplementation(() => Promise.resolve(jsonResponse({ dbname: "16S_ribosomal_RNA" })));
    renderDatabases("/databases?db=ncbi-16s");
    const panel = within(details());

    await waitFor(() => expect(panel.queryByText(LOADING)).not.toBeInTheDocument());
    expect(panel.getAllByText("—")).toHaveLength(3);
    expect(panel.queryByText(FAILURE)).not.toBeInTheDocument();
  });

  test("a network error shows a short notice and keeps the commands", async () => {
    fetchSpy.mockImplementation(() => Promise.reject(new TypeError("Failed to fetch")));
    renderDatabases("/databases?db=ncbi-16s");
    const panel = within(details());

    expect(await panel.findByText(FAILURE)).toBeInTheDocument();
    expect(panel.queryByText(LOADING)).not.toBeInTheDocument();
    expect(panel.queryByText("Sequences")).not.toBeInTheDocument();
    // static details and the commands are still there
    expect(panel.getByText("bacteria")).toBeInTheDocument();
    expect(within(commands()).getByText("blu build-db download ncbi-16s -o ./blutils-db")).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Databases" })).toBeInTheDocument();
  });

  test("a non-OK status shows the same notice and keeps the commands", async () => {
    fetchSpy.mockImplementation(() => Promise.resolve(jsonResponse({}, { ok: false, status: 404 })));
    renderDatabases("/databases?db=ncbi-16s");

    expect(await within(details()).findByText(FAILURE)).toBeInTheDocument();
    expect(within(commands()).getByText("blu build-db download ncbi-16s -o ./blutils-db")).toBeInTheDocument();
  });

  test("a stale response is ignored after the selection changed", async () => {
    const pending: Record<string, (response: Response) => void> = {};
    fetchSpy.mockImplementation((url) => new Promise<Response>((r) => (pending[String(url)] = r)));
    renderDatabases("/databases?db=ncbi-16s");

    userEvent.click(entry("ncbi-its-fungi"));
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    const panel = within(details());
    expect(panel.getByText(LOADING)).toBeInTheDocument();

    // the first (16S) request answers late: its figures must not show up
    pending[URL_16S](jsonResponse(METADATA_16S));
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(panel.queryByText("27,657")).not.toBeInTheDocument();
    expect(panel.getByText(LOADING)).toBeInTheDocument();

    pending[URL_ITS_FUNGI](jsonResponse({ ...METADATA_16S, "number-of-sequences": 19000 }));
    expect(await panel.findByText("19,000")).toBeInTheDocument();
    expect(panel.queryByText("27,657")).not.toBeInTheDocument();
  });

  test("selecting another database after a failure loads its figures", async () => {
    fetchSpy.mockImplementation((url) =>
      String(url) === URL_16S
        ? Promise.reject(new TypeError("Failed to fetch"))
        : Promise.resolve(jsonResponse(METADATA_16S))
    );
    renderDatabases("/databases?db=ncbi-16s");
    await within(details()).findByText(FAILURE);

    userEvent.click(entry("ncbi-its-fungi"));

    expect(await within(details()).findByText("27,657")).toBeInTheDocument();
    expect(within(details()).queryByText(FAILURE)).not.toBeInTheDocument();
  });
});

describe("Databases page — CLI commands", () => {
  test("shows the four ordered steps for the selected database", async () => {
    renderDatabases("/databases?db=ncbi-16s");
    const section = within(commands());

    expect(section.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent)).toEqual([
      "1. Install the CLI",
      "2. Check the host",
      "3. Download and build the database",
      "4. Classify your sequences",
    ]);
    expect(section.getAllByRole("listitem").map((item) => item.querySelector("code")!.textContent)).toEqual([
      "cargo install blutils-cli",
      "blu check linux",
      "blu build-db download ncbi-16s -o ./blutils-db",
      "blu blastn run-with-consensus query.fna \\\n    -d ./blutils-db/16S_ribosomal_RNA/16S_ribosomal_RNA \\\n    -t ./blutils-db/16S_ribosomal_RNA.blutils.json \\\n    --taxon bacteria \\\n    --strategy cautious \\\n    --blast-out-file blast.out \\\n    --blutils-out-file result",
    ]);
    expect(section.getByText(/Needs curl and tar/)).toBeInTheDocument();
    expect(section.getByText(/Explorer page/)).toBeInTheDocument();

    await within(details()).findByText("27,657");
  });

  test("the commands follow the output directory input", async () => {
    renderDatabases("/databases?db=ncbi-its-fungi");
    const section = within(commands());
    const input = section.getByRole("textbox", { name: "Output directory" });
    expect(input).toHaveValue("./blutils-db");

    userEvent.clear(input);
    // an empty input falls back to the default directory
    expect(section.getByText("blu build-db download ncbi-its-fungi -o ./blutils-db")).toBeInTheDocument();

    userEvent.type(input, "/data/refs/");

    expect(section.getByText("blu build-db download ncbi-its-fungi -o /data/refs")).toBeInTheDocument();
    expect(
      section.getByText(
        "blu blastn run-with-consensus query.fna \\\n    -d /data/refs/ITS_RefSeq_Fungi/ITS_RefSeq_Fungi \\\n    -t /data/refs/ITS_RefSeq_Fungi.blutils.json \\\n    --taxon fungi \\\n    --strategy cautious \\\n    --blast-out-file blast.out \\\n    --blutils-out-file result",
        // the command spans several lines: compare it without collapsing them
        { collapseWhitespace: false }
      )
    ).toBeInTheDocument();

    await waitFor(() => expect(within(details()).queryByText(LOADING)).not.toBeInTheDocument());
  });

  test("the commands follow the selected database and keep the typed directory", async () => {
    renderDatabases("/databases?db=ncbi-16s");
    const input = within(commands()).getByRole("textbox", { name: "Output directory" });
    userEvent.clear(input);
    userEvent.type(input, "refs");

    userEvent.click(entry("ncbi-ssu-eukaryotes"));

    expect(within(commands()).getByText("blu build-db download ncbi-ssu-eukaryotes -o refs")).toBeInTheDocument();
    expect(within(commands()).getByText(/-d refs\/SSU_eukaryote_rRNA\/SSU_eukaryote_rRNA .*--taxon eukaryotes/)).toBeInTheDocument();

    await waitFor(() => expect(within(details()).queryByText(LOADING)).not.toBeInTheDocument());
  });

  test("every step has a copy button that writes its command to the clipboard", async () => {
    renderDatabases("/databases?db=ncbi-16s");
    const section = within(commands());

    expect(section.getAllByRole("button").map((button) => button.getAttribute("aria-label"))).toEqual([
      "Copy command: Install the CLI",
      "Copy command: Check the host",
      "Copy command: Download and build the database",
      "Copy command: Classify your sequences",
    ]);

    const copy = section.getByRole("button", { name: "Copy command: Download and build the database" });
    userEvent.click(copy);

    expect(navigator.clipboard.writeText).toHaveBeenCalledTimes(1);
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith("blu build-db download ncbi-16s -o ./blutils-db");
    expect(copy).toHaveTextContent("Copied");

    await within(details()).findByText("27,657");
  });

  test("the copy button copies the command as edited through the output directory", async () => {
    renderDatabases("/databases?db=ncbi-16s");
    const section = within(commands());
    const input = section.getByRole("textbox", { name: "Output directory" });
    userEvent.clear(input);
    userEvent.type(input, "/srv/db");

    userEvent.click(section.getByRole("button", { name: "Copy command: Classify your sequences" }));

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
      "blu blastn run-with-consensus query.fna \\\n    -d /srv/db/16S_ribosomal_RNA/16S_ribosomal_RNA \\\n    -t /srv/db/16S_ribosomal_RNA.blutils.json \\\n    --taxon bacteria \\\n    --strategy cautious \\\n    --blast-out-file blast.out \\\n    --blutils-out-file result"
    );

    await within(details()).findByText("27,657");
  });
});
