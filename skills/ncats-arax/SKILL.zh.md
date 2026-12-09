---
name: ncats-arax
description: 查询NCATS Translator ARAX生产API，以获取有界、带类型、溯源丰富的单跳与端点固定的双跳生物医学知识图谱关系。用于受Biolink约束的RTX-KG2查询、显式的选定提供方ARAX联邦、独立的实体归一化、感知限定符的图遍历，以及检查TRAPI边绑定、出版物和知识源溯源。不要用于推断、排序、开放式寻路、临床指导或敏感查询。
allowed-tools: Read Bash
license: MIT
compatibility: 需要Python 3.10+以及对arax.transltr.io的出站HTTPS访问。客户端仅使用Python标准库，无需API密钥。查询与调用方元数据可能公开可见；绝不提交敏感或患者特异内容。
metadata:
  version: "1.2"
  last-reviewed: "2026-09-30"
  skill-author: neuroepithelial
---

# NCATS ARAX

将ARAX用作受约束的知识图谱查询服务。提交经审阅的CURIE和显式的
Biolink类型，保留确切的TRAPI交换内容，检查查询-边绑定与溯源，
并将每条返回路径视为待后续验证的候选。

在构建查询前阅读 [query-contract.md](references/query-contract.md)。在解读已保存的制品、警告、
溯源或部分结果时阅读
[output-schema.md](references/output-schema.md)。

## 安全边界

- 仅使用公共、非敏感的研究问题。即使请求`store=false`，ARAX状态设施也可能暴露查询与
  调用方元数据。
- 不要提交患者信息、保密的研究问题、未公开的化合物
  项目或专有的靶点假设。
- 不要将返回路径呈现为已验证的机制或临床建议。
- 将零结果报告为“在这些约束下未返回”，绝不作为不存在该关系的证据。
- 将位置描述为未评分的响应顺序，绝不作为排名。
- 用文献和权威数据库单独验证重要候选。

## 工作流

1. 单独归一化自由文本，然后审阅并报告所提议的CURIE与类别。
2. 选择一个带类型的单跳查询，或一个两端均固定的恰好双跳查询。
3. 除非用户明确指定两到五个提供方，否则使用默认的RTX-KG2查询。
4. 确认该生物医学查询是公开的，并选择一个新的或空的输出目录。
5. 运行客户端一次。失败或空结果后，不要静默更改提供方选择或扩展顺序。
6. 检查`summary.json`以了解有界绑定与溯源，检查`response.json`以获取确切的
   TRAPI载荷。
7. 在ARAX之外验证科学上重要的路径。

## 预检

在不发起生物医学查询的情况下检查生产OpenAPI：

```bash
python skills/ncats-arax/scripts/arax_client.py preflight
```

客户端验证该服务自称ARAX、暴露`POST /query`与
`GET /entity`，并报告受支持的TRAPI版本。它读取`info.x-trapi.version`，对较旧的OpenAPI文档回退
到标题。非生产端点或未测试的TRAPI系列
需要显式覆盖；两种覆盖都不会更改固定的查询形态或操作。

## 归一化实体

归一化仅供审阅，绝不触图谱查询：

```bash
python skills/ncats-arax/scripts/arax_client.py normalize "ivacaftor" \
  --expected-category biolink:SmallMolecule \
  --max-synonyms 10 \
  --acknowledge-public-query \
  --output-dir outputs/normalize-ivacaftor
```

在使用CURIE前审阅规范标识符、名称、类别和同义词预览。无论查询结果如何，都报告
所有CURIE与类别。类别警告或零结果是整理标识符的理由，而非自动串联到`/query`的理由。

## 单跳查询

固定至少一个端点并为两个节点都指定类型：

```bash
python skills/ncats-arax/scripts/arax_client.py one-hop \
  --subject-id CHEBI:31690 \
  --subject-category biolink:SmallMolecule \
  --predicate biolink:affects \
  --object-id NCBIGene:25 \
  --object-category biolink:Gene \
  --qualifier biolink:object_aspect_qualifier=activity_or_abundance \
  --qualifier biolink:object_direction_qualifier=decreased \
  --acknowledge-public-query \
  --output-dir outputs/imatinib-abl1
```

查询模式为默认，并将扩展固定为`infores:rtx-kg2`。默认返回 20 个结果。
使用`--result-limit N`请求 1-50个结果；50 是两种模式下的硬上限。

## 端点固定的双跳查询

使用恰好一个带类型、未固定的中间节点：

