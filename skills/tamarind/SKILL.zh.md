---
name: tamarind
description: 通过 REST API 或 MCP 服务器，提供对 Tamarind Bio 平台上开源分子设计与结构生物学工具集的访问，无需本地 GPU。Tamarind 汇集了常用的开源模型，用于结构预测（AlphaFold、Boltz、Chai、ESMFold）、蛋白质、结合子与从头设计（RFdiffusion、ProteinMPNN、BoltzGen）、抗体与纳米抗体设计及可开发性评估、蛋白质-配体对接（DiffDock、Autodock Vina）、结合亲和力预测、MSA 生成以及分子动力学。当用户提及 Tamarind 或 tamarind.bio、希望在云端运行上述任一开源工具、引用 app.tamarind.bio/api 或 x-api-key 请求头，或需要批量提交序列以进行结构或生物物理表征时使用。
license: MIT
compatibility: 需要 Python 3.10+、Tamarind Bio 账户，以及来自 app.tamarind.bio 的 API 密钥。使用 `requests` 库访问公开 REST API（这些示例直接使用 HTTP）。需要网络访问。可选的 MCP 服务器位于 mcp.tamarind.bio/mcp，供智能体宿主使用。
metadata:
  version: "1.3"
  last-reviewed: "2026-09-30"
  skill-author: Tamarind Bio
  trigger-keywords: protein structure prediction, AlphaFold, Boltz, Chai, ESMFold, protein design, binder design, de novo design, antibody design, nanobody, protein-ligand docking, DiffDock, Autodock Vina, binding affinity, MSA generation, inverse folding, ProteinMPNN, RFdiffusion, BoltzGen, cloud GPU biology, structure prediction API, x-api-key, developability, adme, enzyme, peptide, protein language models, molecular design
  openclaw:
    primaryEnv: TAMARIND_API_KEY
    envVars:
    - name: TAMARIND_API_KEY
      required: true
      description: 作为 x-api-key 请求头发送的 Tamarind Bio API 密钥。
---

# Tamarind Bio

Tamarind 在托管算力上运行分子设计与结构生物学工具：结构预测、蛋白质与抗体设计、对接、结合亲和力预测、MSA 生成以及分子动力学。当用户请求 Tamarind、其 REST API/MCP 服务器，或要求以云端方式执行这些科学工具时使用本技能。若需本地序列处理或分子描述符，请使用本地库。

## 来源与审阅范围

REST 契约与公开目录的审阅日期为 **2026-09-30**。在针对用户账户验证之前，示例均为示意性质；本次审阅未运行需认证的作业，也未确立任何模型的科学准确性。

