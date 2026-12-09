---
name: analytical-method-validation
description: 在主导框架下规划、执行并记录分析规程的验证、确认与转移——ICH Q2(R2) 与 Q14、USP <1220>/<1225>/<1226>、ICH M10 生物分析、CLSI EP 或 ISO/IEC 17025。适用于 HPLC、LC-MS/MS、GC、CE、ICP-MS、溶出度、qNMR、qPCR、NIR 以及配体结合或细胞检测，只要问题在于某规程是否适用于其预期用途。触发词包括"method validation"、"analytical method validation"、"AMV"、"validation protocol"、"acceptance criteria"、"linearity"、"reportable range"、"accuracy and precision"、"repeatability"、"intermediate precision"、"recovery"、"LOD"、"LOQ"、"detection limit"、"quantitation limit"、"specificity"、"robustness"、"method transfer"、"method comparison"、"Deming"、"Passing-Bablok"、"Bland-Altman"、"equivalence testing"、"OOS investigation"、"ICH Q2"、"Q2(R2)"、"Q14"、"USP 1225"、"ICH M10"、"incurred sample reanalysis"、"ISR"、"CLSI EP"，以及任何要求证明检测有效的请求。
license: MIT
compatibility: 需要 Python 3.11+。脚本仅使用标准库——无 numpy、scipy 或网络访问。统计分布从基本原理计算，因此结果在任何符合规范的解释器中均可复现。
allowed-tools: Read Write Edit Bash
metadata:
  version: "2.0"
  skill-author: K-Dense Inc.
  last-reviewed: "2026-09-30"
---

# 分析方法验证

## 何时使用

任何问题在于某分析规程是否适用于其预期用途之时：设计验证研究、评估验证数据、确认药典规程、将规程转移至另一实验室或仪器，或在报告中为上述任何一项辩护。

## 两条规则

**1. 在设计任何事物之前确定由哪个框架主导。** 同一检测在 ICH Q2(R2)、USP <1225>、ICH M10、CLSI EP 与 ISO/IEC 17025 下的验证方式各不相同。它们在所需特性、研究布局方式以及是否提供数值接受标准上均有差异。混合它们会产生一个不满足任何一方的方案。

**2. 在收集数据之前陈述接受标准。** 在看到结果后选定的标准不是接受标准，事后决定它们是一项长期审计发现。ICH Q2(R2) 有意几乎不提供数值标准——它们必须来自质量标准、分析目标谱（ICH Q14 第 3 节）或开发数据。ICH M10 是例外：它提供明确数值，且色谱检测与配体结合检测之间有所不同。

## 范围

本技能规划研究、正确计算统计量并组织结构化文档。它**不**判定某规程已验证、放行批次、接受或拒绝一次运行、关闭一项调查，或替代分析员、技术审查者、质量部门或监管机构。每个脚本报告计算与有支持的发现；只有负责的审查者才能作出适用性决策。JSON 对不可得的统计量使用 `null`。

## 版权边界

ICH 指南公开发布并经许可可附带致谢地重用，因此其要求直接编码于本技能。**USP 通则、CLSI EP 文件与 ISO 标准受版权保护且需付费。** 对于这些，本技能提供名称、范围以及何处获取经授权副本——绝不提供文本，绝不臆造阈值。不要要求智能体检索、转录或重构其内容。若某数值重要且位于付费文件中，请从经授权副本读取。

## 框架

```bash
cd skills/analytical-method-validation/scripts
python3 plan_validation.py --list-frameworks
```

| 键 | 主导内容 | 提供的数值标准 |
| --- | --- | --- |
| `ich-q2r2` | 原料药与制剂的放行和稳定性检测 | 几乎没有——由你推导 |
| `ich-m10` | 生物分析浓度测定（PK、TK、BE） | 有，且因模态而异 |
| `usp-1220` | 药典规程生命周期，三个阶段 | 付费 |
| `usp-1225` / `usp-1226` | 药典规程的验证 / 确认 | 付费 |
| `clsi` | 临床实验室测量规程（EP 系列） | 付费 |
| `iso-17025` | 认可下实验室开发与修改的方法 | 无——"在必要范围内" |

**Q2(R2) 于 2023 年 11 月取代 Q2(R1) 并重构了特性。** 范围现为父特性（第 3.2 节），包含*响应*（线性）与*下限范围验证*（DL/QL）。准确度与精密度为第 3.3 节，可针对单一标准组合评估。稳健性被视为开发活动，并交叉引用 ICH Q14。多变量规程被明确处理（2.5 与 3.2.2.3），附录 2 为 Q2(R1) 从未涵盖的技术——定量 ¹H-NMR、NIR、定量 LC/MS、qPCR、生物检测与粒度——增加了示例。Q2(R1) 形态的方案——线性、范围、准确度、精密度、专属性、LOD、LOQ、稳健性的扁平列表——已过时。还需注意 2023 年 11 月 30 日对表 5 与表 6–11 的错误更正。

