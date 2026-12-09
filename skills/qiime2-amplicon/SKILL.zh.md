---
name: qiime2-amplicon
description: 将双端 16S 扩增子 reads 处理为 QIIME 2 ASVs 与分类结果，并保留产物溯源。检查双端 FASTQ 清单、引物方向诊断、预测的剪切后重叠、样本 ID、运行时版本与 reads 保留率，并指导选择兼容的分类器。
license: MIT
compatibility: 标准库校验辅助脚本需要 Python 3.10+；执行需要带 cutadapt、dada2、demux、feature-table、feature-classifier、taxa 与 types 插件的 QIIME 2 2026.7 发行版。请通过官方 conda/容器发行版安装，而非 PyPI。需要兼容的可信分类器，安装/参考下载需要网络。
metadata:
  version: "1.1"
  skill-author: K-Dense Inc.
  upstream-version: "2026.7"
  last-reviewed: "2026-10-01"
---

# QIIME 2 双端 16S 扩增子

用于已拆分样本、具有已知引物、质量编码、预期插入长度与样本元数据的双端 16S 检测。这一有界工作流导入 reads、移除 5′ 引物、使用 DADA2 去噪、使用显式提供的分类器对 ASVs 分类，并保留 `.qza`/`.qzv` 溯源。不要把 reads 计数当作绝对细胞计数，也不要把分类学归属当作菌株鉴定。

## 运行前确立检测

- 确认 Phred+33、reads 方向、正向/反向 reads 中**实际测序所得**的引物序列，以及引物是否已被移除。随附运行器要求引物仍位于 5′ 端；它锚定 Cutadapt 匹配并丢弃未剪切的引物对。已剪切的 reads 需要"直接导入 → DADA2"工作流，并在溯源中记录该省略。
- 根据实际的逐碱基质量与错误档案选择截断位置。`trunc-f/r` 是**引物移除后**的位置。预期最大插入长度同样不含引物。要求 `trunc_f + trunc_r - maximum_insert_length >= 12`；为长度变化留出余量。该检查预测的是几何重叠，而非成功的生物学合并。
- 选择参考数据库、分类学覆盖、方向与训练方法均适合该检测的分类器。支持全长分类器；不必按引物区域训练。将其实例的 scikit-learn 版本与已安装环境精确匹配（官方 2026.7 发行版固定 1.7.1）。记录来源 URL、数据库版本与校验和。QIIME 当前的数据资源页链接了 2026.4 及之后的外部托管分类器；其较早的下载并非自动兼容。不要自动抓取任意"最新"分类器，也不要复用不兼容的序列化 sklearn 模型。仅从可信来源加载 sklearn 分类器工件：QZA 格式校验并不能让不可信的序列化模型变得安全。
- 在可获得时纳入提取空白、PCR 阴性对照与模拟群落。运行器拒绝空 FASTQ；请单独保留空对照 ID 并报告，而非悄悄删除对照证据。在生态学解读前评估污染。

## 输入文件

清单是**制表符分隔**的 `PairedEndFastqManifestPhred33V2` 文件，表头必须恰为：

```text
sample-id	forward-absolute-filepath	reverse-absolute-filepath
sample1	/data/sample1_R1.fastq.gz	/data/sample1_R2.fastq.gz
```

这是辅助脚本有意收窄的清单配置。使用真实制表符、运行时可见的字面绝对路径（在调用本辅助脚本前展开环境变量），每个样本一行；该清单中不得有注释/指令行或额外列。不要对 R2 文件做反向互补。样本元数据是制表符分隔文件，第一列为 `sample-id`，ID 唯一且与清单匹配，并可选 `#q2:types` 注释。纳入下游所需的协变量与生物学重复 ID。辅助脚本检查元数据 ID 与行结构；QIIME 在执行时进行完整的元数据类型/指令校验。动作使用的元数据会保留在产物溯源中，因此请使用去标识化的生物学重复 ID。

## 执行

辅助脚本位于 [scripts/amplicon_workflow.py](scripts/amplicon_workflow.py)。以下命令假设技能目录为工作目录。先在无 QIIME 的情况下校验。这些示例引物与长度为**示意性**，并非通用检测设置：

