import type { Translation } from "@/i18n";
import type { records as source } from "../en/records";

export const records: Translation<typeof source> = {
  columns: {
    query: "Consulta",
    taxonomy: "Taxonomía",
    taxon: "Taxón propuesto",
    rule: "Regla",
    composition: "Composición",
  },
  sort: {
    by: {
      query: "Ordenar por consulta",
      taxonomy: "Ordenar por taxonomía",
      taxon: "Ordenar por taxón propuesto",
    },
    status: {
      query: "Ordenado por consulta, {order}",
      taxonomy: "Ordenado por taxonomía, {order}",
      taxon: "Ordenado por taxón propuesto, {order}",
    },
    reset: "Orden original",
  },
  item: { noMatch: "Sin coincidencia significativa" },
  composition: {
    bits: "bits",
    label: "Composición: {beans}",
    empty: "Composición: sin beans de consenso",
    more: { one: "{count} más", other: "{count} más" },
  },
  stats: {
    records: { one: "{total} registro", other: "{total} registros" },
    filteredRecords: { one: "{shown} de {total} registro", other: "{shown} de {total} registros" },
    grouped: { one: "{total} en {groups} grupo", other: "{total} en {groups} grupos" },
    filteredGrouped: {
      one: "{shown} de {total} en {groups} grupo",
      other: "{shown} de {total} en {groups} grupos",
    },
  },
  pager: {
    label: "Grupos",
    count: { one: "{count} grupo", other: "{count} grupos" },
    previous: "Grupo anterior",
    next: "Grupo siguiente",
  },
  wrap: {
    notice: { one: "{count} sugerencia", other: "{count} sugerencias" },
    title: "Agrupar por prefijo",
    description: "Divide cada consulta en un carácter y agrupa los registros por la parte que queda antes.",
    label: "Carácter separador",
    placeholder: "Escribe un carácter",
    hint: 'Agrupa las consultas por el texto anterior a este carácter; por ejemplo, "{character}" agrupa {query} en {subject} (presiona Enter)',
    clear: "Borrar carácter separador",
    apply: "Presiona Enter para aplicar",
    suggested: "Sugerencias",
    space: "espacio",
    use: {
      one: 'Usar "{character}" como carácter separador ({count} grupo)',
      other: 'Usar "{character}" como carácter separador ({count} grupos)',
    },
    groups: { one: "{count} grupo", other: "{count} grupos" },
    before: "Antes",
    after: "Después",
  },
  tree: {
    title: "Árbol taxonómico",
    help: "Expande los linajes con las flechas; haz clic en un nombre para mostrar solo los registros que contiene.",
    empty: "Este resultado no tiene taxonomía.",
    expand: "Expandir {name}",
    collapse: "Contraer {name}",
    filterBy: "Filtrar por {path}",
  },
  rules: {
    unanimous: {
      label: "Unánime",
      summary: "Un solo bean de consenso",
      explanation:
        "Todos los hits de referencia que llegaron al consenso coinciden en un único taxón, así que ese taxón se propone directamente.",
    },
    majority: {
      label: "Mayoría",
      summary: "El doble de ocurrencias que el segundo taxón más frecuente",
      explanation:
        "Varios taxones compiten. Se propone el más frecuente porque tiene al menos el doble de ocurrencias que el segundo.",
    },
    ambiguous: {
      label: "Ambiguo",
      summary: "Ningún taxón alcanza el doble de ocurrencias que el segundo",
      explanation:
        "Varios taxones compiten y ninguno tiene al menos el doble de ocurrencias que el segundo, así que no se propone un taxón más específico que el del consenso.",
    },
    unresolved: {
      label: "Indefinido",
      summary: "Sin beans de consenso",
      explanation:
        "El registro no tiene beans de consenso (no hubo coincidencia significativa, o el motor no informó ninguno), así que no se puede proponer un taxón a partir de ellos.",
    },
  },
  ruleBadge: {
    label: "Regla: {rule}. Ver cómo funcionan las reglas",
    modalTitle: "Cómo se elige el taxón propuesto",
    intro:
      "Cada registro conserva los beans de consenso (taxones candidatos y cuántos hits de referencia respaldan a cada uno). La regla indica cómo se eligió entre ellos el taxón más probable.",
  },
  filter: {
    label: "Filtrar registros",
    placeholder: "Filtrar registros… p. ej. {example}",
    placeholderMore: "Agregar un filtro…",
    clear: "Borrar filtros",
    remove: "Quitar filtro {filter}",
    insert: "Insertar {prefix}",
    prefixes: {
      query: "Consulta",
      taxonomy: "Taxonomía",
      rank: "Rango",
      rule: "Regla",
      identity: "Identidad",
      bitScore: "Bit score",
    },
    suggestions: {
      q: "Sugerencias de consulta",
      t: "Sugerencias de taxonomía",
      rank: "Sugerencias de rango",
      rule: "Sugerencias de regla",
    },
    matched: "Con coincidencia",
    unmatched: "Sin coincidencia",
    taxonomyTree: "Árbol taxonómico",
    chip: {
      q: "Consulta: {value}",
      t: "Taxonomía: {value}",
      rank: "Rango: {value}",
      rule: "Regla: {value}",
      id: "Identidad {op} {value}%",
      bits: "Bit score {op} {value}",
      matched: "Solo con coincidencia",
      unmatched: "Solo sin coincidencia",
    },
  },
};
