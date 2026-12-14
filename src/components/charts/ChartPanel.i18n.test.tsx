import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ChartPanel, ChartKind } from "./ChartPanel";
import { formatValue, percent } from "./ChartTooltip";
import { I18nProvider, Locale, translate } from "@/i18n";
import { taxonLabel } from "@/functions/chart-data";
import { makeResult, makeTaxon } from "@/test-utils";
import { ConsensusBean, Result } from "@/types/BlutilsResult";

const bean = (identifier: string, occurrences: number): ConsensusBean => ({
  rank: "species",
  identifier,
  occurrences,
  taxonomy: null,
  accessions: [],
});

const SACC = "k__fungi;p__ascomycota;g__saccharomyces";
const CRYP = "k__fungi;p__basidiomycota;g__cryptococcus";

function rec(query: string, taxonomy: string, identifier: string, identity = 99): Result {
  return makeResult({
    query,
    taxon: makeTaxon({ identifier, taxonomy, percIdentity: identity, consensusBeans: [bean(identifier, 1)] }),
  });
}

const RECORDS = [
  rec("S1.1_size_1500", SACC, "saccharomyces"),
  rec("S1.2_size_1", CRYP, "cryptococcus", 95),
  rec("S2.1_size_1", CRYP, "cryptococcus", 97),
  rec("S2.2_size_1", CRYP, "cryptococcus", 98),
  makeResult({ query: "S2.3_size_40", taxon: undefined }),
];
const BY_TAXON = [
  { name: "cryptococcus", chunk: RECORDS.slice(1, 4) },
  { name: "saccharomyces", chunk: RECORDS.slice(0, 1) },
  { name: "no-match", chunk: RECORDS.slice(4) },
];
const BY_SUBJECT = [
  { name: "S1", chunk: RECORDS.slice(0, 2) },
  { name: "S2", chunk: RECORDS.slice(2) },
];

function renderPanel(locale: Locale, kind: ChartKind, chart: string) {
  const handlers = { onChartChange: jest.fn(), onOpenGroup: jest.fn(), onFilterTaxonomy: jest.fn() };
  render(
    <I18nProvider initialLocale={locale}>
      <ChartPanel
        kind={kind}
        groups={kind === "taxonomy" ? BY_TAXON : BY_SUBJECT}
        chart={chart}
        groupLabel={(name) => name}
        {...handlers}
      />
    </I18nProvider>
  );
  return handlers;
}

const t = (locale: Locale) => (key: Parameters<typeof translate>[1], params?: Parameters<typeof translate>[2]) =>
  translate(locale, key, params);

