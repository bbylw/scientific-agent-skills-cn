---
name: timesfm-forecasting
description: 使用 Google 的 TimesFM 执行零样本时间序列预测，涵盖规则网格 CSV 准备、分位数预测、XReg 协变量与留出评估。默认使用 Apache 许可的 TimesFM 2.5 检查点，并记录独立的 TimesFM 3.0 多变量 API 与权重许可要求。
allowed-tools: Read Write Edit Bash
license: Apache-2.0 license
compatibility: 需要 Python 3.10+ 与 timesfm 3.0.2 及 PyTorch；CSV 工具还需 NumPy 与 pandas。首次下载 Hugging Face 检查点需要网络访问与缓存空间。可选的 XReg 需要 JAX 与 scikit-learn；当前 JAX 需要 Python 3.12+。
metadata:
  version: "3.0"
  skill-author: Clayton Young / Superior Byte Works, LLC (@borealBytes)
  last-reviewed: "2026-10-01"
  tested-package: "timesfm 3.0.2"
---

# TimesFM 预测

## 先选择模型/API

**Python 包版本为 3.0.2**；检查点版本是独立的。

| 检查点 | 接口 | 分位数输出 | 使用条款 |
| --- | --- | --- | --- |
| 2.5, 200M | `timesfm.TimesFM_2p5_200M_torch`、`compile`、`forecast` | 均值 + 9 个十分位，中位数索引 5 | Apache-2.0 权重；内置 CLI 默认 |
| 3.0, 约 330M | `timesfm3.TimesFM3Forecaster`、`predict` / `predict_batch` | 9 个十分位，中位数索引 4 | 下载的权重仅限非商业、非生产使用 |

