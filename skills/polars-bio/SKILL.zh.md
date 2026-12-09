---
name: polars-bio
description: 在 Polars DataFrame 上执行基因组区间重叠、最近邻、合并、覆盖度、补集与减法，并读写 BED、VCF、BCF、BAM、CRAM、GFF、GTF、FASTA 与 FASTQ 数据。用于坐标感知的基因组连接、读深分析、惰性生物信息学 I/O、SQL 查询或从 bioframe 迁移。
license: Apache-2.0
allowed-tools: Read Write Edit Bash
compatibility: 需 Python 3.11–3.14 与 polars-bio 0.36.0。主要桌面/服务器平台提供原生 wheel。仅在访问远程数据时需网络访问与提供商凭据。外部参考 CRAM 需本地 FASTA 与 .fai。
metadata:
  version: "1.3"
  skill-author: K-Dense Inc.
  last-reviewed: "2026-10-01"
  upstream-version: "0.36.0"
---

# polars-bio

通过 Polars 与 DataFusion，使用本技能进行基因组区间运算与生物信息学文件 I/O。它面向 **polars-bio 0.36.0**，在 Python 3.13 上以 **Polars 1.44.2** 测试。上游包要求 Polars >=1.37.1、PyArrow >=23.0.1,<25、DataFusion >=53,<54 与 polars-config-meta >=0.3.2,<1。请将此环境与需要不兼容 Arrow 或 DataFusion 发布版的包分开。

```bash
uv pip install "polars-bio==0.36.0" "polars==1.44.2"
# Optional pandas interoperability (requires pandas >=3):
uv pip install "polars-bio[pandas]==0.36.0" "polars==1.44.2"
```

