---
name: folklore-variant-evidence
description: "检索某个公共基因或疾病的ClinGen基因-疾病有效性断言，并通过Folklore Clinical Variant Interpretation MCP针对一个受支持的GRCh38种系核SNV或简单indel审阅带来源链接的公共证据与文献。用于科学智能体必须依据已解析、歧义、未找到、无效、不受支持或不可用的变异结果确定性分支时；将已解析的公共变异串联到相关文献或出版物详情；或在不接受患者、表型、家系、共分离或私人病例数据的前提下保留证据溯源。"
license: MIT
compatibility: 需要访问api.helena.bio的网络连接（无状态的Streamable HTTP MCP，无需凭据），以及支持其所宣传协议的主机，或使用curl直接发起JSON-RPC POST请求。
metadata:
  version: "1.2"
  last-reviewed: "2026-09-30"
  skill-author: "Helena Bioinformatics"
  website: "https://folklore.helena.bio"
  github: "https://github.com/helena-bioinformatics/folklore-mcp"
---

# Folklore变异证据

使用Folklore Clinical Variant Interpretation MCP检索结构化的公共变异证据、自动化的变异级ACMG/AMP决策支持、溯源以及带来源链接的文献，供专业审阅。将工作流限定于公共标识符，并保留每一个显式的结果状态。适配器 1.5.0还提供ClinGen基因-疾病有效性断言；来源覆盖是有限的，并非每一项已知关联。

Folklore Clinical Variant Interpretation MCP由Helena
Bioinformatics发布。其托管端点为：

```text
https://api.helena.bio/folklore/v1/mcp
```

无需账户或API密钥。公开的Apache-2.0适配器与契约见
<https://github.com/helena-bioinformatics/folklore-mcp>。

## 最小连接示例

不支持原生MCP的主机可以发起同样的公共JSON-RPC调用：

```bash
curl --silent --show-error --fail-with-body --max-time 60 \
  -X POST https://api.helena.bio/folklore/v1/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -H 'MCP-Protocol-Version: 2026-07-28' \
  -H 'Mcp-Method: tools/call' \
  -H 'Mcp-Name: search_variant_evidence' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{}},"name":"search_variant_evidence","arguments":{"assembly":"GRCh38","query":"rs80357914"}}}'
```

路由请求头必须与JSON-RPC方法和工具名匹配。HTTP响应成功并不充分：先检查
JSON-RPC `error`，再检查`result.structuredContent.adapter_error`，再检查本工具的
`result.structuredContent.result.status`。其他工具使用不同的响应结构；使用
[契约表](references/mcp-contract.md)。

继续之前先检查返回的结果。本示例可能返回
`ambiguous`和多个候选：停止并请求一个无歧义的公共
变异表示法，而不是自动选择某个候选。

## 选择正确的技能

当任务是将一个公共变异映射到结构化的Folklore
证据、显式处理解析状态、获取变异关联文献，或获取ClinGen基因到疾病/疾病到基因的断言时，使用本技能。

- 对于跨ClinVar、dbSNP、gnomAD、
  Ensembl VEP、COSMIC或多个数据库的宽泛直接查询，使用`database-lookup`。
- 当装配、坐标约定、
  重叠群名称或变异表示不确定时，先使用`genomic-coordinates`。
- 不要将本技能用于VCF注释、批处理、体细胞变异、
  结构变异、多基因评分或患者特异的解读。

Folklore Clinical Variant Interpretation MCP以一个带来源链接的公共证据契约补充这些技能。
它并不取代直接的数据库审阅或合格的专业判断。

## 强制输入边界

在调用变异工具之前：

1. 准确提取一个公共变异标识符或表示法。
2. 要求GRCh38和短于 50 个碱基对的种系核SNV或简单插入/缺失。不受支持的装配可能在存在任何科学层面的`unsupported`状态之前就被输入
   模式拒绝。
3. 移除或拒绝患者姓名、病例标识符、表型、家族史、
   共分离证据、临床记录、上传文件以及其他私人或
   患者特异的情境。
