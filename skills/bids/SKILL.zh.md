---
name: bids
description: >
  组织、查询、校验并转换脑成像数据结构（BIDS）数据集。支持组织神经科学与生物医学数据（MRI、EEG、MEG、iEEG、PET、显微、
  NIRS、动作捕捉、EMG、MR 波谱、行为），查询 BIDS 布局，
  校验合规性，将 DICOM 转换为 BIDS，编写元数据 sidecar，或
  创建 BIDS 衍生数据集。
license: https://creativecommons.org/licenses/by/4.0/
compatibility: PyBIDS 与校验器包装需要 Python 3.10+；DICOM 转换需要 dcm2niix。安装与 schema 更新需要网络访问；无需 API 凭证。
metadata:
  version: "1.3"
  last-reviewed: "2026-09-30"
  skill-author: Yaroslav Halchenko
---

# 脑成像数据结构（BIDS）

## 概述

脑成像数据结构（BIDS）是用于组织和描述神经科学与生物医学研究数据集的社区标准。它定义了一致的文件命名约定、目录层级与元数据 schema，使数据集能被人类与软件工具即时理解。BIDS 受 BIDS 规范治理（已对照 v1.11.2 审阅，发布于 2026-09-29），并由社区通过 BIDS-Standard GitHub 组织维护。

尽管 BIDS 起源于 MRI，其发展已远超神经影像。该规范现涵盖跨成像、电生理与行为数据的 11 种模态：

- **成像**：MRI（结构、功能、扩散、场图、灌注/ASL）、PET、显微
- **电生理**：EEG、MEG、iEEG（颅内 EEG）、EMG
- **其他**：NIRS（近红外光谱）、动作捕捉、行为数据（无成像）、MR 波谱

活跃的 BEP 正在进一步扩展 BIDS——特别是 BEP032（微电极电生理）提议支持包括 Neuropixels 探针在内的细胞外记录，将 BIDS 引入动物神经科学研究中的一种流行方法（另见 neuropixels-analysis skill）。

仓库提交要求因模态与归档库而异；在准备存档前检查目标归档库。

BIDS 的 Python 生态以 **PyBIDS**（`pybids`）为核心，用于查询与索引 BIDS 数据集，合规检查则用 **bids-validator**（基于 Deno，可作为 PyPI 包 `bids-validator-deno` 或直接通过 Deno 获取）。从 DICOM 的转换通常使用 **HeuDiConv**、**dcm2bids** 或 **BIDScoin** 完成。

## 何时使用本 Skill

在以下情形应用本 skill：
- 将原始神经科学数据（成像、电生理、行为）组织为符合 BIDS 的目录结构
- 查询现有 BIDS 数据集，按受试者、会话、任务、run 或模态查找特定文件
- 在共享或提交前依据 BIDS 规范校验数据集
- 将扫描仪的 DICOM 数据转换为 BIDS 格式
- 编写或编辑 JSON sidecar 元数据文件
- 创建符合 BIDS 的衍生数据集（预处理数据、分析输出）
- 为新数据集设置 `dataset_description.json`
- 使用 BIDS 实体（受试者、会话、任务、采集、run 等）
- 配置 `.bidsignore` 以从校验中排除文件
- 准备数据以上传至 OpenNeuro、DANDI 或其他感知 BIDS 的仓库

## 安装

```bash
# Core BIDS querying library
uv pip install pybids

# BIDS validator (Deno-based, installed via PyPI wrapper)
uv pip install bids-validator-deno
# Alternative: install directly via Deno
# deno install -ERWN -g -n bids-validator jsr:@bids/validator

# DICOM-to-BIDS converters (install as needed)
uv pip install heudiconv       # HeuDiConv - heuristic-based DICOM conversion
uv pip install dcm2bids        # dcm2bids - config-file-based conversion
# BIDScoin: uv pip install bidscoin

# Useful companions
uv pip install nibabel          # NIfTI/other neuroimaging file I/O
uv pip install pydicom          # DICOM file reading (used by converters)
```

## 核心工作流

十二个工作流领域，每个均配有示例代码，记录于
[references/core_workflows.md](references/core_workflows.md)：

1. **BIDS 目录结构**——所需布局以及每种模态的归属位置。
2. **`dataset_description.json`**——必需字段及其生成方式。
3. **使用 PyBIDS 查询**——`BIDSLayout`、实体过滤器、带自动继承的 sidecar 元数据，以及从实体构建路径。
4. **校验**——通过 PyPI 包装（推荐）、直接通过 Deno、旧版 Node 校验器运行 `bids-validator`，以及使用 `.bidsignore` 排除文件。
5. **实体与文件命名**——实体顺序与命名语法。
6. **DICOM 到 BIDS 转换**——HeuDiConv（包括一键式 ReproIn 路径与侦察 → 启发式 → 转换序列）与 dcm2bids（基于配置文件）。
7. **元数据 sidecar**——每种模态的必需与推荐 JSON 字段。
8. **事件文件**——任务 fMRI 事件时序与列约定。
9. **参与者文件**——`participants.tsv` 及其数据字典。
10. **衍生数据集**——衍生布局及其 `dataset_description.json`。
11. **高级 PyBIDS**——索引缓存，包括衍生数据集、混杂回归量与 DataFrame 输出。
12. **BIDS-Apps**——标准调用模式，以及 fMRIPrep、MRIQC 与 QSIPrep。