```bash
python scripts/amplicon_workflow.py validate \
  --manifest manifest.tsv --metadata sample-metadata.tsv \
  --primer-f GTGYCAGCMGCCGCGGTAA --primer-r GGACTACNVGGGTWTCTAAT \
  --trunc-f 220 --trunc-r 200 --amplicon-max 300
```

然后在 QIIME 2 2026.7 环境中使用兼容分类器运行。这一研究特定调用仅为示意；请通过预先的质量检查或预试验选择长度：

```bash
python scripts/amplicon_workflow.py run \
  --manifest manifest.tsv --metadata sample-metadata.tsv \
  --primer-f GTGYCAGCMGCCGCGGTAA --primer-r GGACTACNVGGGTWTCTAAT \
  --trunc-f 220 --trunc-r 200 --amplicon-max 300 \
  --classifier compatible-classifier.qza --threads 4 --output run01
```

`run` 立即执行，仅写入新的输出目录，并在 QIIME 命令失败时停止。它流式遍历每条双端 FASTQ 记录以捕获 ID/顺序/数量不匹配，检查序列/质量一致性与样本对齐，并对前 1,000 对 reads 做精确 IUPAC 引物匹配分析。精确匹配率低属于警告：Cutadapt 允许错配，但低匹配率也可能指示方向错误、接头或数据已被剪切。每个样本至少须有一对完整 reads 满足标称的引物后截断长度。这些长度估计减去了所述引物长度；它们不模拟 Cutadapt 的插入缺失或质量过滤，也不确立任何引物对实际会合并。

运行器对输出集不断变化的插件方法使用 `--output-dir`，在发行版提供时保留 Cutadapt 统计与 DADA2 碱基转换工件。2026.7 的表格汇总还会在 `table.qzv` 旁生成 `feature-frequencies.qza` 与 `sample-frequencies.qza`。它会记录 `qiime-info.txt`、`commands.json`、`workflow.log`、输入 QC、分类器校验和与输出工件校验和。它在报告完成前运行最高级别的 QIIME 工件校验。关于固定发行版的运行时、实际校验范围、重启处理与科学解读，见 [references/runtime-and-interpretation.md](references/runtime-and-interpretation.md)。

## 分析前检查结果

在本地 QIIME 可视化环境或 [QIIME 2 View](https://view.qiime2.org/) 中按数据情况打开 `trimmed.qzv`、`table.qzv` 与 `taxa.qzv`。检查质量/长度档案、每样本深度与优势分类群。保留原始工件，而不是用 CSV/BIOM 导出替换它们：导出不保留原始溯源图。

`retention-qc.json` 将原始引物对与 DADA2 输入及非嵌合 reads 对比，使剪切损失保持可见。保留比例 <50% 是审查启发式，而非通用拒绝规则。检查 `stats/stats.tsv` 中的各阶段：过滤损失提示质量/预期错误设置；正向去噪之后的损失包含反向去噪与合并失败；嵌合体损失值得审查文库质量与参数。在稀释、多样性或差异丰度分析前，调查缺失/零样本与对照行为。这些下游分析需要单独的设计决策；本技能不会自动选择稀释深度。独立的 `retention stats.tsv` 子命令仅知晓 DADA2 输入计数：它报告 `raw_pairs: null` 并显式命名该分母。它支持仅合并的双端 DADA2 统计，正如本运行器所产生；它拒绝保留未合并/拼接 reads 的统计。

## 主要参考

- [当前安装入口](https://library.qiime2.org/quickstart/qiime2) 与
  [扩增子文档](https://amplicon-docs.qiime2.org/en/latest/)。
- [导入格式](https://amplicon-docs.qiime2.org/en/latest/how-to-guides/how-to-import/)。
- [Cutadapt 动作](https://amplicon-docs.qiime2.org/en/latest/references/plugins/cutadapt/) 与
  [DADA2 动作](https://amplicon-docs.qiime2.org/en/latest/references/plugins/dada2/)。
- [分类器数据资源](https://library.qiime2.org/data-resources)。

滚动更新的文档可能描述开发版本。在将固定运行器适配到更新发行版之前，请在确切的已安装环境中检查 `qiime info` 与各动作的 `--help`。
