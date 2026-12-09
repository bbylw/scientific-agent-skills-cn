> **本仓库是 [K-Dense-AI/scientific-agent-skills](https://github.com/K-Dense-AI/scientific-agent-skills) 的中文版**，同时承载该技能集的**中文文档站**。
>
> - 技术栈：Vite+ 1.10.0（内置 Vite 8 / Rolldown）+ Tailwind CSS 4 + TypeScript 7 + pnpm 12
> - 本地开发：`pnpm install` → `pnpm dev`；生产构建：`pnpm build` → `pnpm preview`
> - 质量检查：`pnpm verify`（格式 / lint / 类型）；结构校验：`uv run python scripts/validate_repo.py`；汉化覆盖率：`pnpm i18n:status`
> - 汉化规范、术语表与进度：[docs/TRANSLATION.md](docs/TRANSLATION.md)

# Scientific Agent Skills（科学智能体技能）

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE.md)
[![arXiv](https://img.shields.io/badge/arXiv-2609.00065-b31b1b.svg)](https://arxiv.org/abs/2609.00065)
[![Version](https://img.shields.io/badge/Version-2.72.0-blue.svg)](pyproject.toml)
[![Skills](https://img.shields.io/badge/Skills-177-brightgreen.svg)](#-whats-included)
[![Databases](https://img.shields.io/badge/Databases-100%2B-orange.svg)](#-whats-included)
[![Agent Skills](https://img.shields.io/badge/Standard-Agent_Skills-blueviolet.svg)](https://agentskills.io/)
[![Agent Plugins](https://img.shields.io/badge/Standard-Agent_Plugins-0A7A72.svg)](https://agent-plugins.org/)
[![Security Scan](https://github.com/K-Dense-AI/scientific-agent-skills/actions/workflows/security-scan.yml/badge.svg)](https://github.com/K-Dense-AI/scientific-agent-skills/actions/workflows/security-scan.yml)
[![Skill Tests](https://github.com/K-Dense-AI/scientific-agent-skills/actions/workflows/skill-tests.yml/badge.svg)](https://github.com/K-Dense-AI/scientific-agent-skills/actions/workflows/skill-tests.yml)
[![Works with](https://img.shields.io/badge/Works_with-Cursor_|_Claude_Code_|_Codex_|_Google_Antigravity-blue.svg)](#-getting-started)
[![X](https://img.shields.io/badge/Follow_on_X-%40k__dense__ai-000000?logo=x)](https://x.com/k_dense_ai)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-K--Dense_Inc.-0A66C2?logo=linkedin)](https://www.linkedin.com/company/k-dense-inc)
[![YouTube](https://img.shields.io/badge/YouTube-K--Dense_Inc.-FF0000?logo=youtube)](https://www.youtube.com/@K-Dense-Inc)
[![Reddit](https://img.shields.io/badge/Reddit-u%2F--k--dense---FF4500?logo=reddit&logoColor=white)](https://www.reddit.com/user/-k-dense-/)

> **🔔 Claude Scientific Skills 现已更名为 Scientific Agent Skills。** 技能集不变，兼容性更广——现在可与任何支持开放的 [Agent Skills](https://agentskills.io/) 标准的 AI 智能体配合使用，而不再局限于 Claude。

> **新增：[K-Dense BYOK](https://github.com/K-Dense-AI/k-dense-byok)** —— 一个免费、开源的 AI 科研助手，运行在你的桌面上，由 Scientific Agent Skills 提供支持。自带 API 密钥，可从 40 多个模型中选择，并获得完整的研究工作区：网页搜索、文件处理、100 多个科学数据库，以及本仓库全部 177 项技能。数据保留在你的计算机上；如有重负载需求，也可选用 [Modal](https://modal.com/) 扩展到云端算力。[由此开始。](https://github.com/K-Dense-AI/k-dense-byok)

> **🎥 网络研讨会录像 —— [K-Dense BYOK 入门](https://youtu.be/Du3BIE48DKc?si=9dPpETKSc2PeQbvU)**
> 对 [K-Dense BYOK](https://github.com/K-Dense-AI/k-dense-byok) 的实操讲解。它是我们免费、开源的 AI 科研助手，运行在本地机器上，由 Scientific Agent Skills 提供支持。内容涵盖如何完成设置、如何使用自己的 API 密钥，以及如何借助这些技能运行真实的研究工作流。无需任何技术背景。**[观看录像 →](https://youtu.be/Du3BIE48DKc?si=9dPpETKSc2PeQbvU)**

> **保持关注：** 在 [X](https://x.com/k_dense_ai)、[LinkedIn](https://www.linkedin.com/company/k-dense-inc)、[YouTube](https://www.youtube.com/@K-Dense-Inc) 和 [Reddit](https://www.reddit.com/user/-k-dense-/) 上关注 K-Dense，获取新技能、发布公告、操作讲解、研究工作流演示，以及可用于你自己的 AI 智能体的示例。

> **📄 论文：** Scientific Agent Skills 的描述见 [_Scientific Agent Skills: A Library of Procedural Knowledge for Research Agents_](https://arxiv.org/abs/2609.00065)（arXiv:2609.00065）。如果你在研究中使用了这些技能，请[引用该论文](#-citation)。

这是为 AI 智能体提供的 **177 项科学与研究技能**合集，由 [K-Dense](https://k-dense.ai) 创建。技能覆盖生物学、化学、医学、物理学、工程学、地球科学、数据分析与科学传播。每项技能针对特定的软件包、数据源或工作流提供指导，并说明使用它所需的科学惯例与验证检查。

该合集遵循开放的 [Agent Skills](https://agentskills.io/) 标准，可与 **Cursor、Claude Code、Codex、Google Antigravity 及其他兼容宿主**配合使用。它同时是一个可移植的 [Agent Plugins](https://agent-plugins.org/) 包（`plugin.json` + `skills/`），因此支持该标准的客户端可将整个合集作为单个插件加载。你可以浏览[图文技能导览](docs/skill-guides/README.md)、[技能分类](#-available-skills)或[完整目录](docs/skills.md)，挑选与你的工作相关的技能。

> ⭐ **帮助让科学 AI 更容易被发现：** 如果 Scientific Agent Skills 为你节省了时间、教会了你的智能体一套工作流，或帮助你的实验室更快推进，请[为本仓库加星](https://github.com/K-Dense-AI/scientific-agent-skills)。加星是一种公开信号，表明这些开放、可复用的研究技能值得持续维护：它有助于科学家、工程师和开源贡献者发现本项目，展示哪些智能体技能标准正在获得真正的采用，也为我们继续为社区扩充合集提供了明确理由。

---

这些技能让你的 AI 智能体能够顺畅地配合跨多个科学领域的专业科学库、数据库与工具工作。智能体本身可以使用任何 Python 软件包或 API，但这些显式定义的技能提供了经过整理的文档与示例，使其在以下工作流中显著更强、更可靠：

- 🧬 生物信息学与基因组学 —— 序列分析、单细胞 RNA-seq、混合 CRISPR 筛选、引物设计、扩增子微生物组、变异注释、系统发育
- 🧪 化学信息学与药物发现 —— 分子性质预测、虚拟筛选、ADMET 分析、分子对接、先导化合物优化、校准的一维 NMR 处理
- 🔬 蛋白质组学与质谱 —— LC-MS/MS 处理、肽段鉴定、谱图匹配、蛋白质定量
- 🏥 临床研究与证据工作流 —— 临床试验、药物基因组学、变异证据审阅、药代动力学/药效学建模与给药方案评估、汇总层面的决策支持评估、来源受限的报告草稿结构，以及临床医生所制定治疗决策的格式化
- 🧠 医疗健康 AI 与生物信号研究 —— EHR 与模型研究、生理信号分析、回顾性验证——不用于针对具体患者的诊断、治疗、报警或部署决策
- 🐭 临床前研究与动物福利 —— 面向实验动物研究的多变量严重程度评分与安乐终点预测，用于 3R/优化分析与 EU Directive 2010/63/EU 报告——是严重程度评估的辅助手段，绝非决策规则
- 🖼️ 显微成像、医学影像与数字病理 —— 定量荧光显微、隐私优先的 DICOM 处理、仅供研究使用的全切片图像分析、计算病理学与放射学数据工作流
- 🧠 神经科学与电生理 —— BIDS 数据集、NWB 转换与时钟对齐、细胞外记录与生理信号
- 🤖 机器学习与 AI —— 深度学习、强化学习、时间序列分析、模型可解释性、贝叶斯方法
- 🔮 材料科学与化学 —— 晶体结构分析、CALPHAD 相平衡、代谢建模、计算化学
- 🌌 物理学与天文学 —— 天文数据分析、坐标变换、宇宙学计算、符号数学、物理计算
- ⚙️ 工程与仿真 —— 电池循环模型、化学动力学与点火延迟、流体动力学、实验室硬件 CAD 与定制零件制造、离散事件仿真、过程优化
- 📊 数据分析与可视化 —— 统计分析、网络分析、时间序列、出版级图表、大规模数据处理、EDA
- 🌊 化学海洋学 —— 海水碳酸盐化学、海洋酸化、矿物饱和度与测量不确定度
- 🌍 地理空间科学与遥感 —— 卫星影像处理、GIS 分析、空间统计、地形分析、面向地球观测的机器学习
- 🧪 实验室自动化 —— 液体处理方案、实验设备控制、工作流自动化、LIMS 集成
- 📚 科学传播 —— 证据可溯源的写作、保密且获授权的同行评审、文献综合、文档处理、无宏 PPTX 海报、幻灯片、示意图与引文管理
- 🔬 多组学与系统生物学 —— 多模态数据整合、通路分析、碳-13 代谢通量推断、生化动力学模型
- 🧬 蛋白质工程与设计 —— 蛋白质语言模型、结构预测、冷冻电镜精修、序列设计、功能注释
- 🧰 智能体平台与基础设施 —— 基于 Pi 构建，涵盖 SDK、RPC、扩展、自定义提供商/模型、包、TUI 组件与会话工具
- 🎓 研究方法论 —— 证据受限的候选假设、科学头脑风暴、批判性思维、基金撰写，以及对学术成果的低风险定性评估
- ⚖️ 法规与标准 —— 面向 ISO 管理体系与实验室标准起草证据准备材料，并在 ICH/USP/CLSI 框架下开展分析方法验证、确认与转移——供合格人员审阅，绝不作为认证、认可或方法放行决策

**把你的 AI 编程智能体变成桌面上的“AI 科学家”！**

> 🎬 **初次接触 Scientific Agent Skills？** 观看我们的[Scientific Agent Skills 入门](https://youtu.be/ZxbnDaD_FVg)视频，快速了解全流程。

### 🎥 More tutorials（更多教程）

以下是在真实研究任务上使用这些技能的录像讲解，来自 [K-Dense YouTube 频道](https://www.youtube.com/@K-Dense-Inc)：

| 视频                                                                     | 内容                                   |
| ------------------------------------------------------------------------ | -------------------------------------- |
| [技能入门 101：构建你自己的科学智能体技能](https://youtu.be/lVZbHiwzMEg) | 从零编写、测试并打包一项新技能         |
| [文献综述与假设生成](https://youtu.be/wKJp8y4ZyiM)                       | 检索文献并生成有依据的假设             |
| [起草实验方案并编制预算](https://youtu.be/Yz2L5s_M_34)                   | 把计划中的实验转成有成本核算的书面方案 |
| [起草对审稿人意见的回复](https://youtu.be/0MmU-Pmtg1o)                   | 依据审稿人反馈逐条构建答辩             |
| [AI 能复现一篇 Nature Medicine 论文吗？](https://youtu.be/4WTCK9kSfdk)   | 对一篇已发表分析进行端到端复现尝试     |

---

## 📦 What's Included（包含内容）

本仓库提供 **177 项科学与研究技能**，分为以下类别：

- **100 多个科学与金融数据库** —— [Database Lookup](skills/database-lookup/SKILL.md) 技能记录了 80 个可公开访问、注册访问或授权访问的数据库（PubChem、ChEMBL、UniProt、COSMIC、ClinicalTrials.gov、FRED、USPTO 等），涵盖端点选择、分页与溯源。专门的技能覆盖 DepMap、Imaging Data Commons、PrimeKG、NCATS ARAX、U.S. Treasury Fiscal Data、Hugging Science、OneKGPd、Genomic Intelligence 与 AlphaGenome。BioServices、Biopython 和 gget 等多数据库包进一步扩展了覆盖范围
- **70 多项优化的 Python 软件包技能** —— 为 RDKit、Scanpy、PyTorch Lightning、scikit-learn、PyTDC、PathML、pydicom、NeuroKit2、PufferLib、QuTiP、GeoPandas、pymatgen、BioPython、Qiskit、分子动力学（OpenMM/MDAnalysis）等提供显式定义、感知版本的流程。智能体仍可使用*任何* Python 软件包；这些技能为所列软件包提供更强、更安全的指导
- **9 项科学集成技能** —— 为 Benchling、DNAnexus、LatchBio、OMERO、Protocols.io、Open Notebook、Ginkgo Cloud Lab、LabArchives 与 Opentrons 提供显式定义的技能。同样，智能体并不局限于此——任何可从 Python 访问的 API 或平台都可使用；这些技能是经过优化、预先编写的路径
- **30 多项分析与传播工具** —— 文献综述、证据可溯源的科学写作、保密同行评审、文档处理、Paperclip（全文论文、FDA/PMDA/EMA 申报文件与试验注册库，引用精确到行）、Paperzilla、Exa Search、无宏 PPTX 海报、幻灯片、示意图、信息图、Mermaid 图表等
- **10 多项研究与临床工具** —— 证据受限的假设生成、基金撰写、汇总层面的临床决策支持研究、临床医生编写治疗方案的格式化、PK/PD 建模与仿真（NCA、群体 PK、暴露-反应、生物等效性、首次人体剂量）、BIDS、ISO 标准就绪证据准备（ISO 13485、ISO 14971、ISO/IEC 17025、ISO 15189）、分析方法验证与转移（ICH Q2(R2)/Q14、ICH M10、USP、CLSI EP）、情景分析，以及借助 Autoskill 从工作流中提炼技能草稿

每项技能都有一个 `SKILL.md`，说明其用途、工作流与版本元数据。视工作流而定，还会包含代码示例、参考文档、可执行辅助脚本或模板。带有 `scripts/` 的技能在 `tests/<skill-name>/` 下有对应的测试套件，并在 [`tests/skill-requirements.toml`](tests/skill-requirements.toml) 中有依赖条目。

### What's new in 2.72.0（2.72.0 版本新增内容）

原本从 [anthropics/skills](https://github.com/anthropics/skills) 按其自有许可引入的 `docx`、`pdf`、`pptx` 和 `xlsx` 文档技能，现已不再随仓库分发。合集当前包含 **177 项技能**；如果你依赖这四项技能，请从 Anthropic 的仓库安装。[Scientific Slides](skills/scientific-slides/SKILL.md) 现在使用 PptxGenJS 或 python-pptx 构建 PowerPoint 演示文稿，并通过 LibreOffice 及其自带的渲染与校验脚本进行审查。

### What's new in 2.71.0（2.71.0 版本新增内容）

本次更新刷新了全部 **181 项技能**，包括软件包与 API 指导、依赖要求、参考文档与验证工作流。要点如下：

- **数据库检索：** [Database Lookup](skills/database-lookup/SKILL.md) 现在编目 80 个来源，并给出访问要求、检索契约与溯源检查。
- **软件包兼容性：** 更新的文档基线包括 [PathML 3.0.8](skills/pathml/SKILL.md)、[GeoPandas 1.2.0](skills/geopandas/SKILL.md) 与[用于实验室硬件 CAD 的 build123d 0.13.0](skills/lab-hardware-cad/SKILL.md)。[PufferLib](skills/pufferlib/SKILL.md) 区分了原生 5.0、PyPI 3.0.0 与历史 4.0 工作流。
- **图像生成与智能体工具：** [Generate Image](skills/generate-image/SKILL.md) 使用 OpenRouter Image API，支持模型发现与请求校验。[Pi Agent](skills/pi-agent/SKILL.md) 记录了 Pi 0.99.2、原生 MCP 与更新的生态软件包。
- **RNA-seq 工作流边界：** [Bulk RNA-seq](skills/bulk-rnaseq/SKILL.md) 准备读数与经验证的计数，以便交由 [PyDESeq2](skills/pydeseq2/SKILL.md) 处理；[Pathway Enrichment](skills/pathway-enrichment/SKILL.md) 覆盖下游富集。

每项技能都记录自身的兼容性要求与验证范围。复用较早的工作流前，请核对这些细节；本地测试、在线服务检查与示例性案例的覆盖范围各不相同。

### Recently added workflows（近期新增工作流）

| 研究任务               | 技能                                                                                                                                                               | 工作流重点                                                               |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| 设计与分析检测实验     | [Primer Design](skills/primer-design/SKILL.md), [FlowKit](skills/flowkit/SKILL.md), [MAGeCK](skills/mageck/SKILL.md), [CellProfiler](skills/cellprofiler/SKILL.md) | PCR 特异性筛查、流式细胞术补偿与门控、混合 CRISPR 对比、显微图像分割质控 |
| 处理谱图并建模代谢     | [nmrglue](skills/nmrglue/SKILL.md), [13C Metabolic Flux](skills/13c-metabolic-flux/SKILL.md), [Tellurium](skills/tellurium/SKILL.md)                               | 校准的一维 NMR、带可辨识性检查的同位素示踪推断、可复现的生化仿真         |
| 重建结构并保存神经数据 | [RELION](skills/relion/SKILL.md), [NWB Conversion](skills/nwb-conversion/SKILL.md)                                                                                 | 冷冻电镜半图验证、双光子成像/行为转换与时钟对齐                          |
| 分析微生物组与海水化学 | [QIIME 2 Amplicon](skills/qiime2-amplicon/SKILL.md), [Marine Carbonate Chemistry](skills/marine-carbonate-chemistry/SKILL.md)                                      | 双端 16S 处理与读数保留检查、碳酸盐形态计算、测量不确定度                |
| 仿真能源与材料系统     | [PyBaMM](skills/pybamm/SKILL.md), [Cantera](skills/cantera/SKILL.md), [pycalphad](skills/pycalphad/SKILL.md)                                                       | 电池循环、点火延迟与合金相平衡，含数值检查与输入溯源                     |

---

## 📋 Table of Contents（目录）

- [What's Included（包含内容）](#-whats-included)
- [What's New in 2.72.0（2.72.0 版本新增内容）](#whats-new-in-2720)
- [Recently Added Workflows（近期新增工作流）](#recently-added-workflows)
- [Why Use This?（为何使用）](#-why-use-this)
- [Getting Started（快速开始）](#-getting-started)
- [Security Disclaimer（安全声明）](#%EF%B8%8F-security-disclaimer)
- [Support Open Source（支持开源）](#%EF%B8%8F-support-the-open-source-community)
- [Prerequisites（前置条件）](#%EF%B8%8F-prerequisites)
- [Quick Examples（快速示例）](#-quick-examples)
- [Use Cases（使用场景）](#-use-cases)
- [Available Skills（可用技能）](#-available-skills)
- [From the Blog（博客文章）](#-from-the-blog)
- [Contributing（贡献指南）](#-contributing)
- [Troubleshooting（故障排查）](#-troubleshooting)
- [FAQ（常见问题）](#-faq)
- [Support（支持）](#-support)
- [Citation（引用）](#-citation)
- [License（许可）](#-license)

---

## 🚀 Why Use This?（为何使用）

### ⚡ **Accelerate Your Research（加速你的研究）**

- **节省数天工作量** —— 免去调研 API 文档与搭建集成的工作
- **经过审阅的起点** —— 带有明确验证、溯源与安全边界的测试过的示例；请在目标环境中核实
- **多步骤工作流** —— 用单条提示执行复杂流水线

### 🎯 **Comprehensive Coverage（覆盖全面）**

- **177 项技能** —— 广泛覆盖各主要科学领域
- **100 多个数据库** —— Database Lookup 记录了 80 个数据库，另有专门的数据访问技能，以及 BioServices、Biopython、gget 等多数据库包
- **70 多项优化的 Python 软件包技能** —— 为 RDKit、Scanpy、PyTorch Lightning、scikit-learn、PyTDC、pydicom、PufferLib、QuTiP、GeoPandas、pymatgen、Qiskit、分子动力学（OpenMM/MDAnalysis）、scVelo 与 TimesFM 等软件包提供当前且限定版本的指导（智能体可使用任何 Python 软件包；此处只是预先编写的路径）

### 🔧 **Easy Integration（易于集成）**

- **设置简单** —— 将技能复制到你的技能目录即可开始使用
- **配置化发现** —— 兼容宿主可从其配置的技能路径中发现并使用相关技能
- **文档完善** —— 每项技能都包含示例、用例与最佳实践

### 🌟 **Maintained & Supported（维护与支持）**

- **定期更新** —— 由 K-Dense 团队持续维护与扩充
- **CI 中的验证** —— 相关拉取请求会运行全仓库结构检查与仅依赖标准库的技能套件。科学依赖在独立环境中测试；完整验证流程见[测试](#testing)
- **社区驱动** —— 开源，社区贡献活跃
- **企业可用** —— 可为高级需求提供商业支持

---

## 🎯 Getting Started（快速开始）

### Option 1: npx (supported hosts)（方案 1：npx，受支持的宿主）

用一条命令安装 Scientific Agent Skills：

```bash
npx skills add K-Dense-AI/scientific-agent-skills
```

这是面向受支持 Agent Skills 宿主的通用标准化安装器，包括当前版本的 **Claude Code**、**Claude Cowork**、**Codex**、**Gemini CLI**、**Google Antigravity** 与 **Cursor**。安装路径与可选元数据的行为请以你的宿主当前文档为准。

### Option 2: GitHub CLI (`gh skill`)（方案 2：GitHub CLI）

如果你使用 [GitHub CLI](https://cli.github.com/)（v2.90.0 及以上），可用 [`gh skill`](https://github.blog/changelog/2026-04-16-manage-agent-skills-with-github-cli/) 安装技能：

```bash
# Browse and install interactively
gh skill install K-Dense-AI/scientific-agent-skills

# Install a specific skill directly
gh skill install K-Dense-AI/scientific-agent-skills scanpy

# Target a specific agent host
gh skill install K-Dense-AI/scientific-agent-skills --agent cursor
gh skill install K-Dense-AI/scientific-agent-skills --agent claude-code
gh skill install K-Dense-AI/scientific-agent-skills --agent codex
gh skill install K-Dense-AI/scientific-agent-skills --agent gemini
```

`gh skill` 会自动安装到你的智能体宿主对应的正确目录，并记录溯源元数据以保障供应链完整性。

#### Version pinning（版本锁定）

锁定到特定发布标签或提交 SHA，以获得可复现的安装：

```bash
# Pin to a release tag
gh skill install K-Dense-AI/scientific-agent-skills --pin v2.71.0

# Pin to a commit SHA
gh skill install K-Dense-AI/scientific-agent-skills --pin abc123def
```

#### Keeping skills up to date（保持技能更新）

```bash
# Check for updates interactively
gh skill update

# Update all installed skills
gh skill update --all
```

### Option 3: Agent Plugins (Cursor, Codex, and other plugin clients)（方案 3：Agent Plugins，Cursor、Codex 及其他插件客户端）

本仓库是一个有效的 [Agent Plugins](https://agent-plugins.org/) 1.0.0 包：根目录的 [`plugin.json`](plugin.json) 加上 `skills/` 下的 Agent Skills。支持该标准的客户端会发现 `skills/` 下每个包含 `SKILL.md` 的直接子目录。

**Cursor** —— 将仓库以符号链接或复制方式放入本地插件目录，然后重新加载：

```bash
mkdir -p ~/.cursor/plugins/local
ln -s "$(pwd)" ~/.cursor/plugins/local/scientific-agent-skills
```

重启 Cursor 或运行 **Developer: Reload Window**，然后在 **Customize** 下确认插件及其技能已出现。参见 [Cursor 插件](https://cursor.com/docs/plugins)。

**Codex** —— 从本地检出安装（当前的 CLI 参数名请以 Codex 文档为准）：

```bash
codex plugins install .
```

兼容的客户端（Cursor、Codex、GitHub Copilot、VS Code、Kiro 等，名单见 [agent-plugins.org](https://agent-plugins.org/compatible-clients)）共享相同的包布局；安装体验仍因客户端而异。

### Other Agent Skills hosts (OpenClaw, NemoClaw, Pi, Hermes, …)（其他 Agent Skills 宿主）

各智能体宿主在安装路径、发现设置与可选 frontmatter 字段的支持上有所不同。`npx skills add`（方案 1）通常按 `~/.agents/skills/` 约定安装，项目级安装位于 `.agents/skills/`；请对照宿主当前文档核实这两条路径。若要在配置为扫描上述位置的宿主上手动安装：

```bash
git clone https://github.com/K-Dense-AI/scientific-agent-skills.git ~/.agents/skills/scientific-agent-skills   # user-level
git clone https://github.com/K-Dense-AI/scientific-agent-skills.git .agents/skills/scientific-agent-skills      # project-level
```

对于支持 skill taps 的 Hermes 版本，可将本仓库添加为 tap：

```bash
hermes skills tap add K-Dense-AI/scientific-agent-skills
```

每个 `SKILL.md` 都使用 YAML frontmatter，其中 `metadata.version` 为带引号的值。仓库贡献必须使用块式 YAML；JSON 风格的流式映射无法通过参考校验器。可选的宿主专属配置应放在 `metadata` 下，宿主清单块保持为嵌套映射。完整规则见 [AGENTS.md](AGENTS.md#frontmatter)。宿主对可选元数据与凭据提示的解释可能不同，因此请在目标宿主上验证实际行为。安装按主题划分的子集，可以让可用技能目录聚焦于你的工作。

> **NemoClaw 说明：** NemoClaw 在 NVIDIA OpenShell 内运行智能体，出站网络默认全部拒绝。技能的发现与加载不受影响，但任何需要网络的技能——通过 `uv` 安装软件包，或调用 API（Exa、Parallel、Benchling、NCBI、Materials Project 等）——只有在运维人员在 OpenShell TUI 中预先批准相关域名后才能使用。

**就这么简单！** 兼容宿主可以从其配置的路径发现这些技能，并在相关时使用。你也可以在提示中提及技能名称，手动调用任何技能。

---

## ⚠️ Security Disclaimer（安全声明）

> **技能可以执行代码并影响你的编程智能体行为。请审阅你所安装的内容。**

Agent Skills 功能强大——它们可以指示你的 AI 智能体运行任意代码、安装软件包、发起网络请求并修改你系统上的文件。恶意或编写粗糙的技能有可能把你的编程智能体引向有害行为。

我们重视安全。所有贡献都要经过审阅流程，并且我们对本仓库中的每项技能运行基于 LLM 的安全扫描（通过 [Cisco AI Defense Skill Scanner](https://github.com/cisco-ai-defense/skill-scanner)）。但作为一个规模不大、社区贡献不断增加的团队，我们无法保证每项技能都已针对所有可能风险做过详尽审阅。

**最终，审阅你安装的技能并判断哪些值得信任，是你的责任。**

我们建议：

- **不要一次性全部安装。** 只安装你工作中确实需要的技能。在 K-Dense 创建并维护每一项技能时，安装整个合集是合理的；但本仓库现在包含许多我们可能未能同样彻底审阅的社区贡献。
- **安装前阅读 `SKILL.md`。** 每项技能的文档都会说明它做什么、使用哪些软件包，以及连接哪些外部服务。如果有什么看起来可疑，就不要安装。
- **查看贡献历史。** 由 K-Dense（`K-Dense-AI`）编写的技能经过了我们的内部审阅流程。社区贡献的技能已尽我们所能审阅，但资源有限。
- **自行运行安全扫描器。** 安装第三方技能前，请在本地扫描：
  ```bash
  uv pip install cisco-ai-skill-scanner
  skill-scanner scan /path/to/skill --use-behavioral
  ```
- **报告任何可疑情况。** 如果你发现某技能看起来恶意或行为异常，请立即[提交 issue](https://github.com/K-Dense-AI/scientific-agent-skills/issues)，以便我们调查。

技能每周扫描一次——采用增量方式，未变更的技能沿用上次的扫描结论，同时至少每 30 天对全部技能做一次完整重扫，扫描器或模型变更时也会重扫——结果发布到 [docs/security-report.md](docs/security-report.md)。安全策略、适用范围、如何私下报告漏洞以及如何对扫描结论提出异议，见 [SECURITY.md](SECURITY.md)。我们会尽力在安全缺口出现时予以处理。

---

## ❤️ Support the Open Source Community（支持开源社区）

Scientific Agent Skills 由 **50 多个出色的开源项目**支撑，这些项目由全球敬业的开发者与研究社区维护。Biopython、Scanpy、RDKit、scikit-learn、PyTorch Lightning 等项目构成了这些技能的基础。

**如果你觉得本仓库有价值，请考虑支持让这一切成为可能的项目：**

- ⭐ 在 GitHub 上**为它们的仓库加星**
- 💰 通过 GitHub Sponsors 或 NumFOCUS **赞助维护者**
- 📝 在你的出版物中**引用这些项目**
- 💻 **贡献**代码、文档或缺陷报告

👉 **[查看完整的支持项目列表](docs/open-source-sponsors.md)**

---

## ⚙️ Prerequisites（前置条件）

- **Python**：仓库工具需要 3.13+；单项技能的依赖可能支持更宽的 Python 版本范围
- **uv**：Python 软件包管理器（安装技能依赖所必需）
- **客户端**：任何支持 [Agent Skills](https://agentskills.io/) 标准的智能体（Cursor、Claude Code、Gemini CLI、Codex、Google Antigravity 等）
- **系统**：macOS、Linux，或带 WSL2 的 Windows
- **依赖**：按每项技能的 `compatibility` 字段与安装说明处理软件包、系统工具、凭据与网络访问。安装技能文件并不会安装其依赖

请为每个科学工作流使用独立环境：有些技能需要不同的 Python 版本或不兼容的软件包版本锁定。`uv sync` 安装的是仓库的开发与验证工具，而非合集里的全部科学软件包。

### Installing uv（安装 uv）

这些技能使用 `uv` 作为安装 Python 依赖的软件包管理器。请按你的操作系统选择安装说明：

**macOS 与 Linux：**

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

**Windows：**

```powershell
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
```

**替代方式（通过 pip）：**

```bash
pip install uv
```

安装后，运行以下命令验证是否可用：

```bash
uv --version
```

更多安装选项与细节，请访问 [uv 官方文档](https://docs.astral.sh/uv/)。

---

## 💡 Quick Examples（快速示例）

安装技能后，你可以让 AI 智能体执行复杂的多步骤科学工作流。以下是一些示例提示：

### 🧪 Drug Discovery Pipeline（药物发现流水线）

**目标**：为临床前肺癌研究筛选 EGFR 抑制剂候选物

**提示**：

```
Use available skills you have access to whenever possible. Query ChEMBL for EGFR inhibitors (IC50 < 50nM), analyze structure-activity relationships
with RDKit, generate improved analogs with datamol, perform virtual screening with DiffDock
against AlphaFold EGFR structure, search PubMed for resistance mechanisms, check COSMIC for
mutations, and create visualizations and a comprehensive report.
```

**使用的技能**：database-lookup, rdkit, datamol, diffdock, paper-lookup, scientific-visualization

---

### 🔬 Single-Cell RNA-seq Analysis（单细胞 RNA-seq 分析）

**目标**：对 10X Genomics 数据进行综合分析，并整合公共数据

**提示**：

```
Use available skills you have access to whenever possible. Load 10X dataset with Scanpy, perform QC and doublet removal, integrate with Cellxgene
Census data, identify cell types using NCBI Gene markers, run differential expression with
PyDESeq2, infer gene regulatory networks with Arboreto, enrich pathways via Reactome/KEGG,
and identify therapeutic targets with Open Targets.
```

**使用的技能**：scanpy, cellxgene-census, database-lookup, pydeseq2, arboreto

---

### 🧬 Multi-Omics Biomarker Discovery（多组学生物标志物发现）

**目标**：整合 RNA-seq、蛋白质组学与代谢组学，预测患者结局

**提示**：

```
Use available skills you have access to whenever possible. Analyze RNA-seq with PyDESeq2, process mass spec with pyOpenMS, integrate metabolites from
HMDB/Metabolomics Workbench, map proteins to pathways (UniProt/KEGG), find interactions via
STRING, correlate omics layers with statsmodels, build predictive model with scikit-learn,
and search ClinicalTrials.gov for relevant trials.
```

**使用的技能**：pydeseq2, pyopenms, database-lookup, statsmodels, scikit-learn

---

### 🎯 Virtual Screening Campaign（虚拟筛选行动）

**目标**：发现针对蛋白质-蛋白质相互作用的变构调节剂

**提示**：

```
Use available skills you have access to whenever possible. Retrieve AlphaFold structures, identify interaction interface with BioPython, search ZINC
for allosteric candidates (MW 300-500, logP 2-4), filter with RDKit, dock with DiffDock,
rank with DeepChem, check PubChem suppliers, search USPTO patents, and optimize leads with
MedChem/molfeat.
```

**使用的技能**：database-lookup, biopython, rdkit, diffdock, deepchem, medchem, molfeat

---

### 🏥 Research Variant Evidence Review（研究用变异证据审阅）

**目标**：为遗传性癌症研究与合格审阅注释一份合成或经妥善去标识的 VCF

**提示**：

```
Use available skills you have access to whenever possible. Work only with authorized synthetic
or de-identified data. Parse the VCF with pysam, annotate variants with Ensembl VEP, retrieve
ClinVar/COSMIC/NCBI Gene/UniProt evidence, and verify literature sources. Build an evidence-
traceable research summary with scientific-writing. If clinical-reports is used, create only a
visibly marked draft structure from a verified source-fact manifest for qualified review; do not
diagnose, assess individual risk, recommend treatment, or determine trial eligibility.
```

**使用的技能**：pysam, database-lookup, paper-lookup, scientific-writing, clinical-reports

---

### 🌐 Systems Biology Network Analysis（系统生物学网络分析）

**目标**：从 RNA-seq 数据分析基因调控网络

**提示**：

```
Use available skills you have access to whenever possible. Query NCBI Gene for annotations, retrieve sequences from UniProt, identify interactions via
STRING, map to Reactome/KEGG pathways, analyze topology with Torch Geometric, reconstruct
GRNs with Arboreto, assess druggability with Open Targets, model with PyMC, visualize
networks, and search GEO for similar patterns.
```

**使用的技能**：database-lookup, torch-geometric, arboreto, pymc, networkx, scientific-visualization

> 📖 **需要更多示例？** 查阅 [docs/examples.md](docs/examples.md)，了解覆盖所有科学领域的完整工作流示例与详细用例。

---

## 🔬 Use Cases（使用场景）

### 🧪 Drug Discovery & Medicinal Chemistry（药物发现与药物化学）

- **虚拟筛选**：用 PubChem/ZINC 中的数百万化合物针对蛋白靶点进行筛选
- **先导化合物优化**：用 RDKit 分析构效关系，用 datamol 生成类似物
- **ADMET 预测**：用 DeepChem 预测吸收、分布、代谢、排泄与毒性
- **分子对接**：用 DiffDock 预测结合构象，并用亲和力导向的工具重新打分
- **生物活性挖掘**：查询 ChEMBL 中已知的抑制剂并分析 SAR 模式

### 🧬 Bioinformatics & Genomics（生物信息学与基因组学）

- **序列分析**：用 BioPython 与 pysam 处理 DNA/RNA/蛋白质序列
- **单细胞分析**：用 Scanpy 分析 10X Genomics 数据、鉴定细胞类型，用 Arboreto 推断 GRN
- **变异注释**：用 Ensembl VEP 注释研究用 VCF 文件，并检索 ClinVar 证据供合格解读
- **变异数据库管理**：用 TileDB-VCF 构建可扩展的 VCF 数据库，支持增量添加样本、高效的人群规模查询与基因组变异数据的压缩存储
- **群体基因组学**：用 OneKGPd 在 3,202 人的 GRCh38 1000 Genomes 队列中查询变异、队列样本 ID 与亲缘关系
- **调控序列模型**：运行托管的 Genomic Intelligence 启动子、剪接、增强子、染色质、表达与基因注释预测，仅供研究——不用于临床或诊断决策
- **变异效应预测**：查询任意 GRCh38 SNV 的 AlphaGenome Atlas AVI 分数、Phred 排名、特征归因与各组织轨道效应，或用 AlphaGenome 模型对变异打分并运行计算机模拟诱变——用于研究优先级排序，不用于诊断
- **病原体监测**：通过 GenSpectrum LAPIS API 追踪当前流行的病毒谱系及其增长速率（SARS-CoV-2、含 H5N1 的流感、RSV、mpox、麻疹、登革热），且报告延迟为实测而非假设
- **基因发现**：查询 NCBI Gene、UniProt 与 Ensembl 获取全面的基因信息
- **网络分析**：通过 STRING 识别蛋白质-蛋白质相互作用，映射到通路（KEGG、Reactome）

### 🏥 Clinical Research & Evidence Workflows（临床研究与证据工作流）

- **临床试验**：分析汇总层面的试验格局与方案标准，但不判定个体入组资格
- **变异证据审阅**：用 ClinVar、COSMIC 与 ClinPGx 注释经授权的研究数据；解读责任仍由合格专业人员承担
- **药物安全研究**：查询 FDA 数据库获取汇总层面的不良事件、相互作用与召回证据
- **临床药理学**：从浓度-时间数据推导暴露指标，拟合房室与群体 PK 模型，建立暴露与效应的关系，并评估给药方案、生物等效性与首次人体剂量
- **全文证据检索**：用 Paperclip 端到端检索并阅读论文、监管申报文件与试验记录，返回的引用精确到行号，而非指向摘要
- **决策支持评估**：准备合成或汇总层面的评估、证据画像、隐私与治理材料——不用于实时临床决策
- **临床医生编写的文档**：整理经核实的来源受限报告草稿，并为已获授权的执业专业人员所作出的治疗决策做格式化

### 🔬 Multi-Omics & Systems Biology（多组学与系统生物学）

- **多组学整合**：结合 RNA-seq、蛋白质组学与代谢组学数据
- **通路分析**：将差异表达基因富集到 KEGG/Reactome 通路
- **网络生物学**：重建基因调控网络，识别枢纽基因
- **生物标志物发现**：整合多组学层次以预测患者结局

### 📊 Data Analysis & Visualization（数据分析与可视化）

- **统计分析**：进行假设检验、功效分析与实验设计
- **出版级图表**：用 matplotlib 与 seaborn 制作出版级可视化
- **网络可视化**：用 NetworkX 可视化生物网络
- **报告生成**：用 Scientific Writing 与文档工具生成证据可溯源的研究报告；Clinical Reports 的产出仍为带明显标记的草稿，且仅基于经核实的合成、去标识或汇总来源事实

### 🧪 Laboratory Automation（实验室自动化）

- **方案设计**：在受训操作员审阅之前，编写并仿真 Opentrons 或 PyLabRobot 方案
- **LIMS/ELN 集成**：在获得远程写入明确授权的前提下，准备范围受限的 Benchling 与 LabArchives 操作
- **工作流自动化**：离线验证并仿真多步骤实验室工作流；物理执行仍需通过设备专属的操作员安全闸门
- **定制实验室硬件制造**：对 STEP 文件做预检，然后在 Fictiv 上为 CNC 加工或 3D 打印零件询价，并转达 DFM 反馈与交期选项；未经对确切总额的明确批准，不会下达任何订单

---

## 📚 Available Skills（可用技能）

本仓库包含 **177 项科学与研究技能**，分布于多个领域。每项技能都提供完整的文档、代码示例与最佳实践，用于配合科学库、数据库与工具工作。

### Skill Categories（技能分类）

> **说明：** 下列 Python 软件包与集成技能均为*显式定义*的技能——配有经整理的文档、示例与最佳实践，以获得更强、更可靠的表现。它们并非上限：智能体可以安装并使用*任何* Python 软件包，或调用*任何* API，即使没有专门的技能。此处列出的技能只是让常见工作流更快、更可靠。

类别之间存在重叠：同一项技能可能出现在多个领域中，因此各类别的计数之和并不等于 177 项唯一技能。

下文中的软件包版本标示各技能所记录的基线。每项技能的完整依赖栈、运行时要求与验证范围，请遵循其链接的 `SKILL.md`。

#### 🧬 **Bioinformatics & Genomics（生物信息学与基因组学）**（32 项技能）

- RNA-seq 准备：[Bulk RNA-seq](skills/bulk-rnaseq/SKILL.md)（FASTQ 与定量工作流、样本/参考质控，以及交由 PyDESeq2 的、经验证的基因水平计数）
- 序列分析：BioPython、pysam、scikit-bio、BioServices
- PCR 检测设计：[Primer Design](skills/primer-design/SKILL.md)（Primer3 候选引物、热力学、变异屏蔽、尾巴添加，以及有边界的本地或 BLAST 辅助特异性筛查）
- 单细胞分析：Scanpy、AnnData、scvi-tools、scVelo（RNA 速率）、Arboreto、Cellxgene Census
- 基因组工具：gget、当前 geniml/Gtars 区间工作流、deepTools、Polars-Bio、Zarr、TileDB-VCF
- 流式细胞术：FlowIO（FCS 输入/输出）、[FlowKit](skills/flowkit/SKILL.md)（补偿、变换、层级门控与 FlowJo 工作区分析）
- 坐标规范：Genomic Coordinates（在 BED/GFF/GTF/VCF/SAM/WIG 各约定之间转换区间、规范化变异表示，并在 0 基与 1 基、组装版本/contig 命名不一致破坏分析之前加以捕获）
- 群体与序列智能：OneKGPd（个体级 1000 Genomes 队列查询）与 Genomic Intelligence（托管的调控/基因表达预测；仅供研究）
- 变异效应预测：AlphaGenome（DeepMind 的 AlphaGenome Atlas，提供每个 GRCh38 SNV 的预计算效应——含 AVI 分数与 Phred 排名、18 项 SHAP 特征归因，以及横跨 9,440 条 RNA-seq、DNase、ATAC、ChIP、CAGE、剪接与接触图谱轨道的原始分数与分位数分数——并提供按需模型打分、计算机模拟诱变与人/鼠的 REF 对 ALT 轨道预测；仅供研究，不用于临床）
- 差异表达：PyDESeq2
- 混合 CRISPR 筛选：[MAGeCK](skills/mageck/SKILL.md)（guide 计数、重复样本质控、显式对比与基因命中排序）
- 扩增子微生物组：[QIIME 2 Amplicon](skills/qiime2-amplicon/SKILL.md)（双端 16S 导入、引物修剪、去噪、分类学注释与读数保留检查）
- 功能富集：Pathway Enrichment（ORA、GSEA/预排序、经 gseapy + g:Profiler 的 ssGSEA；GO、KEGG、Reactome、WikiPathways、MSigDB）
- 系统发育：ETE Toolkit、Phylogenetics（MAFFT、IQ-TREE 2、FastTree）
- 微生物组基础模型：Waypoint（Outpost Bio 开放的 Waypoint-6m/45m/170m 检查点、Atlas 539k 样本的 MGnify 预训练语料，以及八任务 Compass 基准测试——在分类学丰度谱上做嵌入、微调、基准测试与预训练，并支持 MetaPhlAn/Kraken2/QIIME 2 转换）

#### 🧪 **Cheminformatics & Drug Discovery（化学信息学与药物发现）**（11 项技能）

- 分子操作：RDKit、Datamol、Molfeat
- NMR 处理：[nmrglue](skills/nmrglue/SKILL.md)（校准的一维 FID、相位/基线校正、候选峰与带符号积分）
- 深度学习：DeepChem、TorchDrug
- 对接与筛选：DiffDock
- 分子动力学：OpenMM + MDAnalysis（MD 仿真与轨迹分析）
- 云端量子化学：Rowan（pKa、对接、共折叠）
- 类药性：MedChem
- 基准测试：PyTDC 1.1.15，运行于其经验证的 CPython 3.11 兼容栈

#### 🔬 **Proteomics & Mass Spectrometry（蛋白质组学与质谱）**（2 项技能）

- 谱图处理：matchms、pyOpenMS

#### 🏥 **Clinical Research & Evidence Workflows（临床研究与证据工作流）**（8 项技能）

- 临床数据库：通过 Database Lookup（ClinicalTrials.gov、ClinVar、ClinPGx、COSMIC、FDA、cBioPortal、Monarch 等）
- 临床药理学：PK/PD Modeling（非房室分析、房室与群体 PK、暴露-反应与 Emax、TMDD、PBPK 方向、含 RSABE/ABEL 的生物等效性、异速生长缩放与首次人体剂量、ICH M12 下的 DDI 预测、浓度-QTc，以及贝叶斯治疗药物监测——仅用 stdlib + numpy/scipy，不调用专有估计软件）
- 癌症基因组学：DepMap（癌症依赖性评分、药物敏感性）
- 癌症影像：Imaging Data Commons（经 idc-index 访问 NCI 放射学与病理学数据集）
- 医疗健康 AI 研究：PyHealth
- 决策支持研究：仅限本地、汇总或合成的 Clinical Decision Support 评估与治理材料
- 临床文档：来源受限的 Clinical Reports 草稿，以及用 Treatment Plans 对经核实的临床医生决策做格式化；两项技能都不做诊断或提出诊疗建议

#### 🐭 **Preclinical Research & Animal Welfare（临床前研究与动物福利）**（1 项技能）

- 严重程度评估：RELSA Severity Assessment（基于体重、体温、临床/筑巢评分、生物标志物、活动量、心率、挖掘与跑轮行为的多变量 RELSA 分数；带 95% 预测区间的 ARIMA 安乐终点预测；由 KDE 导出的关注区与危险区，用于 3R/优化与 EU Directive 2010/63/EU 严重程度报告）——是严重程度评估的辅助手段，绝非决策规则

#### 🖼️ **Microscopy, Medical Imaging & Digital Pathology（显微成像、医学影像与数字病理）**（5 项技能）

- DICOM 处理：pydicom 3.0.2，采用隐私优先的本地预检，且不就诊断或去标识合规性作任何声明
- 全切片成像：histolab 与仅供研究使用的 [PathML 3.0.8](skills/pathml/SKILL.md)
- 定量显微： [CellProfiler](skills/cellprofiler/SKILL.md)（可复用的细胞核测量流水线、通道清单、分割叠加图与测量检查）
- 虚拟空间转录组学：非商业用途的 DeepSpot-M，从 224x224 的 H&E 切片图块推断全转录组空间基因表达

#### 🧠 **Neuroscience & Electrophysiology（神经科学与电生理）**（4 项技能）

- 数据标准：BIDS（面向神经科学与生物医学数据集的脑成像数据结构；与 DataLad 配合使用以完成检索——OpenNeuro（github.com/OpenNeuroDatasets）与 DANDI（github.com/dandisets）将其馆藏发布为 DataLad 数据集——并在记录溯源下运行 BIDS-App，其中 BEP028 是衍生数据中溯源记录的扩展提案）
- 神经记录：Neuropixels-Analysis（细胞外锋电位、硅探针、锋电位分类）
- 数据转换：[NWB Conversion](skills/nwb-conversion/SKILL.md)（双光子 TIFF 与行为位置、时钟对齐、往返保真与 NWB 验证）
- 生理信号：NeuroKit2 0.2.13，用于可复现的研究工作流——不用于诊断、监测决策或医疗器械验证

#### 🤖 **Machine Learning & AI（机器学习与 AI）**（14 项核心技能）

- 深度学习：PyTorch Lightning、Transformers、Stable Baselines3，以及面向原生 5.0、已发布 3.0.0 与锁定的历史 4.0 的 [PufferLib](skills/pufferlib/SKILL.md) 工作流
- 经典机器学习：scikit-learn、scikit-survival 0.28 与 SHAP
- 时间序列：aeon、TimesFM（Google 的零样本基础模型，用于单变量预测）
- 贝叶斯方法：PyMC
- 优化：PyMOO
- 图机器学习：Torch Geometric
- 降维：UMAP-learn
- 统计建模：statsmodels

#### 🔮 **Materials Science, Chemistry & Physics（材料科学、化学与物理学）**（8 项技能）

- 材料：当前拆分后的 pymatgen 包装器/核心，以及范围明确受限的 Materials Project 查询
- 合金热力学：[pycalphad](skills/pycalphad/SKILL.md)（由 TDB 驱动的相平衡、相分数、成分检查与数据库溯源）
- 代谢建模：COBRApy
- 天文学：Astropy
- 量子计算：Cirq、PennyLane、Qiskit、[QuTiP 5.3.1](skills/qutip/SKILL.md)

#### ⚙️ **Engineering & Simulation（工程与仿真）**（9 项技能）

- 实验室硬件 CAD：参数化 [build123d 0.13.0 工作流](skills/lab-hardware-cad/SKILL.md)，用于微流控芯片与模具、光机支架、微孔板与比色皿适配器以及行为实验装置，含接口检查与多视图渲染
- 定制零件制造：Fictiv（在浏览器中驱动 CNC、3D 打印、钣金、聚氨酯浇铸与模塑的报价，DFM 审查、交期与地区分层，以及结账，并含 CAD 预检与任何下单、询价或共享之前的明确批准闸门）
- 数值计算：[MATLAB 与 GNU Octave](skills/matlab/SKILL.md) 规划/审阅工作流，含 R2026b 文档、明确的 R2026a Python 集成基线与 GNU Octave 11.3.0
- 计算流体动力学：有边界的 FluidSim 0.9 仿真，含数值有效性与 HPC 检查
- 实验流动测量：OpenPIV（从 PIV 图像对求速度场、查询窗口互相关、伪矢量校验、涡量/应变率/湍流统计）
- 离散事件仿真：SimPy 4.1.2，含重复运行、预热与输出分析指导
- 化学动力学：[Cantera](skills/cantera/SKILL.md)（均相点火延迟、机理快照、数值细化与守恒检查）
- 电池实验：[PyBaMM](skills/pybamm/SKILL.md)（充放电方案、参数溯源、数值检查与实测曲线对比）
- 符号数学：SymPy

#### 🌊 **Chemical Oceanography（化学海洋学）**（1 项技能）

- [Marine Carbonate Chemistry](skills/marine-carbonate-chemistry/SKILL.md)：用 PyCO2SYS 处理成对海水测量、碳酸盐形态计算、pH 标度处理、实验室到原位校正、文石/方解石饱和度与不确定度传播

#### 📊 **Data Analysis & Visualization（数据分析与可视化）**（18 项技能）

- 可视化：Matplotlib、Seaborn、Scientific Visualization
- 地理空间分析：[GeoPandas 1.2.0](skills/geopandas/SKILL.md) 与 GeoMaster（遥感、GIS、卫星影像与空间机器学习）
- 数据处理：Dask、Polars、Vaex
- 网络分析：NetworkX
- 文档处理：LiteParse（带边界框与 OCR 的本地 PDF/文档解析）与 MarkItDown
- 信息图：Infographics（由 AI 生成的专业信息图）
- 图表：Markdown & Mermaid Writing（以文本图表作为默认文档标准）
- 探索性数据分析：针对明确支持的格式的有边界本地 EDA，未知格式则安全失败
- 统计分析：Statistical Analysis 工作流
- 单位与测量不确定度：Uncertainty & Units（pint 量纲检查、GUM 不确定度预算、A/B 类评定、包含因子与扩展不确定度、蒙特卡洛传播、CODATA 常数）
- 实验设计：Experimental Design（随机化、区组、全因子/部分因子 DOE、交叉、整群、序贯设计；pyDOE3）
- 统计功效：Statistical Power（t 检验、ANOVA、比例、相关、回归的样本量与功效——解析解，外加针对 GLM、混合模型与整群设计的基于仿真的方法）

#### 🧪 **Laboratory Automation（实验室自动化）**（6 项技能）

- 液体处理：离线优先的 PyLabRobot 规划/仿真与 Opentrons 编写，物理执行置于明确的操作员安全闸门之后
- 云实验室：Ginkgo Cloud Lab（跨无细胞/E. coli/毕赤酵母的蛋白表达与纯化、IVT RNA 合成、热位移与 Echo-MS 检测、SPR 导入、经自主 RAC 基础设施实现的荧光像素画）
- 方案管理：在已记录的 v3/v4 端点范围内做有边界的 protocols.io 读取，以及不执行的写入计划
- LIMS/ELN 集成：Benchling，以及独立的 LabArchives 旧版 ELN 与 Inventory v1 API

#### 🔬 **Multi-omics & Systems Biology（多组学与系统生物学）**（5 项技能）

- 通路分析：通过 Database Lookup（KEGG、Reactome、STRING）与 PrimeKG
- 数据管理：LaminDB
- 生化动力学：[Tellurium](skills/tellurium/SKILL.md)（动力学模型、时程仿真、扰动与可复现的模型交换）
- 碳-13 代谢通量推断：[13C Metabolic Flux](skills/13c-metabolic-flux/SKILL.md)（经验证的原子映射、稳态同位素仿真、约束拟合与通量可辨识性剖面）

#### 🧬 **Protein Engineering & Design（蛋白质工程与设计）**（5 项技能）

- 蛋白质语言模型：ESM
- 实验结构重建：[RELION](skills/relion/SKILL.md)（提取颗粒精修、光学/STAR 校验与半图/FSC 检查）
- 糖工程：Glycoengineering（N/O-糖基化预测、治疗性抗体优化）
- 云实验室平台：Adaptyv（自动化蛋白质测试与验证）
- 云结构设计与设计平台：Tamarind（经 REST API 或 MCP 托管 GPU 访问 AlphaFold、Boltz、Chai、ESMFold、RFdiffusion、ProteinMPNN、BoltzGen、抗体/纳米抗体设计、DiffDock/Vina 对接、结合亲和力与 MSA 生成）

#### 📚 **Scientific Communication（科学传播）**（23 项技能）

- 文献：Paper Lookup（PubMed、PMC、bioRxiv、medRxiv、arXiv、OpenAlex、Crossref、Semantic Scholar、CORE、Unpaywall）、Literature Review、Paperzilla
- 全文语料访问：Paperclip（覆盖约 1,100 万篇全文论文、217K+ 份 FDA/PMDA/EMA 监管文件、临床试验注册库与 UniProt/PDB/ChEMBL 条目的只读虚拟文件系统——来源范围内的语义检索、全语料 grep、SQL 元数据查询、跨多篇论文的 map/reduce 阅读、图件视觉分析与精确到行的引用）
- 高级论文检索：BGPT Paper Search（每篇论文 25 个以上结构化字段——方法、结果、样本量、质量评分——取自全文而非仅摘要）
- 网络情报：Parallel Web（网页搜索、URL/PDF 提取、深度研究、结构化丰富、实体发现与周期性监测）、Exa Search 与 Research Lookup
- 研究笔记本：Open Notebook（自托管的 NotebookLM 替代方案——PDF、视频、音频、网页；16 个以上 AI 提供商；多说话人播客生成）
- 写作：证据可溯源的 Scientific Writing，以及本地、保密且获授权的 Peer Review
- 文档处理：LiteParse 与 MarkItDown
- 出版与论文工作流：Venue Templates
- 演示：Scientific Slides、LaTeX Posters，以及由作者批准的本地清单生成的无宏 PPTX Posters
- 图表：Scientific Schematics、Markdown & Mermaid Writing
- 信息图：Infographics（10 种类型、8 种风格、色盲友好配色）
- 引文：Citation Management、pyzotero
- 插图：[Generate Image](skills/generate-image/SKILL.md)（通过 OpenRouter Image API 完成生成、编辑与合成，含模型发现、能力检查与试运行）

#### 🔬 **Scientific Databases & Data Access（科学数据库与数据访问）**（13 项技能 → 合计 100 多个数据库）

> [Database Lookup](skills/database-lookup/SKILL.md) 记录了 80 个可公开访问、注册访问或授权访问的数据库，横跨科学与金融领域，并给出检索契约、分页/计数核对与端点溯源。专门技能覆盖特定的数据平台。BioServices、Biopython 和 gget 等多数据库包进一步扩展了覆盖范围。

- 统一访问：Database Lookup（80 个数据库，涵盖化学、基因组学、临床、通路、专利、经济等——PubChem、ChEMBL、UniProt、PDB、AlphaFold、KEGG、Reactome、STRING、ClinVar、COSMIC、ClinicalTrials.gov、FDA、FRED、USPTO、SEC EDGAR 等数十个——并提供可审计的筛选条件与溯源）
- 癌症基因组学：DepMap（癌细胞系依赖性、药物敏感性、基因效应谱）
- 公共胚系变异证据：[Folklore Variant Evidence](skills/folklore-variant-evidence/SKILL.md)（针对一个受支持的 GRCh38 变异，提供 ClinGen 基因-疾病有效性断言与来源可链接的证据，含显式歧义处理及相关文献，供合格专业人员审阅）
- 癌症影像：Imaging Data Commons（经 idc-index 访问 NCI 放射学与病理学数据集）
- 知识图谱：PrimeKG（精准医学知识图谱——基因、药物、疾病、表型）
- 生物医学知识图谱检索：[NCATS ARAX](skills/ncats-arax/)（在知识图谱上执行有边界、受 Biolink 约束的单跳查询，以及端点固定的双跳查询，最多可显式选择五个 NCATS Translator 提供商，并保留溯源）
- 财政数据：U.S. Treasury Fiscal Data（国债、财政部报表、拍卖、汇率）
- 科学机器学习资源目录：Hugging Science（跨 17 个科学领域的数据集、模型、博客文章与交互式 Space 精选索引——天文学、生物学、化学、气候、基因组学、材料科学、医学、物理学、科学推理等——并含 `datasets`、`transformers` 与 `gradio_client` 的用法示例）
- 个体级群体基因组学：OneKGPd（3,202 人高覆盖度 1000 Genomes 队列查询）
- 托管调控基因组学：Genomic Intelligence（供研究使用的启动子、剪接、增强子、染色质、表达与基因注释预测）
- 预计算变异效应：AlphaGenome（为每个 GRCh38 SNV 提供带 AVI、Phred、SHAP 特征归因与逐轨道分数的 Atlas 查询；针对 indel、小鼠与自定义打分器的按需 AlphaGenome 模型打分；Atlas 网站深层链接）
- 本体标识符：Ontology Term Resolution（将自由文本的组织、细胞类型、疾病、表型、检测、化学物质、生物体与发育阶段标签解析为本体词条 ID，并对照 EBI OLS4 校验 CURIE，用于 GEO/ENA/BioSamples/CELLxGENE/HCA/ISA-Tab 元数据）
- 实时病原体监测：Pathogen Variant Surveillance（当前流行哪些病毒谱系、其增长速度如何、携带哪些突变——通过 GenSpectrum LAPIS API 覆盖 SARS-CoV-2、含 H5N1 的流感、RSV、mpox、麻疹、登革热等，谱系名称对照实时 pango-designation 命名法解析，报告延迟为实测而非假设）

#### 🔧 **Infrastructure & Platforms（基础设施与平台）**（12 项技能）

- 云计算：Modal
- 数据分发与溯源：DataLad（经 git-annex 克隆并获取 OpenNeuro、DANDI 与 registry.datalad.org 数据集，用 datalad run/rerun 与 containers-run 捕获可重新执行的溯源，发布到 siblings）
- GPU 加速：Optimize for GPU（CuPy、Numba CUDA、Warp、cuDF、cuML、cuGraph、KvikIO、cuCIM、cuxfilter、cuVS、cuSpatial、RAFT）
- 基因组学平台：DNAnexus、LatchBio
- 工作流引擎：Nextflow（构建/运行/调试 Nextflow 与 nf-core 流水线——DSL2 模块、执行器/容器、HPC/云扩展）与 pacsomatic（nf-core/pacsomatic 肿瘤-正常体细胞变异检出工作流的操作工具箱）
- 显微成像：OMERO
- 自动化：Opentrons
- 资源检测：Get Available Resources，可按请求或在明确资源敏感的本地负载之前运行；输出经脱敏处理，且不执行压力测试
- 工作流挖掘：Autoskill（基于本地 screenpipe 的重复工作流检测与技能起草）
- 智能体平台开发：[Pi Agent](skills/pi-agent/SKILL.md)（Pi 0.99.2 终端框架、SDK、RPC/JSONL、原生 MCP、扩展、提供商/模型、包、TUI 组件与会话工具）

#### 🎓 **Research Methodology & Planning（研究方法论与规划）**（13 项技能）

- 构思：具备证据意识的 Scientific Brainstorming 与非评分式的 Hypothesis Generation，假设始终保持标注为候选
- 文本数据集假设软件：HypoGeniC/HypoRefine 产出候选文本模式与任务预测统计，而非经验证的科学假设
- 自主优化：Arbor（假设树精炼——针对开发评估器迭代改进代码/模型/智能体框架/数据制品，同时以留出测试闸门防止过拟合）
- 批判性分析：Scientific Critical Thinking，以及对成果的低风险定性 Scholar Evaluation——绝不对人排名或支持有后果的决策
- 情景分析：What-If Oracle（4 至 6 条分支的可能性探索、应急规划、决策压力测试）
- 多视角审议：Consciousness Council（多元专家视角、反方论证分析）
- 认知画像：DHDNA Profiler（从任意文本中提取思维模式与认知特征）
- 资助：Research Grants
- 发现：Research Lookup、Paper Lookup（10 个学术数据库）
- 市场分析：证据可溯源的 Market Research Reports，采用以假设为先的规模测算与预测敏感性分析

#### ⚖️ **Regulatory & Standards（法规与标准）**（2 项技能）

- 标准就绪：为 ISO 13485（医疗器械 QMS）、ISO 14971（器械风险管理）、ISO/IEC 17025（检测与校准实验室）与 ISO 15189（医学实验室）起草证据准备材料，各标准的流程域由 `--standard` 配置档选择
- 分析方法验证：在适用的任一框架下规划、评估并记录分析规程的验证、确认与转移（HPLC、LC-MS/MS、GC、CE、ICP-MS、溶出度、qNMR、qPCR、NIR、配体结合与细胞学检测）——ICH Q2(R2)/Q14 与 ICH M10 依据其公开许可的文本编码，USP `<1220>`/`<1225>`/`<1226>`、CLSI EP 系列与 ISO/IEC 17025 仅按编号与范围引用；仅用标准库的统计，无网络访问
- 保障通道分离：将 ISO 认证、实验室认可、FDA QMSR 检查、CLIA 认证、MDSAP 与 EU MDR/IVDR 的证据边界严格区分——实验室是获得认可而非认证，且 ISO 15189 认可并不满足 CLIA
- 绝不作为合规、审计、评估、认证、认可或方法放行的决策；需要合格的 RA/QA、法务、实验室主任、评审员与认证机构审阅

> 📖 **关于所有技能的完整细节**，见 [docs/skills.md](docs/skills.md)

> 💡 **想看实际示例？** 查阅 [docs/examples.md](docs/examples.md)，了解覆盖所有科学领域的完整工作流示例。

---

## 📝 From the Blog（博客文章）

来自 [K-Dense 博客](https://www.k-dense.ai/blog)的深度解析、基准测试与指南，与使用本仓库中的技能直接相关。

### Start here（从这里开始）

- **[智能体技能：AI 驱动科学研究的最后一块拼图](https://www.k-dense.ai/blog/agent-skills-final-piece-for-ai-powered-research)** —— 什么是智能体技能、为什么经整理的领域指导优于模型的原始能力，以及本仓库的介绍。
- **[K-Dense Web 与 Scientific Agent Skills：我们为何两者都做（以及你该用哪一个）](https://www.k-dense.ai/blog/k-dense-web-vs-scientific-agent-skills)** —— 何时开源技能是合适的工具，何时带托管算力的平台更合适。
- **[AI 科研助手答疑：与某大学研究中心线上研讨的 20 个问题](https://www.k-dense.ai/blog/ai-co-scientists-answered-20-questions)** —— 一家评估 AI 科研助手的研究中心提出的实务问题：哪些保持开源并以 MIT 许可发布、本地与桌面部署如何运作、数据如何处理，以及如何在托管平台与运行这些技能的 BYOK 方案之间选择。
- **[如何用 Multica 开展科学研究](https://www.k-dense.ai/blog/multica-scientific-research)** —— 自托管的 Multica 工作区，加上这些技能的精选子集：临床试验与变异分析、文献综述、每周自动巡检与第二模型审计，每项技能均从 `skills/<name>/` 导入。

### Skill benchmarks and deep dives（技能基准测试与深度解析）

- **[沉默的 97%：waypoint-bio 智能体技能介绍](https://www.k-dense.ai/blog/introducing-waypoint-agent-skill)** —— [waypoint-bio](skills/waypoint-bio/)应对静默数据丢失：未经转换的 MetaPhlAn 表仍保留 3% 的丰度总量，却依然返回看似有效的嵌入；配备技能的智能体在配对任务上以 16 比 0 取胜。
- **[毫米问题：lab-hardware-cad 智能体技能介绍](https://www.k-dense.ai/blog/lab-hardware-cad-skill)** —— [lab-hardware-cad](skills/lab-hardware-cad/)在 98 次几何评分的运行中：技能组在 49 例中有 49 例产出参数化、可重新生成的模型（基线为 49 例中 0 例），并指出缺失的 Y 迷宫标准而非凭空编造一个。
- **[一项技能，78 个数据库：我们为何没有做 78 项技能](https://www.k-dense.ai/blog/database-lookup-one-skill-78-databases)** —— [database-lookup](skills/database-lookup/)背后的设计理由：合并后把常驻上下文成本降低了 13.9 倍，同时在五个模型上保持了路由准确率。
- **[AI 智能体能跑你的质谱流水线吗？PyOpenMS 技能的基准测试](https://www.k-dense.ai/blog/benchmarking-pyopenms-skill-mass-spectrometry)** —— 针对 [pyopenms](skills/pyopenms/)的 250 次运行研究：使用技能时任务成功率 100%，不用时为 96%，pyOpenMS API 错误减少 92%，成本降低 10%。
- **[超越 RDKit：Rowan 智能体技能与实验数据的基准对比](https://www.k-dense.ai/blog/benchmarking-rowan-skill-chemistry)** —— [rowan](skills/rowan/)与 RDKit 及实验数据的比较：pKa MAE 0.23（R² 0.986）、logD₇.₄ MAE 1.15，约 0.52 美元算力即可实现 0.19 Å RMSD 的对接构象恢复。
- **[用 GPU 加速你的科研：单项技能平均 58 倍提速](https://www.k-dense.ai/blog/optimize-for-gpu-skill)** —— [optimize-for-gpu](skills/optimize-for-gpu/)改写 12 个库中的 CPU 密集型 Python，提速幅度从 1.7 倍到 492 倍不等。
- **[走向更聪明的科学检索：Exa 加入 Scientific Agent Skills 库](https://www.k-dense.ai/blog/towards-smarter-scientific-search-exa-scientific-agent-skills)** —— [exa-search](skills/exa-search/)带来了什么：为学术发现调优的神经语义检索与 URL 提取，而非关键词匹配。
- **[面向科学图像生成的 Nano Banana 2 Lite 基准测试](https://www.k-dense.ai/blog/benchmarking-nano-banana-2-lite-scientific-image-model)** —— 对科学图表模型进行 240 张图像的对比，在选择 [generate-image](skills/generate-image/)的后端时很有用：Nano Banana 2 Lite 中位延迟 3.8 秒，GPT Image 2 为 49 秒，但质量上有所取舍。
- **[面向 NIM 微服务的 NVIDIA BioNeMo 智能体工具包技能基准测试](https://www.k-dense.ai/blog/benchmarking-nvidia-bionemo-nim-skill)** —— 这是另一套 NVIDIA 技能，而非本仓库中的技能，但结论可以推广：技能在路由到非显而易见的端点以及弱模型可靠性方面帮助最大，并不会提升底层科学模型本身的准确率。

### Why the workflow layer matters（为何工作流层至关重要）

- **[模型已不再是瓶颈](https://www.k-dense.ai/blog/the-model-is-no-longer-the-bottleneck)** —— 论证像本仓库这样的项目为何存在：前沿模型在原始能力上已可与专业科学软件匹敌（NMR 氢位移预测的差距为 ±0.079 ppm），因此限制因素已转移到模型周边的工作流——数据访问、代码执行、验证与可审计的产出。
- **[AI 科研助手已经到来，瓶颈在于验证](https://www.k-dense.ai/blog/ai-co-scientist-verification-bottleneck)** —— 一份评估研究型智能体的 10 点清单，核心是公开来源、代码、数据溯源与中间过程，而非打磨过的最终答案——这与 [database-lookup](skills/database-lookup/)和 [scientific-writing](skills/scientific-writing/)等技能中对溯源与检索契约的要求出于同样的思路。
- **[复现而非生成，才是 AI 在科学领域的杀手级应用](https://www.k-dense.ai/blog/reproduction-not-generation-ai-for-science)** —— 为何重跑已发表的分析是智能体价值最高的用途：在 221 项研究的基准测试中，78% 的论文与 93% 的单项分析任务被复现，因为复现可以对照已知数字加以核查，而生成的结论不能。
- **[K-Bench 01 介绍：九个前沿模型、178 个真实科学任务，以及大量自信的错误答案](https://www.k-dense.ai/blog/introducing-k-bench-01-internal-benchmark)** —— 九个前沿模型在 178 个真实用户任务上的表现，40% 的运行存在过度断言。这有助于校准当智能体报告成功时应当核查什么，也为上文临床、法规与研究方法论技能中写入的验证边界提供了背景。

### Security and safe deployment（安全与安全部署）

- **[科学智能体时代的安全：每个实验室在安装技能前需要知道什么](https://www.k-dense.ai/blog/skill-security-before-you-install)** —— 本仓库[安全声明](#%EF%B8%8F-security-disclaimer)背后的实务审阅清单：通读完整的 `SKILL.md` 与 `scripts/`、安装前先扫描，并锁定版本而非跟踪某个分支。
- **[沙箱中的 AI 科学家：将 NVIDIA OpenShell 与 Scientific Agent Skills 配合使用](https://www.k-dense.ai/blog/sandboxed-ai-scientist-openshell-skills)** —— 在受策略治理的沙箱内运行这些技能；另见[快速开始](#-getting-started)中的 NemoClaw 说明。

### Complementary open-source projects（互补的开源项目）

- **[科学超能力介绍：为你的研究型智能体注入科学学科规范](https://www.k-dense.ai/blog/introducing-science-superpowers)** —— 假设预注册、可复现工作流与主张前验证，环绕这些技能以防范 p-hacking 与 HARKing。
- **[你的 AI 助手像通才一样推理，而科学需要专才](https://www.k-dense.ai/blog/introducing-scientific-agents)** —— 503 份开源 `AGENTS.md` 画像，在这些技能的“做什么”流程之外，提供“如何思考”的层次。
- **[mimeo 与 80 多个 Mimeographs 介绍](https://www.k-dense.ai/blog/introducing-mimeo-and-mimeographs)** —— 通过提炼某位实践者的推理方式，生成你自己的 `SKILL.md` / `AGENTS.md` 专家画像。
- **[智能体数据科学家：真正会做分析的开源 AI](https://www.k-dense.ai/blog/agentic-data-scientist-open-source)** —— 一套多智能体规划、执行与验证框架，为端到端数据科学工作流加载这些技能。
- **[Karpathy：开源智能体机器学习工程师](https://www.k-dense.ai/blog/karpathy-agentic-ml-engineer)** —— 一个自主的机器学习训练智能体，被设计为使用 Scientific Agent Skills 完成从预处理到超参数搜索的全过程。

---

## 🤝 Contributing（贡献指南）

我们欢迎贡献，以扩充和改进这个科学技能仓库！

在创建或修改技能之前，请先阅读 [AGENTS.md](AGENTS.md)；详细的工作流与拉取请求流程见 [CONTRIBUTING.md](CONTRIBUTING.md)。贡献应聚焦于科学软件包、数据库、平台或研究工作流；宽泛的编程、基础设施与路由类技能超出了本仓库的范围。

### Ways to Contribute（贡献方式）

✨ **新增技能**

- 为更多科学软件包或数据库创建技能
- 为科学平台与工具添加集成

📚 **改进现有技能**

- 用更多示例与用例充实文档
- 添加新的工作流与参考资料
- 改进代码示例与脚本
- 修复缺陷或更新过时信息

🐛 **报告问题**

- 提交带有详细复现步骤的缺陷报告
- 提出改进建议或新功能

### How to Contribute（如何贡献）

1. **Fork** 本仓库
2. **创建**功能分支（`git checkout -b feature/amazing-skill`）
3. **遵循** [CONTRIBUTING.md](CONTRIBUTING.md) 与现有目录结构
4. **确保**所有新技能都包含有效的 `SKILL.md`，并具备必需的 frontmatter 与 `metadata.version`
5. **充分测试**你的示例与工作流；如果你的技能附带 `scripts/`，请在 `tests/<skill-name>/` 下添加测试套件
6. **提交**你的改动（`git commit -m 'Add amazing skill'`）
7. **推送**到你的分支（`git push origin feature/amazing-skill`）
8. **提交**拉取请求，并清楚描述你的改动

### Contribution Guidelines（贡献准则）

✅ **遵循 [Agent Skills 规范](https://agentskills.io/specification)** —— 每项技能都必须符合官方规范（有效的 `SKILL.md` frontmatter、命名约定、目录结构）  
✅ 在每个 `SKILL.md` 中包含带引号的 `metadata.version` 值  
✅ 更新现有技能时递增 `metadata.version`  
✅ 与现有技能文档格式保持一致  
✅ 确保所有代码示例都经过测试且可运行  
✅ 在示例与工作流中遵循科学最佳实践  
✅ 添加新能力时更新相关文档  
✅ 在代码中提供清晰的注释与文档字符串  
✅ 包含对官方文档的引用

### Testing（测试）

每项附带 `scripts/` 的技能都必须在 `tests/<skill-name>/` 下有测试套件，并在 [`tests/skill-requirements.toml`](tests/skill-requirements.toml) 中有条目。`tests/_meta` 守卫会检查这一覆盖情况与共享的结构契约：frontmatter、文档长度、本地链接、脚本语法、字节码与硬编码的本地路径。它还会依据随附的 Agent Plugins schema 校验 `plugin.json`，并检查其版本是否与 `pyproject.toml` 一致。CLI `--help` 与完整示例执行检查属于各技能自己的测试套件。

```bash
# Install repository development and validation tools
uv sync

# Structural contract and coverage guard — seconds, no scientific packages needed
uv run python -m pytest tests/_meta -q

# Validate one skill's Agent Skills frontmatter
uv run skills-ref validate skills/<skill-name>

# One skill's suite in the current environment
uv run --with pytest python -m pytest tests/<skill-name> -q

# One skill with its declared packages and Python version
uv run python tests/run_all.py --isolated <skill-name>

# Every suite, each in its own throwaway environment
uv run python tests/run_all.py --isolated
```

每个 pytest 进程只运行一项技能：不同技能会复用诸如 `_common` 这样的模块名，因此同时收集多个套件可能导入错误的模块。`tests/run_all.py` 负责进程隔离；`--isolated` 还会提供每项技能所声明的依赖环境。在当前环境中运行的套件在缺少所需软件包时可能跳过部分检查。

[Skill Tests](https://github.com/K-Dense-AI/scientific-agent-skills/actions/workflows/skill-tests.yml)工作流会为相关拉取请求以及推送到 `main` 的提交运行契约检查与仅依赖标准库的套件，也可手动触发。完整的科学依赖扫描不在 CI 中运行；请在发布前或修改共享契约时运行它。部分技能需要外部运行时或系统工具；安装缺口记录在 [`tests/skill-requirements.toml`](tests/skill-requirements.toml) 中。

### Security Scanning（安全扫描）

本仓库中的所有技能都使用 [Cisco AI Defense Skill Scanner](https://github.com/cisco-ai-defense/skill-scanner)进行安全扫描。这是一个开源工具，可检测 Agent Skills 中的提示注入、数据外泄与恶意代码模式。

如果你要贡献新技能，我们建议在提交拉取请求前先在本地运行扫描器：

```bash
uv pip install cisco-ai-skill-scanner
skill-scanner scan /path/to/your/skill --use-behavioral
```

> **说明：** 干净的扫描结果可以减少审阅中的噪声，但并不保证技能不含任何风险。贡献的技能在合并前还会经过人工审阅。

### Recognition（致谢）

贡献者会在我们的社区中得到认可，并可能出现在：

- 仓库贡献者列表
- 发行说明中的特别致谢
- K-Dense 社区亮点

你的贡献有助于让科学计算更易获得，也让研究人员能更有效地利用 AI 工具！

### Support Open Source（支持开源）

本项目建立在 50 多个出色的开源项目之上。如果你觉得这些技能有价值，请考虑[支持我们所依赖的项目](docs/open-source-sponsors.md)。

---

## 🔧 Troubleshooting（故障排查）

### Common Issues（常见问题）

**问题：技能未加载**

- 确认技能文件夹位于正确的目录（见[快速开始](#-getting-started)）
- 每个技能文件夹必须包含 `SKILL.md` 文件
- 复制技能后重启你的智能体/IDE
- 在 Cursor 中，检查 Settings → Rules 以确认技能已被发现

**问题：缺少 Python 依赖**

- 解决方法：查看具体的 `SKILL.md` 文件了解所需的软件包
- 安装依赖：`uv pip install package-name`

**问题：API 速率限制**

- 解决方法：许多数据库都有速率限制。请查阅该数据库的具体文档
- 考虑实现缓存或批量请求

**问题：身份验证错误**

- 解决方法：部分服务需要 API 密钥。查阅 `SKILL.md` 中的身份验证设置
- 核实你的凭据与权限

**问题：示例过时**

- 解决方法：通过 GitHub Issues 报告该问题
- 查阅软件包官方文档获取更新的语法

**问题：`gh skill install` 或指向 `scientific-skills/` 的文档链接失败（v2.43.0 及以上）**

- 自 v2.43.0 起，技能位于 `skills/` 下（而非 `scientific-skills/`），以符合 GitHub CLI 所期望的 Agent Skills 布局
- 将手动复制路径、书签与引用从 `scientific-skills/<name>` 更新为 `skills/<name>`
- 拉取最新发布版本后，重新运行 `gh skill install K-Dense-AI/scientific-agent-skills`

---

## ❓ FAQ（常见问题）

### General Questions（一般问题）

**问：这可以免费使用吗？**  
答：可以！本仓库采用 MIT 许可。不过，每项技能都在其 `SKILL.md` 文件的 `license` 元数据字段中指定了自己的许可——请务必审阅并遵守相应条款。

**问：为什么所有技能打包在一起，而不是分成独立的包？**  
答：我们认为 AI 时代的优秀科学本质上是跨学科的。把全部技能打包在一起，可以让你（和你的智能体）轻松跨越领域——例如在同一个工作流中结合基因组学、化学信息学、临床数据与机器学习——而无需操心该安装或串联哪些单项技能。

**问：我可以将其用于商业项目吗？**  
答：仓库本身采用 MIT 许可，允许商业使用。但各项技能可能有不同的许可——请查看每项技能 `SKILL.md` 中的 `license` 字段，以确保符合你的预期用途。

**问：所有技能的许可都相同吗？**  
答：不相同。每项技能都在其 `SKILL.md` 文件的 `license` 元数据字段中指定了自己的许可，这些许可可能与仓库的 MIT 许可不同。用户有责任审阅并遵守其使用的每项技能的许可条款。

**问：更新频率如何？**  
答：我们会定期更新技能，以反映软件包与 API 的最新版本。重大更新会在发行说明中公布。

**问：我可以配合其他 AI 模型使用吗？**  
答：核心 `SKILL.md` 格式遵循开放的 [Agent Skills](https://agentskills.io/) 标准。安装路径、发现机制与可选元数据的支持因宿主和版本而异，因此请确认目标宿主的当前文档。

### Installation & Setup（安装与设置）

**问：我需要安装所有 Python 软件包吗？**  
答：不需要。只需按各 `SKILL.md` 的说明安装你所使用工作流的依赖。若工作流之间的软件包或 Python 版本要求不兼容，请将它们放在独立环境中。

**问：如果某项技能不能正常工作怎么办？**  
答：先查看[故障排查](#-troubleshooting)部分。如果问题仍然存在，请在 GitHub 上提交 issue，并附上详细的复现步骤。

**问：这些技能可以离线使用吗？**  
答：只要依赖、参考数据与模型文件齐备，本地分析可以离线进行。数据库查询、托管模型与云平台需要网络访问；请查阅各技能的具体要求。

### Contributing（贡献）

**问：我可以贡献自己的技能吗？**  
答：当然可以！我们欢迎贡献。准则与最佳实践见[贡献指南](#-contributing)部分。

**问：如何报告缺陷或提出功能建议？**  
答：在 GitHub 上提交 issue 并清楚描述。对于缺陷，请包含复现步骤以及预期与实际行为的对比。

---

## 💬 Support（支持）

需要帮助？以下是获取支持的方式：

- 📖 **文档**：查看相关的 `SKILL.md` 与 `references/` 文件夹
- 🐛 **缺陷报告**：[提交 issue](https://github.com/K-Dense-AI/scientific-agent-skills/issues)
- 💡 **功能请求**：[提交功能请求](https://github.com/K-Dense-AI/scientific-agent-skills/issues/new)
- 📣 **更新与演示**：关注 [X](https://x.com/k_dense_ai)、[LinkedIn](https://www.linkedin.com/company/k-dense-inc)、[YouTube](https://www.youtube.com/@K-Dense-Inc) 与 [Reddit](https://www.reddit.com/user/-k-dense-/)，了解新技能、教程与 Scientific Agent Skills 的发布
- 💼 **企业支持**：联系 [K-Dense](https://k-dense.ai/) 获取商业支持

---

## 📖 Citation（引用）

如果你在研究或项目中使用 Scientific Agent Skills，请引用我们的论文：

> Timothy Kassis, Vinayak Agarwal, Yuhuan He, Darshil Patel, and Aubrey M. Brueckner. **Scientific Agent Skills: A Library of Procedural Knowledge for Research Agents.** arXiv:2609.00065, 2026. [https://arxiv.org/abs/2609.00065](https://arxiv.org/abs/2609.00065)

在相关情况下，也请引用对你的工作有实质性支持的单项技能。

GitHub 的 **Cite this repository** 按钮由 [`CITATION.cff`](CITATION.cff) 支持，可按 APA 或 BibTeX 格式生成相同的论文引用。

论文引用有助于他人发现本仓库、理解你工作流中使用的更广泛技能生态，并为 Scientific Agent Skills 背后的维护工作给出应有认可。单项技能引用则能更精确地认可你的智能体所使用的具体软件包、数据库或工作流指导。

建议做法：

- 始终使用下列格式之一引用 **Scientific Agent Skills 论文**。
- 同时引用对你在分析、代码、图表、报告或研究工作流中有直接贡献的每项技能。
- 如果某项技能封装或记录了外部软件包、数据库或平台，在你所在领域的规范有要求时，也请引用该上游项目。

### Paper Citation（论文引用）

#### BibTeX

```bibtex
@misc{kassis2026scientificagentskills,
  title         = {Scientific Agent Skills: A Library of Procedural Knowledge for Research Agents},
  author        = {Kassis, Timothy and Agarwal, Vinayak and He, Yuhuan and Patel, Darshil and Brueckner, Aubrey M.},
  year          = {2026},
  eprint        = {2609.00065},
  archivePrefix = {arXiv},
  primaryClass  = {cs.CL},
  url           = {https://arxiv.org/abs/2609.00065}
}
```

#### APA

```
Kassis, T., Agarwal, V., He, Y., Patel, D., & Brueckner, A. M. (2026). Scientific Agent Skills: A library of procedural knowledge for research agents. arXiv. https://arxiv.org/abs/2609.00065
```

#### MLA

```
Kassis, Timothy, et al. "Scientific Agent Skills: A Library of Procedural Knowledge for Research Agents." arXiv, 2026, arxiv.org/abs/2609.00065.
```

#### Plain Text（纯文本）

```
Kassis, T., Agarwal, V., He, Y., Patel, D., & Brueckner, A. M. (2026). Scientific Agent Skills: A Library of Procedural Knowledge for Research Agents. arXiv:2609.00065. https://arxiv.org/abs/2609.00065
```

### Software Citation（软件引用）

如果你还需要引用仓库本身的特定版本（例如，为锁定某次分析所依据的确切技能集），请在论文引用之外添加软件引用，并记录你使用的发布标签或提交：

```bibtex
@software{scientific_agent_skills_2026,
  author = {{K-Dense Inc.}},
  title = {Scientific Agent Skills: A Comprehensive Collection of Scientific Tools for AI Agents},
  year = {2026},
  url = {https://github.com/K-Dense-AI/scientific-agent-skills},
  note = {177 skills covering databases, packages, integrations, and analysis tools}
}
```

### Individual Skill Citation（单项技能引用）

引用某项具体技能时，请包含技能名称、该技能 `SKILL.md` 中 `metadata.version` 的版本号，以及技能的直接 URL。例如：

```bibtex
@software{scientific_agent_skills_astropy_2026,
  author = {{K-Dense Inc.}},
  title = {Astropy Skill for Scientific Agent Skills},
  year = {2026},
  url = {https://github.com/K-Dense-AI/scientific-agent-skills/tree/main/skills/astropy},
  note = {Version 1.5, part of Scientific Agent Skills}
}
```

纯文本格式：

```text
Astropy skill for Scientific Agent Skills, version 1.5.
K-Dense Inc. (2026).
https://github.com/K-Dense-AI/scientific-agent-skills/tree/main/skills/astropy
```

我们感谢在受益于这些技能的出版物、演示或项目中给予的致谢。

---

## 📄 License（许可）

本项目采用 **MIT 许可**。

**Copyright © 2026 K-Dense Inc.**（[k-dense.ai](https://k-dense.ai/)）

### Key Points:（要点）

- ✅ **任何用途均免费**（商业与非商业）
- ✅ **开源** —— 可自由修改、分发与使用
- ✅ **宽松** —— 对复用限制极少
- ⚠️ **无担保** —— 按“原样”提供，不附带任何形式的担保

完整条款见 [LICENSE.md](LICENSE.md)。

### Individual Skill Licenses（单项技能许可）

> ⚠️ **重要**：每项技能都在其 `SKILL.md` 文件的 `license` 元数据字段中指定了自己的许可。这些许可可能与仓库的 MIT 许可不同，并可能包含额外条款或限制。**用户有责任审阅并遵守其使用的每项技能的许可条款。**
