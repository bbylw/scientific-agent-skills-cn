---
name: markdown-mermaid-writing
description: 为工作流、关系、时间线和模式编写科学 Markdown 文档和 Mermaid 图。提供语法参考、文档模板、无障碍指导和版本感知的渲染检查。当用户请求 Markdown、Mermaid 或基于文本的结构图时使用；定量科学图件需要合适的绘图工具。
allowed-tools: Read Write Edit Bash
license: Apache-2.0
compatibility: 撰写 Markdown 无需运行时。本地渲染面向 Mermaid 和 Mermaid CLI 12.0.0、Node.js 22.13+ 以及受支持的 Chromium 浏览器。包或 CDN 安装需要网络访问；无需凭据。
metadata:
  version: "1.3"
  last-reviewed: "2026-10-01"
  mermaid-tested: "12.0.0"
  mermaid-cli-tested: "12.0.0"
  skill-author: Clayton Young / Superior Byte Works, LLC (@borealBytes)
  skill-source: https://github.com/SuperiorByteWorks-LLC/agent-project
  skill-version: 1.0.0
  skill-contributors: Clayton Young (Superior Byte Works, LLC / @borealBytes; Author and originator); K-Dense Team (K-Dense Inc.; Integration target and community feedback)
---

# Markdown 与 Mermaid 写作

## 概述

本技能为**带 Mermaid 结构图的 Markdown 文档**提供一套可选的内部风格规范。请首先遵循所要求的输出格式、现有仓库约定和期刊要求。本技能不替代科学分析或绘图。

在 `.md` 文件中以 Mermaid 表达的关系是可编辑的文本，能在 git 中干净地差异化。兼容的宿主无需单独的用户构建步骤即可渲染它。它在宿主支持 Mermaid 的地方渲染；纯 Markdown 查看器可能只显示代码，且不同平台/扩展搭载的 Mermaid 版本各异。它采用紧凑的源表示，不过 token 用量取决于图的复杂度。导出 SVG/PNG 需要渲染器；请将图源与导出的图件一并保留。

> “你越多地把报告和文件以 .md、也就是普通文本的形式保存，mermaid 也是如此，它同时也是一种简单的‘脚本语言’。这有助于任何下游渲染，尤其是 AI 生成的图像（用 mermaid 而非长篇文本描述关系，可减少 token）。此外，mermaid 能与 markdown 一同渲染，便于人类或 AI 在几乎任何地方使用。”
>
> —— Clayton Young (@borealBytes)，K-Dense Discord，2026-02-19

## 何时使用本技能

在以下情况使用本技能：

- 编写所请求的 Markdown 报告、README、方法概述或研究笔记
- 绘制工作流、数据流水线、模式、状态机或概念关系图
- 维护可编辑的 Mermaid 源文件及其渲染后的 SVG/PNG 导出

对于实测数据、不确定性、统计图形、精确几何或 Mermaid 无法忠实表现的出版图件，请直接使用科学绘图工具。Mermaid 并非定量图表或现有 SVG/代码原生资产的必需前置步骤。

## 🎨 源格式理念

### 为什么基于文本的图更胜一筹

| 关键之处 | Markdown 中的 Mermaid | Python / AI 图像 |
| ----------------------------- | :-----------------: | :---------------: |
| Git 差异可读 | ✅ 文本源 | 绘图代码/SVG 也可以是文本 |
| 可编辑源 | ✅ | 绘图脚本和矢量源可编辑 |
| 紧凑的关系记法 | 通常如此 | 取决于表示方式 |
| 原生预览 | 取决于宿主/版本 | 取决于查看器/格式 |
| AI 无需视觉即可解析 | ✅ | ❌ |
| 在目标环境中可用 | 检查 Mermaid 支持与版本 | 检查图像格式支持 |
| 无障碍（屏幕阅读器） | 检查 SVG 元数据和文本替代 | 提供替代文本/数据表 |
| 之后可转换为图像 | ✅ 随时 | ——本身即为图像 |

### 三阶段工作流

