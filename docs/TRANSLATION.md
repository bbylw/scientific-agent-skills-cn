# 翻译规范与术语表

本仓库是 [K-Dense-AI/scientific-agent-skills](https://github.com/K-Dense-AI/scientific-agent-skills) 的中文版。
上游内容**原样保留**（`skills/`、`docs/*.md`），中文译文以同名 `.zh.md` 并列存放，站点优先渲染中文版。

```
skills/astropy/SKILL.md        ← 上游英文原文（只随上游更新）
skills/astropy/SKILL.zh.md     ← 本仓库中文译文
docs/skills.md                 ← 上游英文原文
docs/skills.zh.md              ← 本仓库中文译文
```

## 翻译原则

1. **结构完全对齐**：标题层级、列表项数量、表格列、链接目标、代码块内容一律不改。译文与原文必须能逐段对应。
2. **只译自然语言**：不译代码、命令、路径、API 名、包名、数据库名、文件扩展名、frontmatter 键名。
3. **frontmatter 只译描述性字段**：`description` 可译，`name`、`license`、`version`、`skill-author` 保持原样。
4. **技术名词首次出现给中文 + 英文括注**，其后只用中文：例如「虚拟筛选（virtual screening）」。
5. **保持专业克制**：不使用营销腔，不用「赋能」「一站式」等空词；直接说明能力边界与前置条件。
6. **保留原有强调与标记**：`**粗体**`、`> 引用`、emoji、徽章语法不变。
7. **中文排版**：中英文之间不加空格（`使用 Python 分析`），数字与单位间加空格（`100 个技能`），全角标点。

## 术语表

| 英文 | 中文 | 说明 |
| --- | --- | --- |
| Agent Skills | 智能体技能 | 首次出现保留英文括注 |
| skill | 技能 | 指本仓库的单个 SKILL.md |
| workflow | 工作流 | |
| pipeline | 流水线 | 生物信息学语境保留 pipeline 亦可 |
| provenance | 溯源 / 来源信息 | 数据出处语境用「溯源」 |
| reproducible | 可复现 | |
| deterministic | 确定性 | |
| metadata | 元数据 | |
| benchmark | 基准测试 | |
| ground truth | 金标准 / 真值 | 视语境 |
| single-cell RNA-seq | 单细胞 RNA 测序 | |
| virtual screening | 虚拟筛选 | |
| molecular docking | 分子对接 | |
| molecular dynamics | 分子动力学 | |
| binding affinity | 结合亲和力 | |
| structure prediction | 结构预测 | |
| variant annotation | 变异注释 | |
| differential expression | 差异表达 | |
| pathway analysis | 通路分析 | |
| cohort | 队列 | 流行病学语境 |
| endpoint | 终点 | 临床试验语境 |
| assay | 检测 / 实验测定 | |
| plate | 微孔板 | 实验室自动化语境 |
| pipetting | 移液 | |
| liquid handling | 液体处理 | |
| ELN | 电子实验记录（ELN） | |
| LIMS | 实验室信息管理系统（LIMS） | |
| remote sensing | 遥感 | |
| geospatial | 地理空间 | |
| time series | 时间序列 | |
| cross-validation | 交叉验证 | |
| overfitting | 过拟合 | |
| inference | 推理 / 推断 | 统计语境用「推断」 |
| uncertainty quantification | 不确定性量化 | |
| peer review | 同行评审 | |
| reproducibility package | 可复现材料包 | |

## 进度

运行 `pnpm i18n:status` 查看覆盖率，`pnpm i18n:status --json` 写入 `docs/translation-progress.json`。

当前状态（批次推进中）：

| 模块 | 覆盖率 |
| --- | --- |
| 技能目录 `docs/skills.md` | 177/177 条 ✅ |
| 技能导览 `docs/skill-guides/` | 178/178 篇 ✅ |
| 技能文档 `skills/*/SKILL.md` | 177/177 篇 ✅ |
| 工作流示例 / 安全报告 / 赞助方 / README | 已完成 ✅ |
| 参考资料 `skills/*/references/` | 0/1124，按批次推进 |

### 参考资料批次

`references/` 共 1124 个 md（9.41 MB），按每批 15 个文件推进，共 75 批。生成批次清单：

```bash
node --experimental-strip-types scripts/i18n-batches.ts references 15
```

生成后在 `i18n-batches/` 下按 `refs-01.txt`、`refs-02.txt` … 逐个执行翻译，译文写入同名 `xxx.zh.md` 即可。站点会自动优先读取中文版，无需改代码。