使用 BIDS 校验器校验，并用 PyBIDS 索引。成功索引并非完整合规检查；
记录校验器与 BIDS schema 版本，并在分析前检查警告与元数据继承。

## 参考材料

本 skill 包含详细参考文档：

- **bids_schema.json**：机器可读的 BIDS schema（来自 https://bids-specification.readthedocs.io/en/stable/schema.json）。它是实体定义、排序规则、文件名模板、每种数据类型的允许后缀以及元数据字段要求的权威来源。BEP 特定 schema 位于 https://github.com/bids-standard/bids-schema/tree/main/BEPs。
- **beps.yml**：所有 BIDS 扩展提案的当前列表，含标题、负责人、状态与链接（来自 [bids-website](https://github.com/bids-standard/bids-website/blob/main/data/beps/beps.yml)）
- **bids_specification.md**：实体表、数据类型参考、目录结构规则、模板空间与规范变更日志的人类可读摘要
- **metadata_fields.md**：每种 BIDS 模态（anat、func、dwi、fmap、eeg、meg、pet 等）的必需与推荐 JSON sidecar 字段
- **conversion_tools.md**：HeuDiConv、dcm2bids 与 BIDScoin 的详细工作流，包括启发式/配置示例与故障排除

从 skill 目录使用 `python scripts/update_schema.py` 更新 schema 与 BEP。
随附快照为 BIDS 1.11.2 / schema 2.0.0；BEP 提案不是已采纳的要求。
若 ReadTheDocs 阻止自动获取，使用更新器帮助中记录的有版本 GitHub 导出。

## 常见问题与解决方案

### 1. 校验器报告 "Not a BIDS dataset"
**原因**：根目录缺少 `dataset_description.json`。
**修复**：创建该文件，至少包含 `{"Name": "...", "BIDSVersion": "1.11.2"}`。

### 2. 受试者不一致警告
**原因**：并非所有受试者都拥有相同的文件集（部分缺少会话、run 等）。
**修复**：在校验器 JSON 报告中审阅严重程度与确切问题代码，并在 `participants.tsv` 或 `scans.tsv` 中记录缺失数据。当前 schema 校验器不提供旧版 `--ignoreSubjectConsistency` 标志；仅对经审阅的例外使用范围狭窄的 `--config`。

### 3. 缺少 SliceTiming
**原因**：`dcm2niix` 无法从 DICOM 头提取层时序。
**修复**：从扫描仪元数据或经验证的序列方案恢复实际层采集偏移。仅凭层顺序无法确定时序，尤其在多频带采集或死时间情形下。按层索引顺序以秒为单位存储偏移，考虑 `SliceEncodingDirection`；记录缺失时序，而非编造。

### 4. 相位编码方向混淆
**原因**：轴标签（i/j/k 与 x/y/z 与 LR/AP/SI）令人困惑。
**修复**：在 BIDS 中，使用 NIfTI 图像轴：`i`=第一轴，`j`=第二轴，`k`=第三轴。`-` 表示负方向。解剖方向取决于 NIfTI 仿射与转换器朝向；不要仅凭 AP/PA 序列标签推断 `j` 或其符号。对照扫描仪元数据与图像朝向核验。

### 5. PyBIDS 在大数据集上缓慢
**原因**：每次 `BIDSLayout()` 调用都进行完整文件系统索引。
**修复**：使用 `database_path` 将索引缓存到数据集之外的目录：
```python
layout = BIDSLayout("/data", database_path="/cache/pybids")
# After dataset changes, rebuild with reset_database=True.
```

### 6. PyBIDS 找不到衍生数据集
**原因**：衍生目录缺少其自身的 `dataset_description.json`。
**修复**：每个衍生目录都必须有 `dataset_description.json`，且 `"DatasetType": "derivative"`。

### 7. 事件文件时序偏移
**原因**：`onset` 时间相对于错误的参考（例如触发时间与首个 volume）。
**修复**：onset 为相对于对应记录中首个存储数据点的秒数。若存储前丢弃了 dummy volume，将时间零点重置为首个保留的 volume；允许负 onset。

### 8. TSV 文件未通过校验
**原因**：编码或分隔符问题（空格代替制表符、BOM 字符）。
**修复**：确保使用制表符分隔值、UTF-8 编码与 Unix 行尾（`\n`）。缺失值使用 `n/a`（而非 `NA`、`NaN` 或空）。

## 最佳实践

1. **尽早且频繁校验**——在每次转换或修改后运行 BIDS 校验器。在错误累积前修复。

2. **利用元数据继承**——将共享元数据（如 `TaskName`、扫描仪参数）放在顶层 sidecar 文件中，而不是在每个受试者目录中重复。

3. **保留 sourcedata**——在受控存储中保留源 DICOM 与转换溯源；`sourcedata/` 被排除在原始 BIDS 校验之外，但并未去标识化。共享前审阅标识符。

4. **从一开始使用一致命名**——在数据采集前定义 BIDS 命名方案。对扫描协议使用 ReproIn 命名约定以实现自动转换。

5. **记录数据集**——编写详尽的 `README`，描述研究设计、采集参数、已知问题以及与 BIDS 的任何偏差。

6. **使用 scans.tsv 记录 run 级元数据**——记录每次 run 的采集时间与质量说明：
   ```
   filename	acq_time	quality
   func/sub-01_task-rest_bold.nii.gz	2025-01-15T10:30:00	good
   ```

7. **为数据集做版本控制**——使用 `CHANGES` 记录数据集修改。考虑用 DataLad 对大型数据集进行完整版本控制。

8. **对解剖图像去面部**——共享前从 T1w/T2w 图像移除面部特征（例如使用 `pydeface`、`mri_deface` 或 `afni_refacer`）。将去面部版本作为主数据存储，或使用 `_defacemask` 文件。

9. **使用 BIDS URI 表达溯源**——在衍生数据集中，对原始来源使用 `bids:raw:sub-01/anat/sub-01_T1w.nii.gz`，并在衍生根为 `raw/derivatives/pipeline/` 时定义 `"DatasetLinks": {"raw": "../.."}`。`bids::` 在当前数据集内解析，在衍生数据集中即衍生数据集。

10. **优先使用社区工具**——尽可能使用成熟的 BIDS-Apps（fMRIPrep、MRIQC、QSIPrep）而非自定义流水线。检查所选发行版支持的输入与输出约定；软件输出仍需要校验。

11. **研究 bids-examples**——[bids-examples](https://github.com/bids-standard/bids-examples) 仓库是涵盖不同模态与用例（MRI、fMRI、DWI、EEG、MEG、iEEG、PET、ASL、遗传学、衍生数据集等）的典型 BIDS 数据集的标准集合。在构建自己的数据集时作为参考、作为 BIDS 工具的测试数据，或用于理解特定模态应如何组织。固定示例修订版与校验器/schema 版本；上游测试套件也随着实现演进而跟踪预期失败。

## BIDS 扩展提案（BEP）

BEP 是社区驱动的提案，用于将 BIDS 扩展到新模态、衍生数据集或元数据。含状态、负责人与链接的完整列表位于 `references/beps.yml`（获取自 [bids-website](https://github.com/bids-standard/bids-website/blob/main/data/beps/beps.yml)）。BEP 特定 schema 预览渲染于 https://github.com/bids-standard/bids-schema/tree/main/BEPs。

随附的 BEP 列表刷新于 2026-09-30。在使用草稿实体之前，阅读每个条目的提案/PR 与
状态；BEP032 仍为提案，不属于稳定的 1.11.2。
使用仓库目录列表发现预览 schema 路径；不要假设存在
`BEPs/BEP032/schema.json` URL。

**相关标准：**
- **BIDS-Stats Models**：用于定义基于 GLM 的神经影像分析的 JSON 规范
- **BIDS-Derivatives**（BEP003）：预处理/分析输出的标准（部分已并入规范）

## 相关工具生态

| 工具 | 用途 |
|------|---------|
| **fMRIPrep** | fMRI 预处理（生成 BIDS 衍生数据） |
| **MRIQC** | MRI 质量控制（生成 BIDS 衍生数据） |
| **QSIPrep** | 扩散 MRI 预处理 |
| **TemplateFlow** | 采用类 BIDS 命名的神经影像模板与图谱 |
| **Fitlins** | BIDS Stats Models 实现 |
| **DataLad** | 大型数据集的版本控制，与 BIDS 集成 |
| **OpenNeuro** | 免费 BIDS 数据集仓库 |
| **DANDI** | 神经生理数据归档库（部分模态使用 BIDS） |
| **HeuDiConv** | 使用启发式 Python 文件进行 DICOM 到 BIDS |
| **dcm2bids** | 使用 JSON 配置进行 DICOM 到 BIDS |
| **BIDScoin** | 使用 GUI 与 YAML 配置进行 DICOM 到 BIDS |
| **nwb2bids** | 将 NWB（Neurodata Without Borders）文件转换为 BIDS |
| **CuBIDS** | BIDS 数据集整理与协调 |
| **bids2table** | 对 BIDS 数据集进行高效表格化索引 |
| **bids-examples** | 涵盖所有模态的典型 BIDS 数据集标准集合 |

## 文档

- **BIDS Specification**：https://bids-specification.readthedocs.io/
- **BIDS Website**：https://bids.neuroimaging.io/
- **PyBIDS Documentation**：https://bids-standard.github.io/pybids/
- **BIDS Validator**：https://github.com/bids-standard/bids-validator
- **BIDS Starter Kit**：https://bids-standard.github.io/bids-starter-kit/
- **BIDS Examples**：https://github.com/bids-standard/bids-examples — 每种 BIDS 模态的标准参考数据集；作为模板与测试数据
- **HeuDiConv Docs**：https://heudiconv.readthedocs.io/
- **Original BIDS paper**：Gorgolewski et al. (2016) Scientific Data, doi:10.1038/sdata.2016.44
