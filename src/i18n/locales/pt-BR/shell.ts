import type { Translation } from "@/i18n";
import type { shell as source } from "../en/shell";

export const shell: Translation<typeof source> = {
  logoAlt: "Logo do Blutils UI",
  badges: { production: "Em produção", research: "Pesquisa ativa" },
  // Short on purpose: the navigation bar must stay compact.
  nav: {
    explorer: "Explorar",
    databases: "Bancos",
    docs: "Docs",
    tools: "Ferramentas",
    toolsTitle: "Ferramentas de Bioinformática",
  },
  loading: "Carregando…",
  footer: {
    tagline: "Parte do grupo Bioinformatics Tools · explorador de resultados do blutils",
    databases: "Bancos de dados",
    documentation: "Documentação",
    tools: "Ferramentas de Bioinformática",
    rights: "© {year} Lepista Bioinformatics Lab. Todos os direitos reservados.",
  },
  theme: {
    auto: "Sistema",
    light: "Claro",
    dark: "Escuro",
    toggle: "Tema: {current} (mudar para {next})",
  },
  language: "Idioma",
  copy: { idle: "Copiar", done: "Copiado" },
  notFound: { title: "Página não encontrada", back: "Voltar para a {link}", homepage: "página inicial" },
  serverError: {
    title: "Ah, não!",
    body: "Desta vez nós erramos feio",
    back: "Tente de novo mais tarde ou volte para a {link}",
    homepage: "página inicial",
    imageAlt: "Erro interno do servidor",
  },
};
