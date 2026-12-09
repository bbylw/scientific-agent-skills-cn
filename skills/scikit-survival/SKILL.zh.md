---
name: scikit-survival
description: 使用 scikit-survival 构建、评估并审计右删失或竞争风险生存分析工作流，涵盖防泄漏预处理、模型选择、概率预测与删失感知指标。
license: MIT
compatibility: 可执行示例需要 Python 3.11+、uv 与固定版本的 scikit-survival 0.28.0 栈。内置 CLI 默认仅本地且无网络。
allowed-tools: Read Write Edit Bash
metadata:
  version: "1.4"
  last-reviewed: "2026-10-01"
  skill-author: K-Dense Inc.
---

# scikit-survival

## 范围

本技能适用于 scikit-survival 0.28.0 中涉及以下内容的工作流：

- 右删失结构化结局；
- Cox PH、Coxnet、IPC ridge、生存树、森林、提升与 SVM；
- 判别、预测误差、面向校准的检查与含时预测；
- 竞争风险下的非参数累积发生率；
- scikit-learn 流水线、嵌套模型选择与可复现报告。

scikit-survival 主要建模右删失结局。其内置的竞争风险支持为非参数累积发生率；它不提供 Fine-Gray 回归。
不要将模型输出呈现为临床建议、因果证据或临床效用的证明。

使用研究定义变量（如 `X_train`、`y_train`、
`frame` 或 `times`）的 Python 片段为示例性集成模板。原生回归
测试与本地 CLI 冒烟运行使用小型合成夹具；它们并不验证
未提供的研究、临床数据集或每个可选 dataframe 后端。

## 当前发行版与安装

已验证 2026-10-01：

- 最新稳定版：**scikit-survival 0.28.0**，发布于 2026-07-05。
- Python：**3.11 或更新版本**；PyPI wheel 覆盖 CPython 3.11-3.14，支持 Linux
  x86-64、macOS x86-64/ARM64 与 Windows x86-64。
- 运行时界限：NumPy >=2.0.0、pandas >=2.2.0、SciPy >=1.13.0、
  scikit-learn >=1.9.0,<1.10、OSQP >=1.0.2、narwhals >=2.0.1。
- 0.28 通过 narwhals 增加 pandas/Polars 估计器支持，并从
  `GradientBoostingSurvivalAnalysis` 中移除 `criterion`。

原生刷新测试使用 Python 3.13 与以下快照（NumPy 2.5.1
已缓存；这是经过测试的快照，并非声称每个固定版本都是最新）。
创建隔离环境：

```bash
uv venv .venv-survival --python 3.13
source .venv-survival/bin/activate
uv pip install \
  "scikit-survival==0.28.0" \
  "scikit-learn==1.9.1" \
  "numpy==2.5.1" \
  "pandas==3.0.6" \
  "scipy==1.18.1" \
  "ecos==2.0.14" \
  "osqp==1.1.3" \
  "joblib==1.6.0" \
  "numexpr==2.14.2" \
  "narwhals==2.26.0"
```

优先使用二进制 wheel。源码构建需要 C/C++ 编译器；OSQP 可能
还需要 CMake。本技能为 MIT 许可；上游 scikit-survival 包
为 GPL-3.0-or-later，因此在再分发前应审阅上游许可。

## 不可妥协的工作流

1. **定义估计目标与事件编码。** 确定目标是
   全事件生存、病因特异性风险，还是病因特异性累积发生率。
2. **验证结局。** 标准估计器需要双字段结构化数组：
   布尔事件在前，观测时间在后。竞争风险 CIF 则需要
   单独的整数事件向量：0=删失，1..K=病因。
3. **在学习型预处理之前划分。** 绝不在划分前对所有行拟合
   填补器、编码器、缩放器、特征选择器或 alpha 选择。
4. **在流水线内拟合预处理。** 未知类别与缺失性必须
   仅使用训练折状态来处理。
5. **调优时不要复用评估数据。** 在报告
   交叉验证调优性能时使用嵌套 CV，或保留一个真正未被触碰的最终留出集。
6. **在训练数据上拟合删失分布。** IPCW 一致性、动态 AUC
   与 Brier 指标接收 `survival_train`，绝不用合并的 train+test 结局。
