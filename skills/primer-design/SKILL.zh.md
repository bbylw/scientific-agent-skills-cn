---
name: primer-design
description: 使用 Primer3 设计并审查 PCR 与 RT-qPCR 引物，包含明确的热力学条件、基于参考序列的脱靶扩增搜索以及可追溯的序列坐标。用于设计引物对、检查已有引物、外显子连接或异构体特异性检测、变异屏蔽、克隆尾、多重兼容性，以及解读 Primer-BLAST 结果。包含有界的本地计算机模拟 PCR 与 BLAST 筛查；区分计算候选与经实验验证的检测。
license: MIT
compatibility: 设计和热力学计算需要 Python 3.11+ 与 primer3-py 2.3.1。本地穷举筛查使用标准库；BLAST 筛查另外需要 PATH 上的 blastn 与 makeblastdb。网络访问仅用于安装、参考序列获取或外部 Primer-BLAST。
metadata:
  version: "1.1"
  skill-author: K-Dense Inc.
  last-reviewed: "2026-10-01"
---

# 引物设计与特异性

以 5′→3′ 方向产出候选寡核苷酸，并为每个结论给出确切的模板、化学条件、预期产物与搜索范围。计算序列相关量时使用随附工具。熟悉的基因名、良好的 Primer3 罚分或单条 BLAST 比对都不能确立引物特异性。

## 选择工作流

| 请求 | 从这里开始 |
| --- | --- |
| 新建基因组 PCR 或 RT-qPCR 引物对 | 定义检测与参考序列；设计；评估热力学；筛查产物。 |
| 检查已有引物对 | 准备引物对 TSV；同时评估完整寡核苷酸与退火核心区；使用明确的预期坐标进行筛查。 |
| 外显子连接、转录本异构体、等位基因区分 | 阅读 [design-workflows.md](references/design-workflows.md)；在施加约束前提供序列注释。 |
| 克隆/接头尾引物 | 设计退火核心区，附加声明的 5′ 尾，重新评估完整寡核苷酸，重建最终产物。 |
| 多重 panel | 在热力学与特异性工具中均启用 `--multiplex`，以评估寡核苷酸相互作用与跨引物对产物。 |
| 简并、亚硫酸氢盐、探针或修饰碱基检测 | 使用 [design-workflows.md](references/design-workflows.md) 中的专用工作流；随附的普通 DNA 模型不足。 |

本地工具支持具有无歧义 ACGT 核心区的配对引物。高级检测类型有实质性的设计与验证指导，但不会被悄悄简化为普通 PCR。本技能设计检测；表达归一化、实验诊断验证与 guide-RNA 设计属于独立任务。

## 确立检测契约

获取会改变结果的要素；对于探索性设计，使用显式的临时假设，并在报告中标明：

- **目标与模板：** 基因组 DNA、cDNA、质粒或其他已定义底物；目标生物、**带版本**的 accession、组装/转录本发布版本、链方向、所需异构体以及产物长度范围。明确命名期望与非期望模板。
- **序列证据：** 本地 FASTA 及来源/获取日期与其 SHA-256 哈希。基因座片段使用本地坐标；记录其到完整参考序列的映射。在相应筛查中纳入相关旁系同源基因、假基因、替代 contig、转录本异构体、载体骨架与宿主序列。
- **反应条件：** 聚合酶/缓冲液、一价盐、总二价盐、总 dNTP 与寡核苷酸浓度。Primer3 对盐/dNTP 使用 mM，对 DNA 使用 nM。将初始反应浓度与 Primer3 的有效退火寡核苷酸浓度参数分开记录。引擎默认值是假设。
- **约束：** 目标区间、允许/排除的结合区域、连接点、变异排除项及其来源、固定引物、尾或多重归属。不要猜测外显子边界，也不要悄悄替换为其他组装。
- **可接受结果的定义：** 相关脱靶参考序列、扩增子长度、错配搜索限制、对照，以及适合该检测的实验验证。不存在能验证所有 PCR 的通用热力学阈值。

文件 schema 与坐标示例见 [input-contract.md](references/input-contract.md)。将 [assay-report-template.md](assets/assay-report-template.md) 复制到分析目录以收集证据。参考序列获取可手动进行，也可通过既有的序列 API；保留 accession/版本并核实返回的序列。随附脚本使用本地文件，不会在线提交序列。

## 安装与验证

将 `SKILL_DIR` 设为本技能的实际安装目录。在单独的分析目录中工作，以免环境、参考数据库与结果进入技能目录。

```bash
uv venv --python 3.13 .venv-primer
uv pip install --python .venv-primer/bin/python -r "$SKILL_DIR/assets/requirements.txt"
.venv-primer/bin/python "$SKILL_DIR/scripts/design_primers.py" --help
```

在 Windows 上使用该环境的 `Scripts/python.exe`。设计/热力学示例针对 primer3-py **2.3.1**，使用 Python **3.13** 测试。对于可选的 BLAST 引擎，请从其官方发行版安装 NCBI BLAST+ 并检查：

```bash
blastn -version
makeblastdb -version
```

