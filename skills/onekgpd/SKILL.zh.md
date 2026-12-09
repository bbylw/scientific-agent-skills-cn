---
name: onekgpd
description: >
  查询 1000 Genomes Project 数据集（3,202 名全基因组测序
  个体，GRCh38），粒度到单个参与者。
  当问题涉及 1000 Genomes Project 队列中的个体或变异时使用：
  哪些个体在某个基因或区域内携带符合特定标准的变异，
  哪些个体在某一位点为纯合参考，
  数据集中存在哪些变异，或由指定个体在某个基因或区域内
  携带哪些变异，以及两个指定个体之间的亲缘关系。
  变异返回时附带 1000 Genomes 等位基因频率（AF）、
  gnomAD v4.1 外显子组与基因组 AF、AlphaMissense 评分，以及 HGVSp 注释。
license: MIT
compatibility: 需 Python >=3.11。变异与样本查询需通过 TLS 出站访问公开的 1000 Genomes 查询端点；样本/群体元数据命令完全离线运行于本技能内置的数据文件。不使用任何凭据、API 密钥或环境变量。
allowed-tools: Write Bash
metadata:
  version: "1.4"
  last-reviewed: "2026-09-30"
  upstream-version: "dnaerys 0.2.1; proto R1.20.0"
  skill-author: Dnaerys
---

# OneKGPd：1000 Genomes Project 的个体级查询

## 范围

本技能查询 1000 Genomes Project 数据集——即 GRCh38 装配上 3,202 名全基因组测序个体的扩展高覆盖队列。所有结果均取自该队列，技能返回的样本名（例如 `HG00096` 或 `NA21130`）标识其参与者。

查询基于该队列的逐个体基因型数据解析。这支持两类互补的问题：选择某区域内携带的**变异**（跨整个队列或在指定个体集内），以及选择携带符合给定标准变异的**个体**。变异选择可按等位基因频率、预测后果、临床意义、AlphaMissense 分类，以及下文列出的其他注释轴加以过滤。两个具名个体之间的亲缘关系同样可用。

变异被携带时的基因型状态——杂合或纯合——是查询可指定的一个标准；结果以变异或样本名返回，而非原始基因型。

公共服务是 **`db.dnaerys.org:443` 上的 TLS gRPC**，通过 `dnaerys 0.2.1`（Python 3.11+）访问；它不是 REST 基础 URL。所维护的服务快照声明 VEP 115 / GENCODE 49、ClinVar 202502 与 gnomAD 4.1。这些是服务的注释发布版本，而非各上游资源的最新版本。解释结果时请记录它们。

## 何时使用

**在需要以下操作时使用本技能：**

-   在整个队列中查找某区域或一组区域内携带符合某些标准的**变异**
    （`select-variants`）。
-   在特定个体集中查找某区域或一组区域内携带符合某些标准的**变异**
    （`select-variants-in-samples`）。
-   查找**哪些 1000 Genomes 个体**在某区域或一组区域内携带符合某些标准的变异
    （`select-samples`）。
-   统计有多少个体携带特定变异（`count-samples`）。
-   将任一变异查询限制为**仅杂合或仅纯合**
    携带，或两者一并查询（默认）。
-   确定哪些个体在某单一位置为**纯合参考**
    （`select-samples-hom-ref`）。
-   确定两个具名 1000 Genomes 个体之间的**亲缘关系**——
    既包括程度（双胞胎 / 一级 / 二级 / 三级 / 无亲缘），也包括 KING 亲缘
    系数（`kinship`）。
-   获取**数据集总量**——样本数、性别构成、变异数、装配版本
    （`dataset-info`）。
-   变异选择可按 KGP 等位基因频率、gnomAD 4.1 外显子组与
    gnomAD 4.1 基因组等位基因频率、AlphaMissense Score 与 AlphaMissense Class、
    ClinVar 意义（202502）以及 VEP 注释（影响、生物类型、特征类型、
    变异类别、后果）指定。

**不要将本技能用于：**

-   将基因符号、rsID 或转录本解析为坐标，或获取
    参考序列。请先解析坐标（见下文坐标溯源），
    然后用解析出的 GRCh38 区域查询本技能。
-   1000 Genomes Project 之外的任何队列——本技能仅服务该
    数据集。

## 前提条件

1.  **`uv`**：本技能的脚本以 `uv run` 运行，它会读取脚本的
    内联依赖元数据并临时配置环境。确保
    `uv` 已安装并在 PATH 上（https://docs.astral.sh/uv/）。
