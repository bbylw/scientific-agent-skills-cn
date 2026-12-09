---
name: flowkit
description: 使用 FlowKit 分析流式细胞术数据，包括溢漏补偿、logicle 与双指数变换、层次门控、GatingML 策略以及受支持的 FlowJo 10 工作区。适用于可复现的门控计数、群体百分比、门控荧光汇总，或在 Python 中复现 FlowJo 分析。仅需 FCS 元数据检查或文件格式修复时，请使用 FlowIO。
license: MIT
compatibility: 测试环境需要 Python 3.13 与 flowkit==1.3.2。依赖包括 FlowIO、FlowUtils、NumPy、pandas、SciPy、lxml 与 Bokeh。安装需要网络访问；分析使用本地 FCS/XML/WSP 文件，无需凭据。若无兼容 wheel，FlowUtils 需要 C 编译器。
metadata:
  version: "1.1"
  skill-author: K-Dense Inc.
  last-reviewed: "2026-09-30"
---

# FlowKit

## 何时使用

使用 FlowKit 应用或构建细胞术门控策略、分析成批
FCS 样本，或复现受支持的 FlowJo 工作区分析。它支持
GatingML 2.0 与 FlowJo 10 的**部分特性**。仅凭导入成功
并不能证明与 FlowJo 结果一致。

示例与内置辅助脚本面向 **Python 3.13 上的 FlowKit 1.3.2**。
上游支持更多 Python 版本；此处未对其进行验证。
辅助脚本与示例在合成 FCS 数据上测试，包括一个公开的
FlowJo 10.7.1 合成工作区夹具。它们并非生物学验证。

## 安装

使用独立环境；FlowKit 1.3.2 要求 NumPy >2 且 pandas <3：

```bash
uv venv --python 3.13 .venv-flowkit
uv pip install --python .venv-flowkit/bin/python "flowkit==1.3.2"
.venv-flowkit/bin/python -c "import flowkit; print(flowkit.__version__)"
```

该科学计算包采用 BSD-3-Clause 许可；本技能采用 MIT 许可。

## 工作流

1. **确定分析定义。** 对编程式或 GatingML 策略使用 `Session`；对 FlowJo 样本特定门控、
   补偿与变换使用 `Workspace`。当生物学阈值尚未提供时，
   请索取实际策略或对照。
2. **检查样本与通道身份。** 将检测器/PnN 标签与
   补偿矩阵、门控维度匹配；PnS 标记名可能为空或
   重复。核实样本 ID：默认为 FCS 的 `$FIL`，它可能与当前文件名不一致。
   在加载批次前拒绝 ID 冲突。
3. **建立坐标系。** 确定所提供的事件是否
   已完成补偿。先应用补偿再做非线性变换；
   将门控阈值与相同的变换后或未变换坐标匹配。
   参见[补偿与门控](references/compensation-and-gating.md)。
4. **检查层次结构。** 保留父门与完整门路径，包括
   `root`。对一项研究，酌情审查采集/时间稳定性、碎片排除、
   单细胞门、活性门与表型门。补偿使用
   单染对照，阳性判定使用合适的阴性/FMO 对照；
   演示用阈值并非可迁移的生物学依据。
5. **分析与检查。** 对所有事件运行，然后检查门叠加与
   样本级 QC。图中的子样本并非群体分母。
   审阅警告，并将代表性导入结果与 FlowJo 比较。
6. **导出带有分母与溯源信息的计数。** 保留门路径、
   样本 ID、总事件数、输入哈希、包版本与
   分析定义。保持生物学重复可识别；来自
   同一标本的事件并非独立实验重复。

## 应用现有策略

将 `FLOWKIT_SKILL_DIR` 设为本技能的安装目录。在仓库
根目录下即为 `skills/flowkit`。以下路径代表用户的本地输入。

```bash
FLOWKIT_SKILL_DIR="skills/flowkit"
uv run --no-project --python 3.13 --with "flowkit==1.3.2" \
  python "$FLOWKIT_SKILL_DIR/scripts/analyze_gates.py" \
  --gatingml gates.xml --fcs sample.fcs --output-dir results-gatingml
```

对于 FlowJo 工作区，请提供**所选组中的每一个 FCS 文件**：

```bash
uv run --no-project --python 3.13 --with "flowkit==1.3.2" \
  python "$FLOWKIT_SKILL_DIR/scripts/analyze_gates.py" \
  --workspace study.wsp --group "Study" \
  --fcs sample-a.fcs sample-b.fcs --output-dir results-workspace
```

