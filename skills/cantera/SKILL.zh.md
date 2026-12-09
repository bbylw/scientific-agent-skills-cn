---
name: cantera
description: 运行 Cantera 均相化学反应器，并在考虑机理溯源、守恒检查与数值细化的前提下评估点火延迟。适用于燃烧动力学、封闭绝热理想气体定容或定压点火、温度历程，或特定机理的点火延迟比较。
license: MIT
compatibility: 需要 Python 3.12-3.14、Cantera 3.2.0 与 NumPy。安装需要网络访问；模拟在本地运行，无需凭据。自定义机理必须以 Cantera YAML 文件形式提供。
metadata:
  version: "1.1"
  skill-author: K-Dense Inc.
  tested-package-version: "3.2.0"
  last-reviewed: "2026-09-30"
---

# Cantera：均相点火计算

## 使用场景

用于具有已知动力学机理、初始温度、压力与摩尔组成的封闭、绝热、均相理想气体反应器。随附辅助脚本运行定容与定压两种情形，并报告一个精确定义的基于温度的延迟。它既不是火焰求解器，也不是通用反应器网络构建器。

计算成功完成只确立数值执行，而不确立机理对燃料、压力、温度、稀释剂或所测点火观测量是否有效。在选择机理、比较实验或解读未解析/两级点火时，阅读 [references/interpretation.md](references/interpretation.md)。

## 工作流

1. 确定机理及其经确认的条件范围。保留其来源、版本、引用与任何修改。检查其相为 `ideal-gas`，且每个反应物、稀释剂与所追踪的物种都存在。对于带 import 的自定义 YAML，除生成的相快照外，还要保留原始依赖文件。自定义 Python 速率扩展另需原始代码与环境以便重放。
2. 依物理实验选择定容或定压。显式提供 K、Pa、秒与摩尔量。`mole_amounts` 会被归一化为摩尔分数；它不是质量分数映射。报告包含归一化的初始组成。
3. 复制 [assets/hydrogen-ignition.json](assets/hydrogen-ignition.json) 并更改其条件。所供 H2/O2/Ar 案例使用 Cantera 随附的 `h2o2.yaml` 作为可执行数值示例；它不是对每次氢实验的推荐。
4. 设置足够长的时间范围以观察到温升与加热速率峰值的下降。选择足够细的输出间隔以定位该峰值。设置最小温升，以区分点火与可忽略的加热或数值噪声。
5. 运行辅助脚本并检查全部四个历程与报告。若延迟显著变化、若最大值逼近时间边界，或若守恒失败，则再次细化。将温度与所追踪物种历程同实际点火定义作比较。
6. 报告条件集、机理哈希、反应器约束、延迟定义、输出间隔、数值变化与科学限制，并与延迟一并给出。

## 运行经测试的示例

从集合根目录运行：

```bash
uv run --no-project --python 3.12 --with cantera==3.2.0 --with numpy==2.5.3 \
  python skills/cantera/scripts/ignition_delay.py \
  skills/cantera/assets/hydrogen-ignition.json hydrogen-result
```

已在 Python 3.12、Cantera 3.2.0 与 NumPy 2.5.3 上测试。无需外部求解器可执行文件或凭据。本地相对机理路径在 Cantera 内置数据搜索之前，先依据配置文件目录解析。每次运行使用新的输出目录。

1000 K、101325 Pa、H2:O2:Ar = 2:1:7 的定容示例使用所述 `max(dT/dt)` 定义给出约 **0.313 ms**。在 3 ms 时其温度约为 2920.67 K，并与单独的 `UV` 平衡计算一致。这些是软件包回归值，而非实验验证数据。

## 精确延迟与细化约定

延迟是在均匀输出网格上 `numpy.gradient(T, time, edge_order=2)` 全局最大值处的时间。仅当最大温升达到 `minimum_temperature_rise_k` 且最大值距每个边界至少两个采样索引时才报告。否则 `delay_s` 为 null，并由状态说明原因。不将超出模拟时间范围的延迟外推。

