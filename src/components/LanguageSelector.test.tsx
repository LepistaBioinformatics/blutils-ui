import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nProvider, LOCALE_STORAGE_KEY } from "@/i18n";
import { LanguageSelector } from "./LanguageSelector";

afterEach(() => window.localStorage.clear());

function renderSelector() {
  return render(
    <I18nProvider initialLocale="en">
      <LanguageSelector />
    </I18nProvider>
  );
}

describe("LanguageSelector", () => {
  test("offers the four languages as compact symbols, named in full for assistive technology", () => {
    renderSelector();
    const select = screen.getByRole("combobox", { name: "Language" });
    expect(select).toHaveValue("en");
    const options = within(select).getAllByRole("option");
    expect(options.map((option) => option.textContent)).toEqual(["EN", "PT", "ES", "中文"]);
    expect(options.map((option) => option.getAttribute("aria-label"))).toEqual([
      "English",
      "Português (Brasil)",
      "Español",
      "简体中文",
    ]);
  });

  test("choosing a language switches the interface and stores the choice", () => {
    renderSelector();
    userEvent.selectOptions(screen.getByRole("combobox", { name: "Language" }), "pt-BR");

    const select = screen.getByRole("combobox", { name: "Idioma" });
    expect(select).toHaveValue("pt-BR");
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("pt-BR");

    userEvent.selectOptions(select, "zh-CN");
    expect(screen.getByRole("combobox", { name: "语言" })).toHaveValue("zh-CN");
  });
});