7. **限制评估时间。** 使用严格递增的网格，位于测试
   随访之内，且低于训练支持末端，此时估计的删失
   生存仍为正。
8. **使预测匹配指标。** 一致性与动态 AUC 消耗越高越有风险的
   分数。Brier 指标消耗形状为 `(n_test, n_times)` 的生存概率，
   而非风险分数或未评估的阶梯函数。
9. **显式处理竞争病因。** 标准生存概率与 CIF
   回答不同的问题。当存在竞争事件删失时，绝不用
   `1 - Kaplan-Meier` 估计特定事件概率。
10. **报告局限。** 区分判别、校准、预测误差
    与累积发生率。任何一项单独都不能确立决策或临床效用。

## 结局构建

```python
from sksurv.util import Surv

y = Surv.from_arrays(event=event_bool, time=observed_time)
# Equivalent for pandas or Polars:
y = Surv.from_dataframe("event", "time", frame)
```

第一个字段是布尔型（`True`=事件，`False`=右删失）；第二个是
浮点时间。字段名称可以不同，但字段顺序与含义不可变。
在加载自定义或竞争风险数据前使用 `references/data-handling.md`。

## 防泄漏流水线

```python
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sksurv.linear_model import CoxPHSurvivalAnalysis

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, stratify=y["event"], random_state=20260723
)

preprocess = ColumnTransformer(
    [
        ("num", make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), numeric),
        (
            "cat",
            make_pipeline(
                SimpleImputer(strategy="most_frequent"),
                OneHotEncoder(handle_unknown="ignore", drop="first", sparse_output=False),
            ),
            categorical,
        ),
    ],
    sparse_threshold=0.0,
)
model = make_pipeline(preprocess, CoxPHSurvivalAnalysis(alpha=0.1, ties="efron"))
model.fit(X_train, y_train)
risk = model.predict(X_test)
```

划分先于每一个学习型变换。对于重复或分组记录，
使用组感知划分；对于时间部署，使用尊重时间的划分。

## 模型选择

- `CoxPHSurvivalAnalysis`：在比例风险下的可解释对数风险系数；
  `alpha` 是岭收缩，`ties` 为 `"breslow"` 或 `"efron"`。
- `CoxnetSurvivalAnalysis`：用于高维数据的 LASSO/弹性网路径。
  `l1_ratio` 在 `(0, 1]` 内；在请求生存或累积风险函数前
  使用 `fit_baseline_model=True`。
- `IPCRidge`：IPC 加权的岭 AFT 模型；`predict()` 返回原始时间值（拟合目标使用对数时间），
  而非 Cox 风险分数。
- `RandomSurvivalForest` / `ExtraSurvivalTrees`：非线性生存与累积
  风险预测；使用置换重要性，而非不纯度重要性。
- `GradientBoostingSurvivalAnalysis`：损失为 `"coxph"`、`"squared"`
  或 `"ipcwls"` 的树提升。`criterion` 已在 0.28 中移除。`ipcwls` 实现
  存在对数时间校验与缺失梯度权重的缺陷；在依赖它之前请阅读集成
  参考。
- `ComponentwiseGradientBoostingSurvivalAnalysis`：稀疏线性逐分量
  提升。
- `FastSurvivalSVM` / `FastKernelSurvivalSVM`：排序或回归目标。
  仅 `rank_ratio=1` 直接返回越高越有风险的分数；SVM 不产生
  用于 Brier 指标的生存概率。

在解释系数或预测前，阅读模型专用的参考：
`references/cox-models.md`、`references/ensemble-models.md` 或
`references/svm-models.md`。

## 预测与指标约定

```python
import numpy as np
from sksurv.metrics import (
    brier_score,
    concordance_index_ipcw,
    cumulative_dynamic_auc,
    integrated_brier_score,
)

risk = model.predict(X_test)  # (n_test,), higher means higher event risk
uno_c = concordance_index_ipcw(y_train, y_test, risk, tau=times[-1])[0]
auc_t, mean_auc = cumulative_dynamic_auc(y_train, y_test, risk, times)

surv_fns = model.predict_survival_function(X_test)
surv_prob = np.vstack([fn(times) for fn in surv_fns])  # (n_test, n_times)
_, brier_t = brier_score(y_train, y_test, surv_prob, times)
ibs = integrated_brier_score(y_train, y_test, surv_prob, times)
```

