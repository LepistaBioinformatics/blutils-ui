import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CodeBlock } from "./CodeBlock";

describe("CodeBlock", () => {
  test("renders a plain string and copies it", () => {
    render(<CodeBlock code={"blu check linux"} copyLabel="Copy command: Check the host" />);
    expect(screen.getByText("blu check linux")).toBeInTheDocument();

    userEvent.click(screen.getByRole("button", { name: "Copy command: Check the host" }));
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith("blu check linux");
  });

  test("renders segments in order, marking only the highlighted ones, and copies the joined text", () => {
    const { container } = render(
      <CodeBlock
        code={[{ text: "blu -o " }, { text: "/data", highlight: true }, { text: " --force" }]}
        copyLabel="Copy"
      />
    );
    expect(container.querySelector("code")).toHaveTextContent("blu -o /data --force");

    const marked = container.querySelectorAll("code span");
    expect(marked).toHaveLength(1);
    expect(marked[0]).toHaveTextContent("/data");

    userEvent.click(screen.getByRole("button", { name: "Copy" }));
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith("blu -o /data --force");
  });

  test("keeps line breaks of a multi-line command", () => {
    const { container } = render(<CodeBlock code={"a \\\n    b"} copyLabel="Copy" />);
    expect(container.querySelector("code")?.textContent).toBe("a \\\n    b");
  });
});