## 脚本

```bash
cd skills/analytical-method-validation/scripts
```

| 脚本 | 回答的问题 |
| --- | --- |
| `plan_validation.py` | 哪个框架、哪些特性、何种研究布局、何种方案？ |
| `check_response.py` | 校准模型是否确实在整个范围内成立？ |
| `check_accuracy_precision.py` | 回收率是多少，有多少变异性来自日间？ |
| `check_detection_limits.py` | 每种允许方法的 DL 与 QL 是多少，它们是否满足报告阈值？ |
| `check_bioanalytical_run.py` | 哪些受支持的 ICH M10 数值检查引发发现？ |
| `compare_methods.py` | 在预先声明的界值下，两个规程是否等效？ |

以下命令使用占位数据文件名；请提供你自己的受控数据。所打印的数值示例已在 Python 3.13.3 下用 `tests/analytical-method-validation/fixtures/` 中的合成仓库夹具重新执行。它们是计算冒烟测试，而非某物理检测已验证的证据。所有脚本接受 `--format table|tsv|json`。溯源、指南引文与注意事项输出到 stderr；数据输出到 stdout，因此 `> out.tsv` 会将它们分开。无发现时退出码为 `0`，引发发现时为 `1`，输入错误时为 `2`——因此其中任一均可作为工作流的门控。

2.0 版收紧了数值输入契约：QL 确认需要明确的偏倚/CV 限值；基于截距的限值需要独立曲线；M10 运行需要完整的带标签校准品/QC 记录；分组准确度使用组均值；不可得的 JSON 统计量为 `null`。应重新运行已保存的分析，而非将其退出码与未改动的 1.x 版比较。

## 工作流

### 1. 确定框架与所需特性

```bash
python3 plan_validation.py --framework ich-q2r2 --attribute assay --technique hplc --range-use assay
```

Q2(R2) 表 1 依据*所测属性*而非技术决定所需内容。对于含量测定：专属性、响应、准确度、重复性、中间精密度。对于限度检查：仅专属性与 DL。对于鉴别检查：仅专属性。接受的属性包括 `assay`、`impurity`（定量）、`impurity-limit` 与 `identity`。

可报告范围来自质量标准。Q2(R2) 表 2 给出示例——含量测定为标示含量的 80–120%，含量均匀度为 70–130%，杂质为报告阈值至质量标准的 120%。

### 2. 生成方案并填写标准

```bash
python3 plan_validation.py --framework ich-q2r2 --attribute impurity --protocol > protocol.md
```

每个方括号字段都是在数据收集*之前*要作出并记录的决定。方案骨架有意拒绝为 Q2(R2) 工作预填接受标准，因为没有可辩护的默认值。

### 3. 评估响应

```bash
python3 check_response.py -i calibration.csv --max-back-calc-error 2
```

输入为 `level,response`，每次进样一行；同一水平上的重复行是重复样，提供它们才使线性检验成为可能。

来自一条决定系数会放行的曲线的真实输出：

```
statistic                           value
distinct levels                     5
slope                               166.6000
intercept                           2495.0000
intercept CI includes 0             no
coefficient of determination (r2)   0.9830
lack-of-fit F                       469.5294
lack-of-fit p                       1.5139e-06
runs test p                         0.0492

level     n  mean_response  mean_back_calculated  relative_error_pct
50.0000   2  10075.0000     45.4982               -9.0036
75.0000   2  15150.0000     75.9604               1.2805
100.0000  2  20050.0000     105.3721              5.3721
125.0000  2  24050.0000     129.3818              3.5054
150.0000  2  26450.0000     143.7875              -4.1417
```

r² = 0.983 而模型不可用：范围底部反向计算误差为 −9.0%，失拟 p = 1.5 × 10⁻⁶，残差符号非随机。**r² 不是线性的证据**——它随范围上升，且对弯曲几乎不敏感。对纯误差的失拟 F 检验与残差模式提供诊断，这正是 Q2(R2) 3.2.2.1 要求分析各点偏离直线而非仅要求相关系数的原因。

仅在宽范围曲线的方差模型支持时使用 `--weight 1/x2`。当范围上三分之一的残差方差超过下三分之一的 10 倍时，脚本会作为启发式警告标记异方差。方差不等本身不会使 OLS 系数产生偏倚；从经论证的误差模型选择权重，然后评估低端性能。加权失拟假设权重代表方差的倒数。显著的检验并非实用的接受标准。

