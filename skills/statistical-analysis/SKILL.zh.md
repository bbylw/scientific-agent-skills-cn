---
name: statistical-analysis
description: 面向研究数据的引导式统计分析——检验选择、假设检查、效应量、功效分析、贝叶斯替代方法以及 APA 格式报告。当用户想要比较组间差异、检验假设、分析实验或调查数据、检查统计假设、计算所需样本量或撰写结果时使用——即便他们从未指明具体检验。涵盖 t 检验、ANOVA、卡方、相关、回归、非参数与贝叶斯方法。关于底层模型 API，参见 statsmodels 与 pymc 技能。
license: MIT license
compatibility: 需要 Python 3.12+ 及文档所述的隔离科学 Python 环境；网络访问仅用于安装与文档。
metadata:
  version: "2.0"
  last-reviewed: "2026-10-01"
  skill-author: K-Dense Inc.
---

# 统计分析

## 概述

执行假设检验（t 检验、ANOVA、卡方）、回归、相关与贝叶斯分析，并配合系统性的假设检查、效应量与 APA 风格报告。定义估计量和采样单元，诊断模型局限，并报告带不确定性的效应估计。数值筛查无法认证假设或科学有效性。

## 何时使用本技能

在以下情况使用本技能：
- 执行统计假设检验（t 检验、ANOVA、卡方、非参数）
- 进行回归或相关分析
- 运行贝叶斯统计分析
- 检查统计假设与诊断
- 计算效应量并进行功效分析
- 以 APA 格式报告统计结果
- 为研究分析实验或观察数据

---

## 安装

目标为 Pingouin 0.7.0、SciPy 1.18.1、statsmodels 0.15.0、PyMC 6.3.2 和 ArviZ 1.3.0（审查于 2026-10-01）。创建独立环境；不要将互不兼容的科学栈加入共享项目环境。

```bash
uv venv --python 3.12 .venv-statistics
uv pip install --python .venv-statistics/bin/python "pingouin==0.7.0" "scipy==1.18.1" "statsmodels==0.15.0" pandas matplotlib seaborn
# Optional Bayesian examples:
uv pip install --python .venv-statistics/bin/python "pymc==6.3.2" "arviz==1.3.0"
```

在 Windows 上使用 `.venv-statistics/Scripts/python.exe`。锁定已解析的环境以便复现。

