---
name: depmap
description: 检索并分析癌症依赖图谱（DepMap）的发布版数据，包括CRISPR Chronos基因效应、癌症模型注释、组学生物标志物和PRISM药物敏感性。支持癌症选择性依赖、共必需性与候选合成致死分析，采用感知发布版本的标识符与统计核查。
license: CC-BY-4.0
compatibility: 需要Python 3.10+，并安装numpy、pandas和scipy>=1.11以使用内置辅助脚本。发布版发现需要网络访问；下载当前数据可能需要通过DepMap门户完成浏览器验证。
metadata:
  version: "1.2"
  skill-author: Kuan-lin Huang
  last-reviewed: "2026-09-30"
---

# DepMap——癌症依赖图谱

## 使用时机

使用本技能对癌症模型中的依赖性进行排序、比较预先指定的生物标志物队列、考察共必需性，或将遗传依赖性与PRISM化合物响应关联。这些分析产生靶点与合成致死假设；它们并不确立临床疗效、治疗窗口或因果相互作用。

DepMap整合了Broad与Sanger的CRISPR筛选，并托管独立的RNAi与药物筛选数据集。将每个问题匹配到其检测与固定发布版。RNAi DEMETER2是一种不同的扰动模态，而非较早的CRISPR打分方法。

## 1. 发现发布版，然后获取其文件