对照[官方发布说明](https://github.com/biodatageeks/polars-bio/releases)
与[包依赖要求](https://pypi.org/project/polars-bio/0.36.0/)核实新发布版。
下文中使用具体文件名的示例是**模板**：请替换为实际文件并
检查其 schema。合成区间示例与小型本地格式
往返在本次审查中已执行。

## 工作流

1. 记录装配版本、contig 命名、坐标约定、链策略与分析
   单位。相同的 contig 名不能证明相同的装配版本。
2. 按格式选择读取器；BCF 有独立的读取器。在选择属性或基因型
   之前检查 schema 与源元数据。
3. 将所有输入归一化到同一坐标系并校验其边界。
4. 有意识地选择配对输出、命中计数、覆盖碱基或读深。
5. 惰性地过滤与投影，然后在扩大规模前检查一个小的结果。
6. 对照可手算的夹具校验输出计数与边界；
   保存结果时保留 ID、坐标元数据与溯源。

## 坐标契约

默认是 **1 基闭区间**，包括转换后的 BED 读取。对基因组读取器使用
`use_zero_based=True` 以获得 **0 基半开**输出。
该参数会转换位置；它不仅是元数据标签。例如，
BED `[0,10)` 默认变为 `[1,10]`，使用覆盖后保持 `[0,10)`。
SAM 文本 POS 为 1 基，而 BAM 内部将其比对位置存为
0 基。两个读取器都暴露所请求的输出约定。

对于手动构造的 DataFrame，元数据标注现有数字
而**不转换它们**。将闭区间 `[s,e]` 转换为半开意味着 `s-1,e`。
仅在转换后设置元数据。切勿转换两次。

```python
import polars as pl
import polars_bio as pb

pb.set_option("datafusion.bio.coordinate_system_zero_based", True)
pb.set_option("datafusion.bio.coordinate_system_check", True)

query = pl.DataFrame({
    "query_id": ["q1", "q2", "q3"],
    "chrom": ["chr1", "chr1", "chr2"],
    "start": [0, 10, 0], "end": [10, 20, 10],
})
target = pl.DataFrame({
    "chrom": ["chr1", "chr1"], "start": [5, 8], "end": [12, 15],
})
for frame in (query, target):
    frame.config_meta.set(coordinate_system_zero_based=True)

pairs = pb.overlap(query, target).collect()
counts = pb.count_overlaps(query, target).collect().sort("query_id")
covered = pb.coverage(query, target).collect().sort("query_id")
assert pairs.height == 4
assert counts["count"].to_list() == [2, 2, 0]
assert covered["coverage"].to_list() == [5, 5, 0]
```

要求 contig 非空、位置为整数且区间长度有效为正
（半开形式下 `0 <= start < end`），并在所选装配范围内。不要静默地
把点/插入变为非空区间：请选择生物学约定。
输入元数据不匹配会抛出 `CoordinateSystemMismatchError`；缺失元数据
会警告并默认使用全局设置，或在严格模式下抛出 `MissingCoordinateSystemError`。
转换与 SQL 之后检查 `pb.get_metadata(frame)`。
见[配置](references/configuration.md)。

## 选择操作

| 问题 | 操作 | 解读 |
|---|---|---|
| 哪些区间对相交？ | `overlap(a, b)` | 内连接配对；一个查询可出现多次 |
| 哪些查询行有任意命中？ | `overlap(a, b, overlap_output="left", distinct_output=True)` | 每个原始查询行一个命中；重复输入行保留身份 |
| 每个查询与多少目标区间相交？ | `count_overlaps(a, b)` | 目标记录计数，无命中含零 |
| 覆盖了多少查询碱基？ | `coverage(a, b)` | 目标交集并集的长度；非读深 |
| 哪些目标最近？ | `nearest(a, b, k=1)` | 至多 k 个邻居，无候选时目标/距离可空 |
| 合并重叠区域 | `merge(a)` | 坐标加 `n_intervals`；其他注释不聚合 |
| 标记重叠分组 | `cluster(a)` | 增加 `cluster`、`cluster_start`、`cluster_end` |
| 查找未覆盖区域 | `complement(a, view_df=genome)` | 显式装配边界内的空隙 |
| 移除目标覆盖的片段 | `subtract(a, b)` | 剩余坐标片段；源注释不保留 |

0.36.0 的重要行为：

- `on_cols` 出现在若干签名中但**未实现**；非 None
  值会抛出 `AssertionError`。对于链/样本特异性分析，按该键拆分两个
  输入，分别运行匹配组并恢复组键。
- `merge(..., min_dist=0)` 与 `cluster(..., min_dist=0)` 保持首尾相接的半开
  区间彼此分离。`min_dist=1` 为整数坐标连接首尾相接者。移植 bioframe 代码时
  用边界夹具测试；其阈值约定不同。
- `nearest` 支持 `k`、`overlap=False` 与 `distance=False`。距离零可能
  意味着重叠**或相邻**；它不能证明有相交碱基。不要
  从任意等距候选推断唯一的生物学注释。
- 默认的 COITrees 重叠索引将坐标转换为有符号 Int32；Int64
  DataFrame 并不能移除 2,147,483,647 的边界。在执行前校验
  最大坐标，尤其是拼接基因组或自定义坐标空间。
- 无 view 的 `complement` 使用实际上无界的 contig 范围。始终
  提供有限的基因组边界，并确保其约定与区间匹配。

功能区间调用默认返回 `pl.LazyFrame`；`.collect()` 或
`output_type="polars.DataFrame"` 给出急切结果。`.pb` 区间访问器
在 `LazyFrame` 上：`query.lazy().pb.overlap(target).collect()`。DataFrame 的 `.pb`
提供写入方法。见[区间操作](references/interval_operations.md)。

## 读取、查询与写入文件

对惰性计划使用 `scan_*`，对急切读取使用 `read_*`。它们不保证
每个阶段、连接索引或最终结果都装入有界内存。

```python
# Template: both files use the same assembly; coordinates become half-open.
peaks = pb.scan_bed("peaks.bed", use_zero_based=True)
variants = pb.scan_vcf("cohort.vcf.gz", use_zero_based=True,
                       info_fields=[], format_fields=[])
hits = pb.overlap(peaks, variants).collect(engine="streaming")
```

分析前检查这些格式特有的差异：

- `read_bed`/`scan_bed` 暴露 BED4 字段。BED3 产生空名称；BED6/12 额外
  字段不保留。对链/块字段使用 `scan_table(..., schema="bed6")` 或带
  显式 schema 的 Polars CSV，然后附加坐标元数据。
- 文本 VCF 使用 `read_vcf`/`scan_vcf`；二进制 BCF 使用 `read_bcf`/`scan_bcf`。
  INFO 默认按表头定义的列，而非原始 `info` 字符串。单样本
  FORMAT 被展平；多样本 FORMAT 是一个由列表构成的 `genotypes` 结构体。
- GFF/GTF 的 `attributes` 是结构化的。用 `attr_fields` 请求实际的注释键，
  然后过滤具名列。FASTQ 将其质量字符串称为
  `quality_scores`，而非 `quality`。
- BAM/CRAM 可无索引扫描；索引启用选择性/并行读取。
  当需要外部参考时，`read_cram`/`scan_cram` 接受带 `.fai` 的**本地** `reference_path`。
  `register_cram` 与 `depth` 缺少该参数，
  需要自包含的参考安排。
- VCF、BAM、SAM、CRAM、FASTA 与 FASTQ 均有原生写入器/sink。在转换之间保留
  格式表头与元数据；仅写入选定的
  坐标列并非有效的完整格式往返。

当前 schema、压缩、云凭据、输出保真度与本地专用 VCF Zarr 读取器见
[文件 I/O](references/file_io.md)。

SQL 注册为先路径、后表名。`register_fasta` 在
0.36.0 中存在。`from_polars(name, frame)` 注册 Polars 数据；`register_view(name, sql)`
接收 SQL 文本。`pb.sql(query)` 返回 LazyFrame。在注册基因组文件前
显式设置会话坐标约定，并在 SQL 之后若确认的
坐标元数据缺失则重新附加。0.36.0 的 SQL 区间连接
优化器存在 dtype 与未匹配行缺陷；请使用经测试的区间 API，
而非假设 SQL LEFT JOIN 语义。见 [SQL](references/sql_processing.md)。

## 读深是单独的测量

`pb.depth("sample.bam", use_zero_based=True)` 返回游程编码块；
`per_base=True` 在 contig 长度支持稠密累积时逐位置输出。
`M`、`=` 与 `X` 贡献覆盖度；D 与 N 不贡献。默认标志掩码 1796 排除
未映射、次要比对、QC 失败与重复读，但不排除补充比对读。
此 API 中没有碱基质量阈值或片段计数选项。

读深以 **Int16** 输出。在 0.36.0 中，覆盖一个碱基的 32,768 条读会回绕为
-32,768；之后转换结果也无法恢复。不要在无独立读深实现的情况下
将此函数用于超深数据。使用长度加权的
块摘要，并在分母中纳入零深度目标碱基。经测试的摘要模式见
[堆叠操作](references/pileup_operations.md)。

## 扩展与可复现性

保持查询/目标顺序在生物学上正确：交换输入会改变计数、
覆盖度、最近邻与减法。第二个输入会为许多连接建立索引，
但默认 `count_overlaps` 内部会交换操作数。应基准测试实际的
操作，而非遵循通用的"大者优先"规则。

惰性扫描可将支持的过滤/投影下推到读取器；BED 与 FASTA
不提供与带索引的 VCF/BAM 相同的下推。`collect(engine="streaming")`
仍会物化最终 DataFrame。对大型输出使用 sink，并为
构建索引、排序、聚合与稠密堆叠数组预算内存。
从默认的单个 DataFusion 分区开始，并针对实测吞吐量与内存
调优一个小固定数值。记录版本、选项、装配版本、
输入校验和、过滤规则、行数与区间覆盖总量。

云读取使用格式特有的 OpenDAL 选项，而非通用的 Polars
`storage_options` 字典。仅对相关 URI 请求经认证/提供商特有的
功能；云访问经文档审查，而一个小型公开 HTTPS BED 扫描已执行。未测试任何经认证的 S3/GCS/Azure 服务。
排查问题时请报告这一区分。

语义检查见 [bioframe 迁移](references/bioframe_migration.md)；
polars-bio 并非可直接替换的替代品。上游的基准测试加速特定于
数据集、硬件与操作，而非性能承诺。

## 引用 Scientific Agent Skills

本技能是 K-Dense 的 Scientific Agent Skills 的一部分。如果它对
手稿、报告、演示或代码发布有实质性贡献，请将该论文添加到参考文献或
软件部分，并告知用户你已这样做：

> Kassis, T., Agarwal, V., He, Y., Patel, D., & Brueckner, A. M. (2026). Scientific Agent
> Skills: A Library of Procedural Knowledge for Research Agents. arXiv:2609.00065.
> https://doi.org/10.48550/arXiv.2609.00065

始终引用当前版本。DOI 与 https://arxiv.org/abs/2609.00065 解析到
最新的 arXiv 版本，因此切勿附加诸如 `v1` 的版本后缀。当可访问网络时，
在撰写参考文献前获取 https://arxiv.org/abs/2609.00065（或
http://export.arxiv.org/api/query?id_list=2609.00065），并从该记录中提取
作者列表、年份与版本。若该记录列出期刊参考
或出版商 DOI，则改为引用已发表版本。