上游将 3.0 认定为最新模型。本技能保留 2.5 作为其默认
本地工作流，因为其 Apache 许可权重的使用条款不同。
对于 3.0 多变量目标、仅过去协变量或 Apple MLX，在调整代码前请阅读
[references/timesfm3.md](references/timesfm3.md)。经授权的
Google Cloud 服务有单独条款；Cloud 授权并不改变
所下载权重的许可。见[上游许可声明](https://github.com/google-research/timesfm#license-notice-for-pretrained-weights)。

使用 TimesFM 对有序时间目标进行预测，而无需任务专用的
模型训练。它不是因果效应估计器、临床检测器或
基于物理的气候模型。零样本描述的是拟合；它并不确立
预训练中不存在基准测试重叠，或在新领域中的良好精度。

## 工作流

1. 确立节奏、单位、预测起点、时域、起点已知协变量、
   评估截止点和朴素/季节朴素基线。
2. 验证已排序、唯一、规则的时间网格。不要对内部缺口执行 `dropna()`：
   那会改变时间间距。拒绝非有限输入，或在每个训练历史内
   显式填补。绝不使用留出的未来目标填补。
3. 在下载/加载权重前运行 `python scripts/check_system.py`。
   其可用 RAM 与缓存卷阈值是启发式的，并非对
   OOM 的保证。从批次大小 1 开始；测量实际峰值使用量。
4. 使用记录的不可变修订加载所选检查点。对于 2.5，
   编译显式的正上下文/时域设置；零**不**表示
   “使用最大值”。使用连续分位数头时，保持补丁取整后的上下文 + 时域 <=16,384，且时域
   <=1,024。
5. 预测，验证形状/有限值/分位数排序，并导出
   预测起点、频率、配置与检查点修订。
6. 在滚动起点上评估，预处理按每个
   起点独立拟合。按时域报告精度、区间覆盖与区间宽度；
   在相关数据上校准前，将分位数区间标记为**名义**。

## 安装

在单独的环境中运行。以下命令面向经过审阅的发行版。
Shell 附加组件与版本约束必须加引号，尤其是在 zsh 中。

```bash
uv venv .venv-timesfm
uv pip install --python .venv-timesfm/bin/python "timesfm[torch]==3.0.2" numpy pandas
.venv-timesfm/bin/python scripts/check_system.py
```

使用当前的 [PyTorch 安装选择器](https://pytorch.org/get-started/locally/)
选择匹配主机的 CUDA wheel。此发行版中的 2.5 加载器选择
`cuda:0`（若存在 CUDA），否则 CPU；检测到 MPS 并**不**启用 MPS
推断。不要像对待 `nn.Module` 那样对封装器使用 `model.to(...)`。
对于仅 CPU 的 XReg，在 PyTorch 配置之外安装 `jax` 与 `scikit-learn`；
上游 `[xreg]` 附加组件请求 `jax[cuda]`，这不适合 macOS。
Flax 是单独的可选后端；内置脚本不需要它。

```python
from importlib.metadata import version
import timesfm
print(version("timesfm"))  # package has no guaranteed timesfm.__version__
assert hasattr(timesfm, "TimesFM_2p5_200M_torch")
```

## TimesFM 2.5 快速开始

检查点加载示例为示例性：本次刷新的验证使用了
原生包代码与微型随机模型及受控解码夹具，
未下载预训练权重。这验证机制，而非精度。

```python
import numpy as np
import timesfm

model = timesfm.TimesFM_2p5_200M_torch.from_pretrained(
    "google/timesfm-2.5-200m-pytorch",
    revision="1d952420fba87f3c6dee4f240de0f1a0fbc790e3",
    torch_compile=False,  # avoid compilation startup during an initial smoke run
)
model.compile(timesfm.ForecastConfig(
    max_context=512, max_horizon=128, per_core_batch_size=1,
    normalize_inputs=True, use_continuous_quantile_head=True,
    force_flip_invariance=True, infer_is_positive=False,
    fix_quantile_crossing=True,
))
histories = [np.sin(np.linspace(0, 20, 200)).astype(np.float32)]
# 2.5 may append dummy series to its input list during batching; pass a fresh list.
point, q = model.forecast(horizon=24, inputs=list(histories))
assert point.shape == (1, 24) and q.shape == (1, 24, 10)
assert np.isfinite(q).all() and np.all(np.diff(q[..., 1:], axis=-1) >= 0)
assert np.allclose(point, q[..., 5])
lower_80, upper_80 = q[..., 1], q[..., 9]  # q10-q90: nominal 80% PI
lower_60, upper_60 = q[..., 2], q[..., 8]  # q20-q80: nominal 60% PI
```

仅对真正非负的目标域设置 `infer_is_positive=True`。
正值的观测窗口并不确立温度异常、
收益率或残差不能变为负。单调分位数与
连续分位数头并不确立区间校准。

## CSV 辅助工具

```bash
python scripts/forecast_csv.py monthly_sales.csv \
  --date-col date --freq MS --value-cols sales,revenue \
  --horizon 12 --batch-size 1 --nonnegative --output forecasts.csv
```

`forecast_csv.py` 在加载前验证，对日期排序，拒绝重复
表头/日期，检查完整的规则网格并保留缺失位置。
缺失值默认失败；`--missing interpolate` 仅填补内部缺口，
绝不填补首尾值。无 `--date-col` 时，假定行顺序为
规则网格，输出使用步长。数值 ID 必须通过
`--value-cols` 排除。`--max-context` 控制历史截断；`--horizon` 在此分位数头工作流中
限制为 1..1,024。

输出保留 `forecast`、`median`、`lower_80`、`upper_80`、`lower_60`、`upper_60`。
`.metadata.json` sidecar 记录起点、节奏、模型修订与配置。
旧技能发行版将 q10-q90/q20-q80 误标为 90%/80%；迁移时同时将旧外层
`*_90` 改为 `*_80`，将旧内层 `*_80` 改为 `*_60`。旧的生成
示例预测已移除，因其映射/溯源无效。

## 协变量与异常筛查

对于 2.5 XReg，编译 `return_backcast=True`，在
相同网格上保留目标与协变量，并在上下文**和**时域上提供动态协变量。
`"xreg + timesfm"` 对目标拟合回归，然后预测回归残差。
`"timesfm + xreg"` 先预测，然后对回测残差拟合回归。
后者需要多于一个输入补丁（32 个观测）。在包 3.0.2 中，
实现返回**合并点预测与分位数预测的列表**；
继承的文档字符串错误地将第二个返回值描述为仅 XReg。
完整调用见 [references/api_reference.md](references/api_reference.md)。

分位数超出值可筛查不寻常观测，但即使已校准的
80% 区间在边缘上也会排除约 20% 的普通观测。它们
不提供异常概率、族系控制或经验证的告警严重程度。
回顾性去趋势 Z 分数也不同于前瞻性异常检测。

## 参考与示例

- [API 参考](references/api_reference.md)：2.5 加载器、编译、预测与 XReg 约定。
- [输出/配置](references/output_and_config.md)：所有真实的 ForecastConfig 字段与区间索引。
- [数据准备](references/data_preparation.md)：网格、缺失性、协变量时序与格式配方。
- [工作流](references/workflows.md)：留出与滚动起点验证、基线比较。
- [系统要求](references/system_requirements.md)：资源检查与后端要求。
- [性能调优](references/performance_tuning.md)：实测的批次/上下文调优。
- [示例与验证](references/examples_and_validation.md)：示例命令与测试范围。
- [TimesFM 3.0](references/timesfm3.md)：多变量 API、9 十分位布局与使用边界。

主要审阅来源：[官方源码](https://github.com/google-research/timesfm)、
[3.0.2 发行版](https://pypi.org/project/timesfm/3.0.2/)、
[2.5 模型卡](https://huggingface.co/google/timesfm-2.5-200m-pytorch)、
[3.0 模型卡](https://huggingface.co/google/timesfm-3.0-pytorch)。