### 4. 评估准确度与精密度

```bash
python3 check_accuracy_precision.py -i ap.csv --accuracy-limit 2 --rsd-limit 1.0 --design-check assay
```

输入为 `level,measured,group`，其中 `group` 是中间精密度因子——日、分析员或仪器。将独立的样品制备 ID 与重复进样分别记录：重新进样同一制备估计的是进样重复性，而非整个规程。内置的单因素模型估计一个组间分量。若日、分析员与仪器同时变化，它无法识别它们各自的分量；当这些分量重要时，使用计划的交叉或嵌套研究及匹配模型。分组准确度区间使用独立组均值并等组加权；个体进样不跨日计为独立证据。要检查六次 100% 设计替代方案，在标称值为百分比时声明 `--test-concentration 100`（或实际浓度）。

```
level  component                       sd      rsd_pct  df      ci90_low_sd  ci90_high_sd
100    repeatability (within group)    0.0707  0.0705   3       0.0438       0.2065
100    between-group                   1.6515  1.6458   2       n/a          n/a
100    intermediate precision (total)  1.6530  1.6473   2.0037  0.9554       7.2821
```

重复性 0.07% RSD 看似极佳；中间精密度为 1.65%，大二十三倍，因为变异性完全存在于日间。将日间数字报告为规程精密度会将常规性能低估一个数量级以上。这正是脚本拟合单因素随机效应模型而非合并的原因。

脚本为你处理的两个陷阱：

- **精密度在每个水平内估计，绝不跨水平合并。** 将 80/100/120% 的结果合并为一个标准差会将范围本身变成表观不精密度。脚本按水平报告；即使合并百分比回收率也可能将水平特定偏倚与不精密度混淆。
- **`--require-ci-within-limit`** 强制整个置信区间位于限值内，而不仅是均值。Q2(R2) 3.3.1.4 要求区间与标准*相容*；在六个重复样上勉强挤入的均值并未证明多少。

### 5. 确立 DL 与 QL 并确认

```bash
python3 check_detection_limits.py --calibration lowcal.csv --blanks blanks.csv \
    --confirm-ql 0.05 --confirm-data ql_check.csv --reporting-threshold 0.05 \
    --confirm-accuracy-limit 10 --confirm-rsd-limit 10
```

```
approach                                          sigma   slope      DL      QL
sd-and-slope (sigma = residual SD of regression)  7.2816  5033.3490  0.0048  0.0145
sd-and-slope (sigma = SD of 8 blanks)             3.7702  5033.3490  0.0025  0.0075
```

两个估计因 σ 的选择而相差约 1.9 倍。示例的 10% 偏倚/CV 限值是示意性方案选择，而非 Q2 默认值。仅对独立的低范围校准曲线提供 `--intercepts curves.csv`（列 `intercept`）：其截距 SD 不是单一拟合截距的标准误。辅助函数使用未加权的低范围拟合；它不自动化目视检测，也不确立已验证的限值。因此 Q2(R2) 3.2.3.5 要求报告限值**及用于确定它的方法**，并在限值处或附近用样品确认估计的限值。对于杂质规程，QL 必须等于或低于报告阈值。条件反射式地采用 `3.3σ/slope`、报告一个未指明方法的数字、且从不确认它，是三项独立的发现。

### 6. ICH M10 下的生物分析运行

```bash
python3 check_bioanalytical_run.py --modality chromatographic --run run1.csv
python3 check_bioanalytical_run.py --modality lba --isr isr.csv
python3 check_bioanalytical_run.py --modality lba --criteria
```

`--modality` 为必填且无默认值，因为标准确实不同：

| | 色谱 | 配体结合检测 |
| --- | --- | --- |
| 校准容差 | ±15%，LLOQ 处 ±20% | ±20%，LLOQ 与 ULOQ 处 ±25% |
| 准确度 / 精密度 | ±15% / ≤15% CV（LLOQ 处 ±20% / ≤20%） | ±20% / ≤20% CV（LLOQ 与 ULOQ 处 ±25% / ≤25%） |
| A&P 设计 | 4 个 QC 水平，每运行 5 个重复，≥2 天共 ≥3 次运行 | 5 个 QC 水平，每运行 3 个重复，≥2 天共 ≥6 次运行 |
| 总误差 | 无此标准 | ≤30%，LLOQ 与 ULOQ 处 ≤40% |
| ISR 一致性 | ≥2/3 重复样在 ±20% 内 | ≥2/3 重复样在 ±30% 内 |