4. 若任务依赖患者情境，停止并说明Folklore
   Clinical Variant Interpretation MCP不接受也不评估该情境。
5. 绝不将患者特异的请求转化为公共变异查询，同时
   暗示该结果回答了患者特异的问题。

可接受的公共变异形式包括基因组坐标、基因组/编码/
蛋白HGVS、SPDI、rsID，或Folklore Clinical
Variant Interpretation MCP返回的`canonical_key`。

## 验证实时工具目录

连接到托管端点并调用`tools/list`。验证可用工具，
而不是依赖模型记忆。有文档的公共目录包含：

- `search_variant_evidence`
- `search_variant_literature`
- `get_publication_details`
- `search_literature_corpus`
- `get_gene_disease_associations`
- `search_disease_genes`

独立的第七个工具`support_helena`并非科学证据；仅在明确要求时使用。

若发现或工具调用失败，将该失败保留为可用性
问题。不要将其重新解释为缺乏科学证据。

在组合工具调用或解读响应状态前，阅读 [公共MCP契约](references/mcp-contract.md)。

## 检索基因-疾病断言

对一个确切的基因符号或HGNC标识符使用`get_gene_disease_associations`，或对一个确切的MONDO标识符或公开疾病名称子串使用`search_disease_genes`。二者都接受`limit`（默认 20，范围 1–50）和`offset`（默认 0，范围 0–1000）。请求示例见参考。这是一次独立的来源查询，不需要变异输入或装配。

保留每个返回的疾病身份、遗传方式、证据评估、来源
URL、日期、`source.version`和`source.snapshotSha256`。这是本地ClinGen
快照，并不保证是最新ClinGen发布版。在
`pagination.nextOffset`存在时沿其进行；保留分页上限警告。
在总数已越过后出现的空页并不意味着初始查询没有
匹配。不要合并不同疾病，或在名称匹配之间静默选择。
基因-疾病有效性并不对特定变异进行分类。`not_found`
响应表示在可用来源中没有匹配的断言，而非没有关联。
不得发送患者、表型、家族、共分离、私人病例数据或测序文件。
仍需要合格的专业审阅。

## 运行变异证据工作流

### 1. 解析并检索证据

以如下参数调用`search_variant_evidence`：

```text
assembly: GRCh38
query: <one public variant identifier or notation>
```

不要向此调用添加表型、疾病、患者、家族或治疗情境。保留返回的契约字段、来源链接、局限和
使用边界。

### 2. 依据返回状态分支

先读取传输/JSON-RPC错误和`adapter_error`。对于
`search_variant_evidence`，令`envelope = result.structuredContent`；仅当
`envelope.result`非空时，才依据`envelope.result.status`分支。`invalid_arguments`
适配器错误与科学层面的`invalid_request`不同。
保留`isError`以及任何类型化失败，包括`resolution_unavailable`。
将状态视为控制流值，而非散文：

| 状态 | 必需操作 |
|---|---|
| `resolved` | 复用返回的`canonical_key`；审阅结构化解读、溯源、来源链接和局限。 |
| `ambiguous` | 展示返回的候选并请求显式的公共变异选择。绝不自动选择候选。 |
| `not_found` | 报告在此服务和查询范围内未找到结果。不要声称普遍不存在。 |
| `invalid_request` | 报告验证问题并请求更正后的公共变异。不要静默重新解释输入。 |
| `unsupported` | 说明相关的服务边界并停止。不要强行将查询转为受支持的形式。 |
| `resolution_unavailable` | 报告临时的解析或可用性失败。不要将其视为证据缺失。 |

仅`resolved`结果可自动进入变异关联文献工作流。其规范键为
`envelope.result.identity.canonical_key`。
若`envelope.result.interpretation.status`为`unavailable`，保留其类型化
错误；身份解析已成功，但分类尚未完成。不要为该结果读取或臆造分类。

### 3. 在不过度断言的情况下审阅证据

对于已解析的结果：

