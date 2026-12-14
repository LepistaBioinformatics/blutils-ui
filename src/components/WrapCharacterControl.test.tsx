import { useState } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { openWrapControls } from "@/test-utils";
import { WrapCharacterControl } from "./WrapCharacterControl";

// Zymo-like read names: "<run>.<read>_size_<n>"
const ZYMO_LIKE = [
  "SRR20752596.1_size_54",
  "SRR20752596.2_size_12",
  "SRR20752596.3_size_7",
  "SRR20752597.1_size_33",
  "SRR20752597.2_size_3",
];

function renderControl(value: string | undefined, queries = ZYMO_LIKE) {
  const onChange = jest.fn();
  const utils = render(<WrapCharacterControl value={value} onChange={onChange} queries={queries} />);
  // these tests are about the options; the closed state has its own tests below
  openWrapControls();
  return { ...utils, onChange };
}

// Owns the value like Results does.
function Stateful({ queries = ZYMO_LIKE }: { queries?: string[] }) {
  const [value, setValue] = useState<string | undefined>(undefined);
  return (
    <>
      <WrapCharacterControl value={value} onChange={setValue} queries={queries} />
      <output data-testid="value">{value === undefined ? "<none>" : value}</output>
    </>
  );
}

function input() {
  return screen.getByLabelText("Wrap character") as HTMLInputElement;
}

function suggestions() {
  return screen
    .queryAllByRole("button", { name: /as wrap character/ })
    .map((b) => b.getAttribute("aria-label"));
}

function current() {
  return screen.getByTestId("value").textContent;
}