- [API 索引](https://app.tamarind.bio/llms.txt)与[完整指南](https://app.tamarind.bio/llms-full.txt)。
- [当前 OpenAPI](https://app.tamarind.bio/api/openapi.json) 涵盖发现、校验、作业、文件以及较新的流水线/自定义工具接口。[openapi.yaml](https://app.tamarind.bio/openapi.yaml) 亦可获取。请确认所需路径确实存在：当后端规范无法获取时，合并后的规范可能返回 HTTP 200，但仅包含经典接口。
- [公开目录](https://app.tamarind.bio/tools.json)无需密钥；可按 `?type=` 或 `?tag=` 查询。它记录公开工具与条件下的必需设置，并不涵盖每一个可选参数或账户权益。
- [产品文档索引](https://docs.tamarind.bio/llms.txt)链接到各 Markdown 页面，其中包括 [MCP 指南](https://docs.tamarind.bio/tamarind/mcp-server.md)。

在组装运行之前，应获取账户当前的模式定义。当文字指南与 OpenAPI 不一致时，字段形状以操作/模式定义为准，并记录任何未解决的差异，而非猜测。

## 访问

1. 使用用户的 Tamarind 部署。共享基础地址为 `https://app.tamarind.bio/api`；专属组织部署拥有自己的主机与账户数据。下文所有相对 REST 路径均位于 `/api` 之下。
2. 从部署的 API 设置中获取密钥，并从 `TAMARIND_API_KEY` 读取；以 `x-api-key` 发送。切勿将密钥写入文件或日志。
3. 在扩大规模之前，检查账户当前的额度与算力预算。免费额度是按月计量的配额，并非永远可用十个作业的无条件承诺；计费与权益可能变化。

```bash
# Public discovery requires no credential.
curl --fail-with-body 'https://app.tamarind.bio/tools.json?type=alphafold'
# Account-scoped discovery:
curl --fail-with-body 'https://app.tamarind.bio/api/tools' \
  -H "x-api-key: $TAMARIND_API_KEY"
```

使用 REST 示例前，请在执行环境中安装 `requests`。官方 CLI 发行包为 **`tamarind-cli`**，其 Custom Tools Python 客户端以 `from tamarind import Tamarind` 导入；名为 `tamarind` 的另一个无关包并非此客户端。参见 [SDK 参考](https://app.tamarind.bio/api-docs/custom-tools-sdk-reference)。下文的核心作业示例直接使用 HTTP。

## 工作流

1. **发现。** 读取 `GET /tools`，将用户的科学任务与工具描述匹配。内置工具返回数组；`?custom=true` 仅列出旧版自定义工具。当前的自定义部署可能不在此列表中：在断定其不可用之前，应使用已知的部署名称及其模式定义。
2. **读取模式定义。** `GET /tools/{name}/schema` 返回 `settings` 对象的 JSON Schema。`GET /tools` 还会提供精简的 `settings` 参数列表。请检查依任务而定的字段、文件扩展名、列表取值与默认值。
3. **校验。** 以 `type`、`settings` 与可选的 `jobName` 发送 `POST /validate-job`。先检查 HTTP 状态，再检查 JSON 中的 `valid`。成功后，查看并使用 `normalized` 作为提交的 settings。若返回 `unrecognized_settings`，即使同时 `valid: true` 也应处理：否则可选字段的拼写错误可能导致默认值静默生效。校验只检查字段，不检查全部提交策略、队列限制或部署就绪状态。
4. **仅提交一次。** `POST /submit-job` 接受 `jobName`、`type`、`settings`、可选的 `version`（用于自定义工具构建）以及可选/组织要求的 `projectTag`。请持久保存所提交的名称与设置。成功响应为纯文本，而非 JSON 回执。使用返回的存储名称。
5. **轮询。** `GET /jobs?jobName=...` 直接返回一行记录。单作业的终态为 `Complete`、`Stopped` 与 `Failed`；应处理旧版 `Deleted` 或精确查找错误，而不要无限循环。批量父作业应轮询 `batchStatus`，较新的流水线应在其各自的运行端点上轮询。
6. **下载与检查。** `POST /result` 在 **200** 时返回 JSON 字符串 URL，或在 **202** 时返回 `status: "preparing"`。收到 202 后应重试获取结果，而不要重新提交计算。GET 该签名 URL 时不要附带 Tamarind API 密钥请求头。仅对成功运行下载归档；对于已停止/失败的作业，请求 `fileName: "output.log"`。下载后应验证科学输出。

[工作流示例](references/workflows.md)实现了校验、存储名称、有界轮询、202 处理、批量校验与分页。它们已用模拟响应在本地做过快速验证；需认证的执行仍未测试。

## 选择工具与解读结果

依据输入、目标输出与建模假设进行选择，然后在实时目录中确认候选项。以下仅为锚点，并非有保证的目录：

| 任务 | 候选与决策 |
|---|---|
| 蛋白质/复合物结构 | `alphafold` 用于 AF2 单体/多聚体；`boltz`、`chai` 或 `protenix` 用于共折叠，包括配体/核酸；`esmfold` 用于快速单序列蛋白质折叠。请单独查看 `esmfold2`：其当前目录包括蛋白质、DNA、RNA 与配体复合物。 |
| 结合子/基序设计 | `bindcraft`、`boltzgen`、`rfdiffusion`；依据靶标类型、支架约束与所需结构输入进行选择。 |
| 反向折叠 | `proteinmpnn`/`ligandmpnn` 以结构为输入并设计序列。应对设计重新折叠，并与预期骨架/界面比较。 |
| 小分子对接 | `autodock-vina` 用于固定受体与搜索框；`diffdock` 用于扩散对接；`boltz`/`chai` 用于共折叠。应为任务选择建模方法，而不是为了回避提供必需输入。 |
| 抗体/可开发性/MSA/MD | 按具体任务筛选描述与模式定义；可用性与输入因工具而异。 |

置信度分数描述的是模型置信度，而非实验结合、特异性或亲和力。应比较设计骨架、界面、冲突、链/残基映射与可开发性。检查配体化学与立体化学；对接分数不可与实测结合自由能互换。记录工具/模型、输入溯源、链映射、种子/样本数、MSA/模板选择、规范化设置以及任何用户选定的过滤阈值。

应尊重用户选定的工具与预算。对常规选择可使用经授权的默认值；在大规模运行之前，应提示那些会实质性影响科学任务或算力范围的未决选择。绝不可因某项科学任务的输入更易提供而静默替换为另一项任务。

## 文件输入与串联

- 使用 `PUT /upload/{filename}` 上传结构（二进制正文；遵循文档所述的跳转），随后引用已登记的相对名称，例如 `target.pdb`，或在使用了 `?folder=inputs` 时用 `inputs/target.pdb`。
- 使用 `GET /files` 确认名称；它返回所选文件夹的非分页数组，而非某作业的输出列表。
- 优先使用这些路径，而非内联文件内容。当前指南称冗余的账户邮箱前缀会被剥离；已不存在普遍的双前缀失败问题。任意字符串未必是文件引用。
- 可将已完成作业的文件以 `JobName/path/to/file.ext` 复用，并匹配下一参数支持的扩展名与列表/标量形状。不要猜测文件名。
- ProteinMPNN 的设计结果必须输入到折叠工具的**序列**字段。结构模板字段并不意味着“折叠这条设计序列”。应读取生成的 FASTA/CSV 序列，并为每条序列校验一个折叠设置对象。
- 不要自行填写 `submit_method`、`msa` 或 `monomer_msa` 等内部字段。

## 批量与流水线

`POST /submit-batch` 接受单个 `type`、非空的 `settings` 数组、`batchName` 以及可选的并行 `jobNames`。应使用数组模式的 `/validate-job` 校验**每一**行（每次调用最多 1,000 行），并采用各行的规范化设置。提交最多允许 **30,000** 个展开作业（计入设计扇出），并有独立的约 **4.5 MB** 请求上限。两项约束都需据以拆分。不要假定旧的 `weightedHoursBudget`、`maxRuntimeSeconds` 或 `gpuType` 请求字段会强制上限：它们已不在当前批量模式定义中。请使用已确认的账户控制措施与商定的作业/样本数量。

轮询 `GET /jobs?jobName=<batchName>`，直至 `batchStatus` 为 `Complete`、`Stopped` 或 `AggregationFailed`。子作业可能先于聚合完成。通过 `/result` 获取归档并处理 202；`resultUrl` 为可选字段，不是可靠的就绪信号。使用 `startKey` 对 `GET /jobs?batch=...` 分页以检查子作业。

对于新的已保存工作流，使用 `/pipelines` 下的模板/运行 API：读取当前流水线图契约，以 `POST /pipelines/validate` 校验拟议的运行，以 `POST /pipelines/submit` 提交（必需 `name`、`bindings`，以及 `templateId`/`pipeline` 之一），并轮询 `GET /pipelines/runs/{run_id}`。其状态为小写，与作业状态相互独立。旧版 `/submit-pipeline` 与 `/run-pipeline` 仍有文档说明；[API 参考](references/api_reference.md)给出其实际必需字段。

## MCP 替代方案

使用 OAuth 2.1 或 `x-api-key` 请求头连接 `https://mcp.tamarind.bio/mcp`。官方指南确认了 `submitJob`、`submitBatch`、`getJobs`、`getResult`、`uploadFile` 与 `getFiles`。在使用签名或解读结果封装之前，应读取所连服务器的 `tools/list` 模式定义。

若连接额外提供 `getAvailableTools`、`getJobSchema` 或 `validateJob` 等发现/校验辅助工具，请使用其当前模式定义。额外的辅助工具、过滤器词表、`submitBatch(fromJob=...)` 以及通过 MCP 上传的变体并未获得公开指南的保证。本次审阅的匿名 `tools/list` 请求返回 401，因此其当前契约未经核实。必要时请使用文档所述的对应 REST 方式。

## 故障恢复

HTTP 认证失败因路由而异：经典端点可能返回 **400**，作业可能返回 **401** 或网关 **403**，用量接口可能返回 **401**。403 并不能证明是预算错误。在更改设置之前，应检查状态与实际响应正文。无论 Content-Type 为何，提交错误都可能是 JSON 或纯文本。

提交时的超时/5xx 并不能证明没有排入任何作业。重试之前应先按持久化的名称查找；对于批量任务，可使用 `POST /jobs/search`，每次请求最多 1,000 个名称。应遵守速率限制，避免大规模场景下逐作业单独轮询。413 会在创建作业之前拒绝超限请求；应拆分正文或单独上传文件内容。`DELETE /delete-job` 是**软删除**：它会隐藏该作业，但保留已存储的结果文件不变。

## 参考文件

- [API 参考](references/api_reference.md)：端点形状、校验、分页、认证差异以及旧版/新版流水线边界。
- [工具目录](references/tool_catalog.md)：模式定义解读与发现。
- [示例](references/examples.md)：当前基于目录的设置示例与工具特定注意事项，明确受验证范围限制。
- [工作流](references/workflows.md)：可执行的 HTTP 示例，含本地模拟验证；本次审阅未运行需认证的科学作业。