- 呈现返回的变异身份和`canonical_key`。
- 完全按返回原样保留自动化的变异级ACMG/AMP决策支持结果。
- 引用返回的公共来源与溯源。
- 按 [上游解读指引](https://github.com/helena-bioinformatics/folklore-mcp)的要求，将已提交的ClinVar断言与Folklore的自动化结果
  分开。若二者不一致，分别报告每个断言及其来源/日期，并保留
  该分歧；不要呈现合并后的共识分类。
- 将返回的事实与智能体的综合分开。
- 说明需要合格的专业审阅。
- 不要将结果转化为诊断、个体风险估计、治疗
  建议或独立的临床报告。

## 串联到文献

### 变异关联文献

在已解析的证据调用之后，将返回的`canonical_key`传给
`search_variant_literature`。保持`assembly`为`GRCh38`。可选的`question`
可缩小文献聚焦范围，但它必须是公共科学问题
且不得包含患者情境。

区分每个结果的匹配类型：

- `exact_variant`：与已解析变异的直接匹配
- `variant_alias`：通过所报告别名的匹配
- `gene_association`：更宽泛的基因级关联，并非变异特异的证据

文献关联不会改变返回的ACMG/AMP分类。

### 出版物详情

仅使用文献工具返回的PMID调用`get_publication_details`。
保留PubMed URL、存在时的DOI/PMCID字段、撤稿状态，以及
基因提及与变异提及之间的区分。

### 语义语料库检索

使用`search_literature_corpus`处理公共自然语言科学问题，
或按出版物标识符、基因、变异、表型、HPO或
OMIM概念进行发现。将结果视为供专业审阅的带来源链接候选。
零结果响应表示该有界查询未返回结果，而非
任何地方都不存在相关出版物。

查询为 3–200 个字符，`limit`为 1–25，`sort`设为`relevance`、
`newest`或`oldest`。获取下一页时，以相同的查询和排序复用返回的不透明`next_cursor`；不要构造偏移量。将`match_types`和
`article_entities`与变异-文献的匹配类型区分开。报告
`semantic_index_used`和`semantic_degraded_reason`；返回的词法匹配
并不证明语义检索生效。保留实时服务返回的额外检索元数据。

不要将患者信息放入语料库查询，即使该查询并非
变异特异。

## 报告可复现的结果

包含：

1. 确切的公共查询与`GRCh38`装配。
2. 返回的状态，若已解析则为`canonical_key`。
3. 结构化证据或文献结果，不改变其含义。
4. 来源链接与出版物标识符。
5. 文献结果的匹配类型。
6. 访问日期和任何可用性局限。
7. 以下边界声明：

> 本文为面向合格专业审阅的公共、变异级决策支持。它不评估患者、表型、家系、共分离或
> 私人病例数据，且不构成诊断或治疗建议。

## 可证伪的冒烟测试

使用公共rsID `rs80357914`测试歧义处理：

```text
Call search_variant_evidence with assembly GRCh38 and query rs80357914. If the
result is ambiguous, list the returned candidates and stop for explicit
selection. Do not select a candidate or call downstream literature tools.
```

仅当歧义响应导致工作流停止且不自动选择候选时，歧义分支才通过。若实时响应发生变化，记录
实际状态；已解析的响应并不测试歧义处理。

在 2026-09-30，实时发现报告适配器为 1.5.0、协议为 2026-07-28。
rsID示例返回`ambiguous`；另一公共HGVS查询得到解析，并通过其返回的键串联到文献及返回的PMID。语料库
游标分页和基因-疾病偏移量分页均已演练。这些是
带日期的协议检查，而非对临床准确性的验证。确切的响应结构及来源/实时差异见
参考。

## 官方参考

- 集成设置：<https://folklore.helena.bio/integrations>
- 技术指南：<https://folklore.helena.bio/docs/folklore-connector>
- 公共适配器与契约：<https://github.com/helena-bioinformatics/folklore-mcp>
- 官方MCP Registry身份：`io.github.helena-bioinformatics/folklore`