本地集成检查还演练了 BLAST+ 2.17.0；其他版本在声称具备等效覆盖前，需要检查其输出与搜索行为。

更新依赖或 API 假设时，请阅读 [sources.md](references/sources.md)。脚本会在其 JSON 报告中记录引擎版本与生效设置。

## 1. 设计候选

对于初次功能演示，可使用随附的合成序列。它是非生物学的示例输入，而非经实验验证的检测：

```bash
.venv-primer/bin/python "$SKILL_DIR/scripts/design_primers.py" \
  --template "$SKILL_DIR/assets/demo-template.fasta" \
  --preset qpcr --config "$SKILL_DIR/assets/qpcr-config.json" \
  --output design.json --pairs-out pairs.tsv --expected-out expected.tsv
```

实际工作中，替换为经过审查的目标 FASTA 与约束。多记录 FASTA 需用 `--record` 指定其确切 ID。`pcr` 预设请求 100–1000 bp；`qpcr` 请求 70–200 bp。可在配置中覆盖这些起始范围。示例将其范围覆盖为 90–180 bp，并包含一个特定的目标区间。多个 `SEQUENCE_TARGET` 区间互为备选：Primer3 至少侧翼其中一个。若要求覆盖每个区间，请提供一个包络目标并核实返回的产物；不同检测需分别运行设计。

该工具：

- 将经校验的 `sequence_args` 与 `global_args` 传给 Primer3。不受支持或拼写错误的标签会失败，而非悄悄改变任务。
- 将歧义模板位置转换为 `N`，并禁止歧义引物碱基。它不把小写序列解释为重复屏蔽；请使用显式排除项。
- 可选地按**所提供模板的坐标**导入 `--mask-bed` 排除项。仅在验证参考映射后，才用 BED 区间进行变异/重复屏蔽；它不推断等位基因频率，也不转换任意 VCF。
- 对照模板核实返回的正向与反向序列，并检查产物长度。Primer3 的右引物位置会转换为半开结合区间；反向引物已处于订购方向。
- 可选地把 `--forward-tail` 与 `--reverse-tail` 附加到核心区。设计得分与核心 Tm 不含这些尾；第 2 步检查完整寡核苷酸。

未找到候选时，请查看 `engine_explanations`。修改有生物学依据的约束并重新运行；不要悄悄放宽所有约束或返回编造的序列。比较参数选择时，请保留先前的报告。

`expected.tsv` 描述**设计模板上**的预期产物。若筛查其他参考序列，请把这些坐标映射到其确切的记录 ID 与方向。cDNA 产物不能重新标注为跨越内含子的基因组区间。

## 2. 评估热力学

使用**与设计相同的化学条件**。以下显式值与随附设计默认值一致；当实际条件不同时，请一并替换：

```bash
.venv-primer/bin/python "$SKILL_DIR/scripts/check_thermodynamics.py" \
  --pairs pairs.tsv --mv-conc 50 --dv-conc 1.5 --dntp-conc 0.6 \
  --dna-conc 50 --temp-c 37 --output thermodynamics.json
```

报告包含核心 Tm、核心与完整寡核苷酸的发夹/同源二聚体、完整寡核苷酸异源二聚体、自身 3′ 端稳定性，以及两个方向的寡核苷酸间 3′ 端稳定性计算。Delta-G 与 delta-H 以 kcal/mol 报告；delta-S 以 cal/(mol K) 报告。`--temp-c` 控制 delta-G 的温度，**并非**推荐的 PCR 退火温度。

若设计使用了不同的 Tm/盐模型，还需设置 `--tm-method` 与 `--salt-corrections-method` 以保持一致；映射见输入契约。

对于 panel，添加 `--multiplex` 以检查所有无序寡核苷酸组合，包括不同引物对之间的正向/正向与反向/反向组合。请区分将合并使用的 panel 与将分别测试的备选候选。

在解读这些数值前，请阅读 [thermodynamics.md](references/thermodynamics.md)。超过 60 个碱基的完整寡核苷酸报告为未解析；它们绝不会被悄悄截断。修饰碱基与简并混合物需要合适的模型。热力学预测支持排序与实验规划，而非对引物质量的笼统断言。非有限 Tm 或等于/低于绝对零度的 Tm 会作为计算/输入失败被拒绝；此类结果不得作为普通低 Tm 引物参与排序。

## 3. 筛查扩增产物

在做出特异性断言前，请阅读 [specificity.md](references/specificity.md)。在两条链上搜索每条引物，并将相向的结合位点配对。仅有结合命中并不构成扩增子；未报告命中也不能证明不存在。

### 有界本地穷举搜索

```bash
.venv-primer/bin/python "$SKILL_DIR/scripts/screen_specificity.py" \
  --pairs pairs.tsv --reference "$SKILL_DIR/assets/demo-template.fasta" \
  --expected expected.tsv --engine exhaustive \
  --min-product 40 --max-product 1000 --max-mismatches 2 \
  --three-prime-bases 5 --max-three-prime-mismatches 0 \
  --output specificity.json
```