describe("ChartPanel in pt-BR", () => {
  test("translates the controls; chart ids and rank values stay as they are", () => {
    const { onChartChange } = renderPanel("pt-BR", "taxonomy", "abundance");
    expect(screen.getByRole("region", { name: "Gráficos" })).toBeInTheDocument();
    const charts = within(screen.getByRole("group", { name: "Gráfico" })).getAllByRole("button");
    expect(charts.map((b) => b.textContent)).toEqual(["Abundância", "Linhagem", "Confiança"]);
    userEvent.click(charts[1]);
    expect(onChartChange).toHaveBeenCalledWith("sunburst");

    const count = within(screen.getByRole("group", { name: "Contagem" })).getAllByRole("button");
    expect(count.map((b) => b.textContent)).toEqual(["registros", "reads"]);
    expect(count[0]).toHaveAttribute("title", "Um por query");
    expect(count[1]).toHaveAttribute("title", "Pondera cada query pelos reads indicados no nome (size_N)");

    const rank = screen.getByRole("combobox", { name: "Nível taxonômico" });
    expect(within(rank).getAllByRole("option").map((o) => o.textContent)).toEqual([
      "domínio",
      "filo",
      "classe",
      "ordem",
      "família",
      "gênero",
      "espécie",
    ]);
    expect(rank).toHaveValue("genus");
  });

  test("abundance: plural records, localized numbers, untranslated taxon names", () => {
    const { onOpenGroup } = renderPanel("pt-BR", "taxonomy", "abundance");
    const list = screen.getByRole("list", { name: "Abundância por táxon" });
    expect(within(list).getAllByRole("listitem").map((i) => i.textContent)).toEqual([
      "Cryptococcus3 · 60%",
      "Sem correspondência1 · 20%",
      "Saccharomyces1 · 20%",
    ]);
    expect(screen.getByRole("button", { name: "Cryptococcus: 3 registros, 60%. Abrir o grupo" })).toBeInTheDocument();
    const single = screen.getByRole("button", { name: "Saccharomyces: 1 registro, 20%. Abrir o grupo" });
    fireEvent.focus(single);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Saccharomyces1 registro · 20%Clique para abrir o grupo");
    userEvent.click(single);
    expect(onOpenGroup).toHaveBeenCalledWith("saccharomyces");

    userEvent.click(screen.getByRole("button", { name: "reads" }));
    expect(screen.getByRole("button", { name: "Saccharomyces: 1.500 reads, 97%. Abrir o grupo" })).toBeInTheDocument();
    expect(screen.getByLabelText("Cryptococcus: 3 reads, 0,2%. Abrir o grupo")).toBeInTheDocument();
  });

  test("sunburst: interpolated taxon names stay untranslated", () => {
    const { onFilterTaxonomy } = renderPanel("pt-BR", "taxonomy", "sunburst");
    expect(screen.getByRole("img", { name: "Gráfico sunburst de linhagem" })).toBeInTheDocument();
    userEvent.click(screen.getByRole("button", { name: "Fungi: 4 registros, 100%. Ampliar" }));
    expect(screen.getByRole("img", { name: "Gráfico sunburst da linhagem de Fungi" })).toBeInTheDocument();
    userEvent.click(screen.getByRole("button", { name: "Filtrar por Fungi" }));
    expect(onFilterTaxonomy).toHaveBeenCalledWith("fungi");
    expect(within(screen.getByRole("navigation", { name: "Zoom do sunburst" })).getByRole("button", { name: "Tudo" })).toBeInTheDocument();
  });

  test("confidence: rule names, headers and identity summary", () => {
    renderPanel("pt-BR", "taxonomy", "confidence");
    const table = screen.getByRole("table", { name: "Confiança por grupo" });
    expect(within(table).getAllByRole("columnheader").map((h) => h.textContent)).toEqual([
      "Grupo",
      "95%identidade100%",
      "Distribuição das regras",
    ]);
    expect(
      within(table).getByLabelText("Identidade de cryptococcus: mediana 97,0%, quartis 96,0–97,5%, intervalo 95,0–98,0%")
    ).toBeInTheDocument();
    expect(within(table).getByLabelText("no-match: nenhum registro com correspondência")).toBeInTheDocument();
    expect(within(table).getByLabelText("Unânime: 3 registros, 100%")).toBeInTheDocument();
    expect(within(table).getAllByLabelText(/: 1 registro, 100%$/)).toHaveLength(2);
    expect(screen.getByLabelText("Legenda")).toHaveTextContent("Identidade (quartis, mediana, mín–máx)UnânimeMaioria");
  });

  test("composition and heatmap: subjects and taxa from the data are interpolated untouched", () => {
    renderPanel("pt-BR", "subject", "composition");
    expect(within(screen.getByRole("list", { name: "Legenda" })).getAllByRole("listitem").map((i) => i.textContent)).toEqual([
      "Cryptococcus",
      "Sem correspondência",
      "Saccharomyces",
      "Outros",
    ]);
    expect(screen.getByRole("list", { name: "Composição por amostra" })).toBeInTheDocument();
    expect(screen.getByLabelText("Composição de S1")).toBeInTheDocument();
    expect(screen.getByLabelText("Saccharomyces: 50% de S1")).toBeInTheDocument();
    expect(screen.getByLabelText("Sem correspondência: 33% de S2")).toBeInTheDocument();
  });

  test("summary: headers follow the weighting", () => {
    renderPanel("pt-BR", "subject", "summary");
    const table = screen.getByRole("table", { name: "Resumo por amostra" });
    expect(within(table).getAllByRole("columnheader").map((h) => h.textContent)).toEqual([
      "Amostra",
      "Registros",
      "Reads",
      "Com correspondência",
      "Identidade média",
      "Distribuição das regras (registros)",
    ]);
    const rows = within(table).getAllByRole("row").slice(1);
    expect(rows.map((r) => within(r).getAllByRole("cell").slice(0, 4).map((c) => c.textContent))).toEqual([
      ["2", "1.501", "100%", "97,0%"],
      ["3", "42", "67%", "97,5%"],
    ]);
    expect(within(rows[0]).getByRole("rowheader")).toHaveTextContent("S1");
    userEvent.click(screen.getByRole("button", { name: "reads" }));
    expect(within(table).getByRole("columnheader", { name: "Distribuição das regras (reads)" })).toBeInTheDocument();
  });
});

