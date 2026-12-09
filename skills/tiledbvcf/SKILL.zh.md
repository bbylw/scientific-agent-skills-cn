---
name: tiledbvcf
description: 使用 TileDB-VCF 存储与检索基因组变异调用。用于带索引的单样本 VCF/BCF 摄取、增量队列、区域与样本查询、流式结果、等位基因统计、QC，以及在本地或经 TileDB Cloud 导出 VCF/BCF。
license: MIT license
compatibility: 需要原生 TileDB-VCF 安装，且经审阅的 Conda 构建要求 Python 3.9-3.12。bcftools 用于压缩/索引输入测试样例。安装与远程存储需要网络访问；TileDB Cloud 需要其 Python 客户端、账户令牌与存储权限。
metadata:
  version: "1.3"
  skill-author: Jeremy Leipzig
  last-reviewed: "2026-10-01"
  upstream-version: "TileDB-VCF 0.40.3; tiledb-cloud 0.14.4"
---

# TileDB-VCF

## 何时使用

用于队列变异存储、增量样本摄取、区间查询，以及导出子集供下游基因组学使用。TileDB-VCF 存储记录；它不执行联合变异调用、关联检验、归一化或群体结构校正。仅凭数据集规模无法判断云执行是否合适：需对预期的样本、区域与属性工作负载做基准测试。

本技能面向已发布的 **TileDB-VCF 0.40.3**。原生 Python/CLI 检查在 macOS ARM64 上使用两个合成的单样本 VCF 进行。云客户端 **0.14.4** 的约定已对照其已发布 wheel 与模拟分派进行检查；托管查询与作业未执行。参见[安装与验证说明](references/verification.md)。

## 安装并验证原生栈

本次审阅时，`tiledbvcf` Python 发行版未在 PyPI 上发布。官方 **`tiledb` Conda 频道**为 macOS ARM64、macOS x86-64 与 Linux x86-64 提供 `tiledbvcf-py` 0.40.3，含 Python 3.9-3.12 构建。PyPI 上的 `tiledb` 是 TileDB-Py，不会安装 TileDB-VCF。原生 Apple Silicon 不再需要强制 `CONDA_SUBDIR=osx-64`。

对于已测试的 macOS ARM64 环境，下列版本锁定可避免当前 Conda 求解本已成功却出现的带版本库导入失败：

```bash
conda create -n tiledb-vcf -c tiledb -c conda-forge \
  python=3.12 tiledbvcf-py=0.40.3 \
  azure-core-cpp=1.16.2 azure-storage-blobs-cpp=12.16.0 \
  azure-storage-files-datalake-cpp=12.14.0 capnproto=1.4.0 c-blosc2=2.23.1
conda activate tiledb-vcf
python -c 'import tiledbvcf; print(tiledbvcf.version)'
tiledbvcf version
```

等效的 Micromamba 求解/安装已执行。这些额外的 ABI 锁定是经验证的 macOS ARM64 变通方案，并非对所有平台的断言。生产环境请保留已解析的环境。其他平台的安装与官方 Docker 镜像为上游文档化的替代方案，此处未测试。

## 准备并创建队列

1. 记录参考组装、contig 命名/长度、调用器、归一化规则、样本身份与文件校验和。不要混用组装，也不要假设 `1` 与 `chr1` 等价。确认各输入之间的头信息兼容。
2. 每个输入必须包含**一个样本**、按坐标排序，并带索引。使用 BGZF 压缩的 VCF 或 BCF，并配以匹配的 `.csi`/`.tbi`。用 `bcftools query -l sample1.vcf.gz` 检查；文件名不是样本标识符。
3. 显式创建数据集，然后摄取。仅以 `mode="w"` 打开并不会创建其模式。创建时物化频繁读取的字段。
4. 在扩大规模前，验证一个小的已知区间以及一次往返导出。

对于既有的已排序纯文本 VCF（每个输入运行一次；输出名必须为新名）：

```bash
bcftools view -Oz -o sample1.vcf.gz sample1.vcf
bcftools index -c sample1.vcf.gz
bcftools view -Oz -o sample2.vcf.gz sample2.vcf
bcftools index -c sample2.vcf.gz
```

以下本地示例已用样本 ID `S1` 与 `S2`、contig `chr1` 及坐标 1-100 验证；在真实数据中请替换为已验证的 ID 与区间。

```python
import tiledbvcf

uri = "cohort"
config = {"sm.compute_concurrency_level": "2", "sm.io_concurrency_level": "2"}
with tiledbvcf.Dataset(uri, mode="w", tiledb_config=config) as ds:
    ds.create_dataset(extra_attrs=["fmt_GT", "fmt_DP"])
    ds.ingest_samples(
        ["sample1.vcf.gz"], threads=2, total_memory_budget_mb=512
    )

# Incremental ingestion uses the existing dataset; do not call create_dataset again.
with tiledbvcf.Dataset(uri, mode="w", tiledb_config=config) as ds:
    ds.ingest_samples(
        ["sample2.vcf.gz"], threads=2, total_memory_budget_mb=512
    )
```

