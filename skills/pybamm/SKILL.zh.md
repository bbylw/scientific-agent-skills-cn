---
name: pybamm
description: 使用 PyBaMM 模拟锂离子电池的充电、放电与静置实验，记录参数集的溯源，检查网格与求解器敏感性，并将预测电压曲线与实测循环数据比较。适用于 SPM 或 DFN 电化学电池建模、C 倍率协议、电压截止、参数研究与电池模拟的数值验证。
license: MIT
compatibility: 需要 Python 3.12、PyBaMM 26.9.0.0 与 pybammsolvers 0.10.0（IDAKLU）。NumPy 与 CasADi 由 PyBaMM 提供。安装与可选的上下游数据集检索需要网络；随附模拟与 CSV 比较在本地运行，无需凭据。
metadata:
  version: "1.1"
  skill-author: K-Dense Inc.
  upstream-version: "26.9.0.0"
  last-reviewed: "2026-10-01"
---

# PyBaMM 电池实验

## 使用场景

使用本技能模拟单体电池的恒流充电/放电与静置，考察电压与电荷历程，或将 SPM/DFN 预测与循环测量比较。辅助脚本运行真实的 PyBaMM 实验与三种数值分辨率；它不控制电池循环仪，也不为硬件确立工作包络。

## 运行环境与测试案例

```bash
uv venv --python 3.12 battery-env
uv pip install --python battery-env/bin/python pybamm==26.9.0.0 pybammsolvers==0.10.0
```

此版本要求 `pybammsolvers>=0.10.0`、NumPy 2 或更新版本，以及 CasADi 3.8.1。经测试的环境使用 Python 3.12.10、NumPy 2.5.3 与 SciPy 1.18.1。IDAKLU 是推荐的求解器；此版本中 `CasadiSolver` 与 `ScipySolver` 已弃用。请参考下文 **26.9.0.0** 手册，因为 `latest` 可能描述未发布的 API。

随附的 [assets/chen2020-protocol.json](assets/chen2020-protocol.json) 是一个合成的等温 298.15 K SPM 案例：初始 SOC 为 80%，以 0.5C 放电 600 s，静置 120 s，再以 0.5C 充电 600 s。Chen2020 提供标称容量为 5 Ah 的 LG M50 参数化；此处 0.5C 表示 2.5 A。这是一个可执行的参考示例，并不声称任意用户的电池具有这些参数。除非调用方已显式配置该变量，辅助脚本会禁用 PyBaMM 使用遥测。

## 工作流

1. 确立电池化学、几何、标称容量、初始状态、温度与电流符号约定。使用合适的参数集并说明其来源。将论文拟合的参数与对该特定电池的测量区分开。未检查其含义与适用条件前，不得移植退化参数。
2. 将所请求的协议转换为 [references/protocol-and-comparison.md](references/protocol-and-comparison.md) 中的 JSON 约定。正模拟电流放电；负电流充电。每一步都有有限时长。指定的电压截止可使其提前结束；报告记录实际终止时间。C 倍率使用所选参数集的标称容量。该容量的变化会改变电流。
3. 当 SPM 的简化输运假设足够时选择 SPM；当需要解析电解液/电极输运时使用 DFN。辅助脚本经测试的模型为等温，且排除老化、力学、析锂与电池组控制。即使数值收敛极佳，提高倍率仍可能使 SPM 预测失效。
4. 运行辅助脚本。它校验协议字段，拒绝未知或被协议覆盖的参数输入，使用 IDAKLU，并在 **SOC 初始化之后**对基础参数做快照。将协议与该快照一并保留：实验步骤提供各自的电流。不可行或被跳过的步骤会报错，而不是静默地将部分协议呈现为完整。
5. 分别解读两项数值比较：基线与更严格容差比较隔离求解器误差；原始容差下原始网格与加倍网格比较隔离离散化。将电压差与事件时间差同问题所需的精度比较。当这些过大时再次细化；一次加倍并不证明收敛。
6. 若可得测量数据，在解读残差前先检查电流、时间原点、温度、SOC 与容量。提供匹配的秒、伏特与安培。辅助脚本报告电压 RMSE/MAE/偏差与电流 RMSE，并保留残差。在输入电流不匹配时的小电压误差并不能验证模型。此工作流比较曲线；它不声称仅凭电压就能辨识唯一的动力学参数。

## 运行与检查

从技能目录运行，将 `battery-env/bin/python` 指向上文创建的环境：

```bash
battery-env/bin/python scripts/simulate_battery.py assets/chen2020-protocol.json \
  --output battery-reference

# measured.csv is user data with time_s,voltage_V,current_A columns.
battery-env/bin/python scripts/simulate_battery.py protocol.json \
  --measured measured.csv --mesh-points 30 --output battery-comparison
```

第一条命令按原样执行，输出位置为外部目录。第二条使用示意性的用户文件名；测量路径已在测试中针对冻结的合成参考曲线运行。输出目录必须为新建。

| 作品 | 解读 |
| --- | --- |
| `curve.csv` | 基线时间、步骤、电压、电流与**净**放电容量 |
| `tight-tolerance.csv` | 相同网格，更严格求解器 |
| `refined-mesh.csv` | 加倍网格，更严格求解器 |
| `parameters.json` | SOC 初始化后的基础参数；步骤电流保留在协议中 |
| `report.json` | 协议/校验和、软件包版本、参数来源、数值比较与终止 |
| `measurement-residuals.csv` | 预测减测量与电流失配（当提供了测量数据时） |

参考案例守恒了积分电荷：600 s 以 2.5 A 给出 0.4166667 Ah，然后等量充电使净放电容量回到零。此案例中电压保持在 Chen2020 的限值内。收紧容差使电压变化约 1 微伏；将网格从 20 点加倍到 40 点使其变化约 **2.17 mV**，因此声称亚毫伏的网格精度将缺乏依据。一个单独的、真实的 DFN 测试在请求的 3.9 V 事件处停止，并验证了其电荷积分。原生测试还覆盖充电截止、不可行放电、容量到电流的换算，以及在不重新初始化 SOC 的情况下重放导出的经 SOC 调整的参数。冻结的参考是数值回归证据，而非实测电池验证。

## 主要参考

- [PyBaMM 实验 API 示例](https://docs.pybamm.org/en/pybamm-v26.9.0.0/source/examples/notebooks/getting_started/tutorial-5-run-experiments.html)
- [网格细化工作流](https://docs.pybamm.org/en/pybamm-v26.9.0.0/source/examples/notebooks/getting_started/tutorial-9-changing-the-mesh.html)
- [IDAKLU 求解器选项](https://docs.pybamm.org/en/pybamm-v26.9.0.0/source/api/solvers/idaklu_solver.html)
- [发布源码与变更](https://github.com/pybamm-team/PyBaMM/blob/pybamm-v26.9.0.0/CHANGELOG.md)

所链接的发布手册、随附辅助脚本、参数序列化与参考中的可选 DataLoader 配方已针对 PyBaMM 26.9.0.0 核实。
