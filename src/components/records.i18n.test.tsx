import { ReactElement } from "react";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nProvider, Locale, Translate, translate } from "@/i18n";
import { buildSuggestionIndex } from "@/functions/filter-suggestions";
import { localizedTokenLabel, parseFilter, tokenLabel } from "@/functions/record-filter";
import { buildTaxonomyTree } from "@/functions/taxonomy-tree";
import { makeBean, makeResult, makeTaxon } from "@/test-utils";
import { BeanSelectionRules } from "@/types/BeanSelectionRules";
import { Result } from "@/types/BlutilsResult";
import { ViewType } from "@/types/ViewType";
import small from "@/__fixtures__/small.result.json";
import { CompositionBar } from "./CompositionBar";
import { FilterBar } from "./FilterBar";
import { GroupPager, PagerGroup } from "./GroupPager";
import { RecordHeader, RecordItem } from "./RecordItem";
import { ResultsPaginationStats } from "./ResultsPaginationStats";
import { RuleBadge, RuleTag } from "./RuleBadge";
import { SortStatus } from "./SortStatus";
import { TaxonomyTreeModal } from "./TaxonomyTreeModal";
import { openWrapControls } from "@/test-utils";
import { WrapCharacterControl } from "./WrapCharacterControl";

const TREE = buildTaxonomyTree(small.results as unknown as Result[]);

const ZYMO_LIKE = [
  "SRR20752596.1_size_54",
  "SRR20752596.2_size_12",
  "SRR20752597.1_size_33",
  "SRR20752597.2_size_3",
];

function renderIn(locale: Locale, ui: ReactElement) {
  return render(<I18nProvider initialLocale={locale}>{ui}</I18nProvider>);
}

const translateTo =
  (locale: Locale): Translate =>
  (key, params) =>
    translate(locale, key, params);

function cellTexts() {
  return screen.getAllByRole("cell").map((cell) => cell.textContent);
}

