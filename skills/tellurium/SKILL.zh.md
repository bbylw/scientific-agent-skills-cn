---
name: tellurium
description: 使用 Tellurium 与 libRoadRunner 从 SBML 或 Antimony 模型模拟生化动力学模型，检查模型单位，比较确定性参数扰动，并导出与重放 SBML 加 SED-ML 的 COMBINE 归档。适用于反应网络时间进程、动力学参数、浓度动态与可复现的模拟实验；基于稳态约束的代谢通量分析属于 cobrapy。
license: MIT
compatibility: 需要 Python 3.11，以及 Tellurium 2.2.13.1、libRoadRunner 2.10.0、Antimony 3.2.0、python-libsbml 5.21.2、python-libsedml 2.0.34 与 python-libcombine 0.2.20。仅在安装时需要网络。原生 wheel 已在 macOS ARM64 上测试。无需凭据或外部服务。
metadata:
  version: "1.1"
  skill-author: K-Dense Inc.
  upstream-version: "2.2.13.1"
  last-reviewed: "2026-10-01"
---

# Tellurium 动力学实验

## 适用场景

本技能适用于从本地模型获得确定性的反应网络轨迹与独立参数条件。辅助脚本执行 SBML 一致性检查、CVODE 积分以及真实的 COMBINE 归档重放。它导出每种条件的精确 SBML 与 SED-ML 实验，而不是交付未经记录的笔记本状态。

## 运行环境

```bash
uv venv --python 3.11 kinetic-env
uv pip install --python kinetic-env/bin/python tellurium==2.2.13.1 libroadrunner==2.10.0 \
  antimony==3.2.0 python-libsbml==5.21.2 python-libsedml==2.0.34 python-libcombine==0.2.20
```

完整工作流已在 macOS ARM64 上以这些包运行。它使用 libSEDML 构建 SED-ML，使用 Tellurium/libCombine 构建归档；本辅助脚本不需要 PhraSEDML。无头运行可设置 `MPLBACKEND=Agg`。辅助脚本不会打开绘图窗口。

六个固定版本已于 2026-10-01 依据 PyPI 官方元数据重新核对。RoadRunner 文档站点仍显示旧版本横幅；下述求解器设置也已对照已发布的 2.10.0 源码与已安装的原生运行时核查。

## 工作流

1. 检查所提供模型的区室、物种、初始条件、边界物种、反应、参数定义以及规则/事件。明确科学问题，并区分机理动力学模型与通量平衡重建。记录源模型、版本与任何文献参数；不要将示例模型视为经实验校准。
2. 在解读轨迹之前先检查单位。SBML 反应速率的单位为量/时间；物种可能采用浓度或量的语义。在固定体积的一级模型中，`k*A*cell` 将浓度依赖性转换为量/时间。辅助脚本检查 SBML 一致性并保留每一条警告，包括未定义的单位。未定义单位报告为空/不可判定，而不会被静默假定为 SI。
3. 按 [references/experiments.md](references/experiments.md) 所述的 JSON 格式选择浓度输出与实验。时间值使用模型自身的时间单位。经测试的辅助脚本为 `hasOnlySubstanceUnits=false` 的物种输出浓度；它拒绝仅含量的选择，以免在 SED-ML 重放时改变其含义。零维区室与速率规则模型同样被拒绝；后者需要单独的公差工作流，因为 RoadRunner 2.10.0 对逐状态标量公差的排序可能不同。
4. 运行基线与所需的恒定全局参数变更。每个场景都从全新的 SBML 模型开始，因此先前的终浓度不会渗入下一条件。对物种初始值、区室体积、赋值规则或时变输入的更改需要显式修改模型并配合相应测试；它们不是本辅助脚本中隐藏的参数变异。
5. 检查有限输出、符号、相关守恒关系与时间尺度。当科学解读依赖微小差异时，应以更严格的公差重复运行以检查求解器敏感性。平滑曲线或零归档重放误差并不确立模型有效性或参数可辨识性。绝不要通过截断负浓度来掩盖求解器或模型问题。
6. 审阅 `report.json` 中的 COMBINE 重放比较、模型警告与单位。辅助脚本会重放其生成的归档，并将每个选定值与直接轨迹比较。交付归档、报告、源模型、实验配置与 CSV 曲线。

