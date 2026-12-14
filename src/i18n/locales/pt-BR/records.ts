import type { Translation } from "@/i18n";
import type { records as source } from "../en/records";

export const records: Translation<typeof source> = {
  columns: {
    query: "Query",
    taxonomy: "Taxonomia",
    taxon: "Táxon proposto",
    rule: "Regra",
    composition: "Composição",
  },
  sort: {
    by: {
      query: "Ordenar por query",
      taxonomy: "Ordenar por taxonomia",
      taxon: "Ordenar por táxon proposto",
    },
    status: {
      query: "Ordenado por query, {order}",
      taxonomy: "Ordenado por taxonomia, {order}",
      taxon: "Ordenado por táxon proposto, {order}",
    },
    reset: "Ordem original",
  },
  item: { noMatch: "Sem correspondência significativa" },
  composition: {
    bits: "bits",
    label: "Composição: {beans}",
    empty: "Composição: sem beans de consenso",
    more: { one: "mais {count}", other: "mais {count}" },
  },
  stats: {
    records: { one: "{total} registro", other: "{total} registros" },
    filteredRecords: { one: "{shown} de {total} registro", other: "{shown} de {total} registros" },
    grouped: { one: "{total} em {groups} grupo", other: "{total} em {groups} grupos" },
    filteredGrouped: {
      one: "{shown} de {total} em {groups} grupo",
      other: "{shown} de {total} em {groups} grupos",
    },
  },
  pager: {
    label: "Grupos",
    count: { one: "{count} grupo", other: "{count} grupos" },
    previous: "Grupo anterior",
    next: "Próximo grupo",
  },
  wrap: {
    notice: { one: "{count} sugestão", other: "{count} sugestões" },
    title: "Agrupar por prefixo",
    description: "Divide cada query em um caractere e agrupa os registros pela parte que vem antes dele.",
    label: "Caractere separador",
    placeholder: "Digite um caractere",
    hint: 'Agrupa as queries pelo texto antes deste caractere; por exemplo, "{character}" agrupa {query} em {subject} (pressione Enter)',
    clear: "Limpar caractere separador",
    apply: "Pressione Enter para aplicar",
    suggested: "Sugestões",
    space: "espaço",
    use: {
      one: 'Usar "{character}" como caractere separador ({count} grupo)',
      other: 'Usar "{character}" como caractere separador ({count} grupos)',
    },
    groups: { one: "{count} grupo", other: "{count} grupos" },
    before: "Antes",
    after: "Depois",
  },
  tree: {
    title: "Árvore taxonômica",
    help: "Expanda as linhagens com as setas; clique em um nome para mostrar apenas os registros abaixo dele.",
    empty: "Este resultado não tem taxonomia.",
    expand: "Expandir {name}",
    collapse: "Recolher {name}",
    filterBy: "Filtrar por {path}",
  },
  rules: {
    unanimous: {
      label: "Unânime",
      summary: "Apenas um bean de consenso",
      explanation:
        "Todos os hits de referência que chegaram ao consenso concordam em um único táxon, então esse táxon é proposto diretamente.",
    },
    majority: {
      label: "Maioria",
      summary: "O dobro das ocorrências do segundo táxon mais frequente",
      explanation:
        "Vários táxons competem. O mais frequente é proposto porque tem pelo menos o dobro das ocorrências do segundo colocado.",
    },
    ambiguous: {
      label: "Ambíguo",
      summary: "Nenhum táxon chega ao dobro das ocorrências do segundo colocado",
      explanation:
        "Vários táxons competem e nenhum tem pelo menos o dobro das ocorrências do segundo colocado, então nenhum táxon mais específico que o do consenso é proposto.",
    },
    unresolved: {
      label: "Indefinido",
      summary: "Sem beans de consenso",
      explanation:
        "O registro não tem beans de consenso (nenhuma correspondência significativa, ou o motor não informou nenhum), então nenhum táxon pode ser proposto a partir deles.",
    },
  },
  ruleBadge: {
    label: "Regra: {rule}. Ver como as regras funcionam",
    modalTitle: "Como o táxon proposto é escolhido",
    intro:
      "Cada registro guarda os beans de consenso (táxons candidatos e quantos hits de referência sustentam cada um). A regra indica como o táxon mais provável foi escolhido entre eles.",
  },
  filter: {
    label: "Filtrar registros",
    placeholder: "Filtrar registros… ex.: {example}",
    placeholderMore: "Adicionar um filtro…",
    clear: "Limpar filtros",
    remove: "Remover filtro {filter}",
    insert: "Inserir {prefix}",
    prefixes: {
      query: "Query",
      taxonomy: "Taxonomia",
      rank: "Nível taxonômico",
      rule: "Regra",
      identity: "Identidade",
      bitScore: "Bit score",
    },
    suggestions: {
      q: "Sugestões de query",
      t: "Sugestões de taxonomia",
      rank: "Sugestões de nível taxonômico",
      rule: "Sugestões de regra",
    },
    matched: "Com correspondência",
    unmatched: "Sem correspondência",
    taxonomyTree: "Árvore taxonômica",
    chip: {
      q: "Query: {value}",
      t: "Taxonomia: {value}",
      rank: "Nível taxonômico: {value}",
      rule: "Regra: {value}",
      id: "Identidade {op} {value}%",
      bits: "Bit score {op} {value}",
      matched: "Apenas com correspondência",
      unmatched: "Apenas sem correspondência",
    },
  },
};
