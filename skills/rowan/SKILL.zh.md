---
name: rowan
description: Rowan 是一个云原生的分子建模与药物化学工作流平台，提供 Python API。可用于 pKa 与 macropKa 预测、构象与互变异构体集合、分子对接与类似物对接、蛋白质-配体共折叠、MSA 生成、分子动力学、渗透性、描述符工作流，以及相关的小分子或蛋白质建模任务。适合程序化批量筛选、多步化学流水线，以及原本需要维护本地 HPC/GPU 基础设施的工作流。
license: Proprietary (API key required)
compatibility: Python 3.12+，需要 rowan-python 及其 RDKit/stjames 依赖。托管工作流需要网络访问与 ROWAN_API_KEY。
metadata:
  version: "1.7"
  last-reviewed: "2026-09-30"
  upstream-version: "rowan-python 3.2.0"
  skill-author: Rowan Science
  trigger-keywords: pKa prediction, molecular docking, conformer search, chemistry workflow, drug discovery, SMILES, protein structure, batch molecular modeling, cloud chemistry
  openclaw:
    primaryEnv: ROWAN_API_KEY
    envVars:
    - name: ROWAN_API_KEY
      required: true
      description: Rowan computational chemistry API key.
---

# Rowan：云原生分子建模与药物设计工作流

## 概述

Rowan 是一个云原生工作流平台，用于分子模拟、药物化学与基于结构的设计。其 Python API 为小分子建模、性质预测、分子对接、分子动力学与 AI 结构工作流提供统一接口。

当你想以程序化方式运行药物化学或分子设计工作流，而不必维护本地 HPC 基础设施、GPU 供给或一组各自独立的建模工具时，请使用 Rowan。服务负责托管计算与结果；可用工作流取决于账户。

## 何时使用 Rowan

**Rowan 适合：**

- 量子化学、半经验方法或神经网络势
- 批量性质预测（pKa、描述符、渗透性、溶解度）
- 构象与互变异构体集合生成
- 分子对接工作流（单配体、类似物系列、构象精修）
- 蛋白质-配体共折叠与 MSA 生成
- 多步化学流水线（例如互变异构体检索 → 分子对接 → 构象分析）
- 需要一致、可扩展基础设施的批量药物化学活动

**Rowan 不适合：**

- 简单的分子 I/O（直接使用 RDKit）
- 超出所选引擎文档支持范围的方法或元素/电荷情形

## 快速开始

```bash
uv pip install "rowan-python==3.2.0"
```

```python
import rowan
# Reads ROWAN_API_KEY from the environment.

# Descriptors require a 3D Molecule, not a bare SMILES string.
mol = rowan.Molecule.from_smiles("CC(=O)Oc1ccccc1C(=O)O")
wf = rowan.submit_descriptors_workflow(mol, name="aspirin")
result = wf.result()

print(result.descriptors["MW"])       # exact/monoisotopic mass
print(result.descriptors["SLogP"])
print(result.descriptors["TopoPSA"])  # topological PSA
```

