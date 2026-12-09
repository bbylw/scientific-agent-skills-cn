---
name: genomic-intelligence
description: "使用 Genomic Intelligence 托管的 transformer DNA 语言模型，直接从 DNA 序列预测调控特征、基因结构与表达——无需本地 GPU 或模型权重。通过 REST API 与托管 MCP 服务器（无密钥公开演示）提供六项任务：启动子区域、剪接供体/受体位点、增强子活性、染色质状态、序列到表达（log TPM），以及从头基因注释，另有一个“先找基因再预测表达”的复合工作流。当用户拥有基因符号、基因组区域或 DNA/FASTA 序列并希望获得上述任一预测时使用；亦在提及 Genomic Intelligence、genomicintelligence.ai、api.genomicintelligence.ai 或 mcp.genomicintelligence.ai 时使用。"
license: MIT
compatibility: 运行 REST 示例需要 Python 3.10+ 及 `requests` 库。需要网络访问。REST `/v1` API 需要 `GI_API_KEY`（一个 `gi_` bearer）；托管在 mcp.genomicintelligence.ai/mcp 的 MCP 服务器可无密钥运行于受速率与并发限制的公开演示层级，密钥可选。
metadata:
  version: "1.4"
  last-reviewed: "2026-10-01"
  skill-author: Genomic Intelligence
  trigger-keywords: DNA sequence prediction, regulatory genomics, promoter prediction, splice site prediction, enhancer activity, chromatin state, gene expression prediction, sequence to expression, log TPM, gene annotation, transcript prediction, DNA language model, genomic intelligence, hosted inference, Ensembl sequence, FASTA prediction, cis-regulatory, TSS window, DeepSEA, DeepSTARR, BigBird splice, MCP genomics
  openclaw:
    primaryEnv: GI_API_KEY
    envVars:
    - name: GI_API_KEY
      required: false
      description: Optional gi_ bearer key for the REST /v1 API and higher MCP rate and concurrency limits. The hosted MCP demo runs keyless; request a key at contact@genomicintelligence.ai.
---

# Genomic Intelligence — DNA 序列模型

Genomic Intelligence（GI）在受管 GPU 上以六项序列分析任务的形式提供 transformer DNA 语言模型。给它一个**基因符号**、一个**基因组区域**或一段 **DNA/FASTA 序列**，它会返回结构化预测——启动子区域、剪接位点、增强子活性、染色质状态、表达量（log TPM）以及从头基因注释。本地不运行任何东西：无需模型权重、无需 GPU、无需庞大的 Python 栈。它只是一个面向托管、带版本管理的推理 API 的轻量客户端。