describe("ChartPanel in es", () => {
  test("heatmap: labels, legend and cells", () => {
    renderPanel("es", "subject", "heatmap");
    expect(within(screen.getByRole("group", { name: "Gráfico" })).getAllByRole("button").map((b) => b.textContent)).toEqual([
      "Composición",
      "Mapa de calor",
      "Resumen",
    ]);
    expect(screen.getByRole("table", { name: "Proporción de cada taxón por muestra" })).toBeInTheDocument();
    expect(screen.getByLabelText("Leyenda")).toHaveTextContent("0%67% de una muestra");
    expect(screen.getByLabelText("Cryptococcus en S2: 67%")).toBeInTheDocument();
    fireEvent.focus(screen.getByLabelText("Saccharomyces en S1: 50%"));
    expect(screen.getByRole("tooltip")).toHaveTextContent("SaccharomycesS1: 50% · 1 registro");
    userEvent.click(screen.getByRole("button", { name: "lecturas" }));
    fireEvent.focus(screen.getByLabelText("Saccharomyces en S1: 100%"));
    // Spanish groups digits from five digits on
    expect(screen.getByRole("tooltip")).toHaveTextContent("SaccharomycesS1: 100% · 1500 lecturas");
  });
});

describe("ChartPanel in zh-CN", () => {
  test("abundance: one plural form, full-width punctuation, Latin taxon names", () => {
    renderPanel("zh-CN", "taxonomy", "abundance");
    expect(within(screen.getByRole("group", { name: "图表" })).getAllByRole("button").map((b) => b.textContent)).toEqual([
      "丰度",
      "谱系",
      "置信度",
    ]);
    expect(screen.getByRole("combobox", { name: "分类等级" })).toHaveValue("genus");
    expect(screen.getByRole("button", { name: "Saccharomyces：1 条记录，20%。打开该分组" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cryptococcus：3 条记录，60%。打开该分组" })).toBeInTheDocument();
    expect(screen.getByLabelText("无匹配：1 条记录，20%")).toBeInTheDocument();
  });
});

describe("chart text helpers", () => {
  test("formatValue and percent keep their English output without a translator", () => {
    expect(formatValue(1, "records")).toBe("1 record");
    expect(formatValue(1234, "records")).toBe("1,234 records");
    expect(formatValue(1, "reads")).toBe("1 reads");
    expect(percent(0.029)).toBe("2.9%");
    expect(percent(0.975)).toBe("98%");
  });

  test("formatValue picks the plural form of the language", () => {
    const number = (n: number) => n.toLocaleString("es");
    expect(formatValue(1, "reads", t("es"), number)).toBe("1 lectura");
    expect(formatValue(25000, "reads", t("es"), number)).toBe("25.000 lecturas");
    expect(formatValue(1, "records", t("zh-CN"))).toBe("1 条记录");
  });

  test("taxonLabel translates the placeholder names and only capitalizes names from the data", () => {
    expect(taxonLabel("No match", t("en"))).toBe("No Match");
    expect(taxonLabel("Unclassified genus", t("en"))).toBe("Unclassified Genus");
    expect(taxonLabel("Other (12)", t("en"))).toBe("Other (12)");
    expect(taxonLabel("Unclassified family", t("pt-BR"))).toBe("Família não classificada");
    expect(taxonLabel("Other (12)", t("es"))).toBe("Otros (12)");
    expect(taxonLabel("No match", t("zh-CN"))).toBe("无匹配");
    expect(taxonLabel("saccharomyces cerevisiae", t("pt-BR"))).toBe("Saccharomyces Cerevisiae");
  });
});
