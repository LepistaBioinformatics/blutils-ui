import type { Translation } from "@/i18n";
import type { docs as source } from "../en/docs";

export const docs: Translation<typeof source> = {
  sidebar: { heading: "文档" },
  chapters: {
    overview: "概览",
    createDatabase: "创建数据库",
    runBlast: "运行 BLAST 并生成共识",
    onlineViewer: "在线查看器",
  },
  // Shown when a chapter has no translation and the English one is served.
  englishOnly: "抱歉，本章目前仅提供英文版。",
  loading: "正在加载文档…",
  error: {
    title: "无法加载此页面",
    body: "文档从 Blutils 的公开仓库获取。请检查网络连接后重试，或直接在 {link} 上查看。",
  },
  params: {
    label: "命令参数",
    hint: "填入你自己的值，本页的命令会随之更新。",
  },
  copyCode: "复制代码：{firstLine}",
};