模式 v4 的数据数组以 `contig`、起始坐标与样本为**维度**；头信息与可选统计量是数据集组中的独立数组。未显式物化的字段仍保留在 INFO/FORMAT 载荷中。诸如 `pos_start` 的查询名无需匹配原始存储列名。

上游支持并行线程/进程摄取。为样本指派不同的工作，并将坐标生命周期/维护操作分开；不要盲目重复摄取样本。`resume=True` 支持中断的摄取，而非任意的重复修正。

## 完整查询并正确解释坐标

| 接口 | 坐标约定 |
| --- | --- |
| Python `regions=["chr1:10-14"]` | 1 基、闭区间 |
| 返回的 `pos_start`、`pos_end` | 1 基、含端点的记录边界 |
| BED 输入与 `query_bed_start`、`query_bed_end` | 0 基、半开区间 |
| `read_variant_stats()` / `read_allele_count()` 在 0.40.3 中的 `pos` 列 | **0 基**；与 VCF POS 连接前加一 |

查询返回**重叠记录**，而不仅是起点落在区间内的记录。跨越 10-14 位置的缺失会出现在 `chr1:14-14` 中，`pos_start=10`。对于 BED `[13,14)`，等效字符串为 `chr1:14-14`。Python 区域解析器要求显式的 `contig:start-end`；本版本中裸 `"chr1"` 会被拒绝。整条 contig 查询请使用已知的 contig 长度。

```python
cfg = tiledbvcf.ReadConfig(memory_budget_mb=128, tiledb_config=config)
attrs = ["sample_name", "contig", "pos_start", "pos_end", "alleles", "fmt_GT"]
with tiledbvcf.Dataset(uri, cfg=cfg) as ds:
    assert {"S1", "S2"}.issubset(ds.samples())
    assert set(attrs).issubset(ds.attributes())
    for batch in ds.read_iter(
        attrs=attrs, regions=["chr1:1-100"], samples=["S1", "S2"]
    ):
        print(batch)  # Replace with a bounded consumer or partitioned output.
```

- `read()` 返回 pandas DataFrame；`read_arrow()` 返回 PyArrow Table。二者都可能只返回首个受内存限制的批次。继续用 `continue_read()` / `continue_read_arrow()` 直至 `read_completed()`，或对普通 DataFrame 查询使用 `read_iter()`。当结果无法放入内存时，避免拼接所有批次。
- `ReadConfig(memory_budget_mb=...)` 控制读取；写入使用 `ingest_samples(total_memory_budget_mb=...)`。读取预算不是进程 RSS 上限。`limit` 截断总输出；它不是分页大小。
- `sample_partition=(0, 2)` 从两份中选取分区零。同样，`region_partition=(index, number_of_partitions)` 对查询区域分区；这些元组不是坐标边界、瓦片范围或样本容量。
- **0.40.3 在后续调用省略 `bed_file` 时会保留 BED 选择状态**。更改 BED/区域输入时，为独立查询打开新的 `Dataset`。
- `fmt_GT` 包含等位基因索引：0 指 REF，正值索引 ALT，-1 表示缺失。保留多等位基因身份与倍性；不要将每个正整数视为双等位基因剂量，也不要将缺失调用视为参考。仅凭整数列表无法编码原始分相 GT 字符串。

## 导出并验证

```python
from pathlib import Path

Path("exported").mkdir(exist_ok=True)
with tiledbvcf.Dataset(uri, cfg=cfg) as ds:
    ds.export(
        samples=["S1"], regions=["chr1:1-100"],
        output_format="v", output_dir="exported",
    )
```

Python 导出格式：`v` VCF，`z` 压缩 VCF，`u` 未压缩 BCF，`b` 压缩 BCF。`merge=False` 写出逐样本文件；`merge=True` 要求合并的 `output_path`。合并导出并非联合调用。在带索引的下游访问前，重新索引导出的文件。比较样本 ID、contig、记录数、等位基因、INFO/FORMAT 值以及缺失/分相基因型；语义往返保留并不意味着字节级一致的压缩或头信息。

CLI 接受位置样本路径或 `--samples-file`（每行一个 URI），而非逗号分隔的 `--samples` 参数：

```bash
tiledbvcf create --uri cli_cohort
tiledbvcf store --uri cli_cohort --threads 2 --total-memory-budget-mb 512 \
  -- sample1.vcf.gz sample2.vcf.gz
tiledbvcf list --uri cli_cohort
tiledbvcf stat --uri cli_cohort
tiledbvcf export --uri cli_cohort --regions chr1:1-100 \
  --sample-names S1,S2 -Ot --tsv-fields 'SAMPLE,CHR,POS,REF,ALT,F:GT' \
  --output-path variants.tsv
```

`--` 保护位置路径免受变长选项（如 `--tiledb-config`）的影响。除退出码外，还要检查预期产物与样本数：在审阅的 CLI 中，无效的 store 命令在打印错误的同时返回了零退出码。TSV 字段用 `F:GT` 表示 FORMAT/GT，用 `I:DP` 表示 INFO/DP。

