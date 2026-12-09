---
name: mageck
description: 使用 MAGeCK 分析合并 CRISPR 筛选的 FASTQ reads 与 guide 计数矩阵，校验 guide 文库与对比，衡量重复与文库 QC，并生成带效应量与 FDR 的基因命中排序。用于新的敲除、CRISPRi 或 CRISPRa 筛选分析、富集或耗竭对比，以及 MAGeCK count/test 工作流；已有的公共依赖评分查询属于 DepMap。
license: MIT
compatibility: 辅助脚本需要 Python 3.10+，分析需要 MAGeCK 0.5.9.5 及其编译的 RRA 可执行文件。测试运行时使用 Python 3.11、NumPy 1.26.4 与 SciPy 1.13.1。源码安装需要 C++ 编译器；网络仅在安装时需要。无需凭据。
metadata:
  version: "1.1"
  skill-author: K-Dense Inc.
  upstream-version: "0.5.9.5"
  last-reviewed: "2026-10-01"
---

# MAGeCK 合并筛选分析

## 何时使用

使用本技能将已有测序 reads 对照随附的 guide 文库进行计数，或比较已完成计数的合并筛选。交付计数矩阵、QC、guide 与基因结果、对比溯源，以及富集/耗竭的简短解读。本工作流分析筛选；它不设计 guide，也不仅凭单一命中推断基因功能。

## 运行时

经测试的源码安装与外部运行时注意事项见 [references/runtime.md](references/runtime.md)。分析前请同时校验 `mageck --version` 与 `mageck test --help`。随附的 Python 辅助脚本仅使用标准库。MAGeCK 本身还需要 NumPy、SciPy 与 `RRA` 二进制。PDF/R 报告为可选，辅助脚本并不需要。