## 运行可执行参考

[assets/first-order.ant](assets/first-order.ant) 定义了恒定 1 L 区室中的封闭反应 A → B，初始为 A=1、B=0 mol/L，k=0.2 每秒。[assets/experiment.json](assets/experiment.json) 运行基线与 k=0.4 每秒，时间从 0 到 10 s。在技能目录下，将解释器指向上述创建的环境：

```bash
MPLBACKEND=Agg kinetic-env/bin/python scripts/kinetic_experiment.py \
  --model assets/first-order.ant --format antimony --experiment assets/experiment.json \
  --output kinetic-reference

# The SBML branch was also exercised; replace these filenames with actual user inputs.
MPLBACKEND=Agg kinetic-env/bin/python scripts/kinetic_experiment.py \
  --model model.xml --format sbml --experiment experiment.json --output kinetic-analysis
```

输出目录必须是新的。参考示例已执行，包括 Antimony 到 SBML 的转换、libSBML 检查、两次直接积分、SED-ML 创建与 COMBINE 重放。两种条件与解析解 `A(t)=exp(-k*t)`、`B(t)=1-A(t)` 的绝对/相对误差均在 2e-8 以内；A+B 在 1e-10 内守恒，且在所测试的技术栈上归档重放与直接输出完全一致。附加检查使用 5 L 区室与 10 mol（2 mol/L）的初始量，针对实际 SBML 文件解析每个 SED-ML 物种 XPath，并验证求解器公差的缩放。这验证的是该受控示例；任意 SBML 包、事件、延迟或随机模型不在这些测试的覆盖范围内。

## 产物

| 文件 | 内容 |
| --- | --- |
| `baseline.csv`、其他场景 CSV | 时间与所选浓度，物种表头带方括号 |
| `model_<scenario>.xml` | 两条执行路径所用的精确独立 SBML 条件 |
| `experiment.sedml` | 均匀时间进程、CVODE/公差、模型、任务与输出选择 |
| `experiment.omex` | 上述 SBML 文件加上主 SED-ML 与归档清单 |
| `report.json` | 版本、输入/归档校验和、参数、单位、验证发现、初始状态公差向量、最低浓度与重放差异 |

报告中的 libSEDML 发现属于**解析诊断**。执行成功且结果相等，为这一生成的均匀时间进程实验在 Tellurium 中可用提供了额外证据；但它们并不证明每一项 SED-ML 特性或每个模拟器的兼容性。

在 RoadRunner 2.10.0 中，JSON 的 `absolute_tolerance` 值是状态/量公差的**标量调整因子**，而非统一的浓度误差界。归档以 `KISAO:0000571` 记录该含义；请查看 `initial_state_absolute_tolerances` 与 [references/experiments.md](references/experiments.md) 中的详细说明。声明 SBML XPath 命名空间并显式设置刚性/均匀输出，可避免 Tellurium 重放成功掩盖归档上下文的缺失。

## 主要参考

- [Tellurium 模型加载与导出方法](https://tellurium.readthedocs.io/en/latest/tellurium_methods.html)
- [Antimony 单位与反应语义](https://tellurium.readthedocs.io/en/latest/antimony.html)
- [Tellurium SED-ML 实现](https://tellurium.readthedocs.io/en/latest/_modules/tellurium/sedml/tesedml.html)
- [SED-ML Level 1 Version 3 规范](https://sed-ml.org/documents/sed-ml-L1V3.pdf)
- [RoadRunner 2.10.0 CVODE 实现](https://github.com/sys-bio/roadrunner/blob/v2.10.0/source/CVODEIntegrator.cpp)
- [KiSAO 算法与参数定义](https://github.com/SED-ML/KiSAO/blob/master/kisao.owl)
