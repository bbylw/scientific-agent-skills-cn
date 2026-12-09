---
name: scvelo
description: 使用 scVelo 从剪接与未剪接单细胞 RNA 计数执行 RNA 速率分析。拟合确定性或动力学模型，检查基因相图，构建速率图，估计相对潜在时间，并对速率相关基因排序。适用于方向性轨迹假设与动力学模型诊断，与 Scanpy 配合使用；速率本身并不能确立细胞命运或因果驱动因素。
license: BSD-3-Clause
compatibility: 经测试的技术栈需要 Python 3.13 与 scvelo 0.3.4、scanpy 1.12.4、anndata 0.13.4、numpy 2.5.3 与 pandas 2.3.3。Loom 导入需要 loompy。本地 H5AD 分析无需网络或凭证。默认随机求解器与 NumPy 2 不兼容。
metadata:
  version: "2.0"
  skill-author: Kuan-lin Huang
  last-reviewed: "2026-10-01"
---

# scVelo RNA 速率

## 何时使用

用于对齐的剪接/未剪接 RNA 计数的动力学分析、方向性轨迹假设、基因级相图与动力学潜在时间。关于假设、转移概率与可选的 CellRank 交接，请使用[模型参考](references/velocity_models.md)。

RNA 速率在某个模型下估计表达导数。平滑箭头不是观测到的细胞运动、谱系追踪、因果驱动因素，也不是未来命运的证据。动力学估计器并非在每个数据集上都自动比稳态估计器更准确。

## 经测试的环境与兼容性

维护的工作流面向 Python 3.13 上的 scVelo **0.3.4**、Scanpy **1.12.4**、AnnData **0.13.4**、NumPy **2.5.3**、pandas **2.3.3**、SciPy **1.18.1**、Matplotlib **3.11.2** 与 loompy **3.0.8**。请使用隔离环境：

```bash
uv venv --python 3.13 .venv-velocity
uv pip install --python .venv-velocity/bin/python \
  scvelo==0.3.4 scanpy==1.12.4 anndata==0.13.4 numpy==2.5.3 \
  pandas==2.3.3 scipy==1.18.1 matplotlib==3.11.2 loompy==3.0.8
```

上述包从缓存解析并在隔离的 `uv` 环境中测试过；上方 shell 路径使用 POSIX 语法。除非包已缓存，否则安装需要网络访问。无需 API 密钥。