```mermaid
flowchart LR
    accTitle: Three-Phase Documentation Workflow
    accDescr: Markdown holds the structural diagram source. Quantitative charts come from data and plotting code; optional illustrations require a separate factual review.

    p1["📄 Phase 1<br/>Mermaid in Markdown<br/>(structural source)"]
    p2["🐍 Phase 2<br/>Python Generated<br/>(optional — data charts)"]
    p3["🎨 Phase 3<br/>AI Generated Visuals<br/>(optional — polish)"]
    out["📊 Final Deliverable"]

    p1 --> out
    data["Data and plotting code"] --> p2
    p1 -.->|"when needed"| p3
    p2 --> out
    p3 --> out

    classDef required fill:#dbeafe,stroke:#2563eb,stroke-width:2px,color:#1e3a5f
    classDef optional fill:#fef9c3,stroke:#ca8a04,stroke-width:2px,color:#713f12
    classDef output fill:#dcfce7,stroke:#16a34a,stroke-width:2px,color:#14532d

    class p1 required
    class p2,p3 optional
    class out output
```

结构图仍使用 Mermaid，定量图表仍使用数据/代码。AI 生成的插图不是定量转换；请针对每一项标签和关系对照其来源进行核实。

### Mermaid 能表达什么

本技能包含 23 个图类型指南外加一份组合指南。Mermaid 支持
更多类型；这些参考是精选子集，而非详尽的版本目录：

| 用例 | 图类型 | 文件 |
| -------------------------------------------- | ---------------- | ---------------------------------------------------- |
| 实验工作流 / 决策逻辑 | 流程图 | `references/diagrams/flowchart.md` |
| 服务交互 / API 调用 / 消息传递 | 时序图 | `references/diagrams/sequence.md` |
| 数据模型 / 模式 | ER 图 | `references/diagrams/er.md` |
| 状态机 / 生命周期 | 状态图 | `references/diagrams/state.md` |
| 项目时间线 / 路线图 | 甘特图 | `references/diagrams/gantt.md` |
| 比例 / 构成 | 饼图 | `references/diagrams/pie.md` |
| 系统架构（缩放层级） | C4 | `references/diagrams/c4.md` |
| 概念层次 / 头脑风暴 | 思维导图 | `references/diagrams/mindmap.md` |
| 按时间排列的事件 / 历史 | 时间线 | `references/diagrams/timeline.md` |
| 类层次 / 类型关系 | 类图 | `references/diagrams/class.md` |
| 用户旅程 / 满意度图 | 用户旅程 | `references/diagrams/user_journey.md` |
| 双轴比较 / 优先级排序 | 象限图 | `references/diagrams/quadrant.md` |
| 需求可追溯性 | 需求图 | `references/diagrams/requirement.md` |
| 流量大小 / 资源分布 | 桑基图 | `references/diagrams/sankey.md` |
| 数值趋势 / 条形 + 折线图 | XY 图 | `references/diagrams/xy_chart.md` |
| 组件布局 / 空间安排 | 块图 | `references/diagrams/block.md` |
| 工作项状态 / 任务列 | 看板 | `references/diagrams/kanban.md` |
| 云基础设施 / 服务拓扑 | 架构图 | `references/diagrams/architecture.md` |
| 多维比较 / 技能雷达 | 雷达图 | `references/diagrams/radar.md` |
| 层次比例 / 预算 | 树图 | `references/diagrams/treemap.md` |
| 二进制协议 / 数据格式 | 数据包图 | `references/diagrams/packet.md` |
| Git 分支 / 合并策略 | Git 图 | `references/diagrams/git_graph.md` |
| 代码风格时序（编程语法） | ZenUML | `references/diagrams/zenuml.md` |
| 多图组合模式 | 复杂示例 | `references/diagrams/complex_examples.md` |

> 💡 **选对类型，而非选省事的类型。** 不要一切都默认用流程图。
> 对于按时间排列的事件，时间线优于流程图。对于服务交互，
> 时序图优于流程图。浏览表格并匹配。

---

## 🔧 核心工作流

### 步骤 1：确定文档类型

在从头撰写之前，检查是否已有模板：

| 文档类型 | 模板 |
| ------------------------------ | ----------------------------------------------- |
| 拉取请求记录 | `templates/pull_request.md` |
| 问题 / 缺陷 / 功能请求 | `templates/issue.md` |
| 冲刺 / 项目看板 | `templates/kanban.md` |
| 架构决策（ADR） | `templates/decision_record.md` |
| 演示 / 简报 | `templates/presentation.md` |
| 研究论文 / 分析 | `templates/research_paper.md` |
| 项目文档 | `templates/project_documentation.md` |
| 操作指南 / 教程 | `templates/how_to_guide.md` |
| 状态报告 | `templates/status_report.md` |