辅助脚本显式使用 Cantera 3.2 的 `clone=True`，并从 `reactor.phase` 读取演化中的属性。原始 `Solution` 保留初始状态；不要将其读作反应器的最终状态。`ReactorNet.advance(t)` 请求绝对时间，且未配置推进限制，因此输出网格保持均匀。

它运行四个独立的新鲜反应器：

| 运行 | 相对配置条件的变更 |
| --- | --- |
| baseline | 原始设置 |
| finer_output | 输出间隔减半，时间范围与求解器控制相同 |
| tighter_solver | 两个求解器容差均除以十；最大内部时间步减半 |
| longer_horizon | 时间范围加倍，输出间隔不变 |

`numerically_resolved` 要求所有运行都给出延迟、相对延迟变化在 `delay_relative_tolerance` 内，且所有守恒检查通过。离散网格上的一致并非统计误差棒：还须报告输出间隔。基线采样数必须在 11 到 50000 之间，为细化留出空间。运行时间随机理规模、刚性与所选时间范围增长；积分失败保留 Cantera 的错误文本。

## 输出与检查

- `report.json`：全部输入设置、软件包版本、配置与机理哈希、归一化的起始组成、四个延迟估计、数值变化、守恒，以及机理的热力学温度边界。
- `baseline.csv`、`finer_output.csv`、`tighter_solver.csv`、`longer_horizon.csv`：时间、温度、压力、体积、质量、总内能、总焓与所请求的物种摩尔分数。
- `mechanism.yaml`：Cantera 写出的已加载相、物种与反应的快照。辅助脚本请求 `write_yaml(precision=17)`，并保存其所哈希的确切 UTF-8 字节，不做平台换行转换。报告还对所定位的原始机理文件求哈希。被导入的源依赖不单独哈希；快照捕获已加载的模型。其生成的头部包含日期，因此快照哈希标识的是已保存的作品，在其他方面相同的重跑之间无需一致。

封闭反应器守恒质量与元素质量分数。定容情形检查总内能；定压情形检查总焓。能量误差除以 `max(abs(initial_energy_J), 1 J)`。诊断容差为：质量相对漂移 <1e-8、元素绝对漂移 <1e-8、能量缩放漂移 <1e-6、物种质量分数和误差 <1e-8，以及物种质量分数 >-1e-10。这些检查暴露数值问题，并不衡量动力学模型不确定度。

单独检查 `within_thermo_temperature_range`：它检查已保存的输出状态，而非每个内部积分状态。数值求解并不代表物种热力学拟合始终处于其温度边界内。辅助脚本无法依据这些边界评估依赖压力的动力学有效性。

## 范围与上游参考

该测试组覆盖两种反应器约束、守恒、与独立 Cantera 平衡的最终状态一致性、不着火条件、未解析的边界最大值、细化、快照重放，以及无效组成/条件。它不验证激波管热损失、真实气体效应、表面、流动装置、火焰或多级实验点火定义。仅以必要的物理与各自的检查来构建那些模型；不得将此辅助脚本的结果重新标记为其中之一。

- [反应器模型方程](https://cantera.org/stable/reference/reactors/index.html)
- [Python 反应器 API](https://cantera.org/stable/python/zerodim.html)
- [热力学性质与平衡](https://cantera.org/stable/python/thermo.html)
- [相序列化 API](https://cantera.org/stable/python/importing.html#cantera.Solution.write_yaml)
- [自定义扩展注册](https://cantera.org/stable/python/utilities.html#cantera.extension)
- [Cantera 3.2 发布说明](https://cantera.org/stable/reference/releasenotes/v3.2.html)
- [上游点火示例](https://cantera.org/stable/examples/python/reactors/non_ideal_shock_tube.html)使用物种质量分数峰值；其延迟定义与此辅助脚本的 dT/dt 峰值不同。