describe("WrapCharacterControl", () => {
  test("labels the input 'Wrap' and explains it", () => {
    renderControl(undefined);
    expect(input()).toHaveValue("");
    expect(input()).toHaveAttribute("title", expect.stringContaining("SRR20752596"));
  });

  test("suggests '.' for zymo-like read names, with its group count", () => {
    renderControl(undefined);
    expect(screen.getByText("Suggested")).toBeInTheDocument();
    // "." groups by run (2 groups); "_" keeps every read apart, so it is not offered
    expect(suggestions()).toEqual(['Use "." as wrap character (2 groups)']);
    expect(screen.getByRole("button", { name: /"\."/ })).toHaveTextContent(".2 groups");
  });

  test("explains its purpose and previews the grouping on a real query", () => {
    renderControl(undefined);
    expect(screen.getByText("Group by prefix")).toBeInTheDocument();
    expect(screen.getByLabelText("Wrap character")).toBeInTheDocument();
    // Before a choice, the preview uses the best suggestion.
    const preview = screen.getByTestId("wrap-preview");
    const [before, after] = within(preview).getAllByRole("definition").map((d) => d.textContent);
    expect(within(preview).getAllByRole("term").map((t) => t.textContent)).toEqual(["Before", "After"]);
    expect(before).toMatch(/^SRR\d+\.\d+_size_\d+$/);
    expect(after).toMatch(/^SRR\d+$/);
  });

  test("the preview follows the chosen character", () => {
    renderControl("_");
    const after = within(screen.getByTestId("wrap-preview")).getAllByRole("definition")[1];
    expect(after.textContent).toMatch(/^SRR\d+\.\d+$/);
  });

  test("orders several suggestions by fewest groups", () => {
    renderControl(undefined, ["A_1.x", "A_2.x", "B_1.y", "B_1.z"]);
    expect(suggestions()).toEqual([
      'Use "_" as wrap character (2 groups)',
      'Use "." as wrap character (3 groups)',
    ]);
  });

  test("a space suggestion is labelled 'space'", () => {
    renderControl(undefined, ["A x", "A y", "B z"]);
    expect(screen.getByRole("button", { name: 'Use " " as wrap character (2 groups)' })).toHaveTextContent(
      /^space/
    );
  });

  test("no suggestions without a separator that groups the queries", () => {
    renderControl(undefined, ["single"]);
    expect(screen.queryByText("Suggested")).not.toBeInTheDocument();
    expect(suggestions()).toEqual([]);
  });

  test("clicking a suggestion applies it; clicking it again removes it", () => {
    render(<Stateful />);
    openWrapControls();
    const dot = () => screen.getByRole("button", { name: 'Use "." as wrap character (2 groups)' });
    expect(dot()).toHaveAttribute("aria-pressed", "false");

    userEvent.click(dot());
    expect(current()).toBe(".");
    expect(dot()).toHaveAttribute("aria-pressed", "true");
    expect(input()).toHaveValue(".");

    userEvent.click(dot());
    expect(current()).toBe("<none>");
    expect(dot()).toHaveAttribute("aria-pressed", "false");
    expect(input()).toHaveValue("");
  });

  test("Enter applies a custom character", () => {
    const { onChange } = renderControl(undefined);
    userEvent.type(input(), "_{enter}");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("_");
  });

  test("typing alone does not apply the character", () => {
    const { onChange } = renderControl(undefined);
    userEvent.type(input(), "_");
    expect(onChange).not.toHaveBeenCalled();
  });

  test("Enter on an empty input clears the character", () => {
    const { onChange } = renderControl(".");
    userEvent.clear(input());
    userEvent.type(input(), "{enter}");
    expect(onChange).toHaveBeenCalledWith(undefined);
  });

  test("'Clear wrap character' shows only when a character is set and clears it", () => {
    render(<Stateful />);
    openWrapControls();
    expect(screen.queryByRole("button", { name: "Clear wrap character" })).not.toBeInTheDocument();
    userEvent.type(input(), "_{enter}");
    expect(current()).toBe("_");

    userEvent.click(screen.getByRole("button", { name: "Clear wrap character" }));
    expect(current()).toBe("<none>");
    expect(input()).toHaveValue("");
    expect(screen.queryByRole("button", { name: "Clear wrap character" })).not.toBeInTheDocument();
  });

  test("the input follows the value prop", () => {
    const { rerender, onChange } = renderControl(undefined);
    rerender(<WrapCharacterControl value="." onChange={onChange} queries={ZYMO_LIKE} />);
    expect(input()).toHaveValue(".");
    rerender(<WrapCharacterControl value={undefined} onChange={onChange} queries={ZYMO_LIKE} />);
    expect(input()).toHaveValue("");
  });

  test("two copies get distinct input ids", () => {
    render(
      <>
        <WrapCharacterControl value={undefined} onChange={jest.fn()} queries={ZYMO_LIKE} />
        <WrapCharacterControl value={undefined} onChange={jest.fn()} queries={ZYMO_LIKE} />
      </>
    );
    openWrapControls();
    const [a, b] = screen.getAllByLabelText("Wrap character");
    expect(a.id).not.toBe(b.id);
  });

  describe("closed by default", () => {
    const toggle = () => screen.getByRole("button", { name: /^Group by prefix/ });
    const closed = (value: string | undefined, queries = ZYMO_LIKE) =>
      render(<WrapCharacterControl value={value} onChange={jest.fn()} queries={queries} />);

    test("starts as one closed row, without the options", () => {
      closed(undefined);
      expect(toggle()).toHaveAttribute("aria-expanded", "false");
      expect(screen.queryByLabelText("Wrap character")).not.toBeInTheDocument();
      expect(screen.queryByText("Suggested")).not.toBeInTheDocument();
      expect(screen.queryByTestId("wrap-preview")).not.toBeInTheDocument();
      expect(suggestions()).toEqual([]);
    });

    test("clicking opens the options; clicking again closes them", () => {
      closed(undefined);
      userEvent.click(toggle());
      expect(toggle()).toHaveAttribute("aria-expanded", "true");
      expect(input()).toBeInTheDocument();
      expect(suggestions()).toEqual(['Use "." as wrap character (2 groups)']);
      // the row controls the panel it opened
      expect(document.getElementById(toggle().getAttribute("aria-controls")!)).toContainElement(input());

      userEvent.click(toggle());
      expect(toggle()).toHaveAttribute("aria-expanded", "false");
      expect(screen.queryByLabelText("Wrap character")).not.toBeInTheDocument();
    });

    test("with suggestions and no character, the closed row announces how many there are", () => {
      closed(undefined);
      expect(screen.getByTestId("wrap-notice")).toHaveTextContent("1 suggestion");
      expect(toggle()).toHaveAccessibleName("Group by prefix 1 suggestion");
    });

    test("the notice counts every suggestion", () => {
      // "_" and "." both group these queries
      closed(undefined, ["A_1.x", "A_2.x", "B_1.y", "B_1.z"]);
      expect(screen.getByTestId("wrap-notice")).toHaveTextContent("2 suggestions");
      userEvent.click(toggle());
      expect(suggestions()).toHaveLength(2);
    });

    test("no notice when nothing is suggested", () => {
      closed(undefined, ["alpha", "beta", "gamma"]);
      expect(screen.queryByTestId("wrap-notice")).not.toBeInTheDocument();
      expect(toggle()).toHaveAccessibleName("Group by prefix");
    });

    test("once a character is chosen the closed row shows it instead of the notice", () => {
      closed(".");
      expect(screen.queryByTestId("wrap-notice")).not.toBeInTheDocument();
      expect(toggle()).toHaveAccessibleName("Group by prefix .");
    });

    test("a chosen space is named on the closed row", () => {
      closed(" ", ["a 1", "a 2", "b 1", "b 2"]);
      expect(toggle()).toHaveAccessibleName("Group by prefix space");
    });

    test("choosing a suggestion keeps the options open and replaces the notice", () => {
      render(<Stateful />);
      expect(screen.getByTestId("wrap-notice")).toBeInTheDocument();
      userEvent.click(toggle());
      userEvent.click(screen.getByRole("button", { name: 'Use "." as wrap character (2 groups)' }));
      expect(current()).toBe(".");
      expect(toggle()).toHaveAttribute("aria-expanded", "true");
      expect(screen.queryByTestId("wrap-notice")).not.toBeInTheDocument();
    });
  });
});