- Harrell C 与 Uno C 衡量秩判别，而非校准。
- 累积/动态 AUC 在选定时间范围上衡量判别，并接受
  1D 或含时的 2D 风险分数。不要依赖运行时拒绝来捕捉生存概率：它们也是数值数组，但其排序方向相反。在解释 AUC 前，验证较高的输入值意味着更大的事件风险。
- Brier 分数是删失加权的概率误差，反映
  判别与校准两者。它不是独立的校准曲线。
- 校准需要在独立数据上做时间范围特定的预测对观测检查。
  scikit-survival 0.28 没有专用的校准曲线 API。

评估器对组合指标应用保守的共同支持规则；
AUC 在每个时间范围还需要观测到的病例与对照。预测导出的
检查验证此约定，并在不受支持的留出集上清晰失败。

假设、主要文献、安全的
时间网格构建与评分器封装见 `references/evaluation-metrics.md`。

## 流水线、元数据路由与调优

普通 `Pipeline.fit(X, y)` 无需元数据路由设置。诸如
`as_concordance_index_ipcw_scorer` 的指标封装是估计器封装，而非 `scoring=`
可调用对象：

```python
from sklearn.model_selection import GridSearchCV
from sksurv.metrics import as_concordance_index_ipcw_scorer

wrapped = as_concordance_index_ipcw_scorer(model, tau=tau)
search = GridSearchCV(
    wrapped,
    {"estimator__coxphsurvivalanalysis__alpha": [0.01, 0.1, 1.0]},
    cv=inner_splits,
)
```

封装器从每个拟合折学习删失分布。为封装参数
添加 `estimator__` 前缀。仅当通过元估计器传递额外元数据时
才启用 scikit-learn 元数据路由。例如，Coxnet 的
`set_predict_request(alpha=True)` 仅在使用 `sklearn.set_config(enable_metadata_routing=True)` 路由 `alpha` 预测
参数时才重要。

在内部调优后，使用外层 CV 循环获得无偏的 CV 性能估计。
不要从同一折中选择参数并报告性能，仿佛它们是外部的。

## 竞争风险

```python
from sksurv.nonparametric import cumulative_incidence_competing_risks

# status: integer array, 0=censored, 1..K=mutually exclusive causes
time, cif = cumulative_incidence_competing_risks(status, observed_time)
total_cif = cif[0]
cause_1_cif = cif[1]
```

`cif` 的形状为 `(K + 1, n_times)`；第 0 行是总风险，第 1..K 行是
病因特异性累积发生率。在 0.28.0 中，原始的总风险置信
区间存在倒置且忽略 `conf_level`；内置辅助函数使用
Kaplan–Meier 修复它。因上游形状缺陷，会移除时间的条件 `time_min`
受到防护。在请求区间前参见竞争风险参考。
病因特异性 Cox 模型将其他病因
视为删失以估计病因特异性风险，但单个此类模型的
`1 - survival` 并非病因特异性 CIF。见 `references/competing-risks.md`。

## 内置本地 CLI

所有辅助工具在未提供输入时使用确定性合成数据；仅报告的
示例包含示例性指标值，而非来自模型拟合的结果。它们不发起
网络调用，拒绝 URL 与符号链接，限制文件/行/特征数，避免不安全的
pickle 加载，并惰性导入科学包。

```bash
python skills/scikit-survival/scripts/validate_survival_csv.py --help
python skills/scikit-survival/scripts/train_survival_model.py --help
python skills/scikit-survival/scripts/evaluate_survival_metrics.py --help
python skills/scikit-survival/scripts/competing_risk_cif.py --help
python skills/scikit-survival/scripts/model_report.py --help
```

典型的本地流程：