## 队列统计与 QC

```python
with tiledbvcf.Dataset(uri, cfg=cfg) as ds:
    stats = ds.read_variant_stats(regions=["chr1:1-100"], drop_ref=True)
    stats["vcf_pos"] = stats["pos"] + 1
    print(stats[["contig", "vcf_pos", "alleles", "ac", "an", "af"]])

qc = tiledbvcf.sample_qc(uri, samples=["S1"], config=config)
print(qc)
```

统计数组在创建时默认启用；较旧/禁用的数组可能不支持这些操作。`read_variant_stats` 没有 `samples` 参数。较旧的 `read_allele_frequency(dataset_uri, region)` 封装接受单个区域，并委托给已弃用的单数参数；优先使用上述 Dataset 方法。`sample_qc` 以其首参数 `dataset_uri` 而非 `uri` 为准。

`ac`、`an` 与 `af` 值汇总的是已摄取队列，而非选定的祖先或查询样本子集。在测试版本中，`read(samples=[...], set_af_filter=">0.6")` 过滤器仍使用队列 AF。针对正确选定的调用，结合显式的缺失性、倍性、可调用区域与 gVCF 参考块策略计算子组频率。使用合适的被调用等位基因分母，而非普遍使用 `2 * number_of_samples`；缺失的 VCF 记录不是纯合参考调用的证据。QC 指标与稀疏存储并不能确立 GWAS 就绪性或科学有效性。

## 对象存储与 TileDB Cloud

直接存储使用 `s3://bucket/path`、`azure://container/path` 或 `gcs://bucket/path`，由已安装的 TileDB 后端及其提供商凭据支持。这不会自动分布计算。使用提供商的凭据链或限定范围配置，并验证对数据集与源索引的访问。TileDB Cloud 令牌不同于桶凭据。下列远程存储示例为说明性、经源验证的，并非端到端认证测试。

在兼容环境中安装 `tiledb-cloud==0.14.4`。其 `life-sciences` 扩展添加 TileDB-SOMA，**而非 TileDB-VCF**。导入客户端前，通过执行环境提供 `TILEDB_REST_TOKEN`；如需，`TILEDB_REST_HOST` 用于选择自定义部署。不要将令牌嵌入代码或打印配置。

```python
# Illustrative: requires an accessible registered cohort and a billing namespace.
import tiledb.cloud
import tiledb.cloud.vcf

cloud_cfg = tiledb.cloud.Config()
with tiledbvcf.Dataset("tiledb://my-namespace/cohort", tiledb_config=cloud_cfg) as ds:
    sample_names = ds.samples()

result = tiledb.cloud.vcf.read(
    dataset_uri="tiledb://my-namespace/cohort",
    config=cloud_cfg, attrs=["sample_name", "pos_start", "fmt_GT"],
    regions=["chr1:1-100"], samples=sample_names[:2],
    num_region_partitions=1, namespace="my-namespace", max_workers=2,
)
frame = result.to_pandas()  # read returns an Arrow table, not a DataFrame.
```

分布式读取会组装 Arrow 结果，可能占用大量 worker/客户端内存。限制请求的区域/样本与 worker 数量；分区并不能使最终拼接结果免于内存占用。这是 SDK 任务执行，而非分页的 VCF REST 列表 API。

```python
# Illustrative, mutating cloud job: use only for an authorized ingestion task.
submission = tiledb.cloud.vcf.ingest(
    dataset_uri="s3://my-bucket/cohort",
    sample_list_uri="s3://my-bucket/inputs/sample-uris.txt",
    namespace="my-namespace", acn="registered-storage-role",
    register_name="cohort", max_samples=2,
    ingest_resources={"cpu": "2", "memory": "4Gi"},
)
print(submission["graph_id"])
```

`search_uri`、`sample_list_uri` 或 `metadata_uri` 三者中恰好使用一个；文件搜索模式适用于 `search_uri`。注册需要访问凭据名称（`acn`）。`vcf.ingest` 异步提交并返回 `{"status": "started", "graph_id": ...}`；跟踪该 graph 直至最终成功，并在声称完成前验证已摄取的样本。不存在已发布的 `ingest_vcf_dataset(source=..., output=...)` API。定价、可用性、安全控制与部署义务需遵循当前账户/服务条款。

## 官方参考

- [TileDB-VCF 0.40.3 发布](https://github.com/TileDB-Inc/TileDB-VCF/releases/tag/0.40.3)
- [Dataset API](https://tiledb-inc.github.io/TileDB-VCF/documentation/reference/Dataset.html)
- [摄取](https://tiledb-inc.github.io/TileDB-VCF/documentation/how-to/ingest-samples.html)
- [大型查询](https://tiledb-inc.github.io/TileDB-VCF/documentation/how-to/handle-large-queries.html)
- [云存储](https://tiledb-inc.github.io/TileDB-VCF/documentation/how-to/work-with-cloud-object-stores.html)
- [TileDB Cloud 客户端发布](https://pypi.org/project/tiledb-cloud/0.14.4/)
- [验证细节与已知发布问题](references/verification.md)