**官方文档：** [docs.genomicintelligence.ai](https://docs.genomicintelligence.ai) ·
REST 契约见 [api.genomicintelligence.ai/v1/openapi.json](https://api.genomicintelligence.ai/v1/openapi.json) ·
托管 MCP 服务器位于 `https://mcp.genomicintelligence.ai/mcp`

## 何时使用本技能

当用户拥有 DNA 并希望获得模型预测时使用 GI：

- **查找启动子** 于某个基因组区域（`promoter`）
- **预测剪接** 供体/受体位点（`splice`）
- **为增强子活性打分** —— 发育型与管家型（`enhancer`）
- **注释染色质状态** 覆盖数百条轨道（`chromatin`）
- **预测表达量**，以 log(TPM+1) 表示，输入为序列 + 细胞类型上下文（`expression`）
- **从头注释基因/转录本**，无需参考（`annotation`）
- **找出区域内的基因并预测每个基因的表达**（复合）

不用于本地比对、变异检出或文件 I/O——这些请使用本地工具（BioPython、bcftools）。GI 用于**基于序列的模型推理**。

> 用于研究与开发。不用于临床或诊断决策。

## 调用 GI 的两种方式

### 托管 MCP 服务器（无密钥；在 MCP 宿主上首选）

GI 在 `https://mcp.genomicintelligence.ai/mcp` 托管一个 MCP 服务器（Streamable HTTP）。当你的 agent 宿主支持 MCP 时，优先使用它：它可**无密钥**运行于受速率与并发限制的公开演示层级，可选的 `gi_` bearer 密钥可提高这些限制。它暴露若干获取工具，返回**序列句柄**（`sequence_ref`），以及接收该句柄的 `predict_*` 工具，因此大序列不会进入上下文。见下文 [MCP 工作流](#mcp-workflow-handle-based) 与 `references/mcp.md`。

### REST API（通用）

使用 `requests` 向 `https://api.genomicintelligence.ai/v1` 发起普通 HTTP 请求。REST 路径**需要** `GI_API_KEY`（一个 `gi_` bearer）。可在任意宿主、脚本中使用，或在你需要原始封装体时使用。见 [核心 REST 工作流](#core-rest-workflow)。

## 访问与认证

1. **托管 MCP 演示无需密钥** —— 什么都不设置即可试用。
2. REST 预测与任务操作需要密钥，以 `Authorization: Bearer <key>` 发送。
   公开的 `GET /v1/tasks/{task}/models` 发现接口无需密钥，按来源 IP 限速；
   在申请访问前先查看模型窗口与边界。
   见[当前认证契约](https://docs.genomicintelligence.ai/)。
   在 [contact@genomicintelligence.ai](mailto:contact@genomicintelligence.ai) 申请预测密钥。
3. **切勿硬编码密钥。** 从 `GI_API_KEY` 环境变量（或经 `python-dotenv` 的 `.env`）读取。切勿提交密钥。

```bash
export GI_API_KEY="gi_yourkeyhere"     # optional for MCP; required for REST
export GI_BASE_URL="https://api.genomicintelligence.ai"   # override for staging
```

密钥作用域限于某一合作伙伴层级，具有并发数与每分钟上限。`429` 表示你触达了上限——退避后重试，或请 GI 提升你的层级。

## 六项任务

每项任务都是**各自独立发布的操**，拥有自己的请求 schema、自己的最小长度，以及自己的封闭 `options` 对象——`POST
/v1/tasks/promoter/predict`、`/v1/tasks/splice/predict`、
`/v1/tasks/enhancer/predict`、`/v1/tasks/chromatin/predict`、
`/v1/tasks/annotation/predict`、`/v1/tasks/expression/predict`。每个路径都是字面字符串，因此无需构造任何东西，也没有共享的 `PredictRequest` schema。请求体为 `{sequence, sequence_name?, model?,
options?}`，返回 `{data, meta}` 封装体。各任务差异如下：

| 任务 | 推荐模式 | 接受长度 | `context_window_bp` | 说明 |
|---|---|---|---|---|
| `promoter` | 同步 | 300–500,000 bp | 2,000 bp | 滑动窗口启动子区域 |
| `splice` | 同步 | 100–500,000 bp | 15,000 bp | 供体/受体位点（长上下文 BigBird）；链特异——需按转录本方向提供 |
| `enhancer` | 同步 | 50–500,000 bp | 249 bp | 发育 + 管家评分（DeepSTARR，*Drosophila*） |
| `chromatin` | 同步 | 200–500,000 bp | 1,000 bp | 数百条轨道（DeepSEA） |
| `expression` | 同步 | **9,198–500,000 bp** | 不适用（`trained_window_bp` 9,198） | log(TPM+1)；除非恰好 9,198 bp，否则需要 `tss_index`，另需细胞类型 `description` |
| `annotation` | 异步 | 1,000–500,000 bp | 不适用 | 从头转录本；提交 + 轮询；超过 200,000 bp 的同步 JSON 返回 `413 sync_too_large` |

`推荐模式` 是指导而非约束——每项任务两种模式都接受。省略 `Prefer` 以获得同步 `200`；发送 `Prefer: respond-async` 以获得 `202` 加 `GET /v1/tasks/jobs/{job_id}`。唯一强制的限制是各操作的：当 `/v1/openapi.json` 在某个 `POST` 上发布 `x-sync-limit-bp` 时，超过该长度的同步 JSON 请求返回 `413 sync_too_large`——在契约修订版 16 中，`annotation` 为 200,000 bp，复合工作流为 50,000 bp。请读取该字段而非死记数字。注释的 BED/GFF3 在任意受理长度下都保持同步，且可能超时；其余五项 predict 任务没有硬性同步上限。

**最小值是准入控制，而非运行区间。** 高于下限但短于所选模型 `bio_spec.context_window_bp` 的请求会被*接受并计分*——针对填充至上下文窗口的窗口。增强子是最尖锐的例子：下限为 50 bp 但上下文窗口为 249 bp，因此 50–248 bp 主要靠填充来计分。将你的长度与来自 `GET /v1/tasks/{task}/models` 的 `context_window_bp` 比较，以判断模型是否看到了真实序列。长于上下文的输入没问题——扫描器一次步进一个预测窗口，只对最后一个不完整窗口做填充。

低于下限和超过 500,000 bp 上限**都会**在 `loc ["body","sequence"]` 处返回 **`422 validation_failed`**；超长*不是* `413`。所有长度均在去除空白后测量，因此换行包裹的 FASTA 请求体可原样粘贴（`>` 头部行仍会通不过字母表检查）。

`options` 是类型化且每任务**封闭**的（`additionalProperties: false`）——未知键是硬性的 `422 validation_failed`，带 `type: "extra_forbidden"`，绝不忽略：

| 任务 | `options` 键 |
|---|---|
| promoter | `threshold`（0–1，默认 0.5） |
| splice | `threshold`（0–1，默认 0.5）、`site_types`（`["donor","acceptor"]` 的子集，默认两者） |
| enhancer | *（无）* |
| chromatin | `threshold`（0–1，默认 0.5） |
| annotation | `batch_size`（1–128，默认 8）、`shift_coordinates`、`reverse_complement`（默认 true） |
| expression | `description` —— **必填**，且是唯一的键 |

`Prefer: respond-async` 在**全部六项** predict 操作及复合工作流上都是已声明的请求头，而不只是 `annotation`——见 [异步](#async-any-task-recommended-for-annotation)。

**省略 `model`，API 就使用该任务的默认值**——这是推荐的调用方式。默认模型 ID 在此有意**不**记录：默认值会变，退役的 ID 会硬失败，因此切勿硬编码。要固定某个模型，或选择非人类模型（多个任务存在 Drosophila、酵母和拟南芥模型），请在调用时用 `GET /v1/tasks/{task}/models`（REST）或 `list_models`（MCP）发现 ID——并且**切勿臆造**。完整的逐任务输出形态见 `references/tasks.md`。

`expression` 是六者中最严格的：在其中唯独它的 schema 要求 `options` 以及 `sequence`。它强制三条硬规则——任何违反都是 `422`，不做填充或截断，也没有退出标志、请求头或查询参数：

- **它始终对恰好一个以 TSS 为中心的 9,198 bp 窗口计分**——
  `sequence[tss_index-4599 : tss_index+4599]`。端点本身接受
  **9,198–500,000 bp**；低于 9,198 bp 的任何值都被直接拒绝。
- **除非序列恰好为 9,198 bp，否则 `tss_index` 必填。** 它是 0 基的 TSS 偏移，作用于**去除空白后**的序列，受 `4599 ≤ tss_index ≤ len(sequence) − 4599` 约束。恰好 9,198 bp 时它默认为 4,599，这是那里唯一合法值。因此你可以提交整个位点（至多
  500 kb）让服务器裁剪窗口——但服务器**不会**替你发现 TSS（那是复合工作流的工作），也**不会**做反向互补：请提交基因正义链序列。
- **`options.description`** —— 一个细胞类型 / 检测字符串（例如 `"K562 cells"`）——
  是必填的，且是 `expression` 在 `options` 内接受的**唯一**键。
  未知的顶层 body 字段同样被拒绝。

> 注意：合法的 `tss_index` 范围很宽，因此一个仅仅是*错误*的偏移（按含换行符的原始 FASTA 字符计数，或相对于位点起点而非所提交切片）不会报错——它会针对错误的窗口返回一个看似确定的 `200`。请对响应中的 `meta.task_specific_counts.scored_window` / `.tss_index` 做断言。提交长度为 `meta.sequence_length`；计分宽度恒为 9,198，即 `scored_window[1] - scored_window[0]`。在修订版 16 中，`data.input` 仅包含 `sequence_name`、`description` 和 `tss_index`；它不包含提交长度或计分窗口。
>
> 两处 `tss_index` 违规——"除非恰好 9,198 bp 否则必填"以及范围检查——都来自整模型校验器，因此它们出现在 body 层级而非 `tss_index` 之下。请匹配 `error.code == "validation_failed"`，消息仅用于展示。本技能中引用的任何 `loc` 元组仅用于说明该形态，并非契约的一部分：它未在 schema 中发布，因此不得据此分支。

## 序列获取

你很少会从原始 9,198 bp 字符串开始。先获取序列：

- **从基因符号** → MCP `fetch_ensembl_sequence(gene=...)`；**从坐标** →
  `fetch_region(region=...)`。二者均获取公开参考序列（无需密钥），使用内置的坐标目录、缓存、UCSC 或 Ensembl；保留返回的溯源信息。REST 用户可直接查询 Ensembl REST。（`find_genes` 是注释任务，不是获取工具。）
- **对于 `expression`** → 使用以 TSS 为中心的获取方式，使窗口恰好为
  9,198 bp。MCP：`fetch_gene_for_expression`（处理居中）。否则
  获取更宽的位点并把 TSS 作为 `tss_index` 传入，让服务器裁剪
  窗口——但要在去空白后的核苷酸字符串上计算该偏移，而非在
  文件字符上。
- **从本地 FASTA** → MCP `store_inline_sequence`，或自行读取文件
  供 REST 使用。（`load_local_fasta` 仅存在于本地部署，不在
  托管服务器上。）
- **演示序列** → MCP `load_demo_sequence(name=...)` 返回一个就绪句柄，
  用于无密钥冒烟测试；`name` 必填。

确切的 Ensembl 调用与表达窗口计算见 `references/sequence-acquisition.md`。

## 核心 REST 工作流

以下传输配方已用模拟响应测试，而非经认证的真实推理。调用前请提供与任务相匹配的 `seq`。比较预测时请一致地使用确切的表达上下文措辞。

```python
import os
import time
import requests

BASE = os.environ.get("GI_BASE_URL", "https://api.genomicintelligence.ai").rstrip("/")
HEADERS = {"Authorization": f"Bearer {os.environ['GI_API_KEY']}"}
TASKS = {"promoter", "splice", "enhancer", "chromatin", "annotation", "expression"}

def predict(task, sequence, sequence_name, model=None, options=None, tss_index=None):
    if task not in TASKS:
        raise ValueError("Unknown GI task")
    body = {"sequence": sequence, "sequence_name": sequence_name}
    if model is not None:
        body["model"] = model
    if options is not None:
        body["options"] = options
    if tss_index is not None:
        if task != "expression":
            raise ValueError("tss_index is expression-only")
        body["tss_index"] = tss_index
    r = requests.post(f"{BASE}/v1/tasks/{task}/predict", headers=HEADERS,
                      json=body, timeout=(10, 300))
    r.raise_for_status()
    if r.status_code != 200:
        raise RuntimeError(f"Unexpected prediction status {r.status_code}")
    return r.json()

# After acquiring and checking an appropriate promoter sequence:
# out = predict("promoter", seq, "TP53_region")
# print(out["meta"]["task_specific_counts"]["regions_found"])

# A validated gene-sense expression window, or longer locus with known TSS:
# out = predict("expression", locus_seq, "HBB", tss_index=tss_offset,
#               options={"description": "polyA plus RNA-seq; Homo sapiens K562"})
# assert out["meta"]["sequence_length"] == len("".join(locus_seq.split()))
# assert out["meta"]["task_specific_counts"]["scored_window"] == [tss_offset-4599, tss_offset+4599]
# print(out["data"]["prediction"]["expression_log_tpm"])
```

`data.summary` 用于展示：其键可能在不修订契约的情况下改变。计算请使用 `data` 与 `meta.task_specific_counts` 中已声明的字段。超时或代理错误可能带有非 JSON 的 body；它不能证明推理从未运行。保留请求 ID，避免盲目重发 POST。

### 异步（任意任务；建议用于注释）

在六项任务的任意一项或复合工作流上发送 `Prefer: respond-async`。`202`
为 `{data: {job_id, status: "accepted", links}, meta}`。`Content-Location` 与
`X-Job-Id` 标识同一任务。异步仅支持 JSON；文本格式加异步是
`400`。轮询前保存任务 ID。以下有界轮询示例会将
HTTP 失败（包括 `429` 和 `410`）暴露给调用方处理：

```python
def submit_annotation(sequence, sequence_name):
    r = requests.post(f"{BASE}/v1/tasks/annotation/predict",
                      headers={**HEADERS, "Prefer": "respond-async"},
                      json={"sequence": sequence, "sequence_name": sequence_name},
                      timeout=(10, 30))
    r.raise_for_status()
    if r.status_code != 202:
        raise RuntimeError(f"Unexpected submission status {r.status_code}")
    return r.json()["data"]["job_id"]

def wait_for_job(job_id, max_polls=120):
    if max_polls < 1:
        raise ValueError("max_polls must be positive")
    for attempt in range(max_polls):
        r = requests.get(f"{BASE}/v1/tasks/jobs/{job_id}", headers=HEADERS,
                         timeout=(10, 30))
        r.raise_for_status()  # failed job -> its underlying 4xx/5xx, not 200
        if r.status_code == 200:
            return r.json()
        if r.status_code != 202:
            raise RuntimeError(f"Unexpected polling status {r.status_code}")
        if attempt + 1 < max_polls:
            time.sleep(5)
    raise TimeoutError(f"Polling stopped; resume this job rather than resubmit: {job_id}")

# job_id = submit_annotation(seq, "TP53_region")  # persist this ID
# result = wait_for_job(job_id)
# assert result["data"]["task"] == "annotation"
# transcripts = result["data"]["transcripts"]
```

`200` 表示完成；`202` 包含 `data.status` 与 `data.progress`。
未知/非本方的任务是 `404`；过期任务是 `410 job_expired`。
结果记录为自最后活动起保留 24 小时；请将结果保存
到本地。任务列表是一份近期的、有界的列表，而非分页归档。

## MCP 工作流（基于句柄）

在 MCP 宿主上，先获取一个句柄，再针对它预测——序列不会进入
上下文：

```
# 1. Acquire a sequence handle (each returns data.ref, passed as sequence_ref):
load_demo_sequence(name="promoter_tp53")  # keyless smoke test; name is required
fetch_ensembl_sequence(gene="TP53", flank_bp=5000)  # include regulatory context
fetch_region(region="chr11:5,225,000-5,235,000")   # coordinates -> handle
fetch_gene_for_expression(gene="HBB")     # TSS-centred 9,198 bp handle for expression

# 2. Predict against the handle:
predict_promoter(sequence_ref=<ref>)
predict_expression(sequence_ref=<ref>, description="K562 cells")
predict_splice(sequence_ref=<ref>)        # + predict_enhancer / predict_chromatin

# 3. Annotation on MCP is `find_genes` (there is no predict_annotation).
#    It takes a handle, not a region, and runs async internally:
find_genes(sequence_ref=<ref>)            # wait=True (default) returns the result
find_genes(sequence_ref=<ref>, wait=False)  # own key only -> job_id; poll get_job(job_id)

# Acquisition returns data.ref; use that value as sequence_ref.
# Discover models with list_models(task); reference context lives in the
# gi://models, gi://docs/tasks, and gi://account MCP resources.
```

共享演示禁用了 `get_job`、`list_jobs` 以及分离式 `wait=False`。
在那里保持 `wait=True`；等待超时是错误，而非可恢复的任务句柄。
资源、结果封装体与生命周期见 [MCP 详情](references/mcp.md)。

## 复合：先找基因，再预测表达

要回答"这个区域里有哪些基因，它们如何表达？"，使用
复合工作流：

- **MCP：** `find_genes_and_predict_expression(sequence_ref=..., description=...)`
  —— 接收**句柄而非区域**（先用 `fetch_region` 获取一个）；
  `description` 必填。在序列中查找基因并为每个基因返回
  表达预测。
- **REST：** 一次调用——`POST /v1/workflows/find-genes-and-predict-expression`，
  body `{sequence, options}`，其中 `sequence` 为 1,000–500,000 bp，
  `options.description`（细胞类型 / 检测）必填；缺失或为空的
  description 是 `422 validation_failed`。它先注释，再对每个发现的基因的 TSS 居中一个 9,198 bp
  窗口（用 `N` 填充至多半个窗口，而非丢弃边缘基因），并为每个基因返回一个预测。
  `meta.task_specific_counts` = `{genes_found, genes_predicted, genes_skipped}`，
  满足 `genes_predicted + genes_skipped == genes_found`；逐基因原因见
  `data.expression_predictions[].skip_reason`。超过 **50,000 bp**（其 `x-sync-limit-bp`）时它强制
  异步：超过该大小的同步请求是 `413 sync_too_large`，带
  `error.details = {sequence_length, threshold}`——请对同一 body 以
  `Prefer: respond-async` 重试。

该 API 还发布了一个独立的、开发中的 VCF 工作流。当 `meta.model` 缺失时，其输出
并非既定的模型结果；见
[有界契约说明](references/api-and-auth.md#vcf-workflow-boundary)。

## 错误

| 代码 | `error.code` | 含义 | 操作 |
|---|---|---|---|
| 400 | `bad_request` | 请求格式错误 | 检查 body 形态 |
| 401 / 403 | `unauthorized` / `forbidden` | 密钥缺失/无效（REST） | 设置 `GI_API_KEY`；或使用无密钥 MCP 演示 |
| 404 | `not_found` | **未知任务**（`/v1/tasks/bogus/predict`）或未知任务 | 检查任务名——无法识别的任务是 404，而非 422 |
| 413 | `payload_too_large` | 原始请求体超过 **16 MiB** | 拆分输入——这是 body 上限，不是序列上限 |
| 410 | `job_expired` | 结果保留期已过 | 恢复已保存结果或有意提交新作业 |
| 413 | `sync_too_large` | 同步 JSON 请求超过该操作的 `x-sync-limit-bp`（`annotation` 为 200,000 bp，复合工作流为 50,000 bp） | 以 `Prefer: respond-async` 重试 |
| 415 | `unsupported_format` | 不支持的 `format` 查询值 | 使用该任务支持的格式；不会静默回退到 JSON |
| 422 | `validation_failed` | 最常见的失败：序列**低于任务下限或超过 500,000 bp**、表达低于 9,198 bp、`tss_index` 缺失/越界、`options.description` 缺失，或**任何未知的 body 或 `options` 键**；亦含剪接响应上限 | 阅读消息；修正 body |
| 429 | `rate_limited` / `too_many_requests` | 速率 / 并发上限 | 退避（遵守 `Retry-After`）；请 GI 提升你的层级 |
| 5xx | `internal_error` / `service_unavailable` / `model_loading` / `timeout` | 服务器错误 | 保留请求/任务 ID；带退避重试轮询，避免盲目重发 POST |

`error.code` 是一个封闭的 21 值枚举（`bad_request`、`unauthorized`、
`forbidden`、`not_found`、`conflict`、`job_expired`、`payload_too_large`、
`sync_too_large`、`unsupported_format`、`validation_failed`、
`too_many_requests`、`rate_limited`、`internal_error`、`timeout`、
`insufficient_memory`、`model_not_found`、`task_not_supported_by_model`、
`model_loading`、`service_unavailable`、`http_error`、`unknown`）；将未列出的值
视为通用失败，而非解析错误。

**优先按 `code` 分支，而非消息文本或 `loc`。** Pydantic 请求
失败通常带 `details.errors`；剪接响应上限则带
`record_count`、`maximum_records`、`sequence_length` 和 `threshold`。将
这些作为不同的可选详情形态处理。超过 20,000 条剪接记录会导致
`422 validation_failed`，而非截断结果；请提高阈值并记录
该已更改的分析设置。见[任务注意事项](references/tasks.md)。

为便于关联，`error.request_id` 与 `X-Request-Id` **请求头**在 API 响应上均有
文档记录，成功封装体带 `meta.request_id`。先读取
请求头仍是安全的默认做法。
API 响应记录 `RateLimit-Limit`、`RateLimit-Remaining`、
`RateLimit-Reset`、`RateLimit-Policy`；`429` 额外带 `Retry-After`。限制是
突发桶，而非 rpm：发布的 `x-rate-limit-burst-divisor` 为 6，因此
持续每分钟额度是该请求头的六倍。代理失败可能省略
这些请求头及惯常的 JSON 错误封装体。

已对照实时 OpenAPI `info.version` **2026.09.22.2
(af902d84)**、`x-contract-revision: 16` 及 `gi-mcp` **0.1.0a21**，于 2026-10-01 复核。
随结果记录契约修订版、解析出的模型 ID、装配版本、链/TSS
溯源、options 与实验描述。可行时对确切提交的碱基做哈希。仅句柄的 MCP 获取返回预览，
而非完整碱基或校验和：保留其获取参数与源
发布元数据，切勿臆造哈希或声称字节级验证。
[复核证据与局限](references/review.md)区分了公开发现、
源码审查、模拟示例与推理验证。

## 参考文件

- `references/tasks.md` —— 逐任务输出形态、模型注册表、异步
  注释契约。
- `references/api-and-auth.md` —— REST 端点、`{data, meta}` 封装体、
  认证、基础 URL 覆盖、层级。
- `references/mcp.md` —— 托管 MCP 工具列表、基于句柄的流程，以及
  `gi://` 资源。
- `references/sequence-acquisition.md` —— Ensembl 获取调用与
  表达窗口（9,198 bp，以 TSS 为中心）计算，含 `tss_index`。
