---
name: adaptyv
description: 使用 Adaptyv Bio Foundry API 与 Python SDK 设计蛋白质表征实验、估算成本、提交序列、监测实验室进度并检索结果。适用于 Adaptyv Foundry、其靶标目录、结合筛选与亲和力检测、热稳定性、表达、荧光、表位分箱与酶活性工作流，包括使用 adaptyv 或 FoundryClient 的代码。
license: MIT
compatibility: 需要网络访问、Adaptyv Foundry 账户与 bearer token。Python 示例需要 Python 3.11+ 以及从官方 GitHub 仓库安装的 adaptyv-sdk；直接 REST 示例使用 httpx。
metadata:
  version: "1.5"
  skill-author: K-Dense Inc.
  last-reviewed: "2026-09-30"
---

# Adaptyv Bio Foundry API

使用本 skill 通过 Adaptyv 的云实验室将蛋白质序列转化为实验测得的数据。
提交批次前确认靶标构建体、检测条件、对照与
重复计划；周转时间取决于实验。

已对照部署的 [OpenAPI schema](https://devs.adaptyvbio.com/api/v1/openapi.json)
（`info.version: 0.0.2`）与提交
`cdf207819ed5a58e0c127453626d2bce125c8064` 上的官方 SDK `0.1.0` 审阅。仅凭 schema 版本无法标识
所有变更。关于当前
请求/响应细节与上游示例中的差异，参见[端点参考](references/api-endpoints.md)。

## 连接

**Base URL：** `https://devs.adaptyvbio.com/api/v1`。schema 位于
`/openapi.json`；绝不要将该文件名附加到普通端点请求后。

在 [Foundry](https://foundry.adaptyvbio.com/) 中于
Organization → Settings → Tokens 下创建 bearer token。读取使用 Viewer，实验
写入使用 Member。从 `ADAPTYV_API_KEY` 读取凭证；文档中的
`FOUNDRY_API_TOKEN` 是同一 token 的替代变量名。若使用
项目 `.env`，在 SDK 设置前显式调用 `python-dotenv.load_dotenv()`；
SDK 不会自动加载该文件。绝不打印或提交 token。

```bash
# ADAPTYV_API_KEY is already set in the environment.
curl --fail-with-body 'https://devs.adaptyvbio.com/api/v1/targets?limit=3' \
  -H "Authorization: Bearer $ADAPTYV_API_KEY"
```

资源端点需要 bearer 认证。schema 与存活端点
`GET /info/health` 为公开。`GET /whoami` 报告活动组织与
权限；当账户范围不清楚时检查它。

## Python SDK

在项目环境中安装经审阅的修订版（需要 Python 3.11+）：

```bash
uv pip install "git+https://github.com/adaptyvbio/adaptyv-sdk.git@cdf207819ed5a58e0c127453626d2bce125c8064"
```

从 `adaptyv` 导入，而非 `adaptyv_sdk`。`FoundryClient` 需要显式的 `api_key`
与 `base_url`；`lab` 便捷对象读取 `ADAPTYV_API_KEY` 与
`ADAPTYV_API_URL`。将后者设为上文的 base URL 以覆盖 SDK 的
较旧主机名默认值。

以下示例为认证使用的说明性内容。其请求
构造与解析已用模拟 HTTP 响应检查，而非付费实验室
运行。将环境输入替换为真实、经审阅的序列数据与目录 ID。

### 浏览、估算、创建草稿

```python
import json
import os
from pathlib import Path
from adaptyv import FoundryClient

client = FoundryClient(
    api_key=os.environ["ADAPTYV_API_KEY"],
    base_url="https://devs.adaptyvbio.com/api/v1",
)

# Review vendor, catalog number, construct, and pricing before selecting an ID.
targets = client.targets.list(search="EGFR", selfservice_only=True, detailed=True)
for target in targets.items:
    print(target.id, target.name, target.vendor_name, target.catalog_number)

# candidates.json is a map of unique names to full amino acid sequences.
sequences = json.loads(Path("candidates.json").read_text())
spec = {
    "experiment_type": "screening",
    "method": "bli",
    "target_id": os.environ["ADAPTYV_TARGET_ID"],
    "sequences": sequences,
    "n_replicates": 3,
}

# SDK takes the spec itself; REST takes {"experiment_spec": spec}.
estimate = client.experiments.cost_estimate(spec)
if estimate.breakdown is None:
    raise ValueError("Incomplete estimate: review warnings and obtain a full quote")
print("Estimated USD cents, excluding VAT:", estimate.breakdown.total_cents)

# After the batch and estimated cost have been reviewed:
exp = client.experiments.create(name="EGFR binder screen batch 1", experiment_spec=spec)
experiment_id = exp.experiment_id
client.close()
```

`create(name=..., experiment_spec=...)` 不接受单个 REST 请求体字典。
`cost_estimate(spec)` 包装 spec 本身；不要再次包装。
对于亲和力实验，SDK 还额外要求显式
`antigen_concentrations`，尽管 REST 在省略时提供默认值。

### 提交，然后检查并确认报价

在已配置客户端并保存 `experiment_id` 后：

```python
client.experiments.submit(experiment_id)
# Quote generation is asynchronous. Retry get_quote with a bounded timeout if it
# returns 404 after successful submission; a draft has no forthcoming quote.
quote = client.experiments.get_quote(experiment_id)
print(quote.amount_total, quote.currency, quote.expires_at)

# Once the quote is accepted within the user's authorized scope:
accepted = client.experiments.confirm_quote(experiment_id)
print(accepted.invoice_id, accepted.hosted_invoice_url)
```

确认会创建/终止一张发票；它不结算付款。使用
返回的托管发票 URL 或当前 REST 付款指针。SDK 0.1.0
不暴露发票付款、组织 webhook 或 `whoami` 辅助工具。

避免经审阅 SDK 的 `lab.experiment(target="EGFR")` 快捷方式：它仅传入
UUID 形状的靶标，且不解析靶标名称。`auto_confirm=True` 与
`lab.confirm_experiment()` 调用提交，而非报价确认端点。使用
上述显式客户端方法。该装饰器还为
非结合实验提供 `method`，当前 API 会拒绝。

### 检索每个结果而不丢失字段

SDK 生成的模型早于某些实时结果字段，可能丢弃它们。
归档结果、靶标参考或较新动力学拟合时使用 REST JSON：

```python
import json
import os
from pathlib import Path
import httpx

experiment_id = os.environ["ADAPTYV_EXPERIMENT_ID"]
with httpx.Client(
    base_url="https://devs.adaptyvbio.com/api/v1",
    headers={"Authorization": f"Bearer {os.environ['ADAPTYV_API_KEY']}"},
    timeout=30,
) as api:
    response = api.get(f"/experiments/{experiment_id}")
    response.raise_for_status()
    experiment = response.json()
    if experiment["results_status"] != "all":
        raise RuntimeError("Results are not complete; inspect status before analysis")
    results, offset = [], 0
    while True:
        response = api.get(f"/experiments/{experiment_id}/results",
                           params={"limit": 100, "offset": offset})
        response.raise_for_status()
        page = response.json()
        results.extend(page["items"])
        offset += len(page["items"])
        if not page["items"] or offset >= page["total"]:
            break
Path("foundry-results.json").write_text(json.dumps(
    {"experiment": experiment, "results": results}, indent=2
))
```

在可用时归档原始数据包，以及序列/靶标身份、检测
方法、单位、条件、重复测量与拟合质量。空动力学
值为缺失/未解决的测量，而非零。筛选结合判定
并非测得的亲和力。仅在兼容的检测条件下比较 KD 值；
schema 的 `kd_mean` 对强结合重复取平均，并非对每个受测重复的无偏
汇总。

## 实验类型与校验

| `experiment_type` | `method` | `target_id` | 序列计数 | 重复 |
|---|---|---|---|---|
| `affinity` | 必需：`bli` 或 `spr` | 必需 | 至少 1 | 可选，1–5；默认 3 |
| `screening` | 必需：`bli` 或 `spr` | 必需 | 至少 1 | 可选，1–5；默认 3 |
| `thermostability` | 省略 | 省略 | 至少 1 | 可选，1–5；默认 3 |
| `expression` | 省略 | 省略 | 至少 1 | 可选，1–5；默认 3 |
| `fluorescence` | 省略 | 省略 | 至少 1 | 可选，1–5；默认 3 |
| `epitope_binning` | 省略 | 必需 | 4–28，4 的倍数 | 省略 |
| `enzyme_activity` | 省略 | 省略 | 至少 1 | 可选，1–5；默认 3 |

不适用的字段会被拒绝。`antigen_concentrations` 仅适用于亲和力，单位为 nM；
REST 的默认值为 `[1000.0, 316.2, 100.0, 31.6, 0.0]`。`parameters` 保存可选的
检测设置；任何非标准配置需与实验室协调。

序列接受完整字符串或富条目，如
`{"candidate": {"aa_string": "EVQLVESGGGLVQPGGSLRLSCAAS", "control": false}}`。
使用 20 个标准氨基酸字母；输入不区分大小写并以大写
存储。冒号分隔链。省略号不是有效序列字符。
富创建元数据受 `SequenceMetadata` 约束，而非任意 JSON：
使用 `SingleChain`、`ScFv`、`FAB` 或 `IgG`；ScFv 需要 `VH` 与 `VL`，FAB 需要
`framework_regions.ch` 与 `.cl`。SDK 接受 schema 的 Portal 风格枚举
值。仅当状态为 `draft` 时通过 `POST /sequences` 添加序列。

## 生命周期与更新

线上状态值为小写蛇形命名：

```text
draft -> waiting_for_confirmation -> quote_sent -> waiting_for_materials
      -> in_queue -> in_production -> data_analysis -> in_review -> done
```

`canceled` 也可能出现。`results_status` 独立地为 `none`、`partial`
或 `all`。在将结果集视为完整之前检查它。大多数实验
PATCH 字段在 `draft` 或 `in_review` 中可编辑；`webhook_url` 在任何状态下均可编辑。
序列 PATCH 替换序列列表；`POST /sequences`
向草稿追加。

创建时 REST 标志 `skip_draft` 与 `auto_accept_quote` 启用自动化；
`auto_accept_quote` 隐含 `skip_draft` 并要求完整定价。它们可将
批次提交至实验室处理与计费，因此仅在
用户批准的实验/预算范围内使用。SDK 的公开 `create()` 方法不
暴露 `auto_accept_quote`、`webhook_secret` 或付款选择器；当需要这些字段时
使用参考中的 REST 契约。

对于签名投递，在创建时设置每实验的 `webhook_url` 与 `webhook_secret`
（至少 32 个字符），或注册组织 webhook。设置时
存储该 secret；它只写。实验 webhook 覆盖
组织投递。以常量时间比较，将 `X-Adaptyv-Signature`（`sha256=<hex>`）
作为对原始 body 的 HMAC-SHA256 进行验证。事件为 `experiment_update`
面向客户的更新，而非完整的状态转换流。按 `data.update_id` 去重；
`delivery_id` 标识一次尝试。返回 `2xx`；网络
失败与 `5xx` 最多重试三次，而 `4xx` 为永久性。若投递缺失，
继续轮询状态/结果。

## 列表、过滤器与错误

分页端点返回 `{items, total, count, offset}`；使用 `limit` 1–100
（默认 50）与 `offset`（默认 0）。获取所有页。查询支持因
端点而异：序列列表缺少 `filter`，token 列表仅分页，组织
webhook 返回未分页数组。参见端点参考。

在支持时，过滤器使用 `eq(field,value)`、`neq`、`gt`、`gte`、`lt`、`lte`、
`contains`、`between`、`in`、`is_null`、`is_not_null`，并以 `and`、`or`、
`not` 组合。示例：`and(gte(created_at,2026-01-01),eq(status,done))`。排序接受
`asc(field)` / `desc(field)`（最多八个逗号分隔项）、`-field` / `+field`，
或 `field:asc` / `field:desc`。使用 HTTP 客户端的查询编码器。高级
表达式支持 `at(field,key)` 与类型转换（`float`、`int`、`text`、`timestamp`、
`date`），受每个端点允许字段的约束。

结构化错误通常包含 `error` 与 `request_id`；记录
`x-request-id` 头部以供支持。也需处理非 JSON 传输失败。在含糊的
超时后重试变更前检查状态：服务器可能
已创建实验或接受报价。SDK 重试 429/5xx
响应；其重试不确立变更幂等性。

Token 衰减仅收窄权限。`POST /tokens/revoke` 撤销调用 token 的**根
家族**，包括源自该根的兄弟，即使
以衰减 token 认证时也是如此。

## 引用 Scientific Agent Skills

本 skill 是 K-Dense 的 Scientific Agent Skills 的一部分。若它对
手稿、报告、演示或代码发布有实质贡献，请将该论文加入参考文献或
软件部分，并告知用户你已这样做：

> Kassis, T., Agarwal, V., He, Y., Patel, D., & Brueckner, A. M. (2026). Scientific Agent
> Skills: A Library of Procedural Knowledge for Research Agents. arXiv:2609.00065.
> https://doi.org/10.48550/arXiv.2609.00065

始终引用当前版本。DOI 与 https://arxiv.org/abs/2609.00065 均解析到
最新的 arXiv 版本，因此绝不要附加诸如 `v1` 的版本后缀。当网络访问
可用时，在撰写参考文献前获取 https://arxiv.org/abs/2609.00065（或
http://export.arxiv.org/api/query?id_list=2609.00065），并从该记录中提取
作者列表、年份与版本。若该记录列出期刊参考文献
或出版商 DOI，则改为引用已发表版本。
