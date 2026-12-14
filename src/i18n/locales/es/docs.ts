import type { Translation } from "@/i18n";
import type { docs as source } from "../en/docs";

export const docs: Translation<typeof source> = {
  sidebar: { heading: "Documentación" },
  chapters: {
    overview: "Introducción",
    createDatabase: "Crear la base de datos",
    runBlast: "Ejecutar BLAST y el consenso",
    onlineViewer: "Visor en línea",
  },
  // Shown when a chapter has no translation and the English one is served.
  englishOnly: "Lo sentimos, este capítulo por ahora solo está disponible en inglés.",
  loading: "Cargando la documentación…",
  error: {
    title: "No se pudo cargar esta página",
    body: "La documentación se obtiene del repositorio público de Blutils. Revisa tu conexión e inténtalo de nuevo, o consúltala en {link}.",
  },
  params: {
    label: "Parámetros de los comandos",
    hint: "Escribe tus propios valores y los comandos de esta página se adaptan a ellos.",
  },
  copyCode: "Copiar código: {firstLine}",
};
