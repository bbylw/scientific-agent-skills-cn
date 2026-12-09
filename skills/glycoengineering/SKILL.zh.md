---
name: glycoengineering
description: 通过扫描经典 N-糖基化序列子、描述富含 S/T 的区域、核查经整理的聚糖证据，并准备 NetNGlyc、NetOGlyc 与 GlycoSHIELD 工作流，对蛋白质糖基化进行分析与改造。适用于糖蛋白工程、抗体 Fc 糖基化、聚糖屏蔽以及位点特异性糖蛋白质组学解读。
license: Unknown
compatibility: 本地序列辅助函数需要 Python 3.10+。GlyTouCan 公开查询需要 requests 与网络访问。DTU 预测器通过浏览器使用；可选的 GlycoSHIELD 需要单独从源码安装、聚糖库以及用于 SASA 分析的 GROMACS。
metadata:
  version: "1.4"
  skill-author: Kuan-lin Huang
  last-reviewed: "2026-10-01"
---

# 糖基工程

## 适用场景

适用于经典 N-糖基化候选位点分析、O-GalNAc 候选位点初筛、抗体糖型比较或结构性聚糖屏蔽。应将四类结果严格区分：序列基序、预测、有实验支持的占据情况，以及聚糖结构/组成。任何一类都无法单独确立其余各类。

本工作流聚焦真核生物分泌途径的 N-糖基化与黏蛋白型 O-GalNAc。O-GlcNAc、O-甘露糖、O-岩藻糖及其他 O-连接修饰需要相应的证据与预测器；S/T 富集并不能识别修饰类型。

## 工作流

