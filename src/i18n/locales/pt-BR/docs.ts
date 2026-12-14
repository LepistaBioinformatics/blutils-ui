import type { Translation } from "@/i18n";
import type { docs as source } from "../en/docs";

export const docs: Translation<typeof source> = {
  sidebar: { heading: "Documentação" },
  chapters: {
    overview: "Visão geral",
    createDatabase: "Criar o banco de dados",
    runBlast: "Executar o BLAST e o consenso",
    onlineViewer: "Visualizador online",
  },
  // Shown when a chapter has no translation and the English one is served.
  englishOnly: "Desculpe, este capítulo por enquanto só está disponível em inglês.",
  loading: "Carregando a documentação…",
  error: {
    title: "Não foi possível carregar esta página",
    body: "A documentação é obtida do repositório público do Blutils. Verifique sua conexão e tente de novo, ou consulte-a no {link}.",
  },
  params: {
    label: "Parâmetros dos comandos",
    hint: "Informe seus próprios valores e os comandos desta página os acompanham.",
  },
  copyCode: "Copiar código: {firstLine}",
};