2.  **数据使用条款**：1000 Genomes Project 数据是公开的；用户应
    了解 1000 Genomes Project / IGSR 的数据使用条款
    （https://www.internationalgenome.org/data）。
3.  **访问约束**：无需 API 密钥、无需 `.env` 文件、无需
    速率限制令牌。
4.  **超时**：网络命令默认每个 RPC 使用 `--timeout 30` 秒。
    允许正的有限覆盖值。分页会发起多个 RPC，且
    可重试失败会最多将整个获取重试三次，因此这不是
    整条命令的截止时间。

## 核心规则

-   **使用 wrapper**：始终执行提供的辅助脚本，而非
    自行构造客户端调用或网络请求。变异/样本/亲缘查询使用
    `scripts/onekgpd_api.py`（它处理
    连接、流式传输、分页与 JSON 序列化），样本/群体元数据使用
    `scripts/onekgpd_meta.py`（离线，见
    [样本与群体元数据](#sample--population-metadata-offline)）。
-   **坐标必须先对权威来源解析**——见
    [坐标溯源](#coordinate-provenance-mandatory-first-step)。这
    是强制性的，而非建议。
-   **先计数再选择**：每个变异与样本选择都有配套的
    计数命令。先调用计数命令以评估结果集大小，然后
    仅在计数可管理时再选择。
-   **接合性默认两者**：选择与计数命令默认包含杂合
    与纯合携带。当问题专门针对某一状态时，用 `--het-only`
    或 `--hom-only` 收窄。（无需传任何参数即可得到两者。）
-   **输出**：脚本将完整 JSON 写入文件（`--output`，默认位于
    `/tmp/` 下），并向 stdout 打印简要摘要。不要将大 JSON 文件
    读入上下文——用 `jq` 或一小段一次性 `uv run python` 代码片段
    提取字段。`--page-size` 会取回每一页，但会把所有
    变异累积到 RAM 中；它不是有界内存的导出。先评估查询规模。
-   **检查完整性**：`result_incomplete=true` 意味着结果无法支持
    确定的"零/不存在"断言。在服务恢复后重跑。对于有上限的
    变异选择，`truncated=true` 意味着已达上限且可能还有更多
    记录，即使簇结果本身完整。

## 坐标溯源（强制的第一步）

在任何基于区域的查询之前，请针对权威来源（例如 Ensembl 或 NCBI）将基因或特征解析为 **GRCh38** 坐标，并用解析出的坐标查询。输入为**1 基、闭区间**：BED 区间 `[start0, end0)` 变为 `start=start0+1, end=end0`。记录来源登录号、注释发布版本与获取日期；即使在同一装配上，基因边界也可能因注释发布版本而异。装配版本必须明确，且基因范围在使用前必须解析为精确位置。这是结构性的，而非建议性的：没有源侧护栏能捕获错位的区域，因此未经核实的坐标会在不报错的情况下产生针对非预期位置的结果。

```bash
# Resolve gene symbol -> GRCh38 region with an authoritative source FIRST,
# then pass the verified coordinates to the OneKGPd query below.
```

> [!CAUTION]
> 数据集是 GRCh38。GRCh37 坐标，或任何在 GRCh38 上
> 未正确对应预期特征的区域，会在不抛错的情况下返回
> 非预期位置的结果。查询前请核实
> 装配版本与解析出的坐标。

## 命令选择指南

将问题匹配到命令。计数命令开销低，应先于其对应的
选择命令执行。

-   哪些个体在某区域携带匹配变异 → `count-samples`
    然后 `select-samples`
-   某区域内在整个队列中携带哪些变异 → `count-variants`
    然后 `select-variants`
-   某区域内在具名个体集内携带哪些变异 →
    `count-variants-in-samples` 然后 `select-variants-in-samples`
-   谁在某单一位置为纯合参考 → `count-samples-hom-ref`
    然后 `select-samples-hom-ref`
-   两个具名个体之间的亲缘关系（程度 + 系数）→
    `kinship`
-   数据集总量（样本数、性别构成、变异总数、装配版本）→
    `dataset-info`

## 队列解读

3,202 样本的队列包含亲属：额外的 698 个高覆盖
样本扩展了原始的 2,504 样本 panel。因此携带者计数
不是独立观测的计数，队列 AF 也不是群体
患病率估计。对于关联或频率比较，请记录
所选群体与亲缘策略；在选择或审计分析集时，
使用内置的谱系元数据与 `kinship`。见
[IGSR 队列公告](https://www.internationalgenome.org/announcements/3202-samples-at-high-coverage-from-NYGC/)。

## 注释过滤（在变异与样本选择/计数之间共享）

所有变异与样本选择命令（`count-variants`、
`select-variants`、其 `-in-samples` 形式、`count-samples`、`select-samples`）
接受相同的注释过滤。不同过滤字段以
**AND** 组合；同一字段内的多个值以 **OR** 组合。枚举值
不区分大小写（例如 `missense_variant` 或 `MISSENSE_VARIANT`）。

这些是在服务器端应用的选择标准。所选变异上返回的字段列于
[返回变异的命令](#variant-returning-commands)；用于
过滤的标准不一定会在返回的变异上回显。

-   `--af-lt` / `--af-gt`：1000 Genomes 数据集等位基因频率边界
-   `--gnomad-exomes-af-lt` / `--gnomad-exomes-af-gt`：gnomAD v4.1 外显子组 AF 边界
-   `--gnomad-genomes-af-lt` / `--gnomad-genomes-af-gt`：gnomAD v4.1 基因组 AF 边界
-   `--clin-significance`：ClinVar 意义术语，CSV（例如 `PATHOGENIC,LIKELY_PATHOGENIC`）
-   `--consequence`：Sequence Ontology 后果术语，CSV（例如 `MISSENSE_VARIANT,STOP_GAINED`）
-   `--impact`：VEP 影响，CSV（`HIGH,MODERATE,LOW,MODIFIER`）
-   `--variant-type`、`--feature-type`、`--bio-type`：SO 变异类别 / VEP 特征 / VEP 生物类型，CSV
-   `--alpha-missense-class`：`AM_LIKELY_BENIGN,AM_LIKELY_PATHOGENIC,AM_AMBIGUOUS`（CSV）
-   `--alpha-missense-score-lt` / `--alpha-missense-score-gt`：AlphaMissense 评分边界
-   `--biallelic-only` / `--multiallelic-only`
-   `--exclude-males` / `--exclude-females`
-   `--min-len-bp` / `--max-len-bp`：替代等位基因长度边界（bp）

> [!NOTE]
> `--alpha-missense-class` 与 `--alpha-missense-score-*` 互斥
> （设置评分边界时引擎会忽略类别）。`--biallelic-only`
> 与 `--multiallelic-only` 互斥。`--exclude-males` 与
> `--exclude-females` 互斥。设置一个大于
> 或等于其匹配 `*-lt` 边界的 `*-gt` 边界会定义一个空范围，将返回
> 空结果。

> [!NOTE]
> `gnomad_exomes_af`、`gnomad_genomes_af` 与 `am_score` 使用 `0.0` 表示
> **在本服务快照中未注释**。这并不确立在当前 gnomAD 发布版中
> 不存在、生物学稀有性或良性预测。
> 数据集自身的 `af` 字段是不同的统计量，而非此哨兵值。

> [!CAUTION]
> **服务器上的数值零过滤是未设置状态**，因此 `--gnomad-exomes-af-gt 0`
> 不会排除缺失注释。wrapper 会拒绝零、非有限、
> 越界与 float32 下溢的边界。请选择一个显式的正
> 阈值（例如 `--gnomad-exomes-af-gt 0.000001` 表示 AF > 1e-6，
> 而非仅仅是注释存在）。对于精确的 `> 0`，请取回完整的变异
> 集并在本地对返回的 AF 做后置过滤。仅用 `< X` 过滤会包含
> 未注释的零值。对 AlphaMissense 应用同样的缺失评分注意事项。

分类注释跨转录本保留。组合后果
与影响过滤并不能确立它们描述的是同一转录本。
`amino_acids` 可能包含多个 HGVSp 条目；通用 gRPC 服务将
规范注释置于首位，而独立的 MCP 层会裁剪其输出。
保留转录本标识符，不要把模型的可能致病
类别当作临床诊断或参与者表型。

## 快速开始

```bash
# Step 1. NCBI Gene 672, GRCh38.p14 / NC_000017.11, RS_2025_08:
# BRCA1 spans chr17:43044295-43170327 (1-based inclusive).
# Source: https://www.ncbi.nlm.nih.gov/gene/672 ; re-resolve for your analysis.
# Step 2. Size the result set: how many individuals carry predicted likely-pathogenic
#    missense variants in this region?
uv run scripts/onekgpd_api.py count-samples \
  --chrom chr17 --start 43044295 --end 43170327 \
  --consequence MISSENSE_VARIANT \
  --alpha-missense-class AM_LIKELY_PATHOGENIC \
  --output /tmp/count.json
# Step 3. If the count is manageable, list those individuals.
uv run scripts/onekgpd_api.py select-samples \
  --chrom chr17 --start 43044295 --end 43170327 \
  --consequence MISSENSE_VARIANT \
  --alpha-missense-class AM_LIKELY_PATHOGENIC \
  --output /tmp/samples.json
# Step 4. Count then select variants for actual returned sample IDs.
# HG03169,NA20506 below are illustrative IDs; substitute the Step 3 results.
uv run scripts/onekgpd_api.py count-variants-in-samples \
  --chrom chr17 --start 43044295 --end 43170327 \
  --samples HG03169,NA20506 \
  --consequence MISSENSE_VARIANT --alpha-missense-class AM_LIKELY_PATHOGENIC \
  --output /tmp/variant_count.json
uv run scripts/onekgpd_api.py select-variants-in-samples \
  --chrom chr17 --start 43044295 --end 43170327 \
  --samples HG03169,NA20506 \
  --consequence MISSENSE_VARIANT --alpha-missense-class AM_LIKELY_PATHOGENIC \
  --output /tmp/variants.json
```

## 命令

每条命令将完整 JSON 写入文件（`--output PATH`，默认临时文件）
并向 stdout 打印简要摘要。所有区域/样本命令共享：区域
输入（`--chrom`/`--start`/`--end`，可选 `--ref`/`--alt`，或一个
或多个重复的 `--region CHR:START-END`）、接合性标志
（`--het-only`/`--hom-only`，默认两者）以及上面的注释过滤。
完整的逐标志表格见
[references/onekgpd_commands.md](references/onekgpd_commands.md)。

### 返回变异的命令

`select-*` 返回匹配变异；`count-*` 返回整数计数。

-   `count-variants` —— 统计某区域内的变异，跨整个队列。
-   `select-variants` —— 选择某区域内的变异，跨整个队列。使用 `--limit N`
    （硬上限，默认 200）**或** `--page-size N`（分页取回
    完整集）；二者互斥。达到上限时摘要会标记
    `truncated`。
-   `count-variants-in-samples` —— 同 `count-variants`，但限制为
    `--samples NAME1,NAME2,...`（必填）。
-   `select-variants-in-samples` —— 同 `select-variants`，但限制为
    `--samples NAME1,NAME2,...`（必填）。

每个返回的变异携带这 22 个键：`chr`、`start`、`end`、`ref`、
`alt`、`af`、`ac`、`an`、`hom_samples`、`het_samples`、`mis_samples`、
`hom_samples_fx`、`het_samples_fx`、`mis_samples_fx`、`hom_samples_mxy`、
`het_samples_mxy`、`mis_samples_mxy`、`gnomad_exomes_af`、`gnomad_genomes_af`、
`am_score`、`amino_acids`、`biallelic`。
ClinVar 意义与 VEP 后果仅为过滤标准，不会
返回。完整 schema：
[references/onekgpd_commands.md](references/onekgpd_commands.md)。

### 返回样本的命令

-   `count-samples` —— 统计某区域内携带匹配变异的个体数。
-   `select-samples` —— 列出携带匹配变异的个体名称。
    支持 `--skip N` 与 `--limit N`。仅返回名称；要查看某个体
    由哪些变异满足条件，将其名称送入
    `select-variants-in-samples`。

### 纯合参考命令

通过 `--chrom` + `--position` 指定单一位置（而非区域）。

-   `count-samples-hom-ref` —— 统计在该位置为 0/0 判定的个体数。
    计数使用哨兵值：`-1` = 该位置根本不存在变异；
    `0` = 存在变异但无个体为纯合参考；`>0` =
    纯合参考个体的数量。这些解读要求
    `result_incomplete=false`；否则 `variant_present` 为 `null`。无变异
    记录并不能证明全部 3,202 个个体都具有可判定的 0/0 基因型。
-   `select-samples-hom-ref` —— 列出在该位置为 0/0 判定的个体。

### 亲缘命令

-   `kinship --sample1 NAME --sample2 NAME` —— 两个具名
    个体之间的亲缘关系：程度（`TWINS_MONOZYGOTIC` / `FIRST_DEGREE` /
    `SECOND_DEGREE` / `THIRD_DEGREE` / `UNRELATED`）与 KING 亲缘
    系数（`phi_bwf`）。

### 数据集元数据命令

-   `dataset-info` —— 数据集总量：`samples_total`（3,202）、女/男构成、
    `variants_total`、`assembly`（GRCh38）以及队列细分。无需区域；
    亦可用作连通性检查。

## 样本与群体元数据（离线）

群体、性别、谱系与超群体问题由第二个
脚本 `scripts/onekgpd_meta.py` 从本技能内置的数据文件作答——**无
网络、无凭据、无坐标**。样本 ID 与变异命令使用的名称相同，
因此两层可以组合（例如按群体挑选队列，
再查询其变异）。运行 `uv run scripts/onekgpd_meta.py <command>`。

该队列有 5 个超群体（`AFR`、`AMR`、`EAS`、`EUR`、`SAS`）与 26
个群体。群体/超群体值按短代码或全名**不区分大小写**匹配；
**样本 ID 区分大小写**。

-   `sample-metadata --samples NA19240,HG00096` —— 给定样本的家族、性别、父母、
    子女、群体、超群体与 phase3 状态。
-   `list-populations` —— 全部 26 个群体及其超群体与样本数
    （用于发现有效值）。
-   `list-superpopulations` —— 5 个超群体及其样本数与
    构成群体。
-   `population-stats --populations YRI [--populations CHS …]` —— 逐群体性别
    构成、phase3 计数与 trio 成员关系。对多个值重复 `--populations`（全名含逗号，因此不能以逗号分隔）。
-   `superpopulation-summary --superpopulations EAS [--superpopulations EUR …]` ——
    逐超群体总量及逐群体细分。
-   `select-samples-by-population --population YRI` 和/或 `--superpopulation AFR`，
    可选 `--skip`/`--limit`（默认 0 / 50，最大 3202）——某个
    群体和/或超群体的样本 ID；两者均给出时取交集。将名称送入
    `select-variants-in-samples` 以查看其变异。

完整的参数表与 JSON 输出 schema 见
[references/onekgpd_commands.md](references/onekgpd_commands.md)。

## 典型工作流

### 先找哪些个体，再找它们携带哪些变异

以下是说明性模板；请替换所有尖括号占位符。

```bash
# Step 1: resolve gene -> verified GRCh38 region (authoritative source).
# Step 2: count individuals carrying a qualifying variant in the region.
uv run scripts/onekgpd_api.py count-samples \
  --chrom <chr> --start <start> --end <end> \
  --consequence MISSENSE_VARIANT --alpha-missense-class AM_LIKELY_PATHOGENIC \
  --output /tmp/n.json
# Step 3: list those individuals.
uv run scripts/onekgpd_api.py select-samples \
  --chrom <chr> --start <start> --end <end> \
  --consequence MISSENSE_VARIANT --alpha-missense-class AM_LIKELY_PATHOGENIC \
  --output /tmp/who.json
# Step 4: count variants for those individuals before selecting.
uv run scripts/onekgpd_api.py count-variants-in-samples \
  --chrom <chr> --start <start> --end <end> \
  --samples <name1,name2,...> \
  --consequence MISSENSE_VARIANT --alpha-missense-class AM_LIKELY_PATHOGENIC \
  --output /tmp/variant_count.json
uv run scripts/onekgpd_api.py select-variants-in-samples \
  --chrom <chr> --start <start> --end <end> \
  --samples <name1,name2,...> \
  --consequence MISSENSE_VARIANT --alpha-missense-class AM_LIKELY_PATHOGENIC \
  --output /tmp/variants.json
```

### 感兴趣位置上的纯合参考携带者

说明性模板；用已核实的坐标替换占位符。

```bash
# After identifying a position of interest (verified coordinate):
uv run scripts/onekgpd_api.py count-samples-hom-ref \
  --chrom <chr> --position <pos> --output /tmp/homref_n.json
uv run scripts/onekgpd_api.py select-samples-hom-ref \
  --chrom <chr> --position <pos> --output /tmp/homref.json
```

## 常见错误

-   **错误：** 用未核实的坐标查询。
    **修正：** 始终先对权威来源将基因/特征解析为
    GRCh38。
    错位的区域会在不报错的情况下返回非预期位置的结果。
-   **错误：** 在其计数命令之前调用选择命令。
    **修正：** 先计数；选择结果集可能很大。
-   **错误：** 假设 GRCh37 坐标可用。
    **修正：** 数据集仅限 GRCh38。

## 参考

-   [references/onekgpd_commands.md](references/onekgpd_commands.md) —— 完整的
    逐命令参数表与返回变异的输出 schema。
-   [references/annotation_vocabularies.md](references/annotation_vocabularies.md)
    —— CSV 过滤标志接受的控制词表术语
    （后果、影响、生物类型、特征类型、ClinVar 意义、
    AlphaMissense 类别、变异类别）。
-   当前 API 契约与实时检查范围：
    [命令参考](references/onekgpd_commands.md#verified-api-contract)。
-   1000 Genomes Project / IGSR：https://www.internationalgenome.org/
-   1000 Genomes Project 数据集在线：https://dnaerys.org/online/
