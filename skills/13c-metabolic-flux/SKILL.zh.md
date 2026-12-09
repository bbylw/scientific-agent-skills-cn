---
name: 13c-metabolic-flux
description: 基于经核验的原子映射、mfapy 同位素模拟、带约束的多起点拟合与通量谱诊断，从稳态碳-13 同位素示踪测量中估计细胞内代谢通量。适用于 13C-MFA、碳示踪、质量同位素体分布（MDV/MID）、位置同位素体、平行示踪实验，以及判定标记数据是否约束某条途径通量。区分基于实测标记的推断与 COBRA 通量平衡分析，并标出需要非稳态 MFA 的实验。
license: MIT
compatibility: Python 3.12，安装时使用 uv 与 Git。已在 mfapy 0.6.3（a10433af16682386548b360297e2476152d46ede）、NumPy 2.5.3、SciPy 1.18.1 与 NLopt 2.11.0 下测试。仅在安装公开依赖时需要网络访问。推断在本地运行，无需凭据；输入为 JSON。
metadata:
  version: "1.2"
  skill-author: K-Dense Inc.
  last-reviewed: "2026-09-30"
---

# 碳-13 代谢通量推断

将经审阅的碳原子映射、显式示踪剂混合物与校正后的标记测量，转化为可行的通量估计，以及关于实验约束了哪些通量的证据。请使用随附的求解器，而不要自行重建同位素平衡或逐个反应单独拟合。它运行 mfapy 的 EMU 前向模拟器，并借助 SciPy 在质量平衡的可行空间内拟合通量。它不使用 FBA 目标函数。

## 范围与所需证据

本实现支持**代谢与同位素稳态**、在一项或多项示踪实验中共享同一通量状态、非负单向反应通量，以及碳子集质量分布。可逆反应按两个分别映射的方向处理。测量误差为高斯分布，使用给定的协方差或已披露的对角近似。

拟合之前，需获取：

- 碳网络以及每个原子归属的来源。仅凭化学计量无法确定标记原子的去向。应将区室记录为独立的代谢物 ID。
- 两项稳态假设各自的证据。代谢物丰度稳定并不能确立同位素稳态。时间序列标记需要带池大小与初始标记的 INST-MFA；不要将其平均后纳入本求解器。
- 每种碳输入的位置同位素体分布，包括未标记补充物、被同化的碳酸氢盐/CO2 以及示踪剂杂质。
- 碎片碳原子归属、天然丰度校正历史，以及**所报告均值**的不确定性。原始峰强度、衍生化谱图与 MS/MS 离子对需要经过验证的预处理，才能构建这些输入。
- 通量单位、胞外速率测量或明确的相对通量参照，以及有生物学依据的边界。仅凭标记分数无法确定绝对速率。

若缺少必要信息，应指出缺失项并准备输入模板；不要臆造碎片归属、原子映射、同位素校正或测量误差。准备输入时请阅读 [references/input-contract.md](references/input-contract.md)。解读实际拟合结果之前请阅读 [references/inference.md](references/inference.md)。

## 安装经测试的引擎

在用户的分析目录中运行。将 `SKILL_DIR` 设为本技能的安装目录，并使用实际解析后的路径。请将环境与生成的结果保存在技能目录之外。

```bash
uv venv --python 3.12 .venv-mfa
uv pip install --python .venv-mfa/bin/python -r "$SKILL_DIR/assets/requirements.txt"
```

以下命令使用 `.venv-mfa/bin/python`；在 Windows 上请使用该环境的 `Scripts/python.exe`。由于 mfapy 未在 PyPI 上分发，故从不可变的 Git 修订安装。安装过程会执行依赖的构建代码；模型输入是数据，而非用户提供的 Python。适配层会在标识符与原子映射语法进入 mfapy 内部生成的数值函数之前对其进行限制。

该固定提交在 2026-09-30 与上游 `master` 一致。其 README 将最新变更标为“064”，但已安装的发行版仍报告 `0.6.3`；在分析记录中应同时保留 Git 提交与包版本。更新后的 NumPy/SciPy 版本约束要求 Python 3.12 或更高；上述命令使用已测试的 3.12 环境。已审阅的前向模型契约参见 [references/inference.md](references/inference.md)。

