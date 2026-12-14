import type { Translation } from "@/i18n";
import type { shell as source } from "../en/shell";

export const shell: Translation<typeof source> = {
  logoAlt: "Blutils UI 标志",
  badges: { production: "已上线", research: "持续研究中" },
  // Short on purpose: the navigation bar must stay compact.
  nav: {
    explorer: "浏览",
    databases: "数据库",
    docs: "文档",
    tools: "工具",
    toolsTitle: "生物信息学工具",
  },
  loading: "加载中…",
  footer: {
    tagline: "Bioinformatics Tools 系列工具之一 · blutils 结果浏览器",
    databases: "数据库",
    documentation: "文档",
    tools: "生物信息学工具",
    rights: "© {year} Lepista Bioinformatics Lab。保留所有权利。",
  },
  theme: {
    auto: "跟随系统",
    light: "浅色",
    dark: "深色",
    toggle: "主题：{current}（切换为{next}）",
  },
  language: "语言",
  copy: { idle: "复制", done: "已复制" },
  notFound: { title: "页面不存在", back: "返回{link}", homepage: "首页" },
  serverError: {
    title: "糟糕！",
    body: "这次是我们出了问题",
    back: "请稍后重试，或返回{link}",
    homepage: "首页",
    imageAlt: "服务器内部错误",
  },
};