```bash
python skills/ncats-arax/scripts/arax_client.py two-hop \
  --subject-id CHEBI:66901 \
  --subject-category biolink:SmallMolecule \
  --predicate-1 biolink:affects \
  --intermediate-category biolink:Gene \
  --predicate-2 biolink:associated_with \
  --object-id MONDO:0009061 \
  --object-category biolink:Disease \
  --qualifier-1 biolink:object_aspect_qualifier=activity_or_abundance \
  --qualifier-1 biolink:object_direction_qualifier=increased \
  --expand-order right-first \
  --acknowledge-public-query \
  --output-dir outputs/ivacaftor-cystic-fibrosis
```

右优先扩展为默认。若空结果值得再次尝试，用`--expand-order left-first`显式运行一个新查询，
并将各次运行保持分开。

## 选定提供方联邦

联邦是显式的，接受两到五个具名提供方：

```bash
python skills/ncats-arax/scripts/arax_client.py one-hop \
  --subject-id CHEBI:31690 \
  --subject-category biolink:SmallMolecule \
  --predicate biolink:affects \
  --object-id NCBIGene:25 \
  --object-category biolink:Gene \
  --mode federated \
  --kp infores:rtx-kg2 \
  --kp infores:molepro \
  --acknowledge-public-query \
  --output-dir outputs/federated-imatinib-abl1
```

联邦默认使用 50 个结果的硬上限。提供方错误可能与有用
结果并存；此类运行在保留其制品后以退出码 7 退出并标记为部分完成。查询模式中
某个提供方失败时亦然。显式的非成功ARAX响应状态会以退出码 6 退出并
保留原始响应；不得将其报告为成功的零结果查询。

## 检查已保存的溯源

在无网络访问的情况下重建有界摘要：

```bash
python skills/ncats-arax/scripts/arax_client.py summarize \
  --request outputs/ivacaftor-cystic-fibrosis/request.json \
  --response outputs/ivacaftor-cystic-fibrosis/response.json \
  --format text
```

检查器仅接受与实时命令所生成相同的受限请求形态和固定操作。
使用`--format json`在标准输出上获取规范化视图。

## 解读结果

- 遵循各分析的查询-边绑定；不要汇总每一条知识图谱边。
- 保留ARAX返回的物理边主语、谓词、宾语和限定符值。
  返回的谓词或限定符方面可能比查询约束更具体。
- 检查所有来源对象，包括主源、聚合源、支撑数据、上游资源和
  来源记录URL字段。
- 在声称相互印证之前，将聚合器边追溯到其主源/上游来源与出版物。
  多个提供方可能重新分发同一条记录；应报告不同的主
  证据，而非将提供方数量当作置信度或独立重复。
- 将`publication_availability: not_returned`视为元数据缺失，而非不存在
  出版物的证据。
- 将缺失的辅助图引用和提供方失败视为显式警告。
- 当有界摘要省略细节，或服务响应为
  部分、不熟悉或科学上出人意料时，查阅原始响应。

## 有意排除

该客户端没有原始查询、工作流、操作、叠加、排序、推断、链接预测、
Pathfinder、ARS、批处理、全提供方、三跳、缓存、守护进程、SDK、MCP或
自然语言到TRAPI的接口面。不要在本技能下用直接HTTP调用绕过
这些限制。

## 官方参考

于 2026-09-30对照生产ARAX 1.5.4 / TRAPI 1.5.0进行了审阅（URL中仍含`v1.4`）。
预检、归一化、带限定符的单跳与端点固定的
双跳查询，以及RTX-KG2/MolePro联邦的实时公共冒烟测试均通过。结果和提供方可用性可能变化。
官方入门指南包含较旧的响应示例；字段与操作契约应使用已部署的模式和
当前的ARAX源码。本客户端不使用任何Python SDK。

- [ARAX文档](https://ncatstranslator.github.io/TranslatorTechnicalDocumentation/architecture/ara/arax/)
- [ARAX生产OpenAPI](https://arax.transltr.io/api/arax/v1.4/openapi.json)
- [ARAXi操作文档](https://github.com/RTXteam/RTX/blob/master/code/ARAX/Documentation/DSL_Documentation.md)
- [ARAX查询执行与无评分结果化](https://github.com/RTXteam/RTX/blob/master/code/ARAX/ARAXQuery/ARAX_query.py)
- [Translator Reasoner API](https://github.com/NCATSTranslator/ReasonerAPI)
- [Biolink模型](https://biolink.github.io/biolink-model/)
