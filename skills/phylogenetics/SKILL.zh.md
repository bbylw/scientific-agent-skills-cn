---
name: phylogenetics
description: 使用 MAFFT 多序列比对、带 ModelFinder 与分支支持的 IQ-TREE 最大似然法，以及 FastTree 近似推断来构建和分析系统发育树。使用 ETE3 进行树摘要与可视化。适用于同源核苷酸或蛋白质序列、微生物基因树、蛋白质家族，以及需谨慎解读的定年系统发育。
license: Unknown
compatibility: 需要 MAFFT 与 IQ-TREE 3 或 FastTree 可执行文件。可选的树摘要使用 Python 3.12 与 ete3 3.1.3；渲染还需要 PyQt5。可选的修剪需要 trimAl。安装需要网络访问，本地推断不需要。
metadata:
  version: "1.5"
  skill-author: Kuan-lin Huang
  last-reviewed: "2026-10-01"
---

# 系统发育

## 何时使用

当需要对同源位点或蛋白质进行比对、构建基因树、评估分支支持，并生成可解释的树图时，使用本工作流。多位点分区、一致性因子、祖先状态与定年见
[IQ-TREE 参考](references/iqtree_inference.md)。

基因树本身不能确立物种树、传播方向或水平转移。仅有采样日期不足以证成分子钟。

## 版本与安装

已对照 2026-10-01 的官方文档进行核对。执行的冒烟工作流在 Python 3.12 上使用 MAFFT **7.526**、IQ-TREE **3.1.4**、FastTree **2.2.0** 和 ETE3 **3.1.3**。本辅助脚本有意保留 ETE3；ETE4 是另一套 API，并非可直接替换的替代品。ETE3 会导入 `cgi`，该模块在 Python 3.13 中已被移除。原生可执行文件并非 Python 包。

以下为示例安装命令；安装后请核实可执行文件版本：

```bash
conda create -n phylo -c conda-forge -c bioconda mafft iqtree fasttree trimal
conda activate phylo
uv venv --python 3.12 .venv-phylo
uv pip install --python .venv-phylo/bin/python ete3==3.1.3 numpy six
# Optional rendering backend; it can require a working Qt platform plugin.
uv pip install --python .venv-phylo/bin/python PyQt5
```

辅助脚本默认使用 `iqtree3` 与 `FastTree`；若已安装 IQ-TREE 2，可使用 `--iqtree-bin iqtree2`，若 FastTree 的安装名不同，可使用 `--fasttree-bin fasttree`。版本 2 的兼容性经源码核对，并未在本次更新中做运行时测试。所有分析均在本地进行；本技能不调用任何 HTTP API 或远程推断端点。

## 工作流

### 1. 确立生物学输入

- 选取分类单元覆盖适当的同源序列；在假定单一历史能描述所有位点之前，先排查旁系同源、污染与重组。
- 使用唯一且不含空白的 FASTA ID，并单独保存样本元数据表。辅助脚本会拒绝空记录、全缺失记录以及 ID 中包含 Newick 标点的记录。
- 指定 `--type nt` 或 `--type aa`。辅助脚本向 IQ-TREE 传入 `-st DNA` 或 `-st AA`，并显式选择核苷酸/蛋白质的 FastTree 参数。
- 若使用密码子模型，编码 DNA 需要密码子感知的比对。普通的 MAFFT 核苷酸比对不会自动保持读框。
- 保留原始序列、登录号版本、过滤条件、比对结果与确切命令。检查比对长度、缺口、组成与分类单元身份。

### 2. 比对与检查

以下 MAFFT 命令已在小型合成 FASTA 数据上运行验证：

```bash
mafft --auto --thread 1 --inputorder sequences.fasta > aligned.fasta
# L-INS-i: locally alignable homologs, typically small datasets.
mafft --localpair --maxiterate 1000 --thread 1 --inputorder sequences.fasta > linsi.fasta
# E-INS-i: homologs with large internal gaps.
mafft --genafpair --maxiterate 1000 --thread 1 --inputorder sequences.fasta > einsi.fasta
# FFT-NS-i (two refinement cycles), then FFT-NS-2 (progressive).
mafft --retree 2 --maxiterate 2 --thread 1 --inputorder sequences.fasta > fftnsi.fasta
mafft --retree 2 --maxiterate 0 --thread 1 --inputorder sequences.fasta > fftns.fasta
```

`auto` 将选择权交给 MAFFT。仅凭序列数量并不能作为准确性标准。单线程运行可简化可复现性；MAFFT 在多线程下的迭代精修可能在不同运行之间产生不同结果。

修剪是可选的，且必须以比对质量为依据，不能假定其会改善每一棵树。以下 trimAl 命令经文档核对，仅为示例；本次核对未安装 trimAl：

```bash
trimal -in aligned.fasta -out trimmed.fasta -automated1 -fasta
```

记录保留的列/分类单元，并比较对修剪的敏感性。修剪失败必须终止修剪步骤；不得在“trimmed”文件名下静默复制未修剪的输入。随附的辅助脚本不会自动修剪。

### 3. 推断树