- **确定性与动力学模型：** 原生合成拟合、图、相对时间、绘图与 H5AD 往返在此技术栈上均有测试。
- **随机模型：** scVelo 0.3.4 的默认 GLS 标量赋值在 NumPy 2 下失败。Scanpy 1.12 要求 NumPy 2，因此在当前 Scanpy 旁安装 `numpy<2` 并非解决方案。需要一个单独验证过的旧版 Scanpy/NumPy 环境；该旧版技术栈在本次审阅中未执行。辅助工具会在修改数据之前拒绝此组合，且不改变模型。
- **pandas 3：** scVelo 0.3.4 的动力学拟合与部分绘图使用了 pandas 3 不再支持的操作。请保留显式的 pandas 版本固定。
- 上游稳定版教程仍包含已移除的 `scv.read` 与较旧预处理调用。当教程与已安装 API 不一致时，请检查 [0.3.4 源码](https://github.com/theislab/scvelo/tree/v0.3.4)。

## 输入约定

1. 从支持速率的定量器获取剪接与未剪接计数。保留定量器/版本、参考注释、计数模式、样本 ID 与细胞条形码映射。上游定量不在随附脚本范围内。
2. 在 `adata.layers['spliced']` 与 `adata.layers['unspliced']` 中提供 **cells by genes** 矩阵，细胞/基因顺序一致且 ID 唯一。计数必须有限且非负；允许分数计数估计。绝不要使用取对数、缩放、残差化或批次校正后的值作为计数。仅凭数值检查无法确立数据是原始的。
3. 在拟合前检查逐库/簇覆盖度、双细胞、环境 RNA、零计数细胞与注释兼容性。保留原始全基因计数文件。保留基因的备份不会保留被过滤掉的基因。
4. 合并文件时显式解决条形码前缀与基因标识符。不要静默剥离库 ID、通过取交集丢弃大部分细胞，或在不明其重复原因的情况下将重复的生物学 ID 改为唯一。

通过 AnnData 读取 H5AD。scVelo 0.3.4 没有 `scv.read` 或 `scv.DataFrame`：

```python
import anndata as ad
adata = ad.read_h5ad("velocity_counts.h5ad")
```

对于旧版 loom 输入，使用 `ad.io.read_loom('counts.loom', X_name='spliced', sparse=True)`。AnnData 0.13 弃用 loom；请转换为 H5AD 以便后续工作。其 `layers[None]` 是 `X` 的别名：不要删除它，也不要像每个键都是字符串那样遍历所有 layer。辅助工具只访问具名速率 layer。原生 loom 读取与精确、重排后的元数据对齐都由测试覆盖；未使用 AnnData 0.13 的 `write_loom`。

## 运行维护的工作流

[随附脚本](scripts/rna_velocity_workflow.py) 接受本地文件，且启动时绝不下载演示数据集：

```bash
MPLBACKEND=Agg .venv-velocity/bin/python scripts/rna_velocity_workflow.py \
  velocity_counts.h5ad --mode dynamical --groupby clusters \
  --n-top-genes 2000 --n-neighbors 30 --n-jobs 1 --output-dir velocity_results

# Import a loom and align its raw counts to an existing annotation file:
MPLBACKEND=Agg .venv-velocity/bin/python scripts/rna_velocity_workflow.py \
  counts.loom --processed-h5ad annotated.h5ad --groupby clusters \
  --mode deterministic --output-dir velocity_check
```

请从技能目录运行这些命令。输入文件名与生物学注释为示意性；相同的 CLI 与函数在小型生成的动力学夹具上测试过。当注释不可用时省略 `--groupby`。使用 `--no-plots` 可在不计算 UMAP 的情况下进行分析。

辅助工具执行以下步骤：

1. 校验 layer、ID、模型兼容性与分组；拒绝先前生成的矩/速率，以免预处理静默运行两次。
2. 将保留的原始 layer 备份为 `spliced_counts` 与 `unspliced_counts`，并从原始剪接计数重建 `X`。过滤基因，并在线性尺度上归一化 `X` 与两个计数 layer。
3. **仅对 X** 应用 `sc.pp.log1p`，使用 Scanpy 选择高变基因，并在子集化后重建 PCA 与邻居。复用来自无关特征集的过期 PCA/邻居可能静默改变速率模型。
4. 使用显式 Scanpy 图通过 `scv.pp.moments(adata, n_neighbors=None)` 计算 `Ms` 与 `Mu`。矩是稠密的：为多个 cells-by-genes 数组预算内存，而不仅仅是稀疏输入。
5. 对于动力学模式，在调用 `velocity(mode='dynamical')` 之前，对选定基因调用 `recover_dynamics(var_names='all')`；否则拟合所选模型。要求有可用基因与非空速率图。
6. 计算速率一致性与速率伪时间；仅对动力学拟合添加潜在时间。仅当至少有两组且每组至少两个细胞时才对速率相关基因排序。对非有限或恒定的时间/一致性输出在 `uns['velocity_workflow']['diagnostics']` 中记录/警告；恒定伪时间不支持轨迹排序。排序是探索性的。
7. 对于绘图，从重建的图重新计算 UMAP，投影速率，将 PNG 直接保存到请求的目录，然后连同包版本与所选参数保存 H5AD。现有标签仍是注释，而非经校验的细胞身份。

Python 函数会就地修改其参数；传入 `adata.copy()` 以保留原对象。CLI 写入 `output_dir/adata_velocity.h5ad`。版本 2 有意改变了旧版辅助工具的行为：原始 layer 几何被重建，缺失所请求的标签会报错，绘图/并行可被显式控制。运行时间取决于细胞、基因与拟合难度；不存在通用的 10–30 分钟预期。

## 在解读之前检查证据

动力学运行之后（数据集特定的基因选择为示意性）：

```python
import pandas as pd
import scvelo as scv

# Candidate kinetic genes, not experimentally established drivers.
candidates = adata.var['fit_likelihood'].dropna().nlargest(6).index.tolist()
scv.pl.velocity(adata, var_names=candidates, basis='umap', show=False)

# This ranks group-associated velocities, not causal influence or condition DE.
scv.tl.rank_velocity_genes(adata, groupby='clusters', min_corr=0.3)
ranked = pd.DataFrame(adata.uns['rank_velocity_genes']['names'])

scv.tl.velocity_confidence(adata)
scv.pl.scatter(adata, color=['velocity_length', 'velocity_confidence'], show=False)
```

检查剪接对未剪接的相图、诱导与抑制范围内的覆盖度、拟合参数、失败/NaN 拟合与分支特异性动力学。检查对基因集、邻居、子采样与模型假设的敏感性。在可用时，使用时间过程标签、扰动、谱系追踪或标记实验作为独立的方向性证据。仅凭看似合理的 UMAP 无法验证拟合，而不断调参直至箭头匹配期望的故事也不是一种验证策略。

不存在 2,000 个细胞的通用下限、通用的未剪接比例，或根细胞必须具有最高未剪接/剪接比的规则。相关动力学状态的覆盖度与测量质量才是关键。负速率可能代表抑制或模型错误设定；它本身并非 layer 被交换的证据。

## 输出解读

| 字段 | 解读 |
| --- | --- |
| `layers['velocity']` | 处理后基因表达空间中模型估计的导数 |
| `var['velocity_genes']` | 为速率图选择的基因；不同于所有 HVG |
| `layers['Ms']`、`layers['Mu']` | 邻居平均的线性尺度剪接/未剪接表达 |
| `layers['fit_t']` | 基因特异性拟合时间坐标，仅动力学模型 |
| `var['fit_alpha/beta/gamma']` | 模型推断尺度上的拟合速率；非校准的物理速率 |
| `var['fit_likelihood']` | 相对模型拟合诊断；非生物学真实性的后验概率 |
| `uns['velocity_graph']` | 候选转移的稀疏正余弦相关；非行随机 |
| `obsm['velocity_umap']` | 投影向量，仅在嵌入计算/绘图之后 |
| `obs['velocity_pseudotime']` | 基于图的相对排序 |
| `obs['latent_time']` | 耦合的动力学排序；通常缩放到 0–1，而非经过的小时数 |
| `obs['velocity_length']` | 处理后空间的向量幅度；非物理细胞速度 |
| `obs['velocity_confidence']` | 邻居速率一致性，非校准的不确定性 |

对于命运概率，请使用显式归一化的转移核与经校验的终态定义；参见参考中可选的 CellRank 示例。PAGA 需要可选的 igraph 与兼容的 Scanpy 内部结构；它不属于经测试的核心工作流，也不能替代命运推断。

## 排障

| 问题 | 操作 |
| --- | --- |
| layer 缺失或不匹配 | 重新审视定量与显式 ID 对齐；X 不能替代未剪接计数 |
| 速率基因非常少 | 在更改阈值前检查深度、状态覆盖度与相图 |
| 箭头平滑但不可信 | 检查模型假设、批次几何与单个基因；比较独立证据 |
| 拟合非有限或图为空 | 停止解读并调查退化特征/覆盖度 |
| 内存或拟合时间过多 | 使用有依据的基因集与 `n_jobs=1`；考虑稠密矩与拟合数组 |
| NumPy 2 上的随机模型失败 | 使用单独验证过的兼容旧版技术栈，或显式重新考虑模型 |
| 拟合/绘图时 pandas `unique` 错误 | 使用经测试的 pandas 2.3.3 版本固定 |

## 来源与验证范围

审阅于 2026-10-01，对照[已发布源码](https://github.com/theislab/scvelo/tree/v0.3.4)、[API](https://scvelo.readthedocs.io/en/latest/api.html)、[动力学模型注意事项](https://scvelo.readthedocs.io/en/latest/perspectives/Perspectives.html) 与 [AnnData loom 读取器](https://anndata.readthedocs.io/en/stable/generated/anndata.io.read_loom.html)。主要论文为 [Bergen et al., 2020](https://doi.org/10.1038/s41587-020-0591-3)。合成执行测试验证软件约定与文件/图形产出；它们不确立生物学准确性、可识别性或数据集特定的参数恢复。可选的 CellRank/PAGA 分析仍为经源码审阅的示意性扩展。未使用任何经过认证的远程服务。