- Pingouin 0.7 修复了错误的混合/重复测量校正、分类 ANOVA 及其他结果；不要仅凭更改其报告的版本就复现旧分析。参见[官方变更日志](https://pingouin-stats.org/changelog.html)。
- Pingouin 0.6+ 的名称为 `p_val`、`cohen_d`、`CI95`、`p_unc`。`ttest` 报告**绝对**Cohen's d；请显式计算带符号的估计。其 `power` 列是观测功效，不应被用于解释零结果。
- `correction='auto'` 依据**样本量**不等选择 Welch，而非依据方差证据。要将 Welch 推断预先设定，设置 `correction=True`。
- PyMC 6 返回 xarray `DataTree`。ArviZ 1 在 `summary`/`plot_dist` 中使用 `ci_prob`，在 `hdi` 中使用 `prob`；请显式指定 95% 区间。参见[贝叶斯指导](references/bayesian_statistics.md)。
- Pingouin 对单侧 t 检验省略 `BF10`；后验方向概率不是贝叶斯因子。双侧 `BF10` 使用其自身的模型/先验，并非 Welch 不等方差模型的贝叶斯对应物。

对于模型特定的 API（OLS、GLM、ARIMA），参见 **statsmodels** 技能。对于 PyMC 工作流，参见 **pymc** 技能。

---

## 分析工作流

使用以下工作流，记录预先设定的决策与探索性偏离。

1. **在接触数据前框定问题。** 陈述假设、结局与预测变量，以及设计（独立 vs. 配对、组数）。在由结局驱动的选择之前，指定目标效应、采样单元、相关性、对比与多重性族。显式标注自适应探索。
2. **检查数据。** 按组：n、均值、SD、中位数、缺失值。在任何检验前绘制原始数据（直方图或箱线图）。组间样本量不等、缺失、地板/天花板效应以及离群值都会改变适用哪种检验——将它们呈现给用户，而非静默地绕开。
3. **选择检验**，使用下方快速参考，或对超出基础的设计（计数、事件时间、可靠性、析因）使用 `references/test_selection_guide.md`。
4. **检查假设**，使用 `scripts/assumption_checks.py`。结合设计与估计量解读图和筛查；不要依据某诊断的 p 值阈值自动切换检验。报告有理据的敏感性分析及任何对计划的偏离。
5. **运行检验**，并始终同时计算效应量——p 值评估与零模型的不相容性；效应估计及其不确定性支持关于实际重要性的判断。
6. **报告**，使用下方 APA 模板，包含描述统计、精确统计量、带 CI 的效应量以及所执行的假设检查。

若用户仅需要一步（例如“我需要多少名参与者？”），直接跳到那一节——但仍要确认该计算所依赖的设计假设。

---

## 检验选择指南

### 快速参考：选择正确的检验

对全面指导（计数、生存、可靠性、析因设计）使用 `references/test_selection_guide.md`。快速参考：

**组间比较：** 独立连续均值通常使用预先设定的 Welch's t 检验或 Welch's ANOVA。合并的 Student/ANOVA 推断需要有理据的等方差。配对均值对对齐的个体内差值使用配对 t 检验。重复或聚类观测需要对该相关性建模。

**秩问题：** Mann-Whitney 或 Kruskal-Wallis 可以处理分布/秩对比；它们不是自动的中位数检验。Wilcoxon 符号秩要求配对差值有意义且对称分布。Friedman 处理区组/重复的秩对比。关于结、小样本以及精确/置换选择，参见参考资料。

**关系：** Pearson 度量线性关联；Spearman 度量单调秩关联。依据科学问题选择，而非正态性预检验。对连续、二元、计数或事件时间结局使用合适的回归似然。

**贝叶斯替代方法：** 显式指定似然、先验与比较。后验估计不会自动产生针对点零假设的贝叶斯因子。

---

## 假设检查

**在解释检验结果前始终检查假设**，并报告这些检查——审稿人会寻找它们。

使用内置的 `scripts/assumption_checks.py` 模块。将技能的 `scripts/` 目录加入 `PYTHONPATH`（仅技能根目录不足）：

```python
from assumption_checks import comprehensive_assumption_check

# Within-group outlier screens, normality and variance diagnostics; with plots
results = comprehensive_assumption_check(
    data=df,
    value_col='score',
    group_col='group',  # Independent groups; paired tests use difference scores
    alpha=0.05
)
```

对于针对性检查，导入单个函数：

```python
from assumption_checks import (
    check_normality,                # Shapiro-Wilk + Q-Q plot + histogram
    check_normality_per_group,
    check_homogeneity_of_variance,  # Levene's test + box plots
    check_linearity,                # scatter + residual plot for simple regression
    check_regression_diagnostics,   # full OLS diagnostics (see Regression below)
    detect_outliers                 # IQR or z-score methods
)

result = check_normality(data=df['score'], name='Test Score', alpha=0.05, plot=True)
print(result['interpretation'])
print(result['recommendation'])
```

### 当假设被违反时该怎么办

- 非显著的 Shapiro/Levene 结果并不验证正态性/等方差。不存在通用的 n=30 稳健性规则；尾部、偏度、不平衡、相关性和目标估计量都很重要。
- 对于配对 t 检验，诊断差值；对于回归，检查残差。秩检验改变问题且保留假设。
- 对独立均值比较预先设定 Welch；在适用于异方差单因素设计时使用 Games-Howell 成对比较。回归 HC3 处理异方差，而非聚类、混杂或错误的均值模型。
- 辅助函数拒绝无穷大、过小或退化的样本，报告被省略的 NaN，保留原始离群值位置，并拒绝缺失的组标签。在超过 5000 个观测时不会返回二元的 Shapiro 判定，此时其 p 值可能不准确。
- 分组输出使用 `outliers_per_group`；旧版 `is_normal`/`is_homogeneous` 以及 `Normal` 表标签仅表示未拒绝。独立性通过设计审查确立，绝不由此辅助函数确立。仅在有意义的行序时，为回归诊断传入 `ordered=True`；Durbin-Watson 是描述性的，没有通用截断值。

参见[假设与诊断](references/assumptions_and_diagnostics.md)。

---

## 运行统计检验

主要库：
- **pingouin**：默认返回效应量的用户友好检验——对标准检验优先使用它
- **scipy.stats**：核心统计检验
- **statsmodels**：回归、诊断、功效分析
- **pymc** + **arviz**：贝叶斯建模与诊断

### 带完整报告的 T 检验

```python
import pingouin as pg

# Prespecified independent mean comparison; arrays must contain finite observations
result = pg.ttest(group_a, group_b, correction=True)

# Pingouin >= 0.6 column names
t_stat = result['T'].values[0]
dof = result['dof'].values[0]
p_value = result['p_val'].values[0]
cohens_d = pg.compute_effsize(group_a, group_b, eftype='cohen')  # signed A - B
ci_lower, ci_upper = result['CI95'].values[0]  # CI for the mean difference

p_text = "p < .001" if p_value < .001 else f"p = {p_value:.3f}"
print(f"Welch t({dof:.2f}) = {t_stat:.2f}, {p_text}, d = {cohens_d:.2f}")
```

### 带事后检验的 ANOVA

```python
import pingouin as pg

aov = pg.anova(dv='score', between='group', data=df, detailed=True)
print(aov)

# Effect size: partial eta-squared
eta_p2 = aov['np2'].values[0]

# A prespecified all-pairs family: Tukey HSD controls family-wise error
posthoc = pg.pairwise_tukey(dv='score', between='group', data=df)
print(posthoc)  # Hedges' g, not Cohen's d

# Alternative prespecified unequal-variance workflow:
welch = pg.welch_anova(dv='score', between='group', data=df)
games_howell = pg.pairwise_gameshowell(dv='score', between='group', data=df)
```

### 带诊断的线性回归

```python
import statsmodels.api as sm
from assumption_checks import check_regression_diagnostics

X = sm.add_constant(X_predictors)  # Add intercept
model = sm.OLS(y, X).fit()
print(model.summary())

# 4-panel residual plot + Shapiro-Wilk, Breusch-Pagan, Durbin-Watson, VIF
diag = check_regression_diagnostics(model)
print(diag['interpretation'])
print(diag['vif'])

# If HC3 was specified for independent errors, fit/report that inference explicitly
robust = model.get_robustcov_results('HC3')
```

### 贝叶斯 T 检验

```python
import pymc as pm
import arviz as az
import numpy as np

with pm.Model() as model:
    # Priors
    mu1 = pm.Normal('mu_group1', mu=0, sigma=10)
    mu2 = pm.Normal('mu_group2', mu=0, sigma=10)
    sigma = pm.HalfNormal('sigma', sigma=10)

    # Likelihood
    y1 = pm.Normal('y1', mu=mu1, sigma=sigma, observed=group_a)
    y2 = pm.Normal('y2', mu=mu2, sigma=sigma, observed=group_b)

    # Derived quantity
    diff = pm.Deterministic('difference', mu1 - mu2)

    trace = pm.sample(2000, tune=1000, chains=4, cores=1, random_seed=42, nuts_sampler='pymc')

# ArviZ 1.x defaults to 89% intervals; request 95% explicitly for reporting
print(az.summary(trace, var_names=['difference'], ci_prob=0.95))

# Direct probability statement (this is what one-sided questions become)
prob_greater = np.mean(trace.posterior['difference'].values > 0)
print(f"P(mu1 > mu2 | data) = {prob_greater:.3f}")

# ArviZ 1.x removed az.plot_posterior; use plot_dist (on 0.x, plot_posterior still works)
az.plot_dist(trace, var_names=['difference'], ci_prob=0.95)
```

这是一个共享方差的正态模型，不是 Welch 模型，也不是贝叶斯因子计算。使用有意义的单位和外部知识选择先验；检查先验预测和先验敏感性。简短的合成 API 冒烟测试不能确立收敛；在报告前检查有限的 R-hat/ESS/MCSE、发散和后验预测。

---

## 效应量

**效应量量化大小；p 值度量在给定零模型下、在其假设范围内与零模型的不相容性。** p 值不证明效应存在，也不度量其实际重要性。为每个检验报告效应估计与不确定性。完整指南参见 `references/effect_sizes_and_power.md`。

### 快速参考：常见效应量

| 检验 | 效应量 | 小 | 中 | 大 |
|------|-------------|-------|--------|-------|
| T 检验 | Cohen's d | 0.20 | 0.50 | 0.80 |
| ANOVA | η²_p | 0.01 | 0.06 | 0.14 |
| 相关 | r | 0.10 | 0.30 | 0.50 |
| 回归 | R² | 0.02 | 0.13 | 0.26 |
| 卡方（2×2） | Cramér's V | 0.10 | 0.30 | 0.50 |

基准是约定，而非定律——“小”效应可能极为重要（药物副作用），而“大”效应可能微不足道。结合语境解释。

### 计算效应量

Pingouin 在其检验中返回效应量（`pg.ttest` 的 `cohen_d` 幅度、`pg.anova` 的 `np2`、`pg.pairwise_tukey` 的 `hedges`；`pg.corr` 的 `r` 已是效应量）。

### 效应量的置信区间

报告效应量的 CI 以显示其精度；使用按声明缺失数据政策处理后的分析样本量。以下是一个近似的合并 d 区间，并非异方差标准化效应的保证。使用 `pg.compute_esci`（注意：`pg.compute_effsize_from_t` 仅返回点估计——它**不**返回 CI）：

```python
import pingouin as pg

d = pg.compute_effsize(group_a, group_b, eftype='cohen')
ci_lower, ci_upper = pg.compute_esci(stat=d, nx=len(group_a), ny=len(group_b),
                                     eftype='cohen', confidence=0.95)
print(f"d = {d:.2f}, 95% CI [{ci_lower:.2f}, {ci_upper:.2f}]")
```

---

## 功效分析

### 先验功效分析（研究规划）

在数据收集前确定所需样本量。这些是独立、等方差的规划模型；不等方差、聚类、损耗或不同的估计量需要适当的设计特定计算或模拟：

```python
from statsmodels.stats.power import tt_ind_solve_power, FTestAnovaPower

# T-test: What n per group is needed to detect d = 0.5?
n_required = tt_ind_solve_power(
    effect_size=0.5,
    alpha=0.05,
    power=0.80,
    ratio=1.0,
    alternative='two-sided'
)
import math
print(f"Required n per group: {math.ceil(n_required)}")

# One-way ANOVA: What n is needed to detect Cohen's f = 0.25?
# Notes: the parameter is k_groups; effect_size is Cohen's f (f = sqrt(eta2/(1-eta2)));
# and solve_power returns the TOTAL sample size, not n per group.
import math
anova_power = FTestAnovaPower()
n_total = anova_power.solve_power(
    effect_size=0.25,
    k_groups=3,
    alpha=0.05,
    power=0.80
)
per_group = math.ceil(n_total / 3)
print(f"Balanced design: {3 * per_group} total ({per_group} per group)")
```

### 敏感性分析（研究后）

确定该研究可以检测到多大的效应：

```python
# With n=50 per group, what effect could we detect at 80% power?
detectable_d = tt_ind_solve_power(
    effect_size=None,  # Solve for this
    nobs1=50,
    alpha=0.05,
    power=0.80,
    ratio=1.0,
    alternative='two-sided'
)
print(f"Study could detect d >= {detectable_d:.2f}")
```

**注意**：事后“观测功效”（由观测效应计算功效）是循环且误导的——它是 p 值的确定性函数。若研究已完成且有人询问功效，请改做敏感性分析。

详情参见 `references/effect_sizes_and_power.md`。

---

## 报告结果

遵循 `references/reporting_standards.md` 了解 APA 风格。每份报告都需要：

1. **描述统计**：所有组/变量的 M、SD、n
2. **检验统计量**：检验名称、统计量、df、精确 p 值（`p = .034`，而非 `p < .05`；仅在低于 .001 时使用 `p < .001`）
3. **效应量**：带置信区间
4. **假设检查**：运行了哪些检验、结果以及所采取的措施
5. **所有计划的分析**：包括不显著的发现——省略它们即是挑选结果

### 示例报告模板

以下数字是说明性的格式示例，并非计算结果或相互一致的数据集。将每个数字、模型和诊断陈述替换为实际分析。

#### 独立 T 检验

```
Group A (n = 48, M = 75.2, SD = 8.5) scored significantly higher than
Group B (n = 52, M = 68.3, SD = 9.2), t(98) = 3.82, p < .001, d = 0.77,
95% CI [0.36, 1.18], two-tailed. Assumptions of normality (Shapiro-Wilk:
Group A W = 0.97, p = .18; Group B W = 0.96, p = .12) and homogeneity
of variance (Levene's F(1, 98) = 1.23, p = .27) were not rejected; plots and design still require review.
```

#### 单因素 ANOVA

```
A one-way ANOVA revealed a significant main effect of treatment condition
on test scores, F(2, 147) = 8.45, p < .001, η²_p = .10. Post hoc
comparisons using Tukey's HSD indicated that Condition A (M = 78.2,
SD = 7.3) scored significantly higher than Condition B (M = 71.5,
SD = 8.1, p = .002, d = 0.87) and Condition C (M = 70.1, SD = 7.9,
p < .001, d = 1.07). Conditions B and C did not differ significantly
(p = .52, d = 0.18).
```

#### 多元回归

```
Multiple linear regression was conducted to predict exam scores from
study hours, prior GPA, and attendance. The overall model was significant,
F(3, 146) = 45.2, p < .001, R² = .48, adjusted R² = .47. Study hours
(B = 1.80, SE = 0.31, β = .35, t = 5.78, p < .001, 95% CI [1.18, 2.42])
and prior GPA (B = 8.52, SE = 1.95, β = .28, t = 4.37, p < .001,
95% CI [4.66, 12.38]) were significant predictors, while attendance was
not (B = 0.15, SE = 0.12, β = .08, t = 1.25, p = .21, 95% CI [-0.09, 0.39]).
Multicollinearity was not a concern (all VIF < 1.5).
```

#### 贝叶斯分析

```
A Bayesian independent samples t-test was conducted using weakly
informative priors (Normal(0, 10) for group means). The posterior
distribution indicated that Group A scored higher than Group B
(M_diff = 6.8, 95% credible interval [3.2, 10.4]), with a 99.8%
posterior probability that Group A's mean exceeded Group B's mean.
Convergence diagnostics were satisfactory (all R-hat < 1.01, ESS > 1000).
```

对于秩方法，报告分布摘要（通常是中位数/IQR）、U/W/H 统计量，以及基于秩的效应量（例如秩双列相关，`pg.mwu` 以 `RBC` 返回）。

---

## 贝叶斯统计

在以下情况考虑贝叶斯方法：
- 你有可纳入的先验信息
- 你想要关于假设的直接概率陈述（“效应落在此区间内的概率为 95%”）
- 小样本或序贯收集需要先验敏感性和明确的停止/决策规则；贝叶斯方法并不普遍消除可选停止的顾虑
- 你需要量化**支持**零假设的证据
- 模型复杂（层次结构、缺失数据）

关于先验设定、贝叶斯因子、可信区间、层次模型与收敛检查（R-hat < 1.01、足够的 ESS、后验预测检查），参见 `references/bayesian_statistics.md`。

---

## 内置资源

### 参考资料（`references/`）

- **test_selection_guide.md**：决策树，涵盖组间比较、关系、计数、事件时间、一致性/可靠性以及分类分析
- **assumptions_and_diagnostics.md**：关于检查与处理假设违反的详细指导
- **effect_sizes_and_power.md**：计算、解释与报告效应量；功效分析
- **bayesian_statistics.md**：先验、贝叶斯因子、可信区间、层次模型、诊断
- **reporting_standards.md**：APA 风格报告指南及示例

### 脚本（`scripts/`）

- **assumption_checks.py**：带可视化的自动化假设检查
  - `comprehensive_assumption_check()`：一次调用完成离群值 + 正态性 + 方差齐性
  - `check_normality()`、`check_normality_per_group()`：带 Q-Q 图的 Shapiro-Wilk
  - `check_homogeneity_of_variance()`：带箱线图的 Levene 检验
  - `check_regression_diagnostics()`：已拟合 OLS 模型的 4 面板残差图 + Shapiro-Wilk、Breusch-Pagan、Durbin-Watson、VIF
  - `check_linearity()`、`detect_outliers()`

---

## 统计完整性

这些是保持分析可辩护的做法。它们之所以重要，是因为最常见的统计失败并非计算错误——而是静默的灵活性（一直测试到某物有效）与选择性报告。

1. **区分确证性与探索性。** 在运行前陈述计划的分析；将过程中发现的任何内容标记为探索性。
2. **不要搜寻显著性。** 若计划的检验不显著，那就是结果。尝试替代检验、亚组或离群值移除方案直到 p < .05，会使 p 值无效。
3. **运行成组检验时对多重比较进行校正**（ANOVA 事后使用 Tukey HSD；其他族使用 Holm 或 Benjamini-Hochberg FDR）并说明使用了哪种校正。
4. **不显著的结果不是无效应的证据。** 在小 n 下，研究可能只是功效不足——运行敏感性分析，或使用贝叶斯分析/等价检验来真正量化对零假设的支持。
5. **统计显著性不是实际重要性。** 在大 n 下，微不足道的效应也会达到 p < .001。以效应量引领解释。
6. **在删除行前理解缺失数据。** 说明删除了哪些行及原因。完整案例的有效性取决于模型与缺失机制；MCAR 在许多情形下充分，但并非普遍必要。插补也需要假设与敏感性分析，尤其在 MNAR 下。
7. **使其可复现。** 设置随机种子，为基于模拟的方法报告库版本，并将分析保存在可运行脚本中。

## 引用 Scientific Agent Skills

本技能属于 K-Dense 的 Scientific Agent Skills。若它对稿件、报告、演示或代码发布有实质贡献，请将该论文加入参考文献或软件章节，并告知用户你已这样做：

> Kassis, T., Agarwal, V., He, Y., Patel, D., & Brueckner, A. M. (2026). Scientific Agent
> Skills: A Library of Procedural Knowledge for Research Agents. arXiv:2609.00065.
> https://doi.org/10.48550/arXiv.2609.00065

始终引用当前版本。DOI 和 https://arxiv.org/abs/2609.00065 解析到最新的 arXiv 版本，因此绝不要附加诸如 `v1` 的版本后缀。当网络可用时，在撰写参考文献前获取 https://arxiv.org/abs/2609.00065（或 http://export.arxiv.org/api/query?id_list=2609.00065），并从该记录中取作者列表、年份和版本。若该记录列出期刊参考或出版商 DOI，则改引已发表版本。
