import fs from "node:fs";
import path from "node:path";

export interface SkillEntry {
  slug: string;
  name: string;
  description: string;
  section: string;
  subsection: string;
}

export interface CatalogSubsection {
  title: string;
  skills: SkillEntry[];
}

export interface CatalogSection {
  title: string;
  subsections: CatalogSubsection[];
  count: number;
}

export interface Catalog {
  generatedAt: string;
  total: number;
  sections: CatalogSection[];
  skills: SkillEntry[];
  bySlug: Record<string, SkillEntry>;
}

const ITEM_RE = /^- \*\*\[(.+?)\]\(\.\.\/skills\/([^/]+)\/SKILL\.md\)\*\*\s*[-–—]\s*(.+)$/;

/** 一级分类的简短中文名（用于筛选条，避免过长换行） */
const SECTION_SHORT: Record<string, string> = {
  "Scientific Databases & Data Access": "数据库与数据获取",
  "Scientific Integrations": "科研集成",
  "Scientific Packages": "科学软件包",
  "Scientific Thinking & Analysis": "科学思维与分析",
};

/** 二级分类的简短中文名 */
const SUBSECTION_SHORT: Record<string, string> = {
  "Laboratory Information Management Systems (LIMS) & R&D Platforms": "LIMS 与研发平台",
  "Cloud Platforms for Genomics & Biomedical Data": "基因组云平台",
  "Laboratory Automation": "实验室自动化",
  "Electronic Lab Notebooks (ELN)": "电子实验记录",
  "Workflow Platforms & Cloud Execution": "工作流与云执行",
  "Microscopy & Bio-image Data": "显微与生物影像",
  "Protocol Management & Sharing": "实验协议管理",
  "Bioinformatics & Genomics": "生物信息与基因组学",
  "Data Management & Infrastructure": "数据管理与基础设施",
  "Cheminformatics & Drug Discovery": "化学信息与药物发现",
  "Pharmacology & Pharmacometrics": "药理学与定量药理",
  "Preclinical Research & Animal Welfare": "临床前研究与动物伦理",
  "Proteomics & Mass Spectrometry": "蛋白质组与质谱",
  "Microscopy, Medical Imaging & Digital Pathology": "显微、医学影像与数字病理",
  "Healthcare AI & Clinical Machine Learning": "医疗 AI 与临床机器学习",
  "Clinical Documentation & Decision Support": "临床文书与决策支持",
  "Neuroscience & Electrophysiology": "神经科学与电生理",
  "Protein Engineering & Design": "蛋白质工程与设计",
  "Systems Biology & Kinetic Modeling": "系统生物学与动力学建模",
  "Machine Learning & Deep Learning": "机器学习与深度学习",
  "Chemical Oceanography": "化学海洋学",
  "Materials Science & Chemistry": "材料与化学",
  "Engineering & Simulation": "工程与仿真",
  "Data Analysis & Visualization": "数据分析与可视化",
  "Phylogenetics & Evolutionary Biology": "系统发育与进化生物学",
  "Agent Frameworks": "智能体框架",
  "Autonomous Research & Optimization Frameworks": "自主研究与优化框架",
  "Scientific Communication & Publishing": "科学传播与出版",
  "Document Processing & Conversion": "文档处理与转换",
  "Laboratory Automation & Equipment Control": "实验自动化与设备控制",
  "Tool Discovery & Computational Resources": "工具发现与计算资源",
  "Research Methodology & Proposal Writing": "研究方法与基金申请",
  "Regulatory & Standards Evidence Preparation": "法规与标准证据准备",
  "Analysis & Methodology": "分析与方法学",
  "Decision & Scenario Analysis": "决策与情景分析",
  "Web Search & Information Retrieval": "网络搜索与信息检索",
};

export function sectionShort(title: string): string {
  return SECTION_SHORT[title] ?? title;
}

export function subsectionShort(title: string): string {
  return SUBSECTION_SHORT[title] ?? SECTION_SHORT[title] ?? title;
}

/** 解析 docs/skills.md（或其中文版）为分类树 */
export function parseCatalog(markdown: string): Catalog {
  const sections: CatalogSection[] = [];
  const skills: SkillEntry[] = [];
  let section: CatalogSection | null = null;
  let subsection: CatalogSubsection | null = null;
  let pending: SkillEntry | null = null;

  for (const raw of markdown.split("\n")) {
    const line = raw.replace(/\s+$/, "");

    if (line.startsWith("## ")) {
      const title = line.slice(3).trim();
      if (!title || /^(Contents|Table of Contents|目录)$/i.test(title)) continue;
      section = { title, subsections: [], count: 0 };
      sections.push(section);
      subsection = null;
      pending = null;
      continue;
    }

    if (line.startsWith("### ")) {
      const title = line.slice(4).trim();
      if (!section) continue;
      subsection = { title, skills: [] };
      section.subsections.push(subsection);
      pending = null;
      continue;
    }

    const m = line.match(ITEM_RE);
    if (m && section) {
      if (!subsection) {
        subsection = { title: section.title, skills: [] };
        section.subsections.push(subsection);
      }
      const entry: SkillEntry = {
        slug: m[2],
        name: m[1].trim(),
        description: m[3].trim(),
        section: section.title,
        subsection: subsection.title,
      };
      subsection.skills.push(entry);
      section.count += 1;
      skills.push(entry);
      pending = entry;
      continue;
    }

    // 续行：并入上一条描述
    if (pending && line.trim() && !line.startsWith("#") && !line.startsWith("![")) {
      pending.description += " " + line.trim();
    } else if (!line.trim()) {
      pending = null;
    }
  }

  const bySlug: Record<string, SkillEntry> = {};
  for (const s of skills) bySlug[s.slug] = s;

  return {
    generatedAt: new Date().toISOString(),
    total: skills.length,
    sections,
    skills,
    bySlug,
  };
}

/** 读取分类源文件，优先中文版 */
export function readCatalog(root: string): Catalog {
  const zh = path.join(root, "docs", "skills.zh.md");
  const en = path.join(root, "docs", "skills.md");
  const file = fs.existsSync(zh) ? zh : en;
  return parseCatalog(fs.readFileSync(file, "utf8"));
}

/** 语言标记：判断内容文件是否已有中文版 */
export function zhExists(file: string): boolean {
  const zh = file.replace(/\.md$/, ".zh.md");
  return fs.existsSync(zh);
}

/** 解析文件，优先返回中文版路径 */
export function preferred(file: string): { file: string; zh: boolean } {
  const zh = file.replace(/\.md$/, ".zh.md");
  if (fs.existsSync(zh)) return { file: zh, zh: true };
  return { file, zh: false };
}
