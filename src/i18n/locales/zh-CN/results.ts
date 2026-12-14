import type { Translation } from "@/i18n";
import type { results as source } from "../en/results";

export const results: Translation<typeof source> = {
  views: { label: "视图", table: "表格", byTaxonomy: "按分类", bySubject: "按样本" },
  display: { label: "显示方式", list: "列表", charts: "图表" },
  reset: { label: "重置", title: "关闭当前结果并加载其他文件" },
  empty: "没有符合筛选条件的记录。",
  unidentified: "未鉴定",
  list: { records: "记录", groupRecords: "分组记录" },
  loader: {
    title: "打开结果文件",
    description: "加载 Blutils 运行生成的 {file}，浏览分类共识结果。",
    choose: "选择结果文件",
    chooseHint: "运行生成的 {file}",
    changeHint: "点击选择其他文件",
    submit: "查看结果",
    sample: {
      prompt: "初次使用 Blutils？{action}{note}",
      action: "加载示例数据集",
      note: "（ZymoBIOMICS 模拟群落，ITS，relaxed）",
    },
    errors: {
      invalidFile: "该文件不是有效的 Blutils 结果。请确认它是运行生成的 {file}。",
      sample: "无法加载示例数据集，请重试。",
      url: "无法加载结果文件，请检查 URL 后重试。",
    },
  },
  modal: {
    noMatch: "无显著匹配",
    sections: {
      proposedTaxon: "建议分类单元",
      composition: "组成",
      taxonomy: "分类",
      details: "详情",
      rule: "规则",
      beans: { other: "共识 bean（{count}）" },
    },
    mostProbable: "最可能：{taxon}",
    details: {
      run: "运行",
      reachedRank: "达到的分类等级",
      maxAllowedRank: "允许的最高分类等级",
      singleMatch: "唯一匹配",
      mutated: "已调整",
      yes: "是",
      no: "否",
    },
    accessions: "登录号",
  },
};