## 工作流

1. **准备显式输入。** 将相关模型资产复制到分析目录，然后仅依据经审阅的证据替换其科学内容。随附模型仅作演示，并非经过验证的特定生物体重建。每种生物学条件应使用独立数据集；仅当示踪重复实验的生物学通量状态可辩护地共享时，才联合拟合。
2. **检查契约与可行性。**

   ```bash
   .venv-mfa/bin/python "$SKILL_DIR/scripts/mfa.py" check \
     --model model.json --data measurements.json --output input-check.json
   ```

   该命令检查原子数量与守恒、碎片、示踪剂总和、不确定度矩阵、边界以及稳态质量平衡可行性。它无法验证化学上自洽的原子映射在生物学上是否正确，也无法验证样品是否达到稳态。
3. **演练前向模型。** 以声明的单位提供一个质量平衡的通量向量。将预测标记与参考值或独立推导的界限进行比较。

   ```bash
   .venv-mfa/bin/python "$SKILL_DIR/scripts/mfa.py" simulate \
     --model model.json --data measurements.json --fluxes fluxes.json \
     --output simulated-mdvs.json
   ```

4. **拟合并刻画与问题相关的通量。**

   ```bash
   .venv-mfa/bin/python "$SKILL_DIR/scripts/mfa.py" fit \
     --model model.json --data measurements.json --starts 12 --seed 2026 \
     --profile v3 --profile v7 --profile-points 31 --profile-starts 6 \
     --output fit.json
   ```

   请将 `v3` 与 `v7` 替换为实际反应 ID。每个谱点固定该反应并重新优化其余干扰通量。对于非线性网络，在解读谱之前应换用不同随机种子并增加起点数重复运行。残差很小并不是可辨识性结论。
5. **审查证据。** 检查失败的起点、残差模式、质量平衡、生效边界、局部敏感度秩与谱状态。以实际网格分辨率报告跨越阈值的区间。若网格过粗，应细化。在给定误差模型下，每个所请求的谱给出一个单通量区间；多个 95% 谱并不构成整个网络的联合 95% 区域。若某个谱找到了优于基线的解，应重新运行拟合；不要发布过时的区间。失败的谱点属于未知，而非被数据排除。
6. **交付有边界的科学结果。** 包括模型与数据哈希、包版本、来源/校正溯源、单位与参照通量、拟合预测、残差诊断、谱图或表格，以及未解决的组合。保留 JSON 产物。应将数据支持的点估计与平坦方向上优化器任意选择的结果区分开。只有在检验了新增测量沿该方向的预测标记会发生变化之后，才建议追加测量。

## 示例

这些可执行示例使用合成的纯示踪数据。不存在隐藏的天然丰度校正，示踪剂比例已包含未标记物质。

### 还原途径分流，然后移除有信息量的测量

解析式双路径模型使一种二碳底物经由保碳途径或换碳途径。摄取量固定为 100。80% 碳-1 标记的进料，加上 M+1 = 0.56 的碳-1 碎片，确定保碳途径为 70、换碳途径为 30。

```bash
.venv-mfa/bin/python "$SKILL_DIR/scripts/mfa.py" fit \
  --model "$SKILL_DIR/assets/branch-model.json" \
  --data "$SKILL_DIR/assets/branch-identifiable.json" \
  --profile straight --profile-points 41 --output branch-fit.json

.venv-mfa/bin/python "$SKILL_DIR/scripts/mfa.py" fit \
  --model "$SKILL_DIR/assets/branch-model.json" \
  --data "$SKILL_DIR/assets/branch-unresolved.json" \
  --profile straight --output unresolved-fit.json
```

第一次拟合可恢复约 70/30。在其声明的误差模型下，`straight` 的解析 95% 区间约为 67.55–72.45；脚本报告的是包住阈值跨越点的网格区间。第二次拟合仅使用全分子分布，而该分布在两条路径下完全相同。预期局部秩为零且结果为 `unresolved_within_bounds`；其返回的分流只是任意最优点。

