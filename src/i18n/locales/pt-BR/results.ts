import type { Translation } from "@/i18n";
import type { results as source } from "../en/results";

export const results: Translation<typeof source> = {
  views: { label: "Visualização", table: "Tabela", byTaxonomy: "Por taxonomia", bySubject: "Por amostra" },
  display: { label: "Exibição", list: "lista", charts: "gráficos" },
  reset: { label: "Reiniciar", title: "Fechar este resultado e carregar outro arquivo" },
  empty: "Nenhum registro corresponde ao filtro.",
  unidentified: "Não identificado",
  list: { records: "Registros", groupRecords: "Registros do grupo" },
  loader: {
    title: "Abra seus resultados",
    description: "Carregue o {file} gerado pela sua execução do Blutils para explorar o consenso taxonômico.",
    choose: "Escolha seu arquivo de resultados",
    chooseHint: "{file} da sua execução",
    changeHint: "Clique para escolher outro arquivo",
    submit: "Ver resultados",
    sample: {
      prompt: "Novo no Blutils? {action} {note}",
      action: "Carregue um conjunto de dados de exemplo",
      note: "(comunidade mock ZymoBIOMICS, ITS, relaxed)",
    },
    errors: {
      invalidFile:
        "Esse arquivo não é um resultado válido do Blutils. Verifique se é o {file} gerado pela sua execução.",
      sample: "Não foi possível carregar o conjunto de dados de exemplo. Tente novamente.",
      url: "Não foi possível carregar o arquivo de resultados. Verifique a URL e tente novamente.",
    },
  },
  modal: {
    noMatch: "Sem correspondência significativa",
    sections: {
      proposedTaxon: "Táxon proposto",
      composition: "Composição",
      taxonomy: "Taxonomia",
      details: "Detalhes",
      rule: "Regra",
      beans: { one: "Bean de consenso ({count})", other: "Beans de consenso ({count})" },
    },
    mostProbable: "Mais provável: {taxon}",
    details: {
      run: "Execução",
      reachedRank: "Nível taxonômico alcançado",
      maxAllowedRank: "Nível taxonômico máximo permitido",
      singleMatch: "Correspondência única",
      mutated: "Modificado",
      yes: "Sim",
      no: "Não",
    },
    accessions: "Números de acesso",
  },
};