这会提交一个托管计算并消耗额度。示例针对 [`rowan-python` 3.2.0](https://pypi.org/project/rowan-python/3.2.0/)，于 2026-09-30 对照已发布的 SDK 与[官方参考](https://docs.rowansci.com/api/python/v3/)复核。本地模式/序列化冒烟测试使用 `stjames` 0.0.279。托管示例仅为示意：本次更新未运行任何经过身份认证的工作流。为实现可复现的活动，请同时锁定两个包版本。

## 安装

```bash
uv pip install "rowan-python==3.2.0"
# Lock dependencies in your own environment; do not install the unrelated "rowan" package.
```

## 身份认证与账户访问

### 身份认证

通过环境变量设置 API 密钥（推荐）：

```bash
export ROWAN_API_KEY="your_api_key_here"
```

或在 Python 中直接设置：

```python
import rowan
rowan.api_key = "your_api_key_here"
```

验证身份认证：

```python
import rowan
user = rowan.whoami()  # Returns user info if authenticated
print(f"User: {user.email}")
print(f"Credits available: {user.credits_available_string()}")
print(user.enabled_workflows)  # Account-specific backend workflow slugs
```

## 分子输入格式

基于拓扑的方法使用 SMILES，基于几何的方法使用真实的 3D 结构。SMARTS 是一种子结构查询语言，并非通用的工作流分子输入；在传入受支持的输入前，请用化学工具包转换 InChI。记录立体化学、电荷、质子化状态与原始标识符。仅做规范化并不能解决这些科学选择。

### SMILES 字符串与分子对象

- pKa：`starling` 与 `chemprop_nevolianis2025` 需要 SMILES 字符串；`gxtb_wagen2026`（默认）与 `aimnet2_wagen2024` 需要坐标。
- 构象检索：SMILES 可用于 OpenConf（默认）或 ETKDG；CREST/MCMM 需要 3D 分子。
- 膜渗透性：`gnn-mtl` 需要 SMILES；`pypermm` 需要 3D 分子。
- ADMET、LogP、macropKa 与溶解度为基于 SMILES；构象分析的 MD 需要配体 SMILES **以及包含其结合构象的蛋白质复合物**。
- 描述符、互变异构体、分子对接、类似物对接、BDE、NMR 与 Fukui 需要 `rowan.Molecule`、`stjames.Molecule` 或带构象的 RDKit 分子。仅 `Chem.MolFromSmiles()` 没有坐标。请用 `rowan.Molecule.from_smiles()` 显式生成坐标，或导入已有的几何结构。对于类似物对接，请在受体的坐标系中保留参考构象。

**提示：** 提交前使用 RDKit 校验 SMILES：

```python
from rdkit import Chem
smiles = "CCO"
mol = Chem.MolFromSmiles(smiles)
if mol is None:
    raise ValueError(f"Invalid SMILES: {smiles}")
```

## 核心使用模式

大多数 Rowan 任务都遵循相同的三步模式：

1. **提交**工作流
2. **等待**完成（可选流式）
3. 通过便捷属性**获取**类型化结果

```python
import rowan

# 1. Submit — named functions build and validate workflow-specific payloads
workflow = rowan.submit_descriptors_workflow(
    rowan.Molecule.from_smiles("CC(=O)Oc1ccccc1C(=O)O"),
    name="aspirin descriptors",
)

# 2. & 3. Wait and retrieve
result = workflow.result()  # Blocks until done (default: wait=True, poll_interval=5)
print(result.data)              # Raw dict
print(result.descriptors["MW"]) # exact mass; no result.molecular_weight property
```

对于长时间运行的工作流，请使用流式：

```python
for partial in workflow.stream_result(poll_interval=5):
    print(f"Complete: {partial.complete}")  # bool, not a percentage
    print(partial.data)
```

### result() 与 stream_result()

| 模式 | 适用情形 |
|---|---|
| `result()` | 进程可以阻塞等待完成 |
| `stream_result()` | 任务运行期间轮询快照有用 |

`stream_result()` 执行轮询；它不是服务器推送的事件流。部分类型化属性可能不可用，因此在 `.complete` 为 true 之前请检查 `.data`。`result(wait=False)` 可能返回部分数据，或在尚无数据时抛出 `WorkflowError`。`done()` 包括失败与已停止的运行，而不仅是成功。

## 处理结果

Rowan 的 API 包含带便捷属性的**类型化工作流结果对象**。

### 使用类型化属性与 .data

结果有两种访问模式：

1. **便捷属性**（推荐优先）：`result.descriptors`、`result.best_pose`、`result.scores`。各结果类不同：构象检索使用 `get_energies()` 与 `get_conformers()` 方法。
2. **原始回退**：`result.data` — 来自 API 的原始字典

示例：

```python
result = rowan.submit_descriptors_workflow(
    rowan.Molecule.from_smiles("CCO"),
    name="ethanol",
).result()

# Convenience property (returns all descriptors):
print(result.descriptors["MW"])       # exact/monoisotopic mass
print(result.descriptors["SLogP"])
print(result.descriptors["TopoPSA"])  # usual topological PSA

# Raw data fallback:
print(result.data["descriptors"])
```

**注意：** `DescriptorsResult` **没有** `molecular_weight` 属性。`MW` 是精确/单同位素质量，而非平均分子量。`TPSA` 是 3D 带电表面描述符；若要用于类药性规则的常用拓扑极性表面积，请使用 `TopoPSA`。

### 缓存失效

部分结果属性为惰性加载（例如构象几何结构、蛋白质结构）。要刷新：

```python
result.clear_cache()
new_structures = result.get_conformers()  # Refetched for ConformerSearchResult
```

## 项目、文件夹与组织

对于较复杂的活动，请使用项目与文件夹保持工作有序。

### 项目

Rowan 3.2.0 存在未解决的 `Folder.created_at` 类型注解问题；在进行文件夹操作前须按下述方式对模型初始化一次（见故障排查）。

```python
import rowan
from datetime import datetime
rowan.Folder.model_rebuild(_types_namespace={"datetime": datetime})

# Create a project
project = rowan.create_project(name="CDK2 lead optimization")
rowan.project_uuid = project.uuid
folder = rowan.create_folder(name="descriptors", parent_uuid=project.root_folder_uuid)

# Pass the destination folder explicitly on submissions
wf = rowan.submit_descriptors_workflow(
    rowan.Molecule.from_smiles("CCO"), name="test compound", folder=folder
)

# parent_uuid is a folder UUID, not a project UUID.
project = rowan.retrieve_project(project.uuid)
workflows = rowan.list_workflows(parent_uuid=project.root_folder_uuid, page=0, size=50)
# This lists only workflows directly in the root folder. List folder.uuid for the above job.
```

### 文件夹

仅为示意：`protein`、`pocket` 与 3D `ligand` 须事先准备。请先运行上面的 `Folder.model_rebuild` 初始化。`get_folder()` 会创建缺失的路径分段；`create_folder()` 创建单个文件夹。

```python
# Create a hierarchical folder structure
folder = rowan.get_folder("docking/batch_1/screening")

wf = rowan.submit_docking_workflow(
    protein=protein, pocket=pocket, initial_molecule=ligand,
    folder=folder,
    name="compound_001",
)

# List workflows in a folder
results = rowan.list_workflows(parent_uuid=folder.uuid, page=0, size=50)
```

列表辅助函数只返回一页。请递增从 0 开始的 `page` 直到出现空页；`size` 为页大小，并不保证返回所有匹配项。文件夹列表不是递归的：清点活动时请单独遍历子文件夹。

## 工作流决策树

### pKa 与 MacropKa

**在以下情况使用微观 pKa：**

- 你需要单个可电离基团的 pKa
- 你关注酸碱转变与质子化热力学
- 分子有一到两个可电离位点
- 特定的微观转变是科学问题所在

**在以下情况使用 macropKa：**

- 你需要生理相关范围（例如 0–14）内 pH 依赖的行为
- 你想要跨 pH 的聚合电荷与质子化状态布居
- 分子有多个可电离基团且质子化解耦联
- 你需要不同 pH 下的下游性质，如水中溶解度

**决策示例：**

```text
Phenol (pKa ~10): Use microscopic pKa
Amine (pKa ~9–10): Use microscopic pKa
Multi-ionizable drug (N, O, acidic group): Use macropKa
ADME assessment across GI pH: Use macropKa
```

### 构象检索与互变异构体检索

**在以下情况使用构象检索：**

- 已知单一互变异构形式
- 你需要用于分子对接、MD 或 SAR 分析的多样化 3D 集合
- 可旋转键主导化学空间

**在以下情况使用互变异构体检索：**

- 互变异构平衡不确定（例如杂环、酮-烯醇体系）
- 你需要同分子式的质子转移异构体；电荷/质子化状态需另行枚举
- 下游计算（分子对接、pKa）依赖互变异构形式

**组合工作流：**

```python
# Step 1: Find best tautomer
taut_wf = rowan.submit_tautomer_search_workflow(
    initial_molecule=rowan.Molecule.from_smiles("O=c1cccc[nH]1"),
    name="2-pyridone tautomers",
)
best_taut = taut_wf.result().best_tautomer  # Molecule or None, not SMILES
if best_taut is None:
    raise RuntimeError("No weighted tautomer structure was returned")

# Step 2: Generate conformers from best tautomer
conf_wf = rowan.submit_conformer_search_workflow(
    initial_molecule=best_taut,
    name="2-pyridone conformers",
)
```

### 分子对接、类似物对接与共折叠

| 工作流 | 适用情形 | 输入 | 输出 |
|----------|----------|-------|--------|
| 分子对接 | 单配体、已知口袋 | 蛋白质 + 3D 配体 + 口袋坐标 | 构象与评分记录 |
| 类似物对接 | 共享骨架的相关化合物 | 蛋白质 + SMILES 列表 + 结合参考构象 | 按 SMILES 索引的构象与评分 |
| 蛋白质-配体共折叠 | 序列 + 配体，无晶体结构 | 蛋白质序列 + SMILES | ML 预测的结合复合物 |

## 蛋白质实用工具

### 上传蛋白质

下述示意性 API 调用需要已认证的账户与指定的本地文件；本次文档修订未对服务重新运行它们。在构建分子对接活动前，请对照靶点核验每个 PDB 登录号：[1M17 是结合厄洛替尼的 EGFR](https://www.rcsb.org/structure/1M17)。

```python
# From local PDB file
protein = rowan.upload_protein(
    name="egfr_kinase_domain",
    file_path="egfr_kinase.pdb",
)

# From PDB database
protein_from_pdb = rowan.create_protein_from_pdb_id(
    name="EGFR (1M17)",
    code="1M17",
)

# Retrieve previously uploaded protein
protein = rowan.retrieve_protein("protein-uuid")

# List the first page of proteins
my_proteins = rowan.list_proteins(page=0, size=20)
```

### 蛋白质准备指导

- **文件格式**：`upload_protein` 对 `.cif`/`.mmcif` 选择 mmCIF，其余选择 PDB。
- **准备**：上传/导入仅存储结构；它并不确立分子对接就绪。请针对所选工作流检查链选择、替代位置、缺失原子/残基、质子化、水、金属、辅因子与保留的配体。
- **多链结构**：在适当时显式选择目标链。
- **准备流程**：`submit_protein_preparation_workflow` 提供 pH、缺失原子补全与非聚合物保留选项；使用其默认值前请检查这些设置。
- **口袋**：从制备好的受体或其结合配体推导坐标。任意示例坐标无法在结构之间通用。通过重对接已知配体并检查几何结构来验证分子对接；评分为计算值，并非实测结合自由能。

## 工作流目录

九个常见工作流类别——描述符、微观 pKa、MacropKa、构象检索、互变异构体检索、分子对接、类似物对接、MSA 生成与蛋白质-配体共折叠——每个都含提交代码与结果形状，另有一份工作流函数目录（核心建模、基于结构的设计、高级计算化学、反应化学、高级性质、结合自由能，以及序列与结构生物学），均见 [references/workflow_catalog.md](references/workflow_catalog.md)。

## 批量提交、webhook 与异步工作

批量提交/轮询/获取、非阻塞的触发-检查模式、webhook 设置、密钥创建与轮换、签名验证（含 FastAPI 处理器），以及已发布载荷契约的限制，均见 [references/batch_and_webhooks.md](references/batch_and_webhooks.md)。

## 访问、定价与额度

账户访问、带日期的公开额度费率与活动预算指导见 [references/access_and_pricing.md](references/access_and_pricing.md)。

## 完整示例与故障排查

一次完整的先导化合物优化活动——项目设置、互变异构体、类似物系列的 pKa、结果收集以及后续分子对接——见 [references/end_to_end_example.md](references/end_to_end_example.md)。

常见错误及其修复方法，以及调试技巧，见 [references/troubleshooting.md](references/troubleshooting.md)。

## 推荐使用模式

- 当存在 Rowan 原生工作流时，**优先使用**它们而不是低层组装
- 对任何较复杂的活动（>5 个工作流）**使用项目与文件夹**
- **使用 `result()` 阻塞至完成**（默认：`wait=True, poll_interval=5`）
- **优先使用类型化结果属性**，对未映射字段回退到 `.data`
- 对化合物库或类似物系列**使用批量提交**
- 对多步化学活动**串联工作流**：
  - `pKa → macropKa → permeability`（ADME 评估）
  - `tautomer search → docking → pose-analysis MD`（构象精修）
  - `MSA generation → protein-ligand cofolding`（AI 结构预测）
- 对长时间运行的活动（>50 个工作流）或异步流水线**使用 webhook**
- 对大型构象/分子对接检索的交互式反馈**使用流式**

## 小结

当你的工作流需要为分子设计任务进行云端执行时使用 Rowan，尤其是当你想在小分子建模、蛋白质、分子对接、ADME 预测与 ML 结构生成之间获得统一 API 与一致的结果处理时。

Rowan 是分子设计工作流平台，而不只是远程化学引擎。它负责基础设施伸缩、结果持久化与多步流水线编排，让你专注于科学本身。
