import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { I18nProvider, Locale } from "@/i18n";
import { renderWithRouter } from "@/test-utils";
import { Databases } from ".";

const METADATA_16S = {
  dbname: "16S_ribosomal_RNA",
  "number-of-sequences": 27657,
  "last-updated": "2026-12-10T00:00:00",
  "bytes-total-compressed": 72941745,
};

function renderDatabases(locale: Locale, route = "/databases") {
  return renderWithRouter(
    <I18nProvider initialLocale={locale}>
      <Routes>
        <Route path="/databases" element={<Databases />} />
      </Routes>
    </I18nProvider>,
    { route }
  );
}

beforeEach(() => {
  jest
    .spyOn(global, "fetch")
    .mockImplementation(() =>
      Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(METADATA_16S) } as unknown as Response)
    );
});

describe("Databases page in pt-BR", () => {
  test("translates the catalog chrome and keeps the catalog data as written", () => {
    renderDatabases("pt-BR");

    expect(screen.getByRole("heading", { level: 1, name: "Bancos de dados de referência" })).toBeInTheDocument();
    expect(screen.getByRole("searchbox", { name: "Filtrar bancos de dados" })).toBeInTheDocument();
    expect(
      screen.getByText("Selecione um banco de dados para ver os detalhes e os comandos para usá-lo na CLI.")
    ).toBeInTheDocument();

    const chips = within(screen.getByRole("group", { name: "Filtrar por marcador" })).getAllByRole("button");
    expect(chips.map((chip) => chip.textContent)).toEqual(["Todos", "16S", "LSU", "ITS", "18S", "28S", "SSU"]);

    const first = within(screen.getByRole("list", { name: "Bancos de dados" })).getAllByRole("button")[0];
    expect(first).toHaveTextContent("Bacteria and Archaea");
    expect(first).toHaveTextContent("16S ribosomal RNA from Bacteria and Archaea type strains");
    expect(first).toHaveTextContent("ncbi-16s");
  });

  test("the 'all markers' chip still clears the marker filter", () => {
    renderDatabases("pt-BR");
    const group = within(screen.getByRole("group", { name: "Filtrar por marcador" }));
    const list = () => within(screen.getByRole("list", { name: "Bancos de dados" })).getAllByRole("button");
    const total = list().length;

    userEvent.click(group.getByRole("button", { name: "ITS" }));
    expect(list().length).toBeLessThan(total);

    userEvent.click(group.getByRole("button", { name: "Todos" }));
    expect(list()).toHaveLength(total);
  });

  test("an empty result shows the translated empty state", () => {
    renderDatabases("pt-BR");
    userEvent.type(screen.getByRole("searchbox", { name: "Filtrar bancos de dados" }), "zzzz");
    expect(screen.getByText("Nenhum banco de dados corresponde a este filtro.")).toBeInTheDocument();
  });

  test("translates the details, formats the figures and keeps ids and commands", async () => {
    renderDatabases("pt-BR", "/databases?db=ncbi-16s");

    const panel = within(screen.getByRole("region", { name: "Detalhes do banco de dados" }));
    expect(await panel.findByText("27.657")).toBeInTheDocument();
    expect(panel.getByText("72,9 MB")).toBeInTheDocument();
    expect(panel.getByText("2026-12-10")).toBeInTheDocument();
    expect(panel.getByText("Sequências")).toBeInTheDocument();
    expect(panel.getByText("--taxon sugerido")).toBeInTheDocument();
    expect(panel.getByText("NCBI")).toBeInTheDocument();
    expect(panel.getByText("bacteria")).toBeInTheDocument();
    expect(panel.getByRole("heading", { name: "ncbi-16s" })).toBeInTheDocument();
    expect(panel.getByRole("link", { name: "Arquivo de origem" })).toBeInTheDocument();

    const commands = within(screen.getByRole("region", { name: "Como usar na CLI" }));
    expect(commands.getByLabelText("Diretório de saída")).toHaveValue("./blutils-db");
    expect(commands.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent)).toEqual([
      "1. Instale a CLI",
      "2. Verifique o ambiente",
      "3. Baixe e monte o banco de dados",
      "4. Classifique suas sequências",
    ]);
    expect(commands.getByText("cargo install blutils-cli")).toBeInTheDocument();
    expect(commands.getByText("blu build-db download ncbi-16s -o ./blutils-db")).toBeInTheDocument();
    expect(commands.getByRole("button", { name: "Copiar comando: Verifique o ambiente" })).toBeInTheDocument();
  });

  test("a failed metadata request shows the translated notice", async () => {
    (global.fetch as jest.Mock).mockImplementation(() => Promise.reject(new Error("offline")));
    renderDatabases("pt-BR", "/databases?db=ncbi-16s");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível carregar os dados atualizados do provedor. Os comandos abaixo continuam funcionando."
    );
  });
});

describe("Databases page in es", () => {
  test("translates headings, labels and the copy button", async () => {
    renderDatabases("es", "/databases?db=ncbi-16s");

    expect(screen.getByRole("heading", { level: 1, name: "Bases de datos de referencia" })).toBeInTheDocument();
    const panel = within(screen.getByRole("region", { name: "Detalles de la base de datos" }));
    expect(await panel.findByText("72,9 MB")).toBeInTheDocument();
    expect(panel.getByText("Última actualización")).toBeInTheDocument();

    const commands = within(screen.getByRole("region", { name: "Cómo usarla en la CLI" }));
    expect(commands.getByRole("button", { name: "Copiar comando: Instala la CLI" })).toBeInTheDocument();
    expect(commands.getByText("blu check linux")).toBeInTheDocument();
  });
});

describe("Databases page in zh-CN", () => {
  test("translates headings, labels and the copy button", async () => {
    renderDatabases("zh-CN", "/databases?db=ncbi-16s");

    expect(screen.getByRole("heading", { level: 1, name: "参考数据库" })).toBeInTheDocument();
    expect(within(screen.getByRole("group", { name: "按标记基因筛选" })).getByRole("button", { name: "全部" })).toBeInTheDocument();

    const panel = within(screen.getByRole("region", { name: "数据库详情" }));
    expect(await panel.findByText("27,657")).toBeInTheDocument();
    expect(panel.getByText("建议的 --taxon")).toBeInTheDocument();

    const commands = within(screen.getByRole("region", { name: "在命令行中使用" }));
    expect(commands.getByRole("heading", { level: 3, name: "3. 下载并构建数据库" })).toBeInTheDocument();
    expect(commands.getByRole("button", { name: "复制命令：安装命令行工具" })).toBeInTheDocument();
    expect(commands.getByText("cargo install blutils-cli")).toBeInTheDocument();
  });
});
