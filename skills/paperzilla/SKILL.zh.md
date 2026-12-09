---
name: paperzilla
description: 通过 pz CLI 读取项目、检索项目信息流，并在 Paperzilla 中获取推荐和规范论文。支持近期推荐、论文详情、基于 markdown 的摘要、推荐反馈、JSON 导出以及 Atom 信息流 URL。
license: MIT
compatibility: 需要 pz CLI、网络访问以及具有 CLI 访问权限的 Paperzilla 账户。源码构建需要 Go 1.23 或更高版本。
metadata:
  version: "1.2"
  skill-author: Paperzilla Inc
  upstream-version: "pz 0.7.1"
  last-reviewed: "2026-10-01"
---

# Paperzilla

当你希望与智能体讨论 Paperzilla 中的项目、推荐和规范论文时，使用本技能。

## 你可以问什么

- “给我项目 X 的最新推荐。”
- “打开推荐 Y 并解释它为何重要。”
- “将规范论文 Z 获取为 markdown 并总结它。”
- “告诉我这篇论文与我研究的关联。”
- “向我展示项目 X 的信息流。”
- “对某条推荐留下反馈。”
- “将这篇论文、推荐或信息流导出为 JSON。”

这是 Paperzilla 的核心技能。它让你的智能体直接访问 Paperzilla 数据，但不强加工作流或外部投递集成。

## 访问方式

使用官方 `pz` CLI。本技能针对 **0.7.1**，已对照
官方发布源码和二进制核对。命令示例使用占位 ID；请将其
替换为你的账户返回的记录。CLI 行为已在本地模拟服务器上测试，
而非在经认证的 Paperzilla 账户上。

从 `pz --version` 开始，然后列出项目、选择项目、浏览或检索
其信息流，并检查选定的推荐。在总结或导出时，请将项目推荐
与底层的规范论文区分开。

## 安装

### macOS
```bash
brew install paperzilla-ai/tap/pz
```

若 Homebrew 6 或更高版本因该 formula 不可信而拒绝它，官方指南使用
`brew trust --formula paperzilla-ai/tap/pz`，然后重试安装。仅信任
该 formula。安装和升级命令经过文档核对，并未在本次审阅中
执行。

### Windows（Scoop）
```bash
scoop bucket add paperzilla-ai https://github.com/paperzilla-ai/scoop-bucket
scoop install pz
```

### Linux
使用官方 Linux 安装指南：

- https://docs.paperzilla.ai/guides/cli-getting-started

### 从源码构建（Go 1.23+）
源码构建参见 CLI 仓库：

- https://github.com/paperzilla-ai/pz

## 更新

检查你的 CLI 是否为最新版本，并获取针对安装方式的升级步骤：

```bash
pz update
```

若检测存在歧义，请显式覆盖：

```bash
pz update --install-method homebrew
pz update --install-method scoop
pz update --install-method release
pz update --install-method source
```

支持的值为 `auto`、`homebrew`、`scoop`、`release` 和 `source`。

## 身份认证

```bash
pz login
```

登录会向账户邮箱发送一次性验证码，并将会话保存在本地。
在运行 JSON 导出之前，请以交互方式完成登录：凭据缺失或过期
可能在 stdout 上触发登录提示。CLI 会检查账户访问权限
并自动刷新 token；请报告访问/升级错误，而非
将其视为空信息流。

**特定版本的差异：** 在线指南描述匿名访问规范
论文，但 0.7.1 二进制即使对 `pz paper` 也要求登录和 CLI 访问检查。
其后续的规范论文 HTTP 请求使用公开路由。请勿
为此版本承诺匿名的 CLI 工作流。

## CLI 参考

若当前配置文件使用 `pz`，以下是核心命令。

### 列出项目
```bash
pz project list
pz project list --json
```

### 显示单个项目
```bash
pz project <project-id>
pz project <project-id> --json
```

列表 JSON 是一个包含 `id`、`name`、`mode` 和 `visibility` 的数组。
单项目 JSON 还包含关键字、关注来源和类别。

### 浏览项目信息流
```bash
pz feed <project-id>
```

有用的标志：
- `--must-read`
- `--since YYYY-MM-DD`
- `--limit N`
- `--offset N`（从零开始、要跳过的结果数）
- `--json`
- `--atom`

示例：
```bash
pz feed <project-id> --must-read --since 2026-03-01 --limit 5
pz feed <project-id> --limit 20 --offset 20 --json
pz feed <project-id> --json
pz feed <project-id> --atom
```

`--since` 过滤的是推荐就绪的时间，而非论文发表日期。
浏览 JSON 包含 `items`、`total`、`limit` 和 `offset`。一条命令获取
一页；它不会自动导出整个信息流。保留相同的
过滤器，从返回的 offset 按收到的条目数向前推进，
并在空页或达到返回的 total 时停止。若实时信息流在分页时变化，
请按推荐 ID 去重。

