import type { Translation } from "@/i18n";
import type { databases as source } from "../en/databases";

export const databases: Translation<typeof source> = {
  title: "Bancos de dados de referência",
  intro:
    "Bancos de dados de marcadores que o Blutils baixa e monta para você. Escolha um para ver o que ele contém e os comandos para usá-lo.",
  catalog: {
    label: "Catálogo",
    filter: { label: "Filtrar bancos de dados", byMarker: "Filtrar por marcador", allMarkers: "Todos" },
    list: "Bancos de dados",
    empty: "Nenhum banco de dados corresponde a este filtro.",
  },
  details: {
    label: "Detalhes do banco de dados",
    placeholder: "Selecione um banco de dados para ver os detalhes e os comandos para usá-lo na CLI.",
    provider: "Provedor",
    group: "Grupo",
    suggestedTaxon: "--taxon sugerido",
    sequences: "Sequências",
    compressedSize: "Tamanho compactado",
    lastUpdate: "Última atualização",
    loading: "Carregando dados atualizados…",
    error:
      "Não foi possível carregar os dados atualizados do provedor. Os comandos abaixo continuam funcionando.",
    sourceArchive: "Arquivo de origem",
  },
  cli: {
    title: "Como usar na CLI",
    outputDirectory: "Diretório de saída",
    stepHeading: "{number}. {title}",
    copy: "Copiar comando: {title}",
    steps: {
      install: {
        title: "Instale a CLI",
        description: "Instala o binário blu com o Cargo, o gerenciador de pacotes do Rust.",
      },
      check: {
        title: "Verifique o ambiente",
        description:
          "O NCBI BLAST+ precisa estar instalado; este comando verifica as ferramentas das quais o blu depende.",
      },
      download: {
        title: "Baixe e monte o banco de dados",
        description:
          "Baixa o arquivo do BLAST, confere o MD5 e monta o banco de dados de taxonomia do Blutils. Requer curl e tar, e também baixa o dump de taxonomia do NCBI (um download grande).",
      },
      classify: {
        title: "Classifique suas sequências",
        description:
          "query.fna é o seu arquivo FASTA. O JSON de resultado pode ser carregado na página Explorar deste visualizador.",
      },
    },
  },
};
