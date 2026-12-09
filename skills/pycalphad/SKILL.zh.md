---
name: pycalphad
description: 使用 pycalphad 从热力学 TDB 数据库计算有限温度 CALPHAD 平衡、相分数与相组成。适用于合金相稳定性、平衡温度扫描、结线、杠杆定律检验，或具有显式组元与摩尔分数条件的可复现相分数计算。
license: MIT
compatibility: 需要 Python 3.12+、pycalphad 0.11.2 与 NumPy。安装需要网络访问；计算在本地运行，无需凭据。真实材料预测需要合适的授权热力学数据库。
metadata:
  version: "1.1"
  skill-author: K-Dense Inc.
  tested-package-version: "0.11.2"
  last-reviewed: "2026-10-01"
---

# pycalphad：TDB 平衡计算

## 使用场景

用于在固定总体元素摩尔组成、指定压力与一系列有限温度下求平衡相分数与组成。随附辅助脚本执行真实的 pycalphad 平衡、检查质量平衡、以更高采样密度重复计算，并分别导出每个稳定组成集。

平衡受所选数据库、组元、相与条件约束。它不预测析出速率、残留的亚稳微观组织，或数据库中缺失相的性质。数值检查成功并不能确立数据库的实验准确度。

## 工作流

1. 确定 TDB 的来源、许可、评估/发表出处、有效温度/压力与成分范围，以及所需元素。对真实合金使用用户的数据库。随附的 [assets/ideal-cu-ni.tdb](assets/ideal-cu-ni.tdb) 是一个原创的假设性教学模型，**并非经过评估的 Cu-Ni 数据库**。
2. 检查数据库中的元素与相。审慎选择相关相；记录排除项，因为它们可能把计算变为亚稳的受约束结果。在亚点阵模型要求处纳入 `VA`。空位不是独立的总体摩尔分数。在 TDB 中保留耦合的有序/无序定义，但当有序模型已包含无序贡献时，不要将两个配对同时选为独立候选；该辅助脚本会拒绝此类被过滤的候选列表。
3. 复制 [assets/equilibrium.json](assets/equilibrium.json)。恰好指定 N-1 个元素摩尔分数与一个因变量非空位元素。因变量分数为 `1 - sum(independent fractions)`；分数不会被静默归一化。设置 K 与 Pa。在使用此辅助脚本前，先换算重量百分比或质量分数。
4. 若已知，据其评估声明数据库温度区间，否则将 `database_temperature_range_k` 设为 null。这是用户提供的证据，而非从每个 TDB 函数自动推断出的范围。超出已声明区间的请求将失败。另行检查压力与成分有效性。
5. 运行计算。检查吉布斯能是否有限、相分数之和是否为 1、重建的总体组成，以及在 `pdens`（相组成采样密度）加倍时的稳定性。在相变附近，进一步细化温度与采样密度。
6. 交付相分数及其**摩尔**基准、相组成、数据库哈希、条件、被排除的相，以及任何数值或评估局限。

阅读 [references/model-and-validation.md](references/model-and-validation.md)，了解解析示例、基准换算、原生 Model/Workspace/property/plot 约定、混溶间隙处理与收敛极限。

## 运行经测试的示例

从集合根目录运行：

```bash
uv run --no-project --python 3.12 --with pycalphad==0.11.2 --with numpy==2.5.3 \
  python skills/pycalphad/scripts/equilibrate.py \
  skills/pycalphad/assets/ideal-cu-ni.tdb \
  skills/pycalphad/assets/equilibrium.json equilibrium-result
```

已在 Python 3.12、pycalphad 0.11.2 与 NumPy 2.5.3 上测试。使用新的输出目录。所有热力学计算均在本地进行；该脚本不上传 TDB。

对于所提供的假设模型，在 X(Ni)=0.5 与 101325 Pa 下：

| 温度 | 平衡结果 |
| --- | --- |
| 900 K | 仅 FCC_A1 |
| 1100 K | 0.5 FCC_A1 + 0.5 LIQUID；X(Ni) 分别约为 0.527307 与 0.472693 |
| 1300 K | 仅 LIQUID |

该测试组验证解析公切线组成、一个非中心杠杆定律案例、吉布斯能、质量平衡、两个单相极限，以及实际的同相混溶间隙顶点。这些验证的是计算工作流，而非真实 Cu-Ni 冶金学。

## 输出与验收

- `report.json`：设置与版本、TDB/设置的 SHA-256、被排除的数据库相、请求的、求解器施加的与重建的总体组成、逐温度的基线/细化结果，以及各项检查。实验有效性不由此辅助脚本评估。
- `phase-equilibria.csv`：每个温度、每次采样运行下每个稳定顶点一行，包含相名、摩尔相分数与元素摩尔分数。其吉布斯能列是**全体系摩尔吉布斯能**，对每个顶点重复；它不是单个相的能量。

未使用的 pycalphad 顶点名称为空且值为 NaN；这些将被省略。具有无效值的命名顶点会导致失败。相同相名的多个顶点会被保留，因为混溶间隙可能包含同一相的两个组成集。顶点索引不会在跨温度时连续追踪同一物理相。

在稳定的 0.11.2 中，pycalphad 将独立摩尔分数裁剪到 `[1e-10, 1-1e-10]`。每个结果记录 `solver_bulk_mole_fractions`，并在 `composition_condition_adjustment_absolute_error` 中记录相对请求总体组成的最大绝对差。质量平衡检查仍与**请求的**组成比较；因此更严格的容差可能在端点处失败。不得从被裁剪的多组元计算声称精确的纯组元或超痕量结果。

`all_checks_passed` 要求每次运行的相和与总体组成残差在 `mass_balance_tolerance` 内、相总量在 `phase_fraction_tolerance` 内稳定，以及当 `pdens` 加倍时体系吉布斯能在 `gibbs_energy_tolerance_j_per_mol` 内稳定。此比较并不认证全局最小值，也不追踪同相混溶间隙内单个组成集的移动；也须检查其导出的组成。未通过的检查会在报告中保持可见，而不是被重新标记为收敛。

## 边界与上游约定

该辅助脚本处理元素摩尔分数、一个组成、一个压力，以及最多 1000 个显式正温度。它通过 pycalphad 的相兼容规则校验所选相；不兼容或自动过滤的有序/无序相集会给出显式错误。它不会静默移除所请求的相。

带电物种约束、外部施加的化学势、自定义模型、活度参考态变更与数据库优化需要额外建模，超出此辅助脚本经测试的范围。不得将教学性资产外推到真实材料选择或热处理决策。

- [平衡数据集语义](https://pycalphad.org/docs/latest/examples/3_High_Throughput_Analysis/2_UsingCalculationResults.html)
- [相分数与组成基准](https://pycalphad.org/docs/latest/examples/2_Computing_Properties/1_PhaseCompositions.html)
- [平衡与采样 API](https://pycalphad.org/docs/latest/api/pycalphad.core.html)
- [有序化示例](https://pycalphad.org/docs/latest/examples/2_Computing_Properties/4_EquilibriumWithOrdering.html)
- [稳定版 0.11.2 源码](https://github.com/pycalphad/pycalphad/tree/0.11.2/pycalphad)

上游 `latest` 文档目前描述的是 0.11.3 开发构建。随附辅助脚本与参考中的原生示例已于 2026-10-01 针对稳定版 0.11.2 运行；该版本的源码已与所安装的 wheel 核对。不使用远程热力学计算或数据库获取 API。`Database` 加载本地路径、类文件对象或 TDB 文本；URL 不是受支持的下载捷径。