### 步骤 2：阅读风格指南

对于这一 Markdown 工作流，请阅读 `references/markdown_style_guide.md`。将 emoji、
标题数量和水平分隔线视为内部风格规范，而非 Markdown 语法要求。

需要内化的关键规则：

- **每份文档一个 H1**——即标题。绝不多于一个。
- **emoji 仅用于 H2 标题**——每个 H2 一个 emoji，H3/H4 中不用
- **为事实性论断提供支撑**——使用已核实的来源和所要求的引用格式
- **谨慎使用加粗**——每段最多 2-3 个加粗术语，绝不用整句加粗
- **可选的水平分隔线**——在 `</details>` 之后，若有助于分隔则可使用
- **比较、配置、结构化数据用表格而非散文**——优先表格
- **用图代替大段文字**——若描述流程、结构或关系，请添加 Mermaid

### 步骤 3：选择图类型并阅读其指南

在创建任何 Mermaid 图之前：阅读 `references/mermaid_style_guide.md`。

然后打开特定类型文件（例如 `references/diagrams/flowchart.md`）以获取范例、提示和可复制粘贴的模板。

为在所选渲染器中会输出无障碍元数据的类型添加无障碍元数据：

```
accTitle: Short Name 3-8 Words
accDescr: One or two sentences explaining what this diagram shows.
```

- 优先使用宿主主题；`%%{init}` 指令已弃用，建议改用 YAML 配置
- 在支持处优先使用可复用的 `classDef`；样式语法因图类型而异
- **每个节点最多一个 emoji**——置于标签开头
- 使用描述性 ID 并遵循该类型的语法：`snake_case` 适用于流程图；ER/类/状态约定则不同

### 步骤 4：撰写文档

从模板开始。应用 Markdown 风格指南。将图内联置于相关文本旁——而非单独的“图件”章节。

在交付前于**实际目标环境**中渲染。在选择较新的图类型之前，先检查其 Mermaid 版本和
插件要求；[GitHub 为此项检查记录了 `info` 图](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams)。
本地最新版本预览成功，并不能确定 GitHub 或其他宿主会渲染它。在 Mermaid 不受支持之处，请在保留的 `.md` 源文件旁提供渲染后的 SVG/PNG 并附文本说明。

### 步骤 5：保留源文件与验证

将 `.md` 源文件、渲染产物和已测试的渲染器版本一并保留。
遵循项目的版本控制工作流；本技能本身不授权提交或发布。
关于 CLI 导出、嵌入和已测试的无障碍矩阵，请阅读
[当前渲染与验证](references/current-rendering.md)。

---

## ⚠️ 常见误区

### 雷达图语法（`radar-beta`）

**错误（以文本展示，以免破坏文档渲染器）：**
```text
radar
title Example
x-axis ["A", "B", "C"]
"Series" : [1, 2, 3]
```

**正确：**
```mermaid
radar-beta
accTitle: Example Radar Scores
accDescr: Illustrative values of one, two, and three on a shared zero-to-three scale.
title Example
axis a["A"], b["B"], c["C"]
curve series["Series"]{1, 2, 3}
max 3
```

- **使用 `radar-beta`** 而非 `radar`（裸关键字并不存在）
- **使用 `axis`** 定义维度，**不要用** `x-axis`
- **使用 `curve`** 定义数据系列，**不要用**带冒号的引号标签
- Mermaid 12.0.0 的雷达图会输出 `accTitle`/`accDescr`；请检查较旧的宿主并保留可见说明

### XY 图与雷达图混淆

| 图 | 关键字 | 轴语法 | 数据语法 |
| ------- | ------- | ----------- | ----------- |
| **XY 图**（条形/折线） | `xychart-beta` | `x-axis ["Label1", "Label2"]` | `bar [10, 20]` 或 `line [10, 20]` |
| **雷达图**（蜘蛛/网） | `radar-beta` | `axis id["Label"]` | `curve id["Label"]{10, 20}` |

### 在受支持的类型上遗漏 `accTitle`/`accDescr`

只有部分图类型支持 `accTitle`/`accDescr`。对于不支持的类型，请始终在代码块正上方放置一段描述性的斜体说明：

