import type { Translation } from "@/i18n";
import type { records as source } from "../en/records";

export const records: Translation<typeof source> = {
  columns: {
    query: "查询序列",
    taxonomy: "分类",
    taxon: "建议分类单元",
    rule: "规则",
    composition: "组成",
  },
  sort: {
    by: {
      query: "按查询序列排序",
      taxonomy: "按分类排序",
      taxon: "按建议分类单元排序",
    },
    status: {
      query: "按查询序列排序，{order}",
      taxonomy: "按分类排序，{order}",
      taxon: "按建议分类单元排序，{order}",
    },
    reset: "原始顺序",
  },
  item: { noMatch: "无显著匹配" },
  composition: {
    bits: "bits",
    label: "组成：{beans}",
    empty: "组成：无共识 bean",
    more: { other: "另有 {count} 个" },
  },
  stats: {
    records: { other: "共 {total} 条记录" },
    filteredRecords: { other: "{total} 条记录中的 {shown} 条" },
    grouped: { other: "{total} 条记录，分为 {groups} 组" },
    filteredGrouped: { other: "{total} 条记录中的 {shown} 条，分为 {groups} 组" },
  },
  pager: {
    label: "分组",
    count: { other: "{count} 个分组" },
    previous: "上一组",
    next: "下一组",
  },
  wrap: {
    notice: { other: "{count} 个建议" },
    title: "按前缀分组",
    description: "在指定字符处切分每条查询序列的名称，并按该字符之前的部分对记录分组。",
    label: "分隔符",
    placeholder: "输入一个字符",
    hint: "按此字符之前的文本对查询序列分组，例如“{character}”会把 {query} 归入 {subject}（按 Enter 确认）",
    clear: "清除分隔符",
    apply: "按 Enter 应用",
    suggested: "建议",
    space: "空格",
    use: { other: "使用“{character}”作为分隔符（{count} 组）" },
    groups: { other: "{count} 组" },
    before: "分组前",
    after: "分组后",
  },
  tree: {
    title: "分类树",
    help: "点击箭头展开谱系；点击名称可只显示其下的记录。",
    empty: "此结果不含分类信息。",
    expand: "展开 {name}",
    collapse: "折叠 {name}",
    filterBy: "按 {path} 筛选",
  },
  rules: {
    unanimous: {
      label: "一致",
      summary: "只有一个共识 bean",
      explanation: "所有进入共识的参考序列命中都指向同一个分类单元，因此直接建议该分类单元。",
    },
    majority: {
      label: "多数",
      summary: "出现次数是第二常见分类单元的两倍",
      explanation: "多个分类单元相互竞争。出现次数最多的分类单元至少是第二名的两倍，因此被建议。",
    },
    ambiguous: {
      label: "不明确",
      summary: "没有分类单元的出现次数达到第二名的两倍",
      explanation:
        "多个分类单元相互竞争，且没有一个的出现次数至少是第二名的两倍，因此不会建议比共识分类单元更具体的分类单元。",
    },
    unresolved: {
      label: "未解析",
      summary: "无共识 bean",
      explanation: "该记录没有共识 bean（无显著匹配，或引擎未给出），因此无法据此建议分类单元。",
    },
  },
  ruleBadge: {
    label: "规则：{rule}。查看规则说明",
    modalTitle: "建议分类单元是如何选出的",
    intro:
      "每条记录都保留共识 bean（候选分类单元及支持各分类单元的参考序列命中数）。规则说明了最可能的分类单元是如何从中选出的。",
  },
  filter: {
    label: "筛选记录",
    placeholder: "筛选记录… 例如 {example}",
    placeholderMore: "添加筛选条件…",
    clear: "清除筛选",
    remove: "移除筛选条件 {filter}",
    insert: "插入 {prefix}",
    prefixes: {
      query: "查询序列",
      taxonomy: "分类",
      rank: "分类等级",
      rule: "规则",
      identity: "一致性",
      bitScore: "比特得分",
    },
    suggestions: {
      q: "查询序列建议",
      t: "分类建议",
      rank: "分类等级建议",
      rule: "规则建议",
    },
    matched: "有匹配",
    unmatched: "无匹配",
    taxonomyTree: "分类树",
    chip: {
      q: "查询序列：{value}",
      t: "分类：{value}",
      rank: "分类等级：{value}",
      rule: "规则：{value}",
      id: "一致性 {op} {value}%",
      bits: "比特得分 {op} {value}",
      matched: "仅有匹配",
      unmatched: "仅无匹配",
    },
  },
};
