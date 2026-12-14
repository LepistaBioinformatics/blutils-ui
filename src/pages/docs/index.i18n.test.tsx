import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { I18nProvider, Locale, translate } from "@/i18n";
import { renderWithRouter } from "@/test-utils";
import { DOC_PAGES, DOC_TITLE_KEYS, DOCS_RAW_BASE } from "./docs-config";
import { Docs } from ".";

// react-markdown and remark-gfm are ESM-only. The mock prints the Markdown
// source as text and sends fenced blocks through `components.pre` with the
// hast node react-markdown would pass.
jest.mock("react-markdown", () => {
  const FENCE = /```(\w*)[ \t]*([^\n]*)\n([\s\S]*?)```/g;
  return {
    __esModule: true,
    default: ({ children, components }: any) => {
      const { pre: Pre } = components;
      const parts: any[] = [];
      let last = 0;
      for (const match of Array.from((children as string).matchAll(FENCE))) {
        const index = match.index as number;
        parts.push(children.slice(last, index));
        const [whole, , meta, value] = match;
        const node = {
          type: "element",
          tagName: "pre",
          children: [
            {
              type: "element",
              tagName: "code",
              data: meta ? { meta } : undefined,
              children: [{ type: "text", value }],
            },
          ],
        };
        parts.push(<Pre key={index} node={node} />);
        last = index + whole.length;
      }
      parts.push(children.slice(last));
      return <div data-testid="markdown">{parts}</div>;
    },
  };
});
jest.mock("remark-gfm", () => ({ __esModule: true, default: function remarkGfm() {} }));

const CHAPTER = [
  '<!-- blutils:param label="Database directory" default="blutils_db" -->',
  "# Create the database",
  "",
  "```bash interactive",
  "blu build-db download ncbi-16s -o blutils_db",
  "```",
].join("\n");

function respondWith(body: string, ok = true) {
  jest
    .spyOn(global, "fetch")
    .mockImplementation(() =>
      Promise.resolve({ ok, status: ok ? 200 : 404, text: () => Promise.resolve(body) } as unknown as Response)
    );
}

const TRANSLATED = [
  '<!-- blutils:param label="Diretório do banco" default="blutils_db" -->',
  "# Criar o banco de dados",
  "",
  "```bash interactive",
  "blu build-db download ncbi-16s -o blutils_db",
  "```",
].join("\n");

/** Serves `translated` for chapters under a locale folder (404 when absent) and `english` otherwise. */
function respondByFolder(english: string, translated?: string) {
  return jest.spyOn(global, "fetch").mockImplementation((url) => {
    const path = String(url).slice(DOCS_RAW_BASE.length);
    const body = path.includes("/") ? translated : english;
    return Promise.resolve({
      ok: body !== undefined,
      status: body === undefined ? 404 : 200,
      text: () => Promise.resolve(body ?? "404: Not Found"),
    } as unknown as Response);
  });
}

const fetched = (spy: jest.SpyInstance) => spy.mock.calls.map(([url]) => String(url).slice(DOCS_RAW_BASE.length));

function renderDocs(locale?: Locale, route = "/docs/create-database") {
  const routes = (
    <Routes>
      <Route path="/docs" element={<Docs />} />
      <Route path="/docs/:page" element={<Docs />} />
    </Routes>
  );
  return renderWithRouter(locale ? <I18nProvider initialLocale={locale}>{routes}</I18nProvider> : routes, { route });
}

beforeEach(() => {
  window.scrollTo = jest.fn();
});

