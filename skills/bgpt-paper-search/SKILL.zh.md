---
name: bgpt-paper-search
description: 按主题或 DOI 搜索 BGPT 科学论文，并检索从全文抽取的论断级证据，包括实验、报告的统计量、适用范围、局限与溯源。适用于文献综述、证据综合，以及寻找摘要之外的实验细节。
license: MIT
compatibility: 需要已配置的远程 BGPT MCP 连接，以及访问 bgpt.pro 的互联网连接。stdio 桥接额外需要 Node.js/npm。付费访问需要将 BGPT API 密钥配置为 Authorization 头。
metadata:
  version: "1.3"
  skill-author: BGPT
  website: https://bgpt.pro/mcp/
  last-reviewed: "2026-09-30"
---

# BGPT 论文搜索

## 何时使用

使用 BGPT 为研究问题或已知 DOI 寻找源自全文的证据。它返回抽取的论断及其支撑实验，而非仅书目元数据。使用这些记录构建可溯源的证据表；它们并非完整的系统综述检索，也不是经过验证的偏倚风险评估。

## 连接

使用前在宿主中配置 BGPT；安装本技能不会注册 MCP 服务器。提供方同时支持两种传输方式：

| 传输 | 端点 |
| --- | --- |
| Streamable HTTP | `https://bgpt.pro/mcp/stream` |
| SSE | `https://bgpt.pro/mcp/sse` |

在支持时使用宿主的原生远程 MCP 配置。对于使用 `mcpServers` JSON 且需要本地 stdio 桥接的宿主，此配置使用 `mcp-remote`（请将其适配到宿主的实际设置格式）：

```json
{
  "mcpServers": {
    "bgpt": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://bgpt.pro/mcp/stream", "--transport", "http-only"]
    }
  }
}
```

已发布的 `bgpt-mcp` 1.1.0 npm 包是围绕 `mcp-remote` 的轻量 SSE 封装，而非本地论文数据库。其随附 README 早于当前的工具契约与定价。优先使用上述原生连接或可配置的桥接。核对时 BGPT 所链接的 GitHub 仓库不可用；请使用[当前提供方文档](https://bgpt.pro/mcp/)与实时工具 schema。

免费访问无需密钥。付费使用时，在宿主的远程服务器头中配置 `Authorization: Bearer <key>`，并使用其凭证存储。对于桥接，[`mcp-remote` 支持 `--header-file`](https://github.com/punkpeye/mcp-remote#custom-headers)配合本地凭证文件。不要在 MCP 工具调用中放入 `api_key`：当前工具均未声明该参数。请通过连接进行认证。

## 搜索与 DOI 查询

在调用前先发现所连接服务器的工具。2026-09-30 核对的实时 BGPT 2.14.7 schema 暴露：

| 工具 / 参数 | 契约 |
| --- | --- |
| `search_papers.query` | 必填字符串。使用简短的英文检索词。 |
| `num_results` | 整数，1–100；默认 16。显式设置以控制结果使用量。 |
| `days_back` | 可选整数；过去 N 天内发表的论文。省略则不限日期。 |
| `min_citations` | 可选整数；**论文所引用参考文献**的最低数量，而非被引次数。 |
| `study_type` | 可选字符串：`primary study`、`systematic review`、`meta-analysis`、`narrative review`、`protocol`、`dataset`、`commentary` 或 `other`。 |
| `output_format` | `evidence`（默认）、`full` 或 `legacy`。 |
| `lookup_paper.doi` | 必填 DOI 字符串；也接受 `output_format`。找到的论文计为一个结果。 |

使用过滤参数，而不要将年份或过滤条件放入 query。此 schema 未记录任何布尔查询语法、偏移、分页或游标。结果上限并非分页：不要臆造续传参数，也不要声称搜索枚举了所有匹配论文。为获得更广覆盖，请运行明确的问题变体并按 DOI 去重，同时保留查询历史。

经一个公开结果验证的搜索示例（通过所连接的工具接口调用）：

```json
{"query": "CRISPR human cells", "num_results": 1, "output_format": "full"}
```

示例性过滤搜索（过滤条件经 schema 核对，未实际执行）：

```json
{"query": "CRISPR delivery neurons", "num_results": 5, "days_back": 90, "study_type": "primary study", "output_format": "evidence"}
```

对于已确定的论文，用其裸 DOI 调用 `lookup_paper`，而不要寄希望于标题搜索能返回该确切论文：

```json
{"doi": "10.1016/j.ymeth.2015.10.014", "output_format": "evidence"}
```

不要将连接、配额或工具错误解读为空的证据集。提供方公布了结果额度，但所核对页面上未给出数值化的请求速率限制；避免假定请求吞吐无限。

## 解读结果契约

搜索返回一个包含 `results` 列表与 `count` 的信封；同时记录返回的 `query`，因为服务可能改写检索词。DOI 查询返回 `found` 与单个 `result`；在读取之前先处理未找到的情况。在解读信封之前，检查 MCP 结果是否有工具错误。

- `evidence` 给出紧凑的证据记录；空的可选字段可能缺省。
- `full` 在证据记录上添加旧式论文元数据。
- `legacy` 请求较旧的论文元数据表示。不要假定每篇论文都有所有先前宣传的字段或质量分数。

提供方称 evidence/full 格式会省略无抽取证据的论文。然而，实时冒烟测试在两种格式下都返回了一条 `schema_version: "legacy"`、`extraction_status: "legacy"` 且 `evidence_units` 列表为空的记录。因此返回的记录并不保证论断级溯源。空的搜索或未找到的 DOI 也不能证明论文不存在。在可用时保留 `doi`、`title`、`publication_date` 与 `publication_name`，然后检查 `central_claim` 与 `evidence.evidence_units`。每个单元将其论断链接到实验、报告的统计量、已证明的适用范围与溯源。保留 schema 版本：较旧的记录可能具有不同的结构。旧式完整元数据可能包含 null、数值字符串以及序列化文本而非原生列表；请保留原始值，切勿将其作为代码执行。

提供方记录 V4 限制：每条记录五个证据单元、每个单元两段溯源、每段 320 个字符。这些是受限的抽取，并非完整文章。在综合之前检查 `extraction_status`、`normalization_warnings` 与 `evidence.record_provenance`，包括截断信息。

## 证据检查

对每个抽取结果，保留 DOI 与来源章节、表格或图。在将样本量、单位、实验组、报告的统计量与不确定性用于综合之前，请对照论文核实。区分作者报告的局限与抽取生成的解释。保留矛盾或混合的证据与已证明的适用范围。若存在旧式质量分数，仅将其用作筛查辅助，而非针对具体研究的偏倚风险评估。

## 额度与核对范围

在核对日期，提供方宣称每个网络 50 个免费**结果**，之后按每个返回结果 $0.02 计费。成功的 DOI 查询计为一个结果；未找到的查询不收费。在大批量之前重新核对额度与定价。不要对配额耗尽的请求反复重试。

来源：[提供方设置、记录格式与计费](https://bgpt.pro/mcp/)、
[实时 MCP 端点](https://bgpt.pro/mcp/stream)、
[已发布的 BGPT 封装元数据](https://registry.npmjs.org/bgpt-mcp/latest)，
以及[桥接文档](https://github.com/punkpeye/mcp-remote)。
工具 schema、单结果完整搜索、匹配的证据格式 DOI 查询，以及 SSE 握手均已用未认证请求核对。公开搜索/查询返回了旧式 schema 记录，而非 V4 数据。付费认证、过滤搜索行为与宿主特定配置未测试。