> _比较三种方法在既定统一评分尺度上的雷达图。确切数值见数据表。_

```text
radar-beta
...
```

---

## 🔗 与其他技能的集成

### 与 `scientific-schematics`

`scientific-schematics` 可生成 AI 驱动的出版级图像（PNG）。可将 Mermaid 图作为示意图的**简要说明**：

```
Workflow:
1. Create the concept as Mermaid in .md (this skill — Phase 1)
2. Describe the same concept to scientific-schematics for a polished PNG (Phase 3)
3. Commit both — the .md as source, the PNG as a supplementary figure
```

### 与 `scientific-writing`

对于使用 Mermaid 结构图的稿件，本技能负责图的语法。
请遵循稿件所要求的图件格式和科学可视化约定。

```
Workflow:
1. Use scientific-writing to draft the manuscript
2. For every figure that shows a workflow, architecture, or relationship:
   - Replace placeholder with a Mermaid diagram following this skill's guide
3. Use plotting or schematic tools where appropriate to the scientific content
```

### 与 `literature-review`

文献综述会产生大量关系数据的综述。可用本技能：

- 创建文献景观的概念图（思维导图）
- 展示发表时间线（时间线或甘特图）
- 比较方法学（象限图或雷达图）
- 绘制论文中描述的数据流（时序图或流程图）

### 与任何产出输出文档的技能

在使用本技能定稿文档之前，请检查：

- [ ] 文档是否使用了模板？若是，我是否从正确的模板开始？
- [ ] 每个图的格式是否合适，并具备可用的无障碍元数据或文本替代？
- [ ] 配置是否为目标环境所支持，并在浅色/深色主题下测试过？
- [ ] 引用是否支撑了外部论断，合成数值是否已标注？
- [ ] 只有一个 H1，emoji 仅在 H2 上？
- [ ] 最终的 Markdown/HTML 结构是否正确渲染？

---

## 📚 参考索引

### 风格指南

| 指南 | 路径 | 行数 | 涵盖内容 |
| ----------------------- | ------------------------------------------- | ----- | -------------------------------------------------- |
| Markdown 风格指南 | `references/markdown_style_guide.md` | 见文件 | 标题、格式、引用、表格、Mermaid 集成、模板、质量检查清单 |
| Mermaid 风格指南 | `references/mermaid_style_guide.md` | 见文件 | 无障碍、emoji 集、颜色类、主题中立性、类型选择、复杂度分级 |
| 当前渲染 | `references/current-rendering.md` | 见文件 | Mermaid 12 变更、CLI 导出、浏览器 API、已测试的无障碍矩阵、科学检查 |

### 图指南（23 种类型加组合）

每个文件包含：生产级范例、该类型的专属提示，以及可复制粘贴的模板。

`references/diagrams/`——architecture, block, c4, class, complex\_examples, er, flowchart, gantt, git\_graph, kanban, mindmap, packet, pie, quadrant, radar, requirement, sankey, sequence, state, timeline, treemap, user\_journey, xy\_chart, zenuml

### 文档模板（9 种）

`templates/`——decision\_record, how\_to\_guide, issue, kanban, presentation, project\_documentation, pull\_request, research\_paper, status\_report

### 示例

`assets/examples/example-research-report.md`——一份合成的质量控制报告，包含明确虚构的数据、可审计的计数表、结构化流程图、条形图和时间纪事。它不作出任何实验性声明或软件 API 声明。

---

## 📝 署名

本技能中的所有风格指南、图类型指南和文档模板均移植自 `SuperiorByteWorks-LLC/agent-project` 仓库，遵循 Apache-2.0 许可证。

- **来源**：https://github.com/SuperiorByteWorks-LLC/agent-project
- **作者**：Clayton Young / Superior Byte Works, LLC (@borealBytes)
- **许可证**：Apache-2.0

本技能（作为 scientific-agent-skills 的一部分）依据 MIT 许可证分发。所包含的 Apache-2.0 内容可在保留署名的前提下用于下游，其署名已保留在本技能各文件的头部。

---

[^1]: GitHub Blog. (2022). "Include diagrams in your Markdown files with Mermaid." https://github.blog/2022-02-14-include-diagrams-markdown-files-mermaid/

[^2]: Mermaid. "Mermaid Diagramming and Charting Tool." https://mermaid.js.org/