describe("Docs page in pt-BR", () => {
  test("translates the sidebar; without a translated chapter it apologizes and shows the English one", async () => {
    const spy = respondByFolder(CHAPTER);
    renderDocs("pt-BR");

    expect(
      await screen.findByText("Desculpe, este capítulo por enquanto só está disponível em inglês.")
    ).toBeInTheDocument();
    expect(fetched(spy)).toEqual(["pt-BR/01_create_blutils_database.md", "01_create_blutils_database.md"]);
    expect(screen.getByTestId("markdown")).toHaveTextContent("Create the database");
    expect(screen.getByText("Documentação")).toBeInTheDocument();
    expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual([
      "Visão geral",
      "Criar o banco de dados",
      "Executar o BLAST e o consenso",
      "Visualizador online",
    ]);
    expect(screen.getByRole("link", { name: "Criar o banco de dados" })).toHaveAttribute("aria-current", "page");
  });

  test("translates the parameters panel but not the labels and commands of the chapter", async () => {
    respondWith(CHAPTER);
    renderDocs("pt-BR");

    const panel = within(await screen.findByRole("region", { name: "Parâmetros dos comandos" }));
    expect(
      panel.getByText("Informe seus próprios valores e os comandos desta página os acompanham.")
    ).toBeInTheDocument();

    const input = panel.getByLabelText("Database directory");
    expect(screen.getByTestId("markdown")).toHaveTextContent("# Create the database");
    expect(
      screen.getByRole("button", { name: "Copiar código: blu build-db download ncbi-16s -o blutils_db" })
    ).toBeInTheDocument();

    userEvent.clear(input);
    userEvent.type(input, "/data/refs");
    expect(
      screen.getByRole("button", { name: "Copiar código: blu build-db download ncbi-16s -o /data/refs" })
    ).toBeInTheDocument();
  });

  test("translates the loading state", () => {
    jest.spyOn(global, "fetch").mockImplementation(() => new Promise(() => undefined));
    renderDocs("pt-BR");
    expect(screen.getByText("Carregando a documentação…")).toBeInTheDocument();
  });

  test("translates the error state around the GitHub link", async () => {
    respondWith("", false);
    renderDocs("pt-BR");

    expect(
      await screen.findByRole("heading", { name: "Não foi possível carregar esta página" })
    ).toBeInTheDocument();
    const link = screen.getByRole("link", { name: "GitHub" });
    expect(link.parentElement).toHaveTextContent(
      "A documentação é obtida do repositório público do Blutils. Verifique sua conexão e tente de novo, ou consulte-a no GitHub."
    );
    expect(screen.queryByText(/só está disponível em inglês/)).not.toBeInTheDocument();
  });
});

describe("Docs page — translated chapters", () => {
  test("pt-BR: the translated chapter is shown, with its own labels and no apology", async () => {
    const spy = respondByFolder(CHAPTER, TRANSLATED);
    renderDocs("pt-BR");

    expect(await screen.findByTestId("markdown")).toHaveTextContent("Criar o banco de dados");
    expect(fetched(spy)).toEqual(["pt-BR/01_create_blutils_database.md"]);
    expect(screen.queryByText(/só está disponível em inglês/)).not.toBeInTheDocument();
    // the label comes from the translated chapter; the command follows the same default
    const input = screen.getByRole("textbox", { name: "Diretório do banco" });
    userEvent.clear(input);
    userEvent.type(input, "/data/refs");
    expect(screen.getByTestId("markdown")).toHaveTextContent("blu build-db download ncbi-16s -o /data/refs");
  });

  test.each<[Locale, string]>([
    ["es", "es/01_create_blutils_database.md"],
    ["zh-CN", "zh-CN/01_create_blutils_database.md"],
  ])("%s: the chapter is fetched from the folder of the language", async (locale, path) => {
    const spy = respondByFolder(CHAPTER, TRANSLATED);
    renderDocs(locale);
    await screen.findByTestId("markdown");
    expect(fetched(spy)).toEqual([path]);
  });

  test("English fetches the root chapter only", async () => {
    const spy = respondByFolder(CHAPTER, TRANSLATED);
    renderDocs("en");
    expect(await screen.findByTestId("markdown")).toHaveTextContent("Create the database");
    expect(fetched(spy)).toEqual(["01_create_blutils_database.md"]);
  });

  test("when neither the translation nor the English chapter loads, the error is shown", async () => {
    respondWith("404: Not Found", false);
    renderDocs("es");
    expect(await screen.findByRole("heading", { name: "No se pudo cargar esta página" })).toBeInTheDocument();
  });
});

describe("Docs page in es", () => {
  test("translates the chrome", async () => {
    respondByFolder(CHAPTER);
    renderDocs("es");

    expect(
      await screen.findByText("Lo sentimos, este capítulo por ahora solo está disponible en inglés.")
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ejecutar BLAST y el consenso" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Parámetros de los comandos" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Copiar código: blu build-db download ncbi-16s -o blutils_db" })
    ).toBeInTheDocument();
  });
});

describe("Docs page in zh-CN", () => {
  test("translates the chrome", async () => {
    respondByFolder(CHAPTER);
    renderDocs("zh-CN");

    expect(await screen.findByText("抱歉，本章目前仅提供英文版。")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "创建数据库" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "命令参数" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "复制代码：blu build-db download ncbi-16s -o blutils_db" })
    ).toBeInTheDocument();
  });
});

describe("Docs page in English", () => {
  test("does not show the English-only note", async () => {
    respondWith(CHAPTER);
    renderDocs("en");

    expect(await screen.findByRole("region", { name: "Command parameters" })).toBeInTheDocument();
    expect(screen.queryByText(/available in English only/)).not.toBeInTheDocument();
  });

  test("every chapter has a title message equal to its English title", () => {
    for (const page of DOC_PAGES) {
      expect(translate("en", DOC_TITLE_KEYS[page.slug])).toBe(page.title);
    }
  });
});
