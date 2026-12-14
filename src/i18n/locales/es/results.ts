import type { Translation } from "@/i18n";
import type { results as source } from "../en/results";

export const results: Translation<typeof source> = {
  views: { label: "Vista", table: "Tabla", byTaxonomy: "Por taxonomía", bySubject: "Por muestra" },
  display: { label: "Presentación", list: "lista", charts: "gráficos" },
  reset: { label: "Reiniciar", title: "Cerrar este resultado y cargar otro archivo" },
  empty: "Ningún registro coincide con el filtro.",
  unidentified: "Sin identificar",
  list: { records: "Registros", groupRecords: "Registros del grupo" },
  loader: {
    title: "Abre tus resultados",
    description: "Carga el {file} que generó tu ejecución de Blutils para explorar el consenso taxonómico.",
    choose: "Elige tu archivo de resultados",
    chooseHint: "{file} de tu ejecución",
    changeHint: "Haz clic para elegir otro archivo",
    submit: "Ver resultados",
    sample: {
      prompt: "¿Es tu primera vez con Blutils? {action} {note}",
      action: "Carga un conjunto de datos de ejemplo",
      note: "(comunidad mock ZymoBIOMICS, ITS, relaxed)",
    },
    errors: {
      invalidFile:
        "Ese archivo no es un resultado válido de Blutils. Comprueba que sea el {file} que generó tu ejecución.",
      sample: "No se pudo cargar el conjunto de datos de ejemplo. Inténtalo de nuevo.",
      url: "No se pudo cargar el archivo de resultados. Revisa la URL e inténtalo de nuevo.",
    },
  },
  modal: {
    noMatch: "Sin coincidencia significativa",
    sections: {
      proposedTaxon: "Taxón propuesto",
      composition: "Composición",
      taxonomy: "Taxonomía",
      details: "Detalles",
      rule: "Regla",
      beans: { one: "Bean de consenso ({count})", other: "Beans de consenso ({count})" },
    },
    mostProbable: "Más probable: {taxon}",
    details: {
      run: "Ejecución",
      reachedRank: "Rango alcanzado",
      maxAllowedRank: "Rango máximo permitido",
      singleMatch: "Coincidencia única",
      mutated: "Modificado",
      yes: "Sí",
      no: "No",
    },
    accessions: "Números de acceso",
  },
};