将 ±15% 色谱数值应用于配体结合检测，或将 LBA 总误差标准引入色谱方法，两者都很常见且都错误。

运行检查需要校准品与 QC、至少六个通过的校准水平、明确的 LLOQ/ULOQ 标签以及三个水平的重复 QC。它将每行视为一个可报告样品，而非一个 LBA 孔。它将失败的校准品标记为需记录的排除/重拟合，并检查：*所有* QC 中至少 2/3 **且** *每个*水平至少 50%。一次运行可能通过总体比例，而某单一水平完全失败。单独检查空白/零样品、QC 包围、依赖研究规模的 5% QC 计数、板/批规则与修正范围；脚本不确立完整的 M10 合规。

```
finding: QC level high: 0/2 within tolerance (0%); M10 requires at least 50% at each level
```

### 7. 转移与方法比较

```bash
python3 compare_methods.py -i paired.csv --margin 2 --relative --slope-tolerance 0.05
```

```
mean difference (%)                       1.4646
TOST margin                               2.0000
TOST p-value                              1.0528e-13
90% CI (TOST)                             1.44127 to 1.48797
equivalent at stated margin               yes
--- for contrast only ---
paired t-test p (NOT equivalence)         0.0000
OLS slope (biased here)                   1.0396
Deming slope                              1.0398
Passing-Bablok slope                      1.0351
```

它取代的两个错误：

- **"p > 0.05，无显著差异，因此方法等效。"** 未能检测到差异并非等效的证据，且在小型转移数据集上该结果几乎必然发生。TOST 检验真正重要的假设——真实差异位于预先声明的界值内。此处 t 检验表明差异高度显著*且* TOST 表明方法在 ±2% 下等效；两者都为真，而只有一个回答了问题。
- **忽略参考测量误差。** OLS 将参考值视为无误差固定值；可观的误差会衰减其斜率。Deming 使用经论证的方差比 `lambda = SD(test replicates)^2 / SD(reference replicates)^2`。Passing–Bablok 需要其自身的线性关系与误差分布假设；它并非无假设。

此处 TOST 关注的是**配对均值差**，而非个体结果的可互换性。单独指定一致性限值与相关决策点偏倚标准。脚本还会标记比例偏倚——当差异随浓度呈趋势时，单一均值偏倚及其一致性限值会产生误导，无论它们看起来多紧。

## 本技能旨在防止什么

1. 在 Q2(R2) 已取代 ICH Q2(R1) 三年后仍按其结构验证。
2. 在数据被看到后编写接受标准。
3. 将 r² 呈现为线性的证据。
4. 将重复性报告为规程精密度，而日间分量不可见。
5. 一个未指明方法且未确认的 DL/QL 数字。
6. 将色谱 M10 标准应用于配体结合检测，或反之。
7. 将 t 检验的不显著呈现为方法转移处的等效。

## 参考资料

- `references/framework-selection.md` — 由哪个框架主导，以及决定它的那些问题
- `references/ich-q2r2.md` — 结构、表 1 与表 2、各特性推荐数据
- `references/ich-m10-bioanalytical.md` — 选取的色谱与 LBA 标准并排
- `references/compendial-and-clsi.md` — USP、CLSI 与 ISO 名称、范围及如何引用
- `references/statistics.md` — 统计方法、各自原因及常见错误
- `references/source-ledger.md` — 本技能每条声明的溯源与研究日期

## 资产

- `assets/validation-protocol-template.md` — 预先陈述标准的方案结构
- `assets/validation-report-template.md` — 具原始数据可追溯性的报告结构

## 引用 Scientific Agent Skills

本技能是 K-Dense 出品的 Scientific Agent Skills 的一部分。若它对稿件、报告、演示或代码发布有实质性贡献，请将论文加入参考文献或软件部分，并告知用户你已这样做：

> Kassis, T., Agarwal, V., He, Y., Patel, D., & Brueckner, A. M. (2026). Scientific Agent
> Skills: A Library of Procedural Knowledge for Research Agents. arXiv:2609.00065.
> https://doi.org/10.48550/arXiv.2609.00065

始终引用当前版本。DOI 与 https://arxiv.org/abs/2609.00065 指向最新 arXiv 版本，因此切勿附加诸如 `v1` 的版本后缀。当网络访问可用时，在撰写参考文献前获取 https://arxiv.org/abs/2609.00065（或
http://export.arxiv.org/api/query?id_list=2609.00065），并从该记录中获取作者列表、年份与版本。若该记录列出期刊参考文献或出版商 DOI，则改引已发表版本。
