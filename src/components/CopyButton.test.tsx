import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CopyButton } from "./CopyButton";

describe("CopyButton", () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  test("is a button named by its label", () => {
    render(<CopyButton text="blu check linux" label="Copy command: Check the host" />);

    const button = screen.getByRole("button", { name: "Copy command: Check the host" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveTextContent("Copy");
  });

  test("clicking writes the text to the clipboard and shows 'Copied' for a while", () => {
    jest.useFakeTimers();
    render(<CopyButton text="blu check linux" label="Copy command: Check the host" />);
    const button = screen.getByRole("button", { name: "Copy command: Check the host" });

    userEvent.click(button);

    expect(navigator.clipboard.writeText).toHaveBeenCalledTimes(1);
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith("blu check linux");
    expect(button).toHaveTextContent("Copied");

    act(() => {
      jest.advanceTimersByTime(2000);
    });
    expect(button).toHaveTextContent(/^Copy$/);
  });

  test("can be activated from the keyboard", () => {
    render(<CopyButton text="blu check linux" label="Copy command: Check the host" />);

    userEvent.tab();
    expect(screen.getByRole("button", { name: "Copy command: Check the host" })).toHaveFocus();
    userEvent.keyboard("{enter}");

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith("blu check linux");
  });
});