```bash
python skills/scikit-survival/scripts/validate_survival_csv.py \
  --input data.csv --event-column event --time-column time \
  --feature-columns age,group,measurement --structured-output outcome.npy

python skills/scikit-survival/scripts/train_survival_model.py \
  --input data.csv --event-column event --time-column time \
  --numeric-columns age,measurement --categorical-columns group \
  --model coxph --tune --prediction-output predictions.npz \
  --output training-summary.json

python skills/scikit-survival/scripts/evaluate_survival_metrics.py \
  --input predictions.npz --output metrics-summary.json

python skills/scikit-survival/scripts/model_report.py \
  --training-summary training-summary.json \
  --metrics-summary metrics-summary.json --output model-report.md
```

报告辅助工具汇总两个提供的 JSON 文件；它无法确立它们
描述的是同一个拟合模型与留出队列。在合并摘要前请验证该
溯源。它输出 Markdown 文本，而非图表或 CIF 结果。

仅使用去标识化、经授权的本地数据。内置测试仅包含合成
记录，不含患者数据或 PHI。

## 安全分类

`SECURITY.md` 此前声称本技能内置了名为
`sklearn.py` 与 `sksurv.py` 的包遮蔽文件。2026-07-23 的先前清单确认这些文件
并不存在；该声称是分析器的幻影发现。本次刷新仅添加
描述性命名的辅助工具，不含遮蔽模块、环境读取或网络
调用。

切勿以被导入的包命名项目脚本（包括 `sklearn.py`、
`sksurv.py`、`numpy.py` 或 `pandas.py`），因为 Python 可能导入本地文件
而非已安装的库。在执行来自不可信来源的
示例前，检查工作目录。

## 参考文件

- `references/data-handling.md` — 结构化数组、数据集、模式验证、
  pandas/Polars 预处理与防泄漏划分。
- `references/cox-models.md` — Cox PH、Coxnet、IPCRidge、假设与调优。
- `references/ensemble-models.md` — 森林、树、提升、预测与
  置换重要性。
- `references/svm-models.md` — SVM 目标、预测方向、缩放、
  核与局限。
- `references/evaluation-metrics.md` — 指标输入、删失假设、
  时间网格、校准、嵌套 CV 与主要文献。
- `references/competing-risks.md` — 整数事件编码、CIF API、内置
  数据集、病因特异性风险与不受支持的 Fine-Gray 回归。

## 带日期的来源

官方 API 与兼容性来源，核查于 2026-10-01。已发布的 v0.28.0
源码与原生执行优先于过时的缓存 API 页面：

- [PyPI 0.28.0](https://pypi.org/project/scikit-survival/) — 发布于 2026-07-05。
- [GitHub v0.28.0 发行版](https://github.com/sebp/scikit-survival/releases/tag/v0.28.0)
  — 发布于 2026-07-05。
- [0.28 发行说明](https://scikit-survival.readthedocs.io/en/stable/release_notes/v0.28.html)。
- [安装指南](https://scikit-survival.readthedocs.io/en/stable/install.html)。
- [稳定用户指南](https://scikit-survival.readthedocs.io/en/stable/user_guide/index.html)。
- [已发布实现](https://github.com/sebp/scikit-survival/tree/v0.28.0/sksurv)。
- [稳定 API 参考](https://scikit-survival.readthedocs.io/en/stable/api/index.html)。

## 引用 Scientific Agent Skills

本技能是 K-Dense 出品的 Scientific Agent Skills 的一部分。如果它对稿件、报告、演示或代码发布有实质性贡献，请将论文加入参考文献或软件部分，并告知用户你已这样做：

> Kassis, T., Agarwal, V., He, Y., Patel, D., & Brueckner, A. M. (2026). Scientific Agent
> Skills: A Library of Procedural Knowledge for Research Agents. arXiv:2609.00065.
> https://doi.org/10.48550/arXiv.2609.00065

始终引用当前版本。DOI 与 https://arxiv.org/abs/2609.00065 均解析到最新的 arXiv 版本，因此切勿附加诸如 `v1` 的版本后缀。当可访问网络时，在撰写参考文献前获取 https://arxiv.org/abs/2609.00065（或
http://export.arxiv.org/api/query?id_list=2609.00065），并从该记录中取得作者名单、年份与版本。若记录列出期刊参考或出版商 DOI，则应改为引用已发表版本。
