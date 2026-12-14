import type { Translation } from "@/i18n";
import type { databases as source } from "../en/databases";

export const databases: Translation<typeof source> = {
  title: "参考数据库",
  intro: "Blutils 可以为你下载并构建的标记基因数据库。选择一个即可查看其内容和使用命令。",
  catalog: {
    label: "目录",
    filter: { label: "筛选数据库", byMarker: "按标记基因筛选", allMarkers: "全部" },
    list: "数据库",
    empty: "没有符合筛选条件的数据库。",
  },
  details: {
    label: "数据库详情",
    placeholder: "选择一个数据库，查看其详情以及在命令行中使用它的命令。",
    provider: "提供方",
    group: "类群",
    suggestedTaxon: "建议的 --taxon",
    sequences: "序列数",
    compressedSize: "压缩后大小",
    lastUpdate: "最近更新",
    loading: "正在加载实时数据…",
    error: "无法从提供方加载实时数据。下方的命令仍然可用。",
    sourceArchive: "源文件",
  },
  cli: {
    title: "在命令行中使用",
    outputDirectory: "输出目录",
    stepHeading: "{number}. {title}",
    copy: "复制命令：{title}",
    steps: {
      install: {
        title: "安装命令行工具",
        description: "使用 Rust 的包管理器 Cargo 安装 blu 可执行文件。",
      },
      check: {
        title: "检查主机环境",
        description: "必须已安装 NCBI BLAST+；此命令会检查 blu 依赖的工具。",
      },
      download: {
        title: "下载并构建数据库",
        description:
          "下载 BLAST 压缩包，校验 MD5，并构建 Blutils 分类数据库。需要 curl 和 tar，还会下载 NCBI taxonomy dump（文件较大）。",
      },
      classify: {
        title: "对序列进行分类",
        description: "query.fna 是你的 FASTA 文件。生成的结果 JSON 可以在本查看器的“浏览”页面中加载。",
      },
    },
  },
};