[官方发布目录](https://sourceforge.net/projects/mageck/files/0.5/)仍将 0.5.9.5 列为最新的 MAGeCK 发布版本。上游现链接独立的 [MAGeCK2 项目](https://github.com/davidliwei/mageck2)；这些命令与辅助脚本针对 MAGeCK 0.5.9.5，而非可互换的 MAGeCK2 安装。这是一个本地 CLI 工作流，无服务 API 或认证。

## 工作流

1. 确定文库版本、扰动方式、样本名称、选择方向、生物学重复、基线材料、时间点与批次。将测序泳道与独立生物学重复区分开。质粒基线与细胞第 0 天基线回答的是不同问题。要求显式的处理/对照对比；辅助脚本绝不会把所有未使用的样本悄悄归入对照组。
2. 校验包含 guide ID、DNA 序列、基因的**无表头 TSV 文库**。ID 与序列必须唯一。辅助脚本要求计数表表头以 `sgRNA`、`Gene` 开头，随后是唯一的非数值样本名，如 `c1`。MAGeCK 可能把数值名称解释为列索引或计数值；请在分析前重命名。Guide/基因 ID 不得含空白字符。辅助脚本拒绝歧义序列以及任何计数/文库 ID 或基因不匹配；有意的多靶向 guide 需在上游显式解决。这些是辅助脚本的有意限制；原生 MAGeCK 也接受其他输入变体。
3. 对于 FASTQ，检查 reads 结构与已知 guide 序列以确定剪切与方向。使用 MAGeCK `count`，每个生物学样本一个以空格分隔的参数；仅当泳道是同一生物样本的技术重复时才用逗号连接。映射效果差时，保留未映射 reads 与计数汇总证据。零计数 guide 仍保留在文集中；不要为提高 QC 而丢弃它。
4. 在统计检验前运行 QC。审查文库代表性、每 guide 的中位 reads、零比例、Gini 系数以及条件内重复相关性。辅助脚本的 10% 零值与 0.8 相关性标志是审查提示，而非通用接受阈值。高相关性可能与系统性伪影并存。测序深度并不等于实验细胞覆盖度。辅助脚本使用原始计数总体 Gini；MAGeCK 原生的计数汇总 Gini 使用 log(count + 1) 并带有限样本校正。不要把它们当作同一统计量来比较数值或阈值。
5. 根据筛选选择归一化。中位数归一化假设多数 guide 是稳定的。对于强烈的全局偏移，提供的经验证阴性对照 guide 可支持 `--normalization control`。这些必须是 **guide ID**，每行一个；基因列表不可互换。生物学对照样本与阴性对照 guide 承担不同角色。至少须存在两个对照，且每个被归入对照基因的 guide 都必须指定为对照。提供 `--control-guides` 还会改变 RRA 零分布，即使使用中位数归一化也是如此。记录其来源并检查其计数分布。MAGeCK 0.5.9.5 在任何所选样本的中位数为零或零 guide 超过 45% 时，把中位数归一化切换为总计数缩放；对于对照归一化，则评估对照 guide 子集。检查报告采用的方法、大小因子与警告。
6. 使用 `test` 进行两组比较。`--paired` 要求两个列表按对应的生物学顺序排列且长度相等；仅长度匹配并不能确立配对。辅助脚本双向报告达到所请求 FDR 的基因，并保留完整排序。多因子设计见 [references/design.md](references/design.md)；不要将批次或时间序列压缩为缺乏依据的两组检验。
7. 检查领先基因的 guide 一致性、适当情况下的必需基因恢复、阴性对照、重复一致性，以及核酸酶敲除筛选中的拷贝数伪影。在报告 FDR 的同时报告效应量。富集的 guide 可能因选择方式而指示耐药性、生长优势或抽样伪影；耗竭未必意味着普遍必需性。缺乏重复或低计数 guide 会削弱推断。

## 命令

路径相对于已安装的技能目录运行。输入与输出路径指用户的分析目录。辅助脚本拒绝复用已存在的结果目录。

```bash
# Single-end guide reads; trim and orientation must match the user's library preparation.
mageck count -l library.tsv --fastq c1.fastq.gz c2.fastq.gz t1.fastq.gz t2.fastq.gz \
  --sample-label c1,c2,t1,t2 --trim-5 0 --norm-method none -n counts

python scripts/screen_analysis.py qc --counts counts.count.txt --library library.tsv \
  --control c1 c2 --treatment t1 t2 --output qc.json

python scripts/screen_analysis.py test --counts counts.count.txt --library library.tsv \
  --control c1 c2 --treatment t1 t2 --normalization median --fdr 0.05 --output result
```

FASTQ 命令结构已用合成的双 guide 文库演练：计数 30 与 12 被精确恢复。另一个经过剪切、反向互补的双泳道测试样本恢复了 15、7 与 0 条 reads。两组辅助脚本以 500 个 guide 与每条件两个重复，在非配对与配对模式下进行了演练；已知的耗竭与富集基因在各自方向排首位并通过 FDR 0.05。稀疏测试样本验证了总归一化回退路径。这些测试确立执行与信号方向，而非真实筛选的统计校准。上述真实文件路径仅为示例。

`result/report.json` 记录计数/文库/对照 guide 的 SHA-256、对照 guide ID、MAGeCK 版本、实际参数、QC、采用的归一化、警告、命中方向、FDR、log2 倍数变化与排名。辅助脚本显式选择中位数 guide LFC 聚合与 `--remove-zero both`：全零 guide 保留在输入/QC 中，但被排除在排序之外。原生 MAGeCK 默认还会跳过 `NA`/`na` 基因标签。辅助脚本的 `--fdr` 过滤已完成的基因结果；它不设置 MAGeCK 的 `--gene-test-fdr-threshold`，后者控制 RRA 的 guide 选择阈值。负向与正向 FDR 是彼此独立的族；它们的并集并不确立跨方向或跨多个对比的联合 FDR 控制。`screen.gene_summary.txt`、`screen.sgrna_summary.txt`、归一化计数与执行日志保留完整证据。在分析移交中包含原始文库、样本表与阴性对照列表；计数校验和无法重建它们。

## 主要参考

- [MAGeCK 用法与命令语义](https://sourceforge.net/p/mageck/wiki/usage/)
- [官方安装指南](https://sourceforge.net/p/mageck/wiki/install/)
- [输入格式](https://sourceforge.net/p/mageck/wiki/input/)
- [输出字段含义](https://sourceforge.net/p/mageck/wiki/output/)
