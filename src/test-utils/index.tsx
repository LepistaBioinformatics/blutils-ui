import { ReactElement } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { ConsensusBean, Result, Taxon } from "@/types/BlutilsResult";


export function renderWithRouter(ui: ReactElement, { route = "/" } = {}) {
  return render(<MemoryRouter initialEntries={[route]} useTransitions={false}>{ui}</MemoryRouter>);
}

export function makeBean(overrides: Partial<ConsensusBean> = {}): ConsensusBean {
  return {
    rank: "genus",
    identifier: "bacillus",
    occurrences: 1,
    taxonomy: "d__bacteria;g__bacillus",
    accessions: ["NR000001.1"],
    ...overrides,
  };
}

export function makeTaxon(overrides: Partial<Taxon> = {}): Taxon {
  return {
    reachedRank: "genus",
    maxAllowedRank: undefined,
    identifier: "bacillus",
    percIdentity: 99.356,
    bitScore: 845,
    taxonomy: "d__bacteria;g__bacillus",
    mutated: false,
    singleMatch: false,
    consensusBeans: [makeBean()],
    ...overrides,
  };
}

export function makeResult(overrides: Partial<Result> = {}): Result {
  return { query: "query-1", taxon: makeTaxon(), ...overrides };
}

/**
 * The wrap character control starts closed. Opens every copy on screen (the
 * subject view renders two) so its options can be reached.
 */
export function openWrapControls() {
  screen
    .queryAllByTestId("wrap-toggle")
    .filter((toggle) => toggle.getAttribute("aria-expanded") === "false")
    .forEach((toggle) => userEvent.click(toggle));
}

