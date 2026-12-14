import type { Translation } from "@/i18n";
import type { shell as source } from "../en/shell";

export const shell: Translation<typeof source> = {
  logoAlt: "Logotipo de Blutils UI",
  badges: { production: "En producción", research: "Investigación activa" },
  // Short on purpose: the navigation bar must stay compact.
  nav: {
    explorer: "Explorar",
    databases: "Bases",
    docs: "Docs",
    tools: "Herramientas",
    toolsTitle: "Herramientas de Bioinformática",
  },
  loading: "Cargando…",
  footer: {
    tagline: "Parte del grupo Bioinformatics Tools · explorador de resultados de blutils",
    databases: "Bases de datos",
    documentation: "Documentación",
    tools: "Herramientas de Bioinformática",
    rights: "© {year} Lepista Bioinformatics Lab. Todos los derechos reservados.",
  },
  theme: {
    auto: "Sistema",
    light: "Claro",
    dark: "Oscuro",
    toggle: "Tema: {current} (cambiar a {next})",
  },
  language: "Idioma",
  copy: { idle: "Copiar", done: "Copiado" },
  notFound: { title: "Página no encontrada", back: "Volver a la {link}", homepage: "página de inicio" },
  serverError: {
    title: "¡Oh, no!",
    body: "Esta vez nos equivocamos de verdad",
    back: "Inténtalo más tarde o vuelve a la {link}",
    homepage: "página de inicio",
    imageAlt: "Error interno del servidor",
  },
};
