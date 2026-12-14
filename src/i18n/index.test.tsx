import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  detectLocale,
  I18nProvider,
  LOCALE_STORAGE_KEY,
  LOCALES,
  matchLocale,
  translate,
  translateRich,
  useI18n,
} from ".";
import { en } from "./locales/en";
import { es } from "./locales/es";
import { ptBR } from "./locales/pt-BR";
import { zhCN } from "./locales/zh-CN";

const PLACEHOLDER = /\{(\w+)\}/g;

/** Every leaf of a message tree as `path -> text`; plurals yield one leaf per category. */
function leaves(node: any, prefix = ""): Record<string, string> {
  return Object.entries(node).reduce<Record<string, string>>((all, [key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof value === "string" ? { ...all, [path]: value } : { ...all, ...leaves(value, path) };
  }, {});
}

const isPluralCategory = (path: string) => /\.(zero|one|two|few|many|other)$/.test(path);
const placeholders = (text: string) => Array.from(text.matchAll(PLACEHOLDER), (match) => match[1]).sort();

function setBrowserLanguages(languages: string[]) {
  Object.defineProperty(navigator, "languages", { configurable: true, value: languages });
}

afterEach(() => {
  window.localStorage.clear();
  setBrowserLanguages(["en-US", "en"]);
  document.documentElement.lang = "en";
});

describe("translate", () => {
  test("returns the message of the locale", () => {
    expect(translate("en", "shell.nav.databases")).toBe("Databases");
    expect(translate("pt-BR", "shell.nav.databases")).toBe("Bancos");
    expect(translate("es", "shell.nav.databases")).toBe("Bases");
    expect(translate("zh-CN", "shell.nav.databases")).toBe("数据库");
  });

  test("fills placeholders and leaves unknown ones as written", () => {
    expect(translate("en", "shell.footer.rights", { year: 2026 })).toBe(
      "© 2026 Lepista Bioinformatics Lab. All rights reserved."
    );
    expect(translate("en", "shell.footer.rights", {})).toContain("{year}");
  });

  test("an unknown key is returned as is", () => {
    expect(translate("es", "shell.nope" as any)).toBe("shell.nope");
  });

  test("rich messages keep elements in the position the language puts them", () => {
    const link = <a href="/">home</a>;
    render(<p data-testid="en">{translateRich("en", "shell.notFound.back", { link })}</p>);
    render(<p data-testid="zh">{translateRich("zh-CN", "shell.notFound.back", { link })}</p>);
    expect(screen.getByTestId("en")).toHaveTextContent("Go back to the home");
    expect(screen.getByTestId("zh")).toHaveTextContent("返回home");
    expect(screen.getAllByRole("link", { name: "home" })).toHaveLength(2);
  });
});

describe("locale files", () => {
  const source = leaves(en);

  test.each([
    ["pt-BR", ptBR],
    ["es", es],
    ["zh-CN", zhCN],
  ])("%s has a non-empty text with the same placeholders for every English message", (_name, messages) => {
    const translated = leaves(messages);

    Object.entries(source).forEach(([path, text]) => {
      // a language may use fewer plural categories than English (zh has only `other`)
      if (isPluralCategory(path) && !path.endsWith(".other")) return;
      expect({ path, text: translated[path] }).toEqual({ path, text: expect.stringMatching(/\S/) });
      expect({ path, placeholders: placeholders(translated[path]) }).toEqual({
        path,
        placeholders: placeholders(text),
      });
    });

    // nothing the English source does not have, besides extra plural categories
    Object.keys(translated)
      .filter((path) => !isPluralCategory(path))
      .forEach((path) => expect(source).toHaveProperty([path]));
  });
});

describe("matchLocale and detectLocale", () => {
  test("matches exact tags, then the language alone", () => {
    expect(matchLocale("pt-BR")).toBe("pt-BR");
    expect(matchLocale("pt-PT")).toBe("pt-BR");
    expect(matchLocale("es-419")).toBe("es");
    expect(matchLocale("zh-Hans-CN")).toBe("zh-CN");
    expect(matchLocale("zh")).toBe("zh-CN");
    expect(matchLocale("EN-us")).toBe("en");
    expect(matchLocale("fr-FR")).toBeUndefined();
    expect(matchLocale(null)).toBeUndefined();
  });

  test("uses the first supported browser language", () => {
    setBrowserLanguages(["fr-FR", "es-MX", "pt-BR"]);
    expect(detectLocale()).toBe("es");
  });

  test("falls back to English when no browser language is supported", () => {
    setBrowserLanguages(["fr-FR", "de"]);
    expect(detectLocale()).toBe("en");
  });

  test("a stored choice wins over the browser; a stored unknown value is ignored", () => {
    setBrowserLanguages(["es"]);
    window.localStorage.setItem(LOCALE_STORAGE_KEY, "zh-CN");
    expect(detectLocale()).toBe("zh-CN");

    window.localStorage.setItem(LOCALE_STORAGE_KEY, "klingon");
    expect(detectLocale()).toBe("es");
  });
});

describe("I18nProvider", () => {
  function Probe() {
    const { t, locale, setLocale, formatNumber } = useI18n();
    return (
      <div>
        <p data-testid="locale">{locale}</p>
        <p data-testid="text">{t("shell.loading")}</p>
        <p data-testid="number">{formatNumber(27657.5)}</p>
        {LOCALES.map((code) => (
          <button key={code} onClick={() => setLocale(code)}>
            {code}
          </button>
        ))}
      </div>
    );
  }

  test("without a provider everything reads in English", () => {
    render(<Probe />);
    expect(screen.getByTestId("text")).toHaveTextContent("Loading…");
  });

  test("starts from the detected locale", () => {
    setBrowserLanguages(["pt-BR"]);
    render(
      <I18nProvider>
        <Probe />
      </I18nProvider>
    );
    expect(screen.getByTestId("text")).toHaveTextContent("Carregando…");
    expect(document.documentElement.lang).toBe("pt-BR");
  });

  test("switching re-renders, stores the choice, sets <html lang> and formats numbers", () => {
    render(
      <I18nProvider>
        <Probe />
      </I18nProvider>
    );
    expect(screen.getByTestId("number")).toHaveTextContent("27,657.5");

    userEvent.click(screen.getByRole("button", { name: "es" }));
    expect(screen.getByTestId("text")).toHaveTextContent("Cargando…");
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("es");
    expect(document.documentElement.lang).toBe("es");
    expect(screen.getByTestId("number")).toHaveTextContent("27.657,5");

    userEvent.click(screen.getByRole("button", { name: "zh-CN" }));
    expect(screen.getByTestId("text")).toHaveTextContent("加载中…");
  });
});
