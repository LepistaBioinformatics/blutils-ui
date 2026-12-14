import { ReactElement } from "react";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import { I18nProvider, Locale } from "@/i18n";
import { Result } from "@/types/BlutilsResult";
import small from "@/__fixtures__/small.result.json";
import { Results } from ".";
import { ConsensusModal } from "./elements/ConsensusModal";
import { ResultLoader } from "./elements/ResultLoader";

jest.mock("flowbite-react", () =>
  require("@/test-utils/flowbite-tooltip-mock").withInlineTooltip()
);

function LocationProbe() {
  return <div data-testid="location-search">{useLocation().search}</div>;
}

function renderIn(locale: Locale, ui: ReactElement, route = "/") {
  return render(
    <I18nProvider initialLocale={locale}>
      <MemoryRouter initialEntries={[route]} useTransitions={false}>
        {ui}
        <LocationProbe />
      </MemoryRouter>
    </I18nProvider>
  );
}

function search() {
  return new URLSearchParams(screen.getByTestId("location-search").textContent!);
}

function fixture(query: string): Result {
  const found = small.results.find((r) => r.query === query);
  return JSON.parse(JSON.stringify(found)) as Result;
}

function jsonFile(content: unknown, name = "blutils.consensus.json") {
  const raw = typeof content === "string" ? content : JSON.stringify(content);
  return new File([raw], name, { type: "application/json" });
}

function renderModal(locale: Locale, result: Result) {
  return renderIn(locale, <ConsensusModal result={result} openModal setOpenModal={jest.fn()} />);
}

const dialog = () => screen.getByRole("dialog");
const sectionNames = () =>
  within(dialog())
    .queryAllByRole("region")
    .map((s) => s.getAttribute("aria-label"));
const detailPairs = (section: string) =>
  within(within(dialog()).getByRole("region", { name: section }))
    .getAllByRole("term")
    .map((dt) => `${dt.textContent}=${dt.nextElementSibling?.textContent}`);

afterEach(() => {
  document.documentElement.lang = "en";
});