1. 记录蛋白质登录号、异构体/版本、精确序列、表达宿主、信号肽/跨膜拓扑以及构建体边界。保留从提交序列坐标到成熟蛋白、PDB 链/残基标识符以及相关抗体编号的映射。
2. 扫描 X 不为 Pro 的经典 N-X-[S/T] 候选。保留重叠候选：`NNST` 具有起始于 1 和 2 的候选。缺失经典基序并不能排除非典型 N-糖基化；存在基序也不能确立占据。
3. 结合拓扑与经整理的证据，优先考虑分泌型/腔内/胞外区域。胞质区域中仅基于序列的结果不能作为分泌途径糖基化的证据。
4. 对于 O-GalNAc，仅将 S/T 密度用作描述性特征，随后考察合适的预测器以及细胞/转移酶背景。**不要排除 SP/TP 基序**：相邻的 Pro 可能是有利的，取决于 GalNAc 转移酶与具体背景。参见 [GalNAc-T 底物研究](https://doi.org/10.1093/glycob/cwu089)。
5. 提出明确编号的突变，列出每一个改变的残基，并对完整产物重新扫描，以发现丢失或新增的重叠基序。应独立于糖基化评估结构与表达效应。
6. 以实验方式验证占据情况与糖型，并提供定位证据、聚糖组成/结构置信度以及工程目标所需的生物学检测。对于生物类似药比较，应在比较聚糖百分比之前匹配样品处理、分析覆盖度与定量方法。

## 本地序列分析

标准库辅助脚本 [scripts/glycoengineering_tools.py](scripts/glycoengineering_tools.py) 取代了四处复制的代码片段。导入时请将本技能的 `scripts/` 目录加入 `PYTHONPATH`，或在该目录下运行 Python。它接受原始的经典 20 种氨基酸序列，规范化空白与大小写，并拒绝 FASTA 头、空位、未知残基与空输入。应先解析 FASTA 记录；不要删除未知残基，因为那会改变坐标。坐标基于规范化后的提交序列，从 1 起算。

```python
from glycoengineering_tools import (
    normalize_sequence, find_n_glycosylation_sequons,
    eliminate_glycosite, add_glycosite, find_st_rich_sites,
)

sequence = normalize_sequence("NNST")
sites = find_n_glycosylation_sequons(sequence)
assert [site["position"] for site in sites] == [1, 2]

mutant = eliminate_glycosite(sequence, 1, "Q")
assert mutant == "QNST"  # the overlapping sequon at position 2 remains
assert [site["position"] for site in find_n_glycosylation_sequons(mutant)] == [2]

# Three intended changes: A1N, P2A, A3T. P->A must be explicit.
parent = "APA"
product = add_glycosite(parent, 1, "T", allow_proline_substitution=True)
changes = [(i, before, after) for i, (before, after) in
           enumerate(zip(parent, product), 1) if before != after]
assert product == "NAT" and len(changes) == 3

# Density is a fraction of residues, not an O-glycosylation probability.
o_candidates = find_st_rich_sites("STPST", window=7, min_st_fraction=0.4)
assert [site["position"] for site in o_candidates] == [1, 2, 4, 5]
```

`eliminate_glycosite` 要求完整的经典序列子，且单残基替换不为 N。`add_glycosite` 最多可改变三个残基；它保留 +2 位已有的 S/T。两个函数都不预测突变体的折叠、聚糖占据、功能或耐受性。即使没有聚糖效应，N 到 Q 的替换也可能改变蛋白质行为。

S/T 密度窗口必须为正奇数。末端窗口会缩短，其分母为实际窗口长度。密集区域有助于初筛类黏蛋白序列；孤立的真实 O-GalNAc 位点可能被漏检。

批量分析时，请保留标识符与规范化序列长度：

```python
sequences = {"overlap": "NNST", "control": "APAA", "mucin_like": "STPST"}
rows = []
for name, raw_sequence in sequences.items():
    seq = normalize_sequence(raw_sequence)
    positions = [site["position"] for site in find_n_glycosylation_sequons(seq)]
    rows.append({"protein": name, "length": len(seq),
                 "n_sequon_positions": positions,
                 "n_sequons_per_100_residues": 100 * len(positions) / len(seq),
                 "st_rich_positions": [site["position"] for site in find_st_rich_sites(seq)]})
```

## 预测服务

请使用官方表单，它们接受 FASTA 并返回网页结果；本技能不提供稳定的提交 API 或作业轮询端点。保存 CGI URL 并不等于已提交作业。请将输出、输入与服务版本一并保存。

| 服务 | 当前文档所述范围与解读 |
| --- | --- |
| [NetNGlyc 1.0](https://services.healthtech.dtu.dk/services/NetNGlyc-1.0/) | 人 N-糖基化；报告网络势值与评审团一致性。默认阈值 0.5；并非经校准的占据概率。上限为 2,000 条序列/总计 200,000 个残基/每条序列 4,000 个残基。会运行 SignalP，但不检查胞外拓扑。服务器可能对 N-P-S/T 打分；除非有独立证据支持复核，否则应将其排除在经典候选集之外。 |
| [NetOGlyc 4.0](https://services.healthtech.dtu.dk/services/NetOGlyc-4.0/) | 哺乳动物黏蛋白型 O-GalNAc；输出 GFF2 置信度分数，分数**大于** 0.5 判为阳性。上限为 50 条序列/总计 200,000 个残基/每条序列 4,000 个残基。优先使用包含信号肽的全长序列；孤立位点两侧各需 15 个残基的侧翼上下文。阳性结果支持区域可能性，并不保证位点占据，也不能保证超出该模型 O-GalNAc 范围的聚糖类型。 |

已审阅服务文档与示例输出；本次更新期间未提交新的预测作业。

## 使用 GlycoSHIELD 进行结构屏蔽

[GlycoSHIELD](https://gitlab.mpcdf.mpg.de/dioscuri-biophysics/glycoshield-md/) 将预先模拟的聚糖构象移植到蛋白质结构上，并过滤空间冲突。它不预测哪些序列子被占据，也不为每次查询运行新的分子动力学。参见 [Tsai 等，2024](https://doi.org/10.1016/j.cell.2024.01.034)。

固定版本的源码、安装、直接 Python API、输入映射与 SASA 分析参见 [references/glycoshield.md](references/glycoshield.md)。**所审阅的上游 CLI 会静默忽略若干已解析的选项，包括 `--mode`、`--threshold` 与 `--dryrun`；请使用文档所述直接调用 API 的替代方法。**输出包括逐位点的 PDB/XTC 系综，以及编码于 PDB B-factor 列中的屏蔽值；这些数值并非晶体学温度因子。

## 数据库证据与聚糖表示法

GlyTouCan SPARQL 实时查询、GlyConnect 访问限制、经整理的资源与表示法参见 [references/glycan_databases.md](references/glycan_databases.md)。请查询精确登录号，并保留数据集/来源日期、物种、组织/细胞背景与支持性文献。记录缺失或服务报错不能证明某蛋白质未糖基化。

诸如 `Hex:5 HexNAc:4 dHex:1` 的单糖组成无法解析连接方式、分支位置，也无法区分 GlcNAc 与 GalNAc。不含连接信息的示意图只是示意，并非 IUPAC 缩合表示法。在可能时应使用实际序列（WURCS/GlycoCT/IUPAC，并保留其不确定性）与登录号。核心岩藻糖连接于 N-聚糖最内侧的 GlcNAc，而非核心甘露糖。

## 抗体工程决策

Fc 突变应以明确方案编号（常用 EU），再映射到实际构建体。EU 编号的 N297 并非分离 Fc 的 FASTA 中的第 297 位残基。Fc 聚糖与任何 Fab 聚糖在分析上必须区分。

| 目标 | 候选策略 | 必需解读 |
| --- | --- | --- |
| 增强 FcγRIIIa 结合/ADCC | 在保留聚糖的前提下降低 Fc 核心岩藻糖化 | 效应大小取决于抗体、受体与检测；不要假定存在普遍性的倍数提升。[结构证据](https://pubmed.ncbi.nlm.nih.gov/22023369/)。 |
| 去除经典 Fc N-糖基化 | N297Q/A/D，或以 T299A 破坏 +2 位残基 | 属序列子破坏；并不保证结构或效应功能在其他方面保持不变。须验证实际产物。 |
| 改变血清持久性 | 以相关蛋白表征糖型特异性清除 | IgG 高甘露糖型的清除可能加快；唾液酸化并非通用的 IgG 半衰期方案。[人体 PK 研究](https://pubmed.ncbi.nlm.nih.gov/21421994/)。 |
| 研究抗炎性 Fc 活性 | 比较明确的唾液酸化糖型 | 连接方式、制备方法与生物学模型均很重要。特定模型中的阳性结果不能确立通用的 IVIG 机制。[明确 Fc 研究](https://pubmed.ncbi.nlm.nih.gov/18420934/)。 |
| 减少非人聚糖表位 | 测定 α-Gal 与 Neu5Gc，并选择相容的生产条件 | 仅靠序列编辑无法控制宿主的聚糖加工。 |
| 研究表位可及性 | 引入或移除已定位的表面序列子 | 确认占据、折叠、结合与抗原性；屏蔽计算只是几何假设。 |

诸如 S298A/E333A/K334A 或含 F243L 的组合等 Fc 序列变体，可能同时改变受体相互作用与宿主依赖的聚糖加工。不要将单独的 F243L 标记为确定性的去岩藻糖化开关。参见 [2026 年 Fc 变体聚糖研究](https://pubmed.ncbi.nlm.nih.gov/41873859/)。

## 实验解读与验证边界

糖肽搜索可支持肽段身份、组成，有时还可支持位点定位，但无法解析完整聚糖结构。应审阅定位碎片、竞争性归属、搜索空间选择与错误控制。在 [Byonic](https://support.proteinmetrics.com/hc/en-us/articles/18139992247060-Byonic-O-Linked-Glycopeptide-Analysis) 中，组成并不决定拓扑；即使已鉴定出糖肽，O-糖基化位点的歧义仍可能存在。已检出糖型之间的相对信号并不自动等于绝对位点占据；占据需要合适的修饰与未修饰分母，并考虑分析响应因素。

本地序列行为已由合成测试覆盖。公开登录号查询已执行；API 错误处理为模拟。GlycoSHIELD 的源码/参数处理已检查，但完整的构象移植、GROMACS SASA、DTU 作业、商业质谱软件与生物学性能均未执行。支持性文献记录了服务/源码审阅日期与尚未解决的访问缺口。