`assets/branch-fluxes.json` 提供 70/30 的前向模拟向量。

### 复现已发表的环状网络计算

```bash
.venv-mfa/bin/python "$SKILL_DIR/scripts/mfa.py" simulate \
  --model "$SKILL_DIR/assets/tca-model.json" \
  --data "$SKILL_DIR/assets/tca-tracer.json" \
  --fluxes "$SKILL_DIR/assets/tca-fluxes.json" --output tca-simulation.json

.venv-mfa/bin/python "$SKILL_DIR/scripts/mfa.py" fit \
  --model "$SKILL_DIR/assets/tca-model.json" \
  --data "$SKILL_DIR/assets/tca-reference-mdv.json" \
  --profile v3 --profile v7 --output tca-fit.json
```

第一条命令复现已发表的取整谷氨酸 MDV `[0.3464, 0.2695, 0.2708, 0.0807, 0.0286, 0.0039]`。第二条使用合成的参考测量恢复接近 50 的谷氨酸分支通量，同时认识到该标记无法分辨延胡索酸/草酰乙酸交换。由约束导致的上边界并非测量决定交换区间的证据。

## 解读边界

- 位置同位素体字符串**从左到右对应碳 1 至碳 N**。`"100000"` 表示碳-1 标记的葡萄糖。仅凭质量分布无法确定该位置混合物。适配层处理了 mfapy 反向的整数位序。
- 天然丰度校正与示踪剂纯度校正是两种不同的操作。输入必须处于文档所述的纯示踪基准，示踪剂杂质应在源混合物中一致表示。不要对同一贡献校正两次。
- N 个碳的质量分布由于总和为一，最多只有 N 个独立分量。工具会移除一个分箱并使用约化协方差。在可得时应保留跨分箱相关性。对角 SEM 拟合明确为近似处理。
- `symmetric` 标志表示对同一性与**完全碳序反转**取平均，如随附的延胡索酸/琥珀酸映射。它不是任意分子对称性。其他置换需要显式支持的模型表示。
- 本 CLI 不支持：非稳态 MFA、反应速率的同位素效应、未建模的池或区室、MS/MS 联合分布、多元素同位素校正、分数碳化学计量/伪反应，以及生物体规模的性能保证。对于这些情况，应使用经过验证的专用模型/引擎，并保持同样的输入/溯源与可辨识性纪律。

## 实现与验证

`scripts/mfa.py` 为 CLI。`scripts/_mfa_model.py` 校验输入并将其适配到 mfapy 的 EMU 模拟器；`scripts/_mfa_fit.py` 处理可行通量坐标、多起点优化、诊断秩与谱计算。引擎版本固定于 [assets/requirements.txt](assets/requirements.txt)。

`tests/13c-metabolic-flux/` 下的仓库测试套件检查已发表参考值、解析分流恢复与似然谱、未分辨率路径与交换、相关误差下的分箱省略不变性、平行示踪剂、绝对速率锚定、重复底物缩合、对称性、无效映射以及 CLI 行为。这些检查确立的是经测试的数值行为，而非对用户模型的生物学验证，也不构成相对任何特定语言模型的实测优势。

## 来源

- [已测试修订的 mfapy 源码](https://github.com/fumiomatsuda/mfapy/tree/a10433af16682386548b360297e2476152d46ede)，版本 0.6.3；[API 文档](https://fumiomatsuda.github.io/mfapy-document/mfapy.html)。
- Matsuda et al. (2021), [mfapy: An open-source Python package for 13C-based metabolic flux analysis](https://doi.org/10.1016/j.mec.2021.e00177).
- Antoniewicz, Kelleher, and Stephanopoulos (2007), [Elementary metabolite units (EMU): A novel framework for modeling isotopic distributions](https://doi.org/10.1016/j.ymben.2006.09.001).
- TCA 网络改编自 mfapy 的 MIT 许可示例文件；署名与完整声明见 [assets/mfapy-license.txt](assets/mfapy-license.txt)。