describe("ResultLoader in other languages", () => {
  test("pt-BR: the card reads in Portuguese and keeps the file name", () => {
    renderIn("pt-BR", <ResultLoader resultSetter={jest.fn()} />);
    expect(screen.getByRole("heading", { name: "Abra seus resultados" })).toBeInTheDocument();
    expect(
      screen.getByText(/gerado pela sua execução do Blutils para explorar o consenso taxonômico\./)
    ).toHaveTextContent(
      "Carregue o blutils.consensus.json gerado pela sua execução do Blutils para explorar o consenso taxonômico."
    );
    expect(screen.getByLabelText(/Escolha seu arquivo de resultados/)).toBeInTheDocument();
    expect(screen.getByText("blutils.consensus.json da sua execução")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ver resultados" })).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Carregue um conjunto de dados de exemplo" })
    ).toBeInTheDocument();
  });

  test("pt-BR: an invalid file is reported with the file name interpolated", async () => {
    renderIn("pt-BR", <ResultLoader resultSetter={jest.fn()} />);
    userEvent.upload(
      screen.getByLabelText(/Escolha seu arquivo de resultados/),
      jsonFile("not json", "minha-corrida.json")
    );
    // the chosen file name is data: shown as is
    expect(screen.getByText("minha-corrida.json")).toBeInTheDocument();
    expect(screen.getByText("Clique para escolher outro arquivo")).toBeInTheDocument();

    userEvent.click(screen.getByRole("button", { name: "Ver resultados" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Esse arquivo não é um resultado válido do Blutils. Verifique se é o blutils.consensus.json gerado pela sua execução."
    );
  });

  test("es: a failed sample download is reported in Spanish", async () => {
    jest.spyOn(global, "fetch").mockRejectedValue(new Error("offline"));
    renderIn("es", <ResultLoader resultSetter={jest.fn()} />);
    userEvent.click(screen.getByRole("button", { name: "Carga un conjunto de datos de ejemplo" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No se pudo cargar el conjunto de datos de ejemplo. Inténtalo de nuevo."
    );
  });

  test("es: a failed URL download is reported in Spanish", async () => {
    jest.spyOn(global, "fetch").mockRejectedValue(new Error("offline"));
    renderIn("es", <ResultLoader resultSetter={jest.fn()} />, "/?p=https://x/y.json");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No se pudo cargar el archivo de resultados. Revisa la URL e inténtalo de nuevo."
    );
  });

  test("zh-CN: the sample sentence follows Chinese order and punctuation", () => {
    renderIn("zh-CN", <ResultLoader resultSetter={jest.fn()} />);
    expect(screen.getByRole("heading", { name: "打开结果文件" })).toBeInTheDocument();
    // eslint-disable-next-line testing-library/no-node-access
    expect(screen.getByRole("button", { name: "加载示例数据集" }).parentElement).toHaveTextContent(
      "初次使用 Blutils？加载示例数据集（ZymoBIOMICS 模拟群落，ITS，relaxed）"
    );
    expect(screen.getByText("运行生成的 blutils.consensus.json")).toBeInTheDocument();
  });
});

describe("ConsensusModal in other languages", () => {
  test("pt-BR: section titles, with the bean count in the plural", () => {
    renderModal("pt-BR", fixture("S2_rule-two"));
    expect(sectionNames()).toEqual([
      "Táxon proposto",
      "Composição",
      "Taxonomia",
      "Detalhes",
      "Regra",
      "Beans de consenso (2)",
    ]);
  });

  test("pt-BR: one bean takes the singular", () => {
    renderModal("pt-BR", fixture("S1_single"));
    expect(sectionNames()).toContain("Bean de consenso (1)");
  });

  test("pt-BR: labels are translated, taxon names, ranks and accessions are not", () => {
    renderModal("pt-BR", { ...fixture("S2_rule-two"), runId: "run-42" });
    expect(detailPairs("Detalhes")).toEqual([
      "Execução=run-42",
      "Nível taxonômico alcançado=Genus",
      "Nível taxonômico máximo permitido=Species",
      "Correspondência única=Não",
      "Modificado=Sim",
    ]);

    const proposed = within(dialog()).getByRole("region", { name: "Táxon proposto" });
    expect(proposed).toHaveTextContent("Mais provável: Bacillus subtilis");
    expect(within(proposed).getByText("Bacillus subtilis")).toHaveClass("italic");

    expect(within(dialog()).getByRole("heading", { name: "S2_rule-two" })).toBeInTheDocument();
    expect(detailPairs("Taxonomia")).toEqual([
      "Domain=Bacteria",
      "Phylum=Bacillota",
      "Class=Bacilli",
      "Order=Bacillales",
      "Family=Bacillaceae",
      "Genus=Bacillus",
    ]);

    const [first] = within(dialog()).getAllByTestId("bean-card");
    expect(within(first).getByText("Números de acesso")).toBeInTheDocument();
    ["A1", "A2", "A3", "A4"].forEach((acc) => expect(within(first).getByText(acc)).toBeInTheDocument());
  });

  test("pt-BR: a record without a taxon", () => {
    renderModal("pt-BR", fixture("S1_no-hit"));
    expect(within(dialog()).getByText("Sem correspondência significativa")).toBeInTheDocument();
  });

  test("es: section titles and details", () => {
    renderModal("es", fixture("S1_single"));
    expect(sectionNames()).toEqual([
      "Taxón propuesto",
      "Composición",
      "Taxonomía",
      "Detalles",
      "Regla",
      "Bean de consenso (1)",
    ]);
    expect(detailPairs("Detalles")).toEqual([
      "Rango alcanzado=Species",
      "Coincidencia única=Sí",
      "Modificado=No",
    ]);
  });

  test("zh-CN: section titles and details", () => {
    renderModal("zh-CN", fixture("S2_rule-two"));
    expect(sectionNames()).toEqual(["建议分类单元", "组成", "分类", "详情", "规则", "共识 bean（2）"]);
    expect(detailPairs("详情")).toEqual([
      "达到的分类等级=Genus",
      "允许的最高分类等级=Species",
      "唯一匹配=否",
      "已调整=是",
    ]);
    expect(within(dialog()).getByRole("region", { name: "建议分类单元" })).toHaveTextContent(
      "最可能：Bacillus subtilis"
    );
  });
});

describe("Results page in other languages", () => {
  async function load(locale: Locale, chooseLabel: RegExp, submit: string, listLabel: string, route = "/") {
    renderIn(locale, <Results />, route);
    userEvent.upload(screen.getByLabelText(chooseLabel), jsonFile(small));
    userEvent.click(screen.getByRole("button", { name: submit }));
    if (listLabel) await screen.findByLabelText(listLabel, undefined, { timeout: 4000 });
    await act(async () => {});
  }

  const loadPortuguese = (route?: string, listLabel = "Registros") =>
    load("pt-BR", /Escolha seu arquivo de resultados/, "Ver resultados", listLabel, route);

  const groupButtons = (name: string) =>
    within(screen.getByRole("group", { name }))
      .getAllByRole("button")
      .map((b) => b.textContent);

  test("pt-BR: view switch, reset button and record list; queries are not translated", async () => {
    await loadPortuguese();
    expect(groupButtons("Visualização")).toEqual(["Tabela", "Por taxonomia", "Por amostra"]);
    expect(screen.getByRole("button", { name: "Reiniciar" })).toHaveAttribute(
      "title",
      "Fechar este resultado e carregar outro arquivo"
    );
    const queries = within(screen.getByLabelText("Registros"))
      .getAllByRole("article")
      .map((a) => a.getAttribute("aria-label"));
    expect(queries).toEqual(expect.arrayContaining(["S1_single", "S2_rule-two"]));
  });

  test("pt-BR: the taxon-less group is labelled in Portuguese and keeps its key in the URL", async () => {
    await loadPortuguese();
    userEvent.click(screen.getByRole("button", { name: "Por taxonomia" }));
    await act(async () => {});
    expect(groupButtons("Exibição")).toEqual(["lista", "gráficos"]);
    expect(screen.getByLabelText("Registros do grupo")).toBeInTheDocument();

    const nav = screen.getByRole("navigation");
    // taxon names come from the data
    expect(within(nav).getByText("Bacillus subtilis")).toBeInTheDocument();
    expect(within(nav).queryByText("Unidentified")).not.toBeInTheDocument();
    userEvent.click(within(nav).getByText("Não identificado"));
    await act(async () => {});

    expect(search().get("g")).toBe("Unidentified");
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("Não identificado");
    expect(
      within(screen.getByLabelText("Registros do grupo"))
        .getAllByRole("article")
        .map((a) => a.getAttribute("aria-label"))
    ).toEqual(["S1_no-hit"]);
  });

  test("pt-BR: a filter that matches nothing", async () => {
    await loadPortuguese("/?v=grouped-by-taxonomy&f=q:no-such-query", "");
    expect(await screen.findByText("Nenhum registro corresponde ao filtro.")).toBeInTheDocument();
  });

  test("es: view switch and reset button", async () => {
    await load("es", /Elige tu archivo de resultados/, "Ver resultados", "Registros");
    expect(groupButtons("Vista")).toEqual(["Tabla", "Por taxonomía", "Por muestra"]);
    expect(screen.getByRole("button", { name: "Reiniciar" })).toHaveAttribute(
      "title",
      "Cerrar este resultado y cargar otro archivo"
    );
    userEvent.click(screen.getByRole("button", { name: "Por muestra" }));
    await act(async () => {});
    expect(groupButtons("Presentación")).toEqual(["lista", "gráficos"]);
    expect(screen.getByLabelText("Registros del grupo")).toBeInTheDocument();
  });

  test("zh-CN: view switch, reset button and the taxon-less group", async () => {
    await load("zh-CN", /选择结果文件/, "查看结果", "记录");
    expect(groupButtons("视图")).toEqual(["表格", "按分类", "按样本"]);
    expect(screen.getByRole("button", { name: "重置" })).toHaveAttribute("title", "关闭当前结果并加载其他文件");
    userEvent.click(screen.getByRole("button", { name: "按分类" }));
    await act(async () => {});
    expect(groupButtons("显示方式")).toEqual(["列表", "图表"]);
    expect(within(screen.getByRole("navigation")).getByText("未鉴定")).toBeInTheDocument();
  });
});