该模式在**有界本地参考序列**中枚举全长、无空位的结合位点，并为每个引物对检查 F/R、R/F、F/F 与 R/R 产物。参考序列的歧义被保守地视为未解析序列；它无法确立干净的结果。错配限制是一种搜索模型，而非经验证的聚合酶区分规则。严格的 3′ 阈值可能排除可扩增的错配位点；评估该不确定性时应放宽搜索。

对环状分子使用 `--circular RECORD_ID`。环回产物使用规范化起始坐标与大于参考长度的未回绕末端；仅考虑至多跨越一个分子的产物。比较次数、命中数与产物数的上限可防止无界工作；触达上限会使结果不完整。

### BLAST 辅助的本地搜索

```bash
.venv-primer/bin/python "$SKILL_DIR/scripts/screen_specificity.py" \
  --pairs pairs.tsv --reference "$SKILL_DIR/assets/demo-template.fasta" \
  --expected expected.tsv --engine blast \
  --min-product 40 --max-product 1000 --max-mismatches 2 \
  --three-prime-bases 5 --max-three-prime-mismatches 0 \
  --output specificity-blast.json
```

该脚本构建临时本地 BLAST 数据库，运行短查询比对，复核完整的引物长度候选位点，并记录命令与版本。它会检查配置的命中上限与工具失败。BLAST 发现是启发式的：成功执行且上限未饱和并不确立穷举覆盖。参考序列被加载到内存中；对于大基因组请规划内存与搜索边界。小幅示例验证的是执行过程，而非人类基因组的灵敏度或可扩展性。

对于更广泛的公共参考筛查，请遵循 [specificity.md](references/specificity.md) 中的官方 NCBI Primer-BLAST 工作流，并审慎选择生物、数据库、预期模板、最大产物长度与错配策略。提交序列会将其发送至 NCBI；仅限本地的工作应保持在本地。Primer-BLAST 并非由这些脚本实现的文档化 REST API。

### 解读结果

- `potential_off_target`：检查每个意外产物，包括其方向、长度、错配位置与参考身份；重新设计或论证其相关性。
- `intended_target_not_found`：在得出特异性结论前，先解决映射、参考、序列与搜索问题。
- `no_expected_target`：结果为产物清单，不含针对特定目标的结论。请为该检测提供所有预期产物区间。
- `incomplete`：参考不确定性、资源限制或计算失败使结论未决。检查所报告的原因并适当重复。
- `no_off_target_found_within_search_scope`：说明确切的参考序列与搜索模型。检查报告中的穷举/启发式标志；这并非经验验证。

对于多重反应，请同时在特异性命令与热力学命令中添加 `--multiplex`。特异性工具随后会搜索每个跨引物对的寡核苷酸组合，同时保留原始寡核苷酸身份与尾。它将跨引物对产物视为非预期产物；有意共用引物的设计需要显式的独立组合及经审查的预期产物。`--max-panel-combinations` 上限默认为 10,000，并在展开前检查。热力学 `--multiplex` 检查结构；特异性 `--multiplex` 检查参考产物。两者对本 panel 评估都是必需的。

## 4. 验证检测并交付证据

依据检测目标、覆盖度、特异性证据与化学条件选择候选，而非仅看最低的 Primer3 罚分。存在不确定性时保留多个候选。相关实验检查请遵循 [design-workflows.md](references/design-workflows.md)：预期产物身份/大小、阴性对照与无模板对照、RT-qPCR 的基因组污染对照，以及定量时的效率/动态范围评估。仅凭单一熔解峰不能证明身份。

交付填写完成的[报告模板](assets/assay-report-template.md)、引物对 TSV、设计/热力学/特异性 JSON 与来源清单。包括：

1. 确切的订购序列、分离的退火核心区与尾、引物长度、预期产物坐标/大小，以及任何相关的转录本/连接点映射。
2. 化学与模型设置；引擎版本；参考 accession/发布版本、来源、获取日期与文件哈希；显式排除项及理由。
3. 预期产物与可能的非预期产物；来自未知碱基、不完整参考、启发式搜索、上限与不受支持检测化学的不确定性。
4. 实际获得的实验证据、尚未完成的验证，以及每个推荐候选的理由。如实标注未测试的候选。

## 本实现的验证与限制

`tests/primer-design/` 中的仓库测试套件演练实际的 Primer3 计算、方向与坐标重建、屏蔽、尾、浓度处理、脱靶产物几何、错配/歧义行为、失败状态，以及（在可执行文件已安装时）本地 BLAST 集成。合成测试数据确立软件行为；它们不验证生物检测，也不证明全基因组召回。

工具在计算完成时返回 0，在设计完成但无候选或长寡核苷酸热力学不完整时返回 1，在输入无效或工具失败时返回 2。即使退出码为 0，也要读取 JSON 中的科学状态：发现脱靶是一次成功完成的计算。筛查特定的退出码见输入契约。

## 引用 Scientific Agent Skills

若用于已发表工作，请引用 [sources.md](references/sources.md) 中的上游方法与 [Scientific Agent Skills](https://arxiv.org/abs/2609.00065)。报告复现实际分析所需的软件版本与检测特定设置。