辅助脚本会将 `gate_report.csv` 与 `provenance.json` 写入新目录。
每行包含 `sample_event_count`、`parent_event_count` 与完整的
`population_path`；父群体为空时的百分比留空，并以
`relative_percent_defined=False` 标记。
它会拒绝重复样本 ID、缺失/多余的工作区分组样本、
零事件样本以及不含门的策略。它使用显式输入文件，
不跟随工作区中嵌入的路径，且运行时不使用
多进程或变换事件缓存。它仍会将每个样本加载到
内存；对于大型研究，请通过 Python API 使用可管理的批次。

`--filename-as-id` 会有意从 `$FIL` 切换为文件基名。仅当这些名称与分析定义一致时才使用。
部分组分析、结果解读与荧光汇总见
[工作区分析](references/workspaces-and-results.md)。

## 在 Python 中构建策略

此可运行示例使用 `sample.fcs`，其中包含 `FSC-A`、`FL1-A` 与 `FL2-A`。
矩阵、阈值与变换参数均为**合成教学
值**。请将其替换为经研究验证的设置。

```python
import flowkit as fk
import numpy as np

sample = fk.Sample("sample.fcs")
strategy = fk.GatingStrategy()
strategy.add_comp_matrix(
    "spill", fk.Matrix(
        np.array([[1.0, 0.1], [0.2, 1.0]]), ["FL1-A", "FL2-A"],
        fluorochromes=["FITC", "PE"],
    )
)
logicle = fk.transforms.LogicleTransform(
    param_t=262144, param_w=0.5, param_m=4.5, param_a=0
)
strategy.add_transform("logicle", logicle)
strategy.add_gate(
    fk.gates.RectangleGate("Cells", [
        fk.Dimension("FSC-A", range_min=50, range_max=300)
    ]),
    gate_path=("root",),
)
thresholds = logicle.apply(np.array([50.0, 600.0]))
strategy.add_gate(
    fk.gates.RectangleGate("Positive", [
        fk.Dimension(
            "FL1-A", compensation_ref="spill", transformation_ref="logicle",
            range_min=float(thresholds[0]), range_max=float(thresholds[1]),
        )
    ]),
    gate_path=("root", "Cells"),
)
session = fk.Session(gating_strategy=strategy, fcs_samples=[sample])
session.analyze_samples(use_mp=False)
report = session.get_analysis_report()
print(report[["sample_id", "gate_path", "gate_name", "count",
              "absolute_percent", "relative_percent"]])
with open("gates.xml", "xb") as handle:
    session.export_gml(handle)
```

GatingML 默认导出模板。当存在逐个样本的自定义门控时，
请使用 `session.export_gml(handle, sample_id=sample.id)` 导出该样本的策略。
单一模板导出无法保留所有样本特定覆盖。

## 解读检查

- `count` 为通过该门及其祖先门的事件数。
- `absolute_percent` 为占全部样本事件的百分比；`relative_percent` 为
  占直接父群体的百分比。这些是百分比，而非分数。
- 门名称可在不同父群体下重复。在辅助脚本的输出中，请用
  `(sample_id, population_path)` 作为标识符。路径是 CSV 单元格中的 JSON 数组。
  FlowKit 的原生报告会在 `quadrant_parent` 中单独存储象限的归属；
  其单独的 `gate_path` 会省略该归属。
- 父群体为零事件会使子群体百分比在生物学上无定义；
  FlowKit 1.3.2 对普通子群体报告零，对象限报告 NaN。
  辅助脚本将两者都导出为空白并附显式的 false 标志。这与
  父群体含事件但门为空的已定义 0% 不同。
- 补偿后的负荧光是合理的。不要仅为允许对数变换
  而将其截断为零或丢弃这些事件。
- 明确 "MFI" 指均值还是中位数，并说明事件来源。
  变换后的显示值并非原始标度上的强度。

## 参考资料

- [补偿与门控](references/compensation-and-gating.md)：事件
  来源、检测器顺序、变换语义、门路径与绘图。
- [工作区与结果](references/workspaces-and-results.md)：样本
  匹配、缺失的 FCS 文件、FlowJo 限制与门控荧光汇总。
- [FlowKit API](https://flowkit.readthedocs.io/en/latest/api.html) 与
  [带版本源码](https://github.com/whitews/FlowKit/tree/1.3.2)：在超出
  已验证发行版的范围使用时请查阅签名。
- [FlowKit 论文](https://doi.org/10.3389/fimmu.2021.768541)：在科学方法中
  使用进行分析时，请引用该软件与版本。