信息流输出可包含已有的推荐反馈标记：

- `[↑]` 赞成
- `[↓]` 反对
- `[★]` 星标

### 检索整个项目信息流

```bash
pz feed search --project-id <project-id> --query "latent retrieval" --json
pz feed search --project-id <project-id> --query "retrieval" --feedback-filter starred --must-read --limit 20 --offset 20 --json
```

检索会在整个项目信息流中对结果排序。使用长度为
3–200 个字符的修剪后查询，以及最大为 100 的正 `--limit`。`--offset` 必须
非负。反馈过滤器为 `all`、`unrated`、`liked`、`disliked`、`starred`、
`not-relevant` 和 `low-quality`；这些带连字符的过滤器与
下方带下划线的反对理由不同。检索不接受 `--since`。

检索 JSON 包含 `items`、`limit`、`offset`、`has_more` 和 `query`，没有
精确总数。仅在 `has_more` 为真时请求下一个 offset，并保持
查询和过滤器不变。停止并报告不一致的空页，
而非无限循环。第二个示例演示了后续的一页。

### 阅读规范论文
```bash
pz paper <paper-id>
pz paper <paper-id> --json
pz paper <paper-id> --markdown
pz paper <paper-id> --project <project-id>
```

### 从你的某个项目打开推荐
```bash
pz rec <project-paper-id>
pz rec <project-paper-id> --json
pz rec <project-paper-id> --markdown
```

### 留下推荐反馈
```bash
pz feedback <project-paper-id> upvote
pz feedback <project-paper-id> star
pz feedback <project-paper-id> downvote --reason not_relevant
pz feedback clear <project-paper-id>
```

反馈会更改账户数据；当用户请求该更改时使用它。
反对理由为 `not_relevant` 或 `low_quality`，且 `--reason` 仅适用于
反对。添加 `--json` 以获取反馈对象；清除返回
`{"project_paper_ref": "...", "cleared": true}`。`clear` 是位于
推荐 ID 之前的子命令。

## 保持论文与推荐身份的区分

规范 `paper-id` 标识论文；`project-paper-id` 标识其在项目内的
推荐。请从返回的记录中获取两者，并在导出结果时保留
项目关联。对 `rec` 和反馈操作使用推荐 ID，
即使同一篇论文出现在多个项目中也是如此。
在信息流 JSON 中，`items[].id`/`items[].short_id` 是推荐标识符；
`items[].paper.id`/`items[].paper.short_id` 是规范论文标识符。
不要从 DOI 或规范论文 ID 推断推荐 ID。参见
[官方 CLI 文档](https://github.com/paperzilla-ai/pz)。

当 markdown 仍在准备时，报告该状态并仅总结
实际返回的元数据或摘要。重试消息不是全文证据。

## 输出与自动化

- 在完成登录后，优先使用 `--json` 进行机器解析。`paper` 和 `rec`
  拒绝将 `--json` 与 `--markdown` 组合使用。
- `pz paper --markdown` 仅在 markdown 已准备好时才返回它。
- `pz rec --markdown` 以及项目范围的 `pz paper --project ... --markdown`
  可能排队生成 markdown。待处理消息可能成功退出；在将 stdout 视为全文之前，
  请检查内容。避免反复立即重试，并报告待处理状态。
- `--atom` 返回供信息流阅读器使用的个人信息流 URL，并可能创建信息流
  token。任何持有该 URL 的人都能读取该信息流；请将其 token 排除在日志、
  公开报告和仓库之外。它不返回 Atom XML 或页面 JSON，
  且浏览过滤器不会应用于生成的 URL。
- 相关性得分表达的是项目匹配，而非科学有效性或
  效应估计。请标注摘要使用的是元数据、摘要还是实际的
  markdown。缺失 PDF URL 并不意味着源落地页不存在。

## 配置

```bash
export PZ_API_URL="https://paperzilla.ai"
```

默认值已指向 Paperzilla；仅在用于可信服务
或本地测试服务器时才更改它。经认证的请求会将会话凭据发送到那里。
`PZ_TOKENS_PATH` 可选地指定会话文件；默认情况下 CLI 使用
`~/.paperzilla/tokens.json`。切勿将该文件导出为研究数据。

关于请求路由、响应形态、分页以及文档/源码差异，
参见[已核实的 CLI 契约](references/cli-contracts.md)。

## 参考

- 文档：https://docs.paperzilla.ai/guides/cli
- 快速开始：https://docs.paperzilla.ai/guides/cli-getting-started
- 仓库：https://github.com/paperzilla-ai/pz