describe("RecordHeader and RecordItem", () => {
  test("pt-BR: the column headers and the sort buttons are translated", () => {
    renderIn("pt-BR", <RecordHeader sort={{ key: "taxon", direction: "asc" }} onSort={jest.fn()} />);
    expect(screen.getAllByRole("columnheader").map((header) => header.textContent)).toEqual([
      "Query·Taxonomia",
      "Táxon proposto",
      "Regra",
      "Composição",
    ]);
    expect(screen.getByRole("button", { name: "Ordenar por táxon proposto" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(screen.getByRole("button", { name: "Ordenar por taxonomia" })).toBeInTheDocument();
  });

  test("zh-CN: the plain header is translated", () => {
    renderIn("zh-CN", <RecordHeader />);
    expect(screen.getAllByRole("columnheader").map((header) => header.textContent)).toEqual([
      "查询序列",
      "建议分类单元",
      "规则",
      "组成",
    ]);
  });

  test("pt-BR: the rule is translated; the query, the taxon and its rank are not", () => {
    const record = makeResult({
      query: "SRR20752596.1_size_54",
      taxon: makeTaxon({ identifier: "bacillus-subtilis", reachedRank: "species", percIdentity: 99.356 }),
    });
    renderIn("pt-BR", <RecordItem record={record} onOpenDetails={jest.fn()} />);

    const item = screen.getByRole("article", { name: "SRR20752596.1_size_54" });
    expect(
      within(item).getByRole("button", { name: "Regra: Unânime. Ver como as regras funcionam" })
    ).toHaveAttribute("title", "Apenas um bean de consenso");
    expect(within(item).getByText("Bacillus subtilis")).toBeInTheDocument();
    expect(within(item).getByText("Species")).toBeInTheDocument();
    expect(within(item).getByText("Bacteria › Bacillus")).toBeInTheDocument();
    // the identity follows the number format of the language
    expect(within(item).getByTestId("composition")).toHaveTextContent(/^99,4%845bits/);
  });

  test.each<[Locale, string]>([
    ["pt-BR", "Sem correspondência significativa"],
    ["es", "Sin coincidencia significativa"],
    ["zh-CN", "无显著匹配"],
  ])("%s: a record without a taxon reads '%s'", (locale, text) => {
    renderIn(locale, <RecordItem record={makeResult({ taxon: null as any })} onOpenDetails={jest.fn()} />);
    expect(screen.getByRole("article", { name: "query-1" })).toHaveTextContent(text);
  });
});

describe("RuleBadge", () => {
  test.each<[Locale, string[]]>([
    ["pt-BR", ["Unânime", "Maioria", "Ambíguo", "Indefinido"]],
    ["es", ["Unánime", "Mayoría", "Ambiguo", "Indefinido"]],
    ["zh-CN", ["一致", "多数", "不明确", "未解析"]],
  ])("%s: the rule names are translated in the badge and in the modal", (locale, words) => {
    renderIn(locale, <RuleBadge rule="majority" />);
    const badge = screen.getByRole("button");
    expect(badge).toHaveTextContent(new RegExp(`^${words[1]}$`));

    userEvent.click(badge);
    const items = within(screen.getByRole("dialog")).getAllByRole("listitem");
    expect(items.map((li) => li.querySelector("span")!.textContent)).toEqual(words);
  });

  test("es: the modal explains the rules in Spanish", () => {
    renderIn("es", <RuleBadge rule="ambiguous" />);
    userEvent.click(screen.getByRole("button", { name: "Regla: Ambiguo. Ver cómo funcionan las reglas" }));

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent("Cómo se elige el taxón propuesto");
    expect(dialog.querySelector('[aria-current="true"]')).toHaveTextContent(
      "Ningún taxón alcanza el doble de ocurrencias que el segundo"
    );
  });

  test("pt-BR: RuleTag shows the translated name", () => {
    renderIn("pt-BR", <RuleTag rule="unresolved" />);
    expect(screen.getByText("Indefinido")).toBeInTheDocument();
  });

  test("RULE_INFO keeps the English texts", () => {
    expect(BeanSelectionRules.RULE_INFO.majority.label).toBe("Majority");
    expect(BeanSelectionRules.RULE_INFO.unresolved.summary).toBe("No consensus beans");
  });

  test("getRuleDescription is English by default and follows the given translator", () => {
    expect(BeanSelectionRules.getRuleDescription(1)).toBe("Only one consensus bean");
    expect(BeanSelectionRules.getRuleDescription(1, translateTo("pt-BR"))).toBe("Apenas um bean de consenso");
    expect(BeanSelectionRules.getRuleDescription(0, translateTo("es"))).toBe("Sin beans de consenso");
    expect(BeanSelectionRules.getRuleDescription(2, translateTo("zh-CN"))).toBe(
      "出现次数是第二常见分类单元的两倍"
    );
  });
});

describe("ResultsPaginationStats", () => {
  test("pt-BR: 'registro' agrees with the total", () => {
    const { unmount } = renderIn("pt-BR", <ResultsPaginationStats total={1} groups={1} groupedBy={ViewType.Table} />);
    expect(cellTexts()).toEqual(["1", "registro"]);
    unmount();

    renderIn("pt-BR", <ResultsPaginationStats total={42} groups={1} groupedBy={ViewType.Table} />);
    expect(cellTexts()).toEqual(["42", "registros"]);
  });

  test("pt-BR: a filtered table reads '<shown> de <total> registros'", () => {
    renderIn("pt-BR", <ResultsPaginationStats total={42} shown={3} groups={1} groupedBy={ViewType.Table} />);
    expect(cellTexts()).toEqual(["3", "de", "42", "registros"]);
  });

  test("es: 'grupo' agrees with the number of groups", () => {
    const { unmount } = renderIn(
      "es",
      <ResultsPaginationStats total={42} groups={1} groupedBy={ViewType.GroupedBySubject} />
    );
    expect(cellTexts()).toEqual(["42", "en", "1", "grupo"]);
    unmount();

    renderIn(
      "es",
      <ResultsPaginationStats total={42} shown={5} groups={7} groupedBy={ViewType.GroupedByTaxonomy} />
    );
    expect(cellTexts()).toEqual(["5", "de", "42", "en", "7", "grupos"]);
  });

  test("zh-CN: the numbers go where the sentence puts them", () => {
    renderIn("zh-CN", <ResultsPaginationStats total={42} shown={3} groups={1} groupedBy={ViewType.Table} />);
    expect(cellTexts()).toEqual(["42", "条记录中的", "3", "条"]);
  });

  test("English keeps one cell per number and per word when filtered", () => {
    render(<ResultsPaginationStats total={42} shown={3} groups={7} groupedBy={ViewType.GroupedBySubject} />);
    expect(cellTexts()).toEqual(["3", "of", "42", "in", "7", "groups"]);
  });
});

describe("SortStatus", () => {
  test.each<[Locale, string, string]>([
    ["pt-BR", "Ordenado por táxon proposto, Z → A", "Ordem original"],
    ["es", "Ordenado por taxón propuesto, Z → A", "Orden original"],
    ["zh-CN", "按建议分类单元排序，Z → A", "原始顺序"],
  ])("%s: reads '%s'", (locale, status, reset) => {
    renderIn(locale, <SortStatus sort={{ key: "taxon", direction: "desc" }} onReset={jest.fn()} />);
    expect(screen.getByText(status)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: reset })).toBeInTheDocument();
  });
});

describe("CompositionBar", () => {
  const taxon = makeTaxon({
    consensusBeans: [7, 6, 5, 4, 3, 2, 1].map((occurrences, index) =>
      makeBean({ identifier: `genus-${index}`, rank: "genus", occurrences })
    ),
  });

  test("pt-BR: the label is translated, the taxon names are not", () => {
    renderIn("pt-BR", <CompositionBar taxon={taxon} />);
    expect(screen.getByRole("img")).toHaveAttribute(
      "aria-label",
      "Composição: Genus 0 ×7, Genus 1 ×6, Genus 2 ×5, Genus 3 ×4, Genus 4 ×3, Genus 5 ×2, Genus 6 ×1"
    );
    expect(screen.getByTitle("mais 2")).toHaveTextContent("+2");
    expect(screen.getByTitle("Genus 0 ×7")).toBeInTheDocument();
  });

  test("zh-CN: no beans and the hidden count", () => {
    const { unmount } = renderIn("zh-CN", <CompositionBar taxon={makeTaxon({ consensusBeans: [] })} />);
    expect(screen.getByRole("img")).toHaveAttribute("aria-label", "组成：无共识 bean");
    unmount();

    renderIn("zh-CN", <CompositionBar taxon={taxon} />);
    expect(screen.getByTitle("另有 2 个")).toBeInTheDocument();
  });
});

describe("FilterBar", () => {
  const tokens = parseFilter("q:SRR207 rank:genus rule:majority id>=97 bits<500 no:match bacillus");

  test("pt-BR: chips, buttons and labels are translated; the typed values are not", () => {
    renderIn("pt-BR", <FilterBar tokens={tokens} tree={TREE} onChange={jest.fn()} />);

    expect(screen.getAllByTestId("filter-chip").map((chip) => chip.textContent)).toEqual([
      "Query: SRR207",
      "Nível taxonômico: genus",
      "Regra: majority",
      "Identidade >= 97%",
      "Bit score < 500",
      "Apenas sem correspondência",
      '"bacillus"',
    ]);
    expect(screen.getByRole("button", { name: "Remover filtro Regra: majority" })).toBeInTheDocument();

    const input = screen.getByRole("combobox", { name: "Filtrar registros" });
    expect(input).toHaveAttribute("placeholder", "Adicionar um filtro…");
    expect(screen.getByRole("button", { name: "Limpar filtros" })).toBeInTheDocument();

    // the inserted syntax is the same in every language
    expect(screen.getByRole("button", { name: "+ Nível taxonômico" })).toHaveAttribute("title", "Inserir rank:");
    expect(screen.getByRole("button", { name: "+ Identidade" })).toHaveAttribute("title", "Inserir id>=");
    expect(screen.getByRole("button", { name: "Sem correspondência" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Com correspondência" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: "Árvore taxonômica" })).toBeInTheDocument();
  });

  test.each<[Locale, string]>([
    ["pt-BR", 'Filtrar registros… ex.: q:SRR207 t:"bacillus" id>=97'],
    ["es", 'Filtrar registros… p. ej. q:SRR207 t:"bacillus" id>=97'],
    ["zh-CN", '筛选记录… 例如 q:SRR207 t:"bacillus" id>=97'],
  ])("%s: the empty placeholder keeps the filter syntax as typed", (locale, placeholder) => {
    renderIn(locale, <FilterBar tokens={[]} tree={TREE} onChange={jest.fn()} />);
    expect(screen.getByRole("combobox")).toHaveAttribute("placeholder", placeholder);
  });

  test("localizedTokenLabel follows the translator; tokenLabel stays English", () => {
    const [query, , rule, identity, bits, unmatched] = tokens;
    expect(localizedTokenLabel(query, translateTo("es"))).toBe("Consulta: SRR207");
    expect(localizedTokenLabel(rule, translateTo("es"))).toBe("Regla: majority");
    expect(localizedTokenLabel(identity, translateTo("zh-CN"))).toBe("一致性 >= 97%");
    expect(localizedTokenLabel(bits, translateTo("zh-CN"))).toBe("比特得分 < 500");
    expect(localizedTokenLabel(unmatched, translateTo("es"))).toBe("Solo sin coincidencia");
    expect(localizedTokenLabel(identity)).toBe("Identity >= 97%");
    expect(tokens.map(tokenLabel)).toContain("Unmatched only");
  });

  test("the values suggested for rule: are the rule kinds the filter matches", () => {
    const index = buildSuggestionIndex([
      makeResult(),
      makeResult({ query: "query-2" }),
      makeResult({ query: "query-3", taxon: null as any }),
    ]);
    expect(index.rule).toEqual([
      { value: "unanimous", count: 2 },
      { value: "unresolved", count: 1 },
    ]);
  });
});

describe("WrapCharacterControl", () => {
  test("pt-BR: the texts are translated and the read names are not", () => {
    renderIn("pt-BR", <WrapCharacterControl value="." onChange={jest.fn()} queries={ZYMO_LIKE} />);
    openWrapControls();

    expect(screen.getByText("Agrupar por prefixo")).toBeInTheDocument();
    const input = screen.getByLabelText("Caractere separador");
    expect(input).toHaveAttribute("placeholder", "Digite um caractere");
    expect(input).toHaveAttribute(
      "title",
      'Agrupa as queries pelo texto antes deste caractere; por exemplo, "." agrupa SRR20752596.1_size_54 em SRR20752596 (pressione Enter)'
    );
    expect(screen.getByRole("button", { name: "Limpar caractere separador" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: 'Usar "." como caractere separador (2 grupos)' })
    ).toHaveTextContent(".2 grupos");

    const preview = screen.getByTestId("wrap-preview");
    expect(preview).toHaveTextContent("AntesSRR20752596.1_size_54DepoisSRR20752596");
  });

  test.each<[Locale, string, string]>([
    ["es", 'Usar " " como carácter separador (2 grupos)', "espacio2 grupos"],
    ["zh-CN", "使用“ ”作为分隔符（2 组）", "空格2 组"],
  ])("%s: a space suggestion is named", (locale, name, text) => {
    renderIn(
      locale,
      <WrapCharacterControl value={undefined} onChange={jest.fn()} queries={["a 1", "a 2", "b 1", "b 2"]} />
    );
    openWrapControls();
    expect(screen.getByRole("button", { name })).toHaveTextContent(text);
  });
});

describe("WrapCharacterControl closed row", () => {
  test.each<[Locale, string]>([
    ["pt-BR", "Agrupar por prefixo 1 sugestão"],
    ["es", "Agrupar por prefijo 1 sugerencia"],
    ["zh-CN", "按前缀分组 1 个建议"],
  ])("%s: the suggestions notice is translated", (locale, name) => {
    renderIn(locale, <WrapCharacterControl value={undefined} onChange={jest.fn()} queries={ZYMO_LIKE} />);
    expect(screen.getByTestId("wrap-toggle")).toHaveAccessibleName(name);
  });
});

describe("GroupPager", () => {
  const groups = (names: string[]): PagerGroup[] => names.map((name, i) => ({ name, label: name, count: i + 1 }));

  async function renderPager(locale: Locale, names: string[], current = 0) {
    renderIn(
      locale,
      <GroupPager groups={groups(names)} current={current} onNavigate={jest.fn()}>
        <div>content</div>
      </GroupPager>
    );
    // let the sidebar virtualizer measure its entries
    await act(async () => {});
  }

  test("pt-BR: the group count agrees in number", async () => {
    await renderPager("pt-BR", ["SRR20752596"]);
    const sidebar = screen.getByRole("navigation", { name: "Grupos" });
    expect(sidebar).toHaveTextContent("1 grupo");
    expect(sidebar).not.toHaveTextContent("1 grupos");
    expect(within(sidebar).getByRole("button")).toHaveTextContent("SRR20752596");
  });

  test("es: the count and the navigation buttons are translated", async () => {
    await renderPager("es", ["alpha", "beta", "gamma"], 1);
    expect(screen.getByRole("navigation", { name: "Grupos" })).toHaveTextContent("3 grupos");
    expect(screen.getAllByRole("button", { name: "Grupo anterior" })).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: "Grupo siguiente" })).toHaveLength(2);
  });

  test("zh-CN: the count and the navigation buttons are translated", async () => {
    await renderPager("zh-CN", ["alpha", "beta", "gamma"], 1);
    expect(screen.getByRole("navigation", { name: "分组" })).toHaveTextContent("3 个分组");
    expect(screen.getAllByRole("button", { name: "上一组" })).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: "下一组" })).toHaveLength(2);
  });
});

describe("TaxonomyTreeModal", () => {
  test("es: the texts are translated; the lineage names and ranks are not", () => {
    renderIn("es", <TaxonomyTreeModal tree={TREE} onPick={jest.fn()} onClose={jest.fn()} />);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent("Árbol taxonómico");
    expect(dialog).toHaveTextContent(
      "Expande los linajes con las flechas; haz clic en un nombre para mostrar solo los registros que contiene."
    );
    expect(screen.getByRole("tree", { name: "Árbol taxonómico" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Contraer bacteria" })).toBeInTheDocument();

    const name = screen.getByTitle("Filtrar por bacteria");
    expect(name).toHaveTextContent("Bacteria");
    expect(name.parentElement).toHaveTextContent(/^BacteriaDomain×5$/);
  });

  test.each<[Locale, string]>([
    ["pt-BR", "Este resultado não tem taxonomia."],
    ["zh-CN", "此结果不含分类信息。"],
  ])("%s: an empty tree reads '%s'", (locale, text) => {
    renderIn(locale, <TaxonomyTreeModal tree={[]} onPick={jest.fn()} onClose={jest.fn()} />);
    expect(screen.getByRole("dialog")).toHaveTextContent(text);
  });
});
