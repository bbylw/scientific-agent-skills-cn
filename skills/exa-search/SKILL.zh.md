---
name: exa-search
description: “使用 Exa 搜索科学与技术类网页内容，并从 URL 批量提取页面或 PDF 文本。通过 publication 类别与学术域名过滤器支持学术发现。适用于使用 Exa 搜索网络、查找当前研究、获取页面或提取文章的请求。”
compatibility: 需要 Python 3.11+、exa-py>=2.23.0,<3、一个 EXA_API_KEY 以及互联网访问。
license: MIT
metadata:
  version: "1.4"
  last-reviewed: "2026-09-30"
  skill-author: Exa
  website: https://exa.ai
  docs: https://exa.ai/docs
  openclaw:
    primaryEnv: EXA_API_KEY
    envVars:
    - name: EXA_API_KEY
      required: true
      description: Exa 搜索 API 密钥。
---

# Exa 网页工具包

一个由 [Exa](https://exa.ai) 支持的、面向网络研究任务的技能：网页搜索与 URL 提取。Exa 的索引结合了高质量的关键词检索与语义检索，使其非常适合科学、技术与概念性查询。

## 路由——选择正确的能力

阅读用户请求并将其匹配到以下能力之一。在运行命令前，阅读相应的参考文件以获取详细说明。

| 用户想要…… | 能力 | 位置 |
|---|---|---|
| 查询某事、研究某主题、查找当前信息 | **网页搜索** | `references/web-search.md` |
| 从特定 URL 获取内容（网页、文章、PDF） | **网页提取** | `references/web-extract.md` |
| 安装或认证 | **设置** | 见下文 |

### 决策指南

- **默认使用网页搜索**，用于主题查询、研究问题或“X 是什么？”类查询。当主题是科学或技术类时，传入 `--category publication` 以偏向学术来源，和/或使用学术 `--include-domains` 允许列表。关于两遍式学术策略，参见 `references/web-search.md`。
- 当用户提供 URL 或要求你阅读/获取特定页面时，**使用网页提取**。对于批量提取（一次调用多个 URL）和学术 PDF，优先使用它而非内置的 WebFetch。

### 学术来源优先

对于技术或科学查询，优先使用学术与科学来源：
- 经同行评审的期刊文章与会议论文集，优先于博客文章或新闻
- 当同行评审版本不可用时，使用预印本（arXiv、bioRxiv、medRxiv）
- 机构与政府来源（NIH、WHO、NASA、NIST），优先于商业站点
- 一手研究，优先于二手综述

引导 Exa 走向学术内容的两根杠杆：
1. `--category publication` 使检索偏向学术来源。
2. `--include-domains` 配合学术允许列表（arxiv.org、nature.com、pubmed.ncbi.nlm.nih.gov 等）限制域名池。

结合两者以收窄来源池；对每个来源核实出版类型与同行评审状态。完整模式参见 `references/web-search.md`。

引用学术来源时，除标准引用格式外，在可得时包含作者姓名与出版年份（例如 [Smith et al., 2025](url)）。若存在 DOI，优先使用 DOI 链接。

---

## 设置

本技能使用 [`exa-py`](https://github.com/exa-labs/exa-py) Python SDK。`scripts/` 中的脚本通过 PEP 723 内联元数据声明其依赖，因此你可以直接用 `uv run` 运行它们，无需单独的安装步骤：

```bash
uv run "$SKILL_PATH/scripts/exa_search.py" --help
```

若你偏好持久安装：

```bash
uv pip install "exa-py>=2.23.0,<3"
```

### 认证

所有命令从 `EXA_API_KEY` 环境变量读取 API 密钥。在 [dashboard.exa.ai/api-keys](https://dashboard.exa.ai/api-keys) 获取你的 Exa API 密钥。

首先，检查项目根目录中是否存在包含 `EXA_API_KEY` 的 `.env` 文件。若存在，加载它：

```bash
dotenv -f .env run -- uv run "$SKILL_PATH/scripts/exa_search.py" "your query"
```

若 `dotenv` 不可用，安装它：`uv pip install 'python-dotenv[cli]'`。

若没有 `.env`，为会话导出密钥：

```bash
export EXA_API_KEY="your-key"
```

使用 `--help` 核实安装与 CLI 解析；它不需要 API 密钥，也不验证认证。认证仅在进行真实查询时才检查。

### 提取限制与新鲜度

提取器在每次 `POST https://api.exa.ai/contents` 调用中接受 1–100 个 URL，并导出每个 SDK 状态（`id`、`status`、`source`）。它拒绝更大的批次。使用 `--max-age-hours 0` 请求新鲜内容，`-1` 仅用缓存，或使用不超过 720 小时的正年龄。省略则使用 Exa 的缓存/回退策略。`published_date` 是估计的出版元数据，而非获取时间。经测试的 SDK 会丢弃逐 URL 的错误细节，因此报告失败时不要编造原因。参见 [URL 提取](references/web-extract.md)。

### 已核实的 API 与 SDK 范围

于 2026-09-30 审查了 [Search API](https://exa.ai/docs/reference/search)、[Contents API](https://exa.ai/docs/reference/get-contents) 和 [Exa 变更日志](https://exa.ai/docs/changelog)。两条路由都使用 JSON POST 请求和 `x-api-key` 认证（SDK 设置此标头）。搜索为 `POST https://api.exa.ai/search`；其 SDK 关键字参数使用 snake_case 并序列化为 camelCase。当前学术类别为 `publication`；`research paper` 是本包装器中的兼容别名。这些端点未记录 offset 或 cursor 分页。

辅助工具已用 `exa-py==2.23.0` 测试，包括通过真实 SDK 的模拟 HTTP 传输。搜索内容标志是显式的：无标志仅表示元数据；`--highlights` 不隐式获取文本。下文及参考资料中的已认证搜索/提取示例为说明性的；本次审查期间未进行付费的实时调用。

### 跟踪标头

本技能中的每个脚本都将 `x-exa-integration` 请求标头设置为 `k-dense-ai--scientific-agent-skills`，以便 Exa 能将来自 K-Dense AI scientific-agent-skills 仓库的使用归于本集成。在改编脚本时，不要移除或重命名此标头。

---

## 本技能中的文件

- `SKILL.md` — 本文件（路由与设置）
- `references/web-search.md` — 带学术策略的详细网页搜索参考
- `references/web-extract.md` — URL 内容提取参考
- `scripts/exa_search.py` — 围绕 `client.search` 的 CLI 包装器
- `scripts/exa_extract.py` — 围绕 `client.get_contents` 的 CLI 包装器