使用维护中的辅助脚本，而不要重新编写子进程封装。在技能目录下，确保可执行文件位于 `PATH` 上：

```bash
python scripts/phylogenetic_analysis.py sequences.fasta --type nt --threads 1 \
  --bootstrap 1000 --seed 42 --output-dir results --no-visualization
# Use a reviewed alignment (including any explicit trimming) without realigning.
python scripts/phylogenetic_analysis.py aligned.fasta --aligned --type nt \
  --threads 1 --output-dir reviewed --no-visualization
# Protein FastTree alternative; --threads applies to MAFFT/IQ-TREE, not FastTree.
python scripts/phylogenetic_analysis.py proteins.fasta --type aa --fasttree \
  --threads 1 --output-dir fast_protein --no-visualization
```

标准 IQ-TREE 命令使用 `-m MFP`（包含 FreeRate 模型的 ModelFinder）、`-B 1000`（UFBoot）与 `--alrt 1000`。`-m TEST` 仍受支持，但搜索的模型集更窄。使用 `--model` 指定有科学依据的固定模型。IQ-TREE 检查点会被保留；`--redo` 会显式重启并替换结果。当数据或模型假设变化时，请使用新的输出前缀。

FastTree 对 DNA 使用 `-nt -gtr -gamma`，对蛋白质使用 `-lg -gamma`。其搜索在 Gamma20 重标度之前使用 CAT 近似；它并非完整的 Gamma 模型 ML 搜索。JTT 是 FastTree 的蛋白质默认模型（无 `-jtt` 参数）；核苷酸的 JC 模型通过 `-nt` 且不带 `-gtr` 选择。FastTree 默认使用 **SH 类局部支持**，范围为 **0–1**，而非 UFBoot 百分比。应基于工作负载进行基准测试，而非使用通用的分类单元阈值，来决定使用哪种推断工具。

### 4. 解读支持度、定根与输出

阅读 `.iqtree` 与 `.log`，而不仅看图像。在默认的联合检验中，IQ-TREE 写入以斜杠分隔的 SH-aLRT/UFBoot 标签；请在报告中核实其顺序。UFBoot >=95 与 SH-aLRT >=80 是常见的筛查阈值，而非正确性的证明或后验概率。不要将标准自举的 70% 规则套用于 UFBoot。模型误设、比对错误与采样都可能产生强支持的错误分支；在评估模型违背与 UFBoot 高估时，可考虑 `-bnni`。

可逆替换模型不能推断演化根。除非显式选择 `--outgroup` 或 `--midpoint` 显示选项，辅助脚本会保留所提供树的方向。应从生物学角度选择外群；中点定根假定路径长度足够近似分子钟，仅是一种启发式方法。`--outgroup` 将一个分类单元传给 IQ-TREE 并核实其存在。显示重定根会在其分裂上保留支持标签。两种显示选项都不会生成定年系统发育，也不会覆盖原始推断的树。

主要输出为 `<prefix>.treefile`（IQ-TREE）或 `<prefix>.tree`（FastTree）、比对结果，以及 IQ-TREE 的 `.iqtree`、`.log`、`.ckp.gz`，外加可选的支持度文件。`.model.gz` 缓存模型选择工作；它并非估计的模型参数报告。请将这些产物一并保存。

### 5. 摘要与可视化

ETE 必须以 `format=1` 将组合的 IQ-TREE 标签读取为内部 **名称**；其默认的数值支持解析器无法解析 `95.2/99`。辅助脚本渲染的是原始文本标签，而非 ETE 的默认支持值。分支统计使用所有原始的非根边，包括零长度边，且不重定根。

```python
# Run from the skill directory in the ETE3 environment.
import sys
sys.path.insert(0, "scripts")
from phylogenetic_analysis import load_tree, tree_summary

tree = load_tree("results/sequences.treefile")
print(tree.get_leaf_names())
print(tree_summary("results/sequences.treefile"))
```

如需渲染，省略 `--no-visualization`。ETE3 需要 PyQt5；在无头主机上必须提供合适的 Qt 平台插件。缺少渲染支持只会保留所推断的树不变，并会显式报告。本次核对未实际运行 Qt 渲染。FigTree 或 iTOL 也可显示 Newick；请核实查看器能保留支持标签与分支长度标度。

## 官方参考

- [MAFFT 手册](https://mafft.cbrc.jp/alignment/software/manual/manual.html) 与 [线程](https://mafft.cbrc.jp/alignment/software/multithreading.html)
- [IQ-TREE 快速入门](https://iqtree.github.io/doc/Quickstart)、[当前发布版](https://github.com/iqtree/iqtree3/releases)、[模型假设](https://iqtree.github.io/doc/Assessing-Phylogenetic-Assumptions)
- [FastTree 手册](https://morgannprice.github.io/fasttree/)
- [ETE3 树解析](https://etetoolkit.org/docs/latest/tutorial/tutorial_trees.html) 与 [绘制](https://etetoolkit.org/docs/latest/tutorial/tutorial_drawing.html)
- [trimAl 手册](https://vicfero.github.io/trimal/)