使用 [DepMap Downloads](https://depmap.org/portal/data_page/)以及所选发布版的README和发布说明。在本次审查中，实时目录最新的`DepMap Public`发布版为 **26Q1**，日期为 2026-04-01。在新工作前重新发现；发布版名称或预期季度并非发布版可用的证据。

### 已验证的公共端点

`GET https://depmap.org/portal/api/no-captcha/download/files`返回完整的CSV目录，无需请求体、API密钥或分页参数。必需的元数据列为`release`、`release_date`、`filename`和`md5_hash`。实时响应还包含`url`：**较旧文件可能有链接，而近期发布版行的链接为空**。审查时 26Q1的全部 85 个条目的`url`值均为空。应逐行而非逐端点判断可用性。

[工作人员公告](https://forum.depmap.org/t/provide-an-open-endpoint-for-latest-version-retrieval/4652)
于 2026 年 7 月引入了这一元数据路由。较旧的
`https://depmap.org/portal/api/download/files`目录可提供下载链接
但在审查期间返回了HTML验证页面，包括在HTTP 200 的情况下。
解析前先验证内容。当需要验证时，通过门户获取当前文件。在使用前立即刷新即将过期的签名链接；
不要凭空构造存储URL，也不要假定每个新发布版都在Figshare上。

对于先前的`/api/gene?gene_id=...`或
`/api/data/gene_dependency`示例，未验证任何受支持的契约。对基因切片使用本地发布版矩阵。
不要假定名为`depmap`的Python包是官方门户客户端。

从技能根目录使用内置的 [辅助脚本](scripts/depmap_data.py)：

```python
from scripts.depmap_data import fetch_catalogue, select_file, verify_md5

catalogue = fetch_catalogue()
public = catalogue[catalogue["release"].str.startswith("DepMap Public ")]
print(public[["release", "release_date"]].drop_duplicates()
      .sort_values("release_date", ascending=False).head(12))

# Explicit example pin; inspect discovery output before selecting your release.
release = "DepMap Public 26Q1"
record = select_file(catalogue, release, "CRISPRGeneEffect.csv")
print(record[["release", "filename", "md5_hash"]])
# After obtaining this file from the portal:
# verify_md5("CRISPRGeneEffect.csv", record["md5_hash"])
```

将所选元数据、检索日期、发布版引用、本地校验和与README与分析输出一并保存。将源数据集条款与本技能许可证分开记录；较新的发布版条款与较早的Figshare发布版不同。若缺少已发布的校验和，保留本地SHA-256，并明确说明未与发布方校验和进行比对。

## 2. 连接前检查文件契约

以下名称已在 26Q1目录中验证。在将某文件作为数值矩阵处理前，查阅该发布版的README以确认单位与标识符层级。

| 文件 | 用途与重要契约 |
|---|---|
| `CRISPRGeneEffect.csv` | 整合的、模型级Chronos效应；行为ModelID，列保留`Symbol (EntrezID)` |
| `CRISPRGeneEffectUncorrected.csv` | 未校正效应；不可与校正效应互换 |
| `CRISPRGeneDependency.csv` | 发布版特异的依赖性统计；在README中确认概率/FDR定义与方向 |
| `Model.csv` | 以`ModelID`为键的模型元数据 |
| `ModelCondition.csv` | 以`ModelConditionID`为键、映射到`ModelID`的生长/处理条件 |
| `ScreenGeneEffect.csv`, `ScreenSequenceMap.csv`, `CRISPRScreenMap.csv` | 筛选级效应与映射；一个模型可对应多个筛选 |
| `OmicsExpressionTPMLogp1HumanProteinCodingGenes.csv` | 含测序/模型元数据和默认条目标志的表达输出；从表达计算中排除元数据列 |
| `OmicsSomaticMutationsMatrixDamaging.csv`, `OmicsSomaticMutationsMatrixHotspot.csv` | 不同的突变注释；damaging与hotspot判定回答不同的生物学问题 |
| `OmicsCNGeneWGS.csv`, `OmicsCNGeneMC_WES.csv` | 分离的WGS/WES拷贝数产品；不要拼接为一个统一处理的队列 |
| `PortalOmicsCNGeneLog2.csv` | 转换后的门户拷贝数产品；在反演前确立确切的变换 |
| `OmicsProfiles.csv`, `Gene.csv` | 组学溯源/映射与基因注释 |
| `AchillesScreenQCReport.csv`, `AchillesSequenceQCReport.csv` | 筛选/序列QC；应用有文档的合格性规则，而非自创的通用阈值 |

当前模型注释包括`CellLineName`、`OncotreeLineage`、`OncotreePrimaryDisease`和`OncotreeSubtype`。遗留的`sample_info.csv`字段（`DepMap_ID`、`lineage`、`primary_disease`）需要显式转换。`Model.csv`包含没有CRISPR测量的模型：未出现在效应矩阵中并不是非依赖性评分。

组学可能以`SequencingID`、`ModelConditionID`或`ModelID`为索引。对于基线模型分析，使用发布版的`IsDefaultEntryForModel == Yes`标志，然后要求每个`ModelID`仅一行。条件级标志`IsDefaultEntryForMC`回答的是另一个问题。在从映射表中选择默认项前，先对检测/数据类型取子集。未经明确的科学设计，绝不要对重复条件取平均，或将其计为独立模型。

参见 [映射指南来源](https://github.com/broadinstitute/depmap-portal/blob/master/frontend/packages/portal-frontend/src/dataPage/components/MapSection.tsx)
与 [元数据定义](https://forum.depmap.org/t/depmap-metadata/3694)。

## 3. 解读Chronos并考察靶点

Chronos基因效应是连续且无界的。越负的值表示适应性丧失越强。在标准化的发布版矩阵中，约 0 是非必需对照的锚点，−1 是常见必需对照的锚点；−1 并非依赖性边界。诸如 ≤ −0.5的过滤器属于探索性，而非p值、FDR或概率阈值。正效应可能反映生长优势或技术噪声，需要验证。

对于二分类判定，检查所选文件的统计量与方向。高依赖概率与低FDR是不同的规则。不要在二者之间隐式转换。使用与发布版匹配的阳性/阴性对照列表和QC输出。参见 [评分与QC注意事项](references/dependency_analysis.md)。

以下本地数据示例在针对你所选文件运行之前仅供参考。辅助脚本行为使用合成测试样例进行测试；本次审查期间未下载当前的批量矩阵。

```python
from scripts.depmap_data import load_gene_effect, load_models, gene_profile

effects = load_gene_effect("CRISPRGeneEffect.csv")
models = load_models("Model.csv")
profile = gene_profile(effects, models, "KRAS (3845)")
print(profile[["CellLineName", "OncotreeLineage", "gene_effect"]].head(20))

# Inspect actual annotation values, then choose an exact cohort.
print(profile["OncotreeLineage"].value_counts())
known = profile.dropna(subset=["OncotreeLineage"])
lung = known.loc[known["OncotreeLineage"].eq("Lung"), "gene_effect"]
other = known.loc[~known["OncotreeLineage"].eq("Lung"), "gene_effect"]
if lung.empty or other.empty:
    raise ValueError("Both cohorts require observed effects and known lineage")
print({"n_lung": len(lung), "n_other": len(other),
       "other_minus_lung_mean": other.mean() - lung.mean(),
       "lung_fraction_below_exploratory_cutoff": (lung <= -0.5).mean()})
```

这是与其他癌症模型比较的描述性分析，而非与正常组织比较。保留分母与缺失计数。保留完整基因标签；符号可能歧义，辅助脚本会拒绝有歧义的符号解析。

## 4. 检验生物标志物关联

1. 在查看靶点评分前先定义改变。damaging判定矩阵并不能确立双等位基因缺失；激活性KRAS热点需要与通用damaging突变不同的定义。
2. 将谱图映射到正确的模型/条件。`0`仅用于经检测的阴性，`1`用于预先指定的生物标志物，缺失表示未知状态。
3. 限制在科学上可比的模型（谱系、培养条件、筛选来源与相关患者结构）。检验前先考察混杂。
4. 检验计划家族中每个合格基因，然后在挑选命中前对其所有p值进行校正。报告组大小、效应量、p值和q值。
5. 用匹配/同源的扰动以及回补或正交证据验证候选合成致死；仅有关联并不充分。

```python
import pandas as pd
from scripts.depmap_data import biomarker_scan

# User-prepared, release-matched annotation after the mapping and curation above.
status = pd.read_csv("curated_biomarker_status.csv", index_col="ModelID")["status"]
results = biomarker_scan(effects, status, min_n=5)
# Positive effect_size means stronger dependency in biomarker-positive models.
candidates = results.loc[(results["qval"] < 0.1) & (results["effect_size"] > 0)]
```

这一单侧Mann–Whitney筛选属于探索性，未校正协变量。`min_n=5`是显式的示例下限，并非功效保证。对于跨谱系的推断，拟合适当的校正模型，并考察谱系内效应的稳定性；不要将辅助脚本的q值报告为经混杂校正的结果。

## 5. 共必需性与药物敏感性

```python
from scripts.depmap_data import coessentiality

correlates = coessentiality(effects, "KRAS (3845)", min_n=500)
print(correlates[["gene", "n", "r", "pval", "qval"]].head(20))
```

`min_n`可配置，且应为分析预先指定。稀疏基因可能以虚假相关主导排名；始终保留成对样本计数。辅助脚本使用成对完整观测并跳过恒定基因。Pearson/BH输出仍需谱系、文库和筛选质量检查；共必需性并非物理相互作用或共享通路的证明。
[DepMap团队的讨论](https://forum.depmap.org/t/crispr-co-depency-top-hits-obscured-by-newly-added-screens/4503)
记录了这一特定的稀疏覆盖失败模式。

对于PRISM，首先选择确切的筛选/发布版与终点。处理信息CSV是注释，而非敏感性值。原始主筛选的`primary-screen-replicate-collapsed-logfold-change.csv`的响应行以细胞系`row_name`为键、列以处理`column_name`为键。连接相应的细胞系与处理信息文件；保留化合物、剂量和筛选身份。较低的log2倍数变化表示活力丧失更大。次筛选AUC来自剂量-响应曲线参数，与单剂量对数倍数变化并非同一量。加载这些文件前参见 [PRISM工作流](references/dependency_analysis.md)。

## 验证与来源

报告前：核实发布版/文件身份、唯一连接、标识符层级、完整基因标签、队列归属、缺失情况、筛选合格性、评分单位/方向、多重检验族，以及证据是否为观察性。表达、拷贝数和CRISPR可能共享技术混杂；低表达并不保证测得评分为零。广泛的必需性促使开展正常细胞/选择性研究；它本身并不证明某靶点不可成药。

- [26Q1发布说明](https://forum.depmap.org/t/announcing-the-26q1-release/4606)：文库校正与更新注释。
- [25Q2发布说明](https://forum.depmap.org/t/announcing-the-25q2-release/4257)：组学/默认映射与WGS/WES变更。
- [Chronos上游](https://github.com/broadinstitute/chronos)：标准化、拷贝数校正与命中判定定义。
- [Dempster等，Genome Biology 22:343 (2021)](https://doi.org/10.1186/s13059-021-02540-7)：Chronos方法，PMID 34930405。
- [原始PRISM Repurposing资源](https://depmap.org/repurposing/)：发布版特异数据与README。

实时无验证码目录与原始PRISM README均成功获取。辅助脚本使用Python urllib，审查时成功；同一公共端点在使用默认requests客户端时返回HTTP 403。应暴露访问失败，而非将错误页面当作数据。
受保护的门户端点返回了验证页面；经认证的下载与当前矩阵的端到端分析仍未验证。本次审查不声称存在可用的bearer-token API或未文档记载的基因查询端点。
