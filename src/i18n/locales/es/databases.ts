import type { Translation } from "@/i18n";
import type { databases as source } from "../en/databases";

export const databases: Translation<typeof source> = {
  title: "Bases de datos de referencia",
  intro:
    "Bases de datos de marcadores que Blutils descarga y construye por ti. Elige una para ver qué contiene y los comandos para usarla.",
  catalog: {
    label: "Catálogo",
    filter: { label: "Filtrar bases de datos", byMarker: "Filtrar por marcador", allMarkers: "Todos" },
    list: "Bases de datos",
    empty: "Ninguna base de datos coincide con este filtro.",
  },
  details: {
    label: "Detalles de la base de datos",
    placeholder: "Selecciona una base de datos para ver sus detalles y los comandos para usarla en la CLI.",
    provider: "Proveedor",
    group: "Grupo",
    suggestedTaxon: "--taxon sugerido",
    sequences: "Secuencias",
    compressedSize: "Tamaño comprimido",
    lastUpdate: "Última actualización",
    loading: "Cargando datos actualizados…",
    error:
      "No se pudieron cargar los datos actualizados del proveedor. Los comandos de abajo siguen funcionando.",
    sourceArchive: "Archivo de origen",
  },
  cli: {
    title: "Cómo usarla en la CLI",
    outputDirectory: "Directorio de salida",
    stepHeading: "{number}. {title}",
    copy: "Copiar comando: {title}",
    steps: {
      install: {
        title: "Instala la CLI",
        description: "Instala el binario blu con Cargo, el gestor de paquetes de Rust.",
      },
      check: {
        title: "Verifica el equipo",
        description:
          "NCBI BLAST+ debe estar instalado; este comando verifica las herramientas de las que depende blu.",
      },
      download: {
        title: "Descarga y construye la base de datos",
        description:
          "Descarga el archivo de BLAST, verifica su MD5 y construye la base de datos de taxonomía de Blutils. Requiere curl y tar, y también descarga el volcado de taxonomía de NCBI (una descarga grande).",
      },
      classify: {
        title: "Clasifica tus secuencias",
        description:
          "query.fna es tu archivo FASTA. El JSON de resultado se puede cargar en la página Explorar de este visor.",
      },
    },
  },
};
