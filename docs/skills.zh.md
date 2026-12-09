# 科学技能

本仓库收录 **177 个技能**，下表按领域分组。每条摘要对应技能当前的 `description`；点击链接进入其 `SKILL.md` 可查看安装配置、已验证版本、工作流与已知限制。想看面向科研人员的图解说明，请浏览[技能导览](skill-guides/README.md)；想了解组合用法，请见[工作流示例](examples.md)。

**目录审阅日期：** 2026-09-30。

## 科学数据库与数据访问

- **[数据库查询](../skills/database-lookup/SKILL.md)** - 查询有文档记录的公共数据库 API，明确指定端点、过滤条件、分页与溯源。当科学、监管、金融或其他以数据库为依据的事实必须从具名来源可复现地取得、而不能由通用知识推断时使用。
- **[DepMap](../skills/depmap/SKILL.md)** - 检索并分析癌症依赖图谱（DepMap）发布数据，包括 CRISPR Chronos 基因效应、癌症模型注释、组学生物标志物与 PRISM 药物敏感性。支持癌症选择性依赖、共必需性与候选合成致死分析，采用与发布版本对应的标识符并进行统计检验。
- **[Folklore 变异证据](../skills/folklore-variant-evidence/SKILL.md)** - 通过 Folklore Clinical Variant Interpretation MCP，为公共基因或疾病检索 ClinGen 基因-疾病有效性断言，并审阅与来源关联的公开证据和文献，针对一个受支持的 GRCh38 胚系核 SNV 或简单 indel。当科学智能体必须依据已解析、歧义、未找到、无效、不受支持或不可用的变异结果做确定性分支时使用；将已解析的公开变异关联到相关文献或出版物详情；或在不接受患者、表型、家系、共分离或私有病例数据的前提下保留证据溯源时使用。
- **[Imaging Data Commons](../skills/imaging-data-commons/SKILL.md)** - 从 NCI Imaging Data Commons 查询并下载公开癌症影像数据。支持 IDC 集合发现、DICOM 访问、放射学（CT、MR、PET）与病理 AI 数据集、元数据 SQL、可视化、许可与引用。使用无需认证的公开元数据与下载路径；可选的 BigQuery 与 Google Healthcare 路径需要 Google 凭据。
- **[PrimeKG](../skills/primekg/SKILL.md)** - 查询固定版本的精准医学知识图谱（PrimeKG）CSV，获取带类型的基因、药物、疾病与表型节点、直接关联、疾病上下文以及一跳或两跳路径。用于 PrimeKG 可复现性、生物学关联查询，以及在保留关系与数据溯源的前提下生成假设。
- **[NCATS ARAX](../skills/ncats-arax/SKILL.md)** - 查询 NCATS Translator ARAX 生产 API，获取有界、带类型、溯源丰富的一跳关系以及端点固定的两跳生物医学知识图谱关系。用于受 Biolink 约束的 RTX-KG2 查询、显式指定提供方的 ARAX 联邦查询、独立的实体规范化、考虑限定符的图遍历，以及检查 TRAPI 边绑定、出版物与知识来源溯源。不用于推断、排序、开放式路径查找、临床指导或敏感查询。
- **[美国财政部财政数据](../skills/usfiscaldata/SKILL.md)** - 查询美国财政部财政数据 REST API 以获取联邦财务数据。无需 API 密钥。用于国债（Debt to the Penny）、每日财政部报表、月度财政部报表、国债拍卖、利率、汇率、储蓄债券，或美国政府收支统计。
- **[本体术语解析](../skills/ontology-term-resolution/SKILL.md)** - 将自由文本科学标签解析为本体术语 ID，并对照 EBI Ontology Lookup Service (OLS4) 校验已有 CURIE。还可查询 Bioregistry 中的前缀、通过 Identifiers.org 解析紧凑标识符、用 ZOOMA 映射实验室简写，并构建 Ontobee 术语页面。凡是需要生成或检查本体标识符时使用——为组织、细胞类型、疾病、表型、检测、化学物质、生物体、性别或发育阶段字段添加注释；为提交至 GEO、ENA、BioSamples、CELLxGENE、HCA 或 ISA-Tab 准备元数据；审计术语 ID 元数据表；检查某术语是否已废弃及其替代项；或判断应使用 HPO 还是 HP。触发词包括"ontology term""ontology ID""CURIE""controlled vocabulary""UBERON""CL:""MONDO""HPO""EFO""ChEBI""NCBITaxon""GO term""PATO""Zooma""Bioregistry""Identifiers.org""Ontobee""annotate this tissue/cell type/disease"，以及任何要求生成或校验形如 PREFIX:0001234 的标识符的请求。
- **[病原体变异监测](../skills/pathogen-variant-surveillance/SKILL.md)** - 查询公开的 GenSpectrum LAPIS 数据，用于病原体基因组监测、当前谱系命名、每周序列占比、报告延迟与描述性突变频率。用于变异监测、Pango 谱系校验、主流提交谱系、Nextclade 判定溯源、SARS-CoV-2、流感/H5N1 分支、RSV、mpox、麻疹、登革热或 LAPIS 查询。区分序列流行率与感染流行率、分支与基因型、缺失判定与参考匹配，以及采样变化与生物学生长优势。
- **[Hugging Science](../skills/hugging-science/SKILL.md)** - 通过 Hugging Science 目录发现并评估科学数据集、模型、方法学帖子与 Spaces。用于在生物学、化学、基因组学、材料、气候、物理、天文、医学、数学、蛋白质设计、单细胞分析或 PDE 建模领域选择科学机器学习资源，并检查其实际的数据集、Transformers、原生运行时、Inference Providers 或 Gradio 接口。

## 科学集成

### 实验室信息管理系统（LIMS）与研发平台
- **[Benchling 集成](../skills/benchling-integration/SKILL.md)** - 通过 Benchling Python SDK 与 REST API 完成集成，覆盖注册表实体、库存、ELN条目、工作流、Benchling Apps 与数据仓库查询。适用于使用 benchling-sdk 或 v2 API 自动化实验室数据的场景。

### 基因组学与生物医学数据云平台
- **[DNAnexus 集成](../skills/dnanexus-integration/SKILL.md)** - 使用 dx CLI、dxpy、apps/applets、原生工作流、dxCompiler 与 Nextflow 在 DNAnexus 上构建并运行可复现的基因组学任务。支持 DNAnexus 数据传输、dxapp.json 开发、执行监控、工作流导入与项目自动化。

### 实验室自动化
- **[Opentrons 集成](../skills/opentrons-integration/SKILL.md)** - 编写、审阅、迁移、模拟并排查面向 Flex 与 OT-2 机器的官方 Opentrons Python Protocol API v2 协议。适用于特定机器的液体处理、工作台与耗材设置、移液器、模块、运行时参数、液体类别以及 Opentrons App 分析。当一个工作流需要支持多个机器厂商时，改用 pylabrobot。
- **[Ginkgo Cloud Lab](../skills/ginkgo-cloud-lab/SKILL.md)** - 指导 Ginkgo Bioworks Cloud Lab（cloud.ginkgo.bio）上的方案选择、输入准备、价格查询与浏览器下单。适用于无细胞、大肠杆菌与毕赤酵母蛋白表达；HiBiT、A280 与 LabChip 读数；IVT mRNA/circRNA 合成；热位移检测；Echo-MS 方法；SPR 靶点接入；酶标仪检测接入；以及荧光像素艺术。

### 电子实验记录（ELN）
- **[LabArchives 集成](../skills/labarchive-integration/SKILL.md)** - 对接官方 LabArchives 类 REST ELN API 与 Inventory API v1。支持区域端点选择、签名请求构造、用户授权与 UID 流程、本地 LA 容器校验，以及经过验证的 LabArchives 集成工作流。
- **[Open Notebook](../skills/open-notebook/SKILL.md)** - 使用可自托管的 Open Notebook（NotebookLM 的替代方案）组织研究。支持来源导入（PDF、网页、音频、视频与 Office 文档）、带引用的文档问答、文本与向量检索、笔记、自定义转换以及多说话人播客。适用于通过其 REST API 自动化 Open Notebook，或配置其本地与云端 AI 提供方（包括 OpenAI、Anthropic、Google、Ollama、Groq 与 Mistral）的场景。

### 工作流平台与云端执行
- **[LatchBio 集成](../skills/latchbio-integration/SKILL.md)** - 使用 Python SDK、CLI、Latch Data 与 Registry、Nextflow、Snakemake、程序化执行与 Latch MCP 在 Latch 上构建、注册、调试并运行生物信息学工作流。适用于编写或部署 Latch 工作流、配置资源或接口、迁移数据、集成 Registry，以及启动并监控运行。
- **[Nextflow](../skills/nextflow/SKILL.md)** - 构建、运行并调试 Nextflow DSL2 流水线与 nf-core 工作流。适用于 Nextflow、nf-core、.nf 文件、nextflow.config、process/channel/operator、样本表、nf-test、module/subworkflow、容器与执行器配置、HPC/SLURM 或云端部署，以及失败或恢复的流水线运行。
- **[pacsomatic](../skills/pacsomatic/SKILL.md)** - 从原始未比对 BAM 输入出发，准备并启动 nf-core/pacsomatic 配对肿瘤—正常 PacBio HiFi 基因组学工作流。支持样本表生成、固定版本的 Nextflow 启动产物、本地检查、LSF/Slurm/PBS Pro/SGE 启动器提交以及启动故障排查。适用于 pacsomatic 运行的准备与执行，不用于通用短读长肿瘤分析或医学影像 PACS。

### 显微成像与生物图像数据
- **[OMERO 集成](../skills/omero-integration/SKILL.md)** - 使用 omero-py、BlitzGateway、OMERO CLI、表格、注释、ROI、渲染与有文档记录的 OMERO.web API 检查并自动化针对 OMERO.server 的显微成像数据工作流。适用于限定范围的 OMERO 资源清点、元数据导出、导入/导出规划，或经审阅的写入工作流。

### 实验方案管理与共享
- **[Protocols.io 集成](../skills/protocolsio-integration/SKILL.md)** - 依据当前官方 REST/MCP 契约读取、校验并安全导出 protocols.io 数据，或生成不执行变更的执行计划。内置客户端仅在显式指定 --execute 时，才会向官方主机发起有界的 GET 请求。仅用于明确针对 protocols.io 或某一具体 protocols.io 方案版本的任务。

## 科学软件包

### 生物信息学与基因组学

- **[引物设计](../skills/primer-design/SKILL.md)** - 使用 Primer3 设计并审查 PCR 与 RT-qPCR 引物，明确热力学条件，进行基于参考序列的脱靶扩增搜索，并保留可追溯的序列坐标。适用于设计引物对、检查现有引物、外显子连接或异构体特异性检测、变异屏蔽、克隆尾、多重反应兼容性以及解读 Primer-BLAST 结果。包含有界本地 in-silico PCR 与 BLAST 筛查；区分计算候选与实验验证的检测。
- **[MAGeCK](../skills/mageck/SKILL.md)** - 使用 MAGeCK 分析混合 CRISPR 筛选的 FASTQ reads 与 guide 计数矩阵，校验 guide 文库与对比组，评估重复与文库 QC，并产出带效应量与 FDR 的基因命中排序。适用于新的敲除、CRISPRi 或 CRISPRa 筛选分析、富集或耗竭对比以及 MAGeCK count/test 工作流；已有的公共依赖评分查询属于 DepMap。
- **[QIIME 2 扩增子](../skills/qiime2-amplicon/SKILL.md)** - 使用 QIIME 2 将双端 16S 扩增子 reads 处理为 ASV 与分类学注释，并保留 artifact 溯源。检查双端 FASTQ 清单、引物方向诊断、预测的修剪后重叠、样本 ID、运行时版本与 reads 保留率，并指导选择兼容的分类学分类器。
- **[AlphaGenome](../skills/alphagenome/SKILL.md)** - 查询任意 GRCh38 单核苷酸变异的预计算 AlphaGenome Atlas 效应（AVI 分数含 Phred 与 18 项 SHAP 特征归因，以及 RNA-seq、DNase、ATAC、ChIP-TF、ChIP-histone、CAGE、PRO-cap、剪接、多聚腺苷酸化与接触图谱轨道的原始分数和分位数分数），或按需使用 AlphaGenome 模型对人类与小鼠进行变异打分或窗口扫描（变异打分、in silico 诱变、REF 与 ALT 轨道预测），并生成 Atlas 网站深链接。当用户提到 AlphaGenome、AlphaGenome Atlas、AVI 或 AlphaGenome Variant Impact、DeepMind 变异效应预测，或希望从 VCF、可信集或区域中对 SNV 的非编码、调控、剪接、增强子、启动子或染色质可及性效应进行优先级排序或机制解释时使用。仅供研究使用；非临床工具。
- **[AnnData](../skills/anndata/SKILL.md)** - 在单细胞分析中处理带注释矩阵、.h5ad 与 Zarr 文件，以及与 scverse 生态的集成。这是数据格式技能——分析工作流请用 scanpy；概率模型请用 scvi-tools；群体规模查询请用 cellxgene-census。
- **[Arboreto](../skills/arboreto/SKILL.md)** - 使用 AertsLab Arboreto 的 GRNBoost2 与 GENIE3，从批量或单细胞表达数据推断候选基因调控网络。适用于转录因子-靶基因关联排序、兼容 Dask 的执行、稀疏表达输入以及网络稳定性检查。
- **[Biopython](../skills/biopython/SKILL.md)** - 提供 Biopython 工作流，用于序列操作、文件解析（FASTA/GenBank/PDB）、系统发育分析以及通过 Bio.Entrez 以编程方式访问 NCBI/PubMed。支持批处理、自定义分子生物学流水线、BLAST 自动化、结构分析与模体分析。
- **[BioServices](../skills/bioservices/SKILL.md)** - 提供访问生物信息服务（包括 UniProt、KEGG、ChEMBL、Reactome、QuickGO 与 UniChem）的 Python 接口。用于跨数据库蛋白注释、通路检索、化学标识符映射以及基于 BioServices 的集成生物数据工作流。
- **[批量 RNA 测序](../skills/bulk-rnaseq/SKILL.md)** - 为基因水平差异表达准备批量 RNA-seq 的 FASTQ、Salmon、STAR 或 featureCounts 输出。涵盖 nf-core/rnaseq 与独立定量、生物学重复、链特异性、参考序列溯源、经校验的计数组装以及向 PyDESeq2 的交接。适用于 FASTQ 到计数矩阵的分析、nf-core/rnaseq 配置、STAR/Salmon 定量，或为 DESeq2 构建计数矩阵。单细胞数据请用 scanpy；仅做统计拟合请用 pydeseq2。
- **[Cellxgene Census](../skills/cellxgene-census/SKILL.md)** - 以编程方式查询 CZ CELLxGENE Census 中带版本的公开单细胞与空间转录组数据。当你需要群体规模的细胞元数据、基因表达切片、Census 汇总计数、来源 H5AD URI 与下载、嵌入、空间 Census 数据，或跨物种、组织、疾病、检测与细胞类型的参考图谱比较时使用。分析本地自有单细胞数据请用 scanpy、anndata 或 scvi-tools。
- **[deepTools](../skills/deeptools/SKILL.md)** - NGS 分析工具包。BAM 转 bigWig、QC（相关性、PCA、指纹）、热图与谱图（TSS、峰），用于 ChIP-seq、RNA-seq、ATAC-seq 可视化。
- **[FlowIO](../skills/flowio/SKILL.md)** - 使用 FlowIO 读取、检查并写入流式细胞术标准（FCS）2.0、3.0 与 3.1 文件。适用于底层 FCS 元数据与通道检查、NumPy 事件提取、多数据集文件、表格导出与 FCS 3.1 创建；补偿、流式变换、门控或 FlowJo 工作空间请用 FlowKit。
- **[FlowKit](../skills/flowkit/SKILL.md)** - 使用 FlowKit 分析流式细胞术数据，包括溢出补偿、logicle 与双指数变换、层次门控、GatingML 策略以及受支持的 FlowJo 10 工作空间。适用于可复现的门控计数、细胞群百分比、门控荧光汇总，或在 Python 中复现 FlowJo 分析。仅需 FCS 元数据检查或文件格式修复请用 FlowIO。
- **[gget](../skills/gget/SKILL.md)** - 通过 CLI/Python 查询 20 多个生物信息资源。支持快速查询基因信息、BLAST/BLAT、病毒序列下载、PDB/mmCIF 结构、G2P 残基注释、富集分析、OpenTargets、COSMIC、CELLxGENE 以及 8cube 小鼠特异性与表达数据。最适合交互式探索与简单查询。批处理或高级 BLAST 请用 biopython；多数据库 Python 工作流请用 bioservices。
- **[基因组坐标](../skills/genomic-coordinates/SKILL.md)** - 在坐标约定之间转换基因组区间，规范化并比较变异表示，并在装配或 contig 命名不匹配破坏分析之前将其检出。凡坐标跨越格式、工具或装配边界时使用——在 BED、GFF/GTF、VCF、SAM/BAM、WIG、PSL、genePred、Picard interval_list 或区域字符串之间转换；协调 0-based 半开与 1-based 闭区间；对 indel 左对齐或修剪；检查两条变异记录是否描述同一改变；将基因组位置映射到转录本、CDS 或蛋白位置；审查 BED/GTF/VCF 的约定违规；或诊断 GRCh37 与 hg19 与 GRCh38 与 T2T、chr 前缀以及 liftover 问题。触发词包括“off by one”“0-based”“1-based”“half-open”“coordinate system”“left-align”“normalize variant”“bcftools norm”“chr prefix”“wrong genome build”“liftover”“REF mismatch”与“HGVS”。
- **[Genomic Intelligence](../skills/genomic-intelligence/SKILL.md)** - 使用 Genomic Intelligence 托管的 transformer DNA 语言模型直接从 DNA 序列预测调控特征、基因结构与表达——无需本地 GPU 或模型权重。通过 REST API 与托管 MCP 服务器（公开演示无需密钥）提供六项任务：启动子区域、剪接供体与受体位点、增强子活性、染色质状态、序列到表达（log TPM）以及从头基因注释，另有先找基因再预测表达的复合工作流。当用户提供基因符号、基因组区域或 DNA/FASTA 序列并希望获得上述任一预测，或提到 Genomic Intelligence、genomicintelligence.ai、api.genomicintelligence.ai、mcp.genomicintelligence.ai 时使用。
- **[geniml](../skills/geniml/SKILL.md)** - 支持经过审计的本地 Geniml 基因组区间工作流：校验 BED 与 universe 契约，规划 Region2Vec 或 scEmbed 运行，检查模型与 tokenizer 的兼容性，并评估共识 universe。
- **[Gtars](../skills/gtars/SKILL.md)** - 支持 Gtars 进行本地基因组区间模型与集合代数、重叠与计数、共识与覆盖、token 化、片段处理，以及在 Python、Rust 与 CLI 中的 refget/BEDbase 规划。
- **[OneKGPd](../skills/onekgpd/SKILL.md)** - 在单个参与者层面查询 1000 Genomes Project 数据集（3,202 名全基因组测序个体，GRCh38）。当问题涉及 1000 Genomes Project 队列中的个体或变异时使用：哪些个体在基因或区域内携带符合特定条件的变异，哪些个体在某一位点为纯合参考，数据集中存在哪些变异或指定个体在基因或区域内携带哪些变异，两个指定个体之间的亲缘关系。返回的变异附带 1000 Genomes 等位基因频率（AF）、gnomAD v4.1 外显子组与基因组 AF、AlphaMissense 分数以及 HGVSp 注释。
- **[Waypoint Bio](../skills/waypoint-bio/SKILL.md)** - 支持使用 Outpost Bio 的开放微生物组基础模型——Waypoint 检查点（Waypoint-6m、Waypoint-45m、Waypoint-170m）、Atlas 预训练语料、Compass 八任务基准测试，或来自 `waypoint-bio` 包的 `waypoint` CLI。涵盖微生物组样本嵌入、基于分类学丰度数据的微调、在 Compass 上对检查点做基准测试、在分类学丰度谱上预训练 GPT-2 模型，以及将 MetaPhlAn、Kraken2、QIIME 2 或 MGnify 丰度表转换为 waypoint 格式。
- **[Polars-Bio](../skills/polars-bio/SKILL.md)** - 在 Polars DataFrame 上执行基因组区间重叠、最近邻、合并、覆盖、补集与相减，并读写 BED、VCF、BCF、BAM、CRAM、GFF、GTF、FASTA 与 FASTQ 数据。适用于坐标感知的基因组连接、读深分析、惰性生物信息学 I/O、SQL 查询或从 bioframe 迁移。
- **[pysam](../skills/pysam/SKILL.md)** - 提供用于基因组文件的 Python/HTSlib 工作流。适用于使用 pysam 读取、查询、过滤或写入 SAM/BAM/CRAM、VCF/BCF、FASTA/FASTQ 或 tabix 数据，包括 pileup、覆盖度、索引与 CRAM 参考序列。
- **[PyDESeq2](../skills/pydeseq2/SKILL.md)** - 使用 PyDESeq2 执行批量 RNA-seq 差异表达分析，包括计数校验、公式设计、显式对比、Wald 检验、FDR 校正、系数匹配的 LFC 收缩以及结果可视化。适用于带生物学重复的 PyDESeq2 或 Python DESeq2 工作流。
- **[通路富集](../skills/pathway-enrichment/SKILL.md)** - 对基因列表或排序基因数据执行通路与基因集富集分析并解读结果。当用户有一组基因（来自 PyDESeq2/Scanpy 的差异表达基因、CRISPR 筛选命中、簇标记基因、蛋白质组学命中）并想知道哪些生物通路、GO 术语或基因集存在过表征或富集时使用。涵盖过表征分析（ORA / Enrichr / Fisher / 超几何）、排序基因集富集分析（GSEA / preranked）、单样本打分（ssGSEA/GSVA），以及通过 gseapy、g:Profiler、Enrichr 库、MSigDB、GO、KEGG、Reactome 与 WikiPathways 进行的功能谱分析——还包括基因 ID 映射、选择合适的背景 universe、多重检验校正、冗余削减、点图与富集图以及可直接发表的表格。用于“通路分析”“富集分析”“GO 富集”“KEGG/Reactome 通路”“GSEA”“过表征”“功能注释”或“我的基因涉及哪些通路”。
- **[Scanpy](../skills/scanpy/SKILL.md)** - 执行 Scanpy 单细胞 RNA 测序的 QC、归一化、HVG 选择、PCA/UMAP/t-SNE、聚类、探索性标记基因排序、pseudobulk 准备、可视化，以及 Seurat 或 SingleCellExperiment RDS 到 h5ad 的转换。适用于具有明确计数与表达溯源的成熟探索性 scRNA-seq 工作流；互补技能涵盖 scvi-tools 模型与 AnnData 格式细节。
- **[scVelo](../skills/scvelo/SKILL.md)** - 使用 scVelo 从剪接与未剪接单细胞 RNA 计数执行 RNA 速率分析。拟合确定性或动力学模型，检查基因相图，构建速率图，估计相对潜在时间，并对速率相关基因排序。适用于与 Scanpy 配合的方向性轨迹假设与动力学模型诊断；速率本身不能确立细胞命运或因果驱动因素。
- **[scvi-tools](../skills/scvi-tools/SKILL.md)** - 为单细胞组学拟合概率模型，包括 scVI 批次整合、scANVI 注释、totalVI CITE-seq、MultiVI RNA/ATAC 整合以及后验差异表达。适用于生成建模、参考映射、多模态分析或基于模型的不确定性；标准预处理与探索性分析请用 scanpy。
- **[scikit-bio](../skills/scikit-bio/SKILL.md)** - 生物数据工具包。序列分析、比对、系统发育树、多样性指标（alpha/beta、UniFrac）、排序（PCoA）、PERMANOVA、FASTA/Newick 读写，用于微生物组分析。
- **[TileDB-VCF](../skills/tiledbvcf/SKILL.md)** - 使用 TileDB-VCF 存储与检索基因组变异检出。适用于带索引的单样本 VCF/BCF 导入、增量队列、区域与样本查询、流式结果、等位基因统计、QC，以及在本地或通过 TileDB Cloud 导出 VCF/BCF。
- **[Zarr](../skills/zarr-python/SKILL.md)** - 使用 Zarr-Python 3 存储与查询分块 N 维科学数组，包括编解码器、分片、S3/GCS 存储以及 NumPy/Dask/Xarray 集成。适用于数组布局、有界 I/O、格式迁移或科学元数据保留。

### 数据管理与基础设施
- **[DataLad](../skills/datalad/SKILL.md)** - 使用 DataLad 与 git-annex 检索、版本化并发布科学数据集，并通过 datalad run、rerun 与 containers-run 捕获计算溯源。适用于以下情形：从 OpenNeuro、DANDI、datasets.datalad.org 或任何 DataLad 数据集克隆或获取数据；数据集中的文件读取为失效的符号链接或小型指针而非真实数据；分析需要机器可读的记录以说明每个输出如何产生、从而可以被重新执行；或将数据集发布到同级副本，例如 GitHub 仓库加存储远端。也用于在 DataLad 与普通 Git 之间为承载数据的仓库做选择。
- **[LaminDB](../skills/lamindb/SKILL.md)** - 使用 LaminDB 管理生物学数据集与模型，包括制品注册、谱系追踪、模式校验、Bionty 本体注释、查询/搜索、集合、分支、存储与工作流集成。适用于可复现的生物学数据整理或 LaminDB lakehouse。
- **[Modal](../skills/modal/SKILL.md)** - Modal 是一个按需运行 Python（包括按需 GPU）的无服务器云平台。适用于部署或提供 AI/ML 模型服务、运行 GPU 加速负载（训练、微调、推理）、提供 Web 端点、调度批处理作业，或使用 Modal SDK 将 Python 代码扩展到云容器。
- **[Optimize for GPU](../skills/optimize-for-gpu/SKILL.md)** - 在 NVIDIA 硬件上为科学 Python 提供 GPU 加速，并验证结果正确且更快。适用于 CUDA/GPU 优化；受 CPU 限制的 NumPy、SciPy、pandas、scikit-learn、NetworkX、scikit-image、向量检索、图像处理、图、仿真或文件 I/O 负载；CuPy、cuDF、cuML、cuGraph、cuVS、cuCIM、KvikIO、Warp、Newton、Numba-CUDA 或 RAFT 相关问题；以及性能分析、内存传输、内核或多 GPU 瓶颈。也适用于大规模数据并行 Python 代码运行缓慢、GPU 加速是可行选项的情形，即使用户未提及 CUDA。

### 化学信息学与药物发现

- **[nmrglue](../skills/nmrglue/SKILL.md)** - 使用 nmrglue 将已校准的一维复数 NMR 自由感应衰减处理为相位校正谱、峰候选与带符号的积分区间。适用于原始一维 NMR 处理、ppm 轴校验、切趾、傅里叶变换、手动相位校正、基线校正或可复现的谱积分。
- **[Datamol](../skills/datamol/SKILL.md)** - RDKit 的 Python 风格封装，接口简化、默认值合理。适用于标准药物发现流程，包括 SMILES 解析、标准化、描述符、指纹、聚类、3D 构象与并行处理。返回原生 rdkit.Chem.Mol 对象。如需高级控制或自定义参数，请直接使用 rdkit。
- **[DeepChem](../skills/deepchem/SKILL.md)** - 使用 DeepChem 构建分子性质预测与 MoleculeNet 工作流，包括 SMILES 特征化、骨架或分组留出、掩码标签、图模型与显式预训练编码器迁移。适用于需要 DeepChem 数据/模型契约与科学验证的 ADMET、毒性、溶解度与化学机器学习任务。
- **[DiffDock](../skills/diffdock/SKILL.md)** - 使用 DiffDock 与 DiffDock-L 从 PDB 或序列加 SMILES/SDF/MOL2 预测蛋白质-小分子结合构象。涵盖批量对接、构象筛查、置信度解读与验证。适用于分子对接与虚拟筛选的构象生成，不用于结合亲和力预测。
- **[MedChem](../skills/medchem/SKILL.md)** - 应用药物化学过滤器进行化合物筛查，使用类药性规则（Lipinski、Veber、CNS）、结构警示目录（PAINS、NIBR、ChEMBL）、复杂度指标，以及 medchem 查询语言进行化合物库过滤。
- **[Molfeat](../skills/molfeat/SKILL.md)** - 使用 Molfeat 为小分子做特征化，用于 QSAR/QSPR、化学相似性、虚拟筛选与分子机器学习。涵盖 ECFP/MACCS 指纹、RDKit 描述符、药效团、预训练嵌入、配置持久化与分子到标签的对齐。
- **[PyTDC](../skills/pytdc/SKILL.md)** - 通过 PyTDC 提供 Therapeutics Data Commons 工作流，用于注册表发现、数据集访问、任务感知划分、评估器指标、基准测试分组与有界分子预言机评分。适用于处理 TDC 治疗性机器学习数据集或基准测试。
- **[RDKit](../skills/rdkit/SKILL.md)** - 用于细粒度分子控制的化学信息学工具包。SMILES/SDF 解析、描述符（MW、LogP、TPSA）、指纹、子结构搜索、2D/3D 生成、相似性与反应。若需接口更简单的标准工作流，请使用 datamol（RDKit 的封装）。需要高级控制、自定义清洗或专用算法时使用 rdkit。
- **[Rowan](../skills/rowan/SKILL.md)** - Rowan 是一个云原生的分子建模与药物化学工作流平台，提供 Python API。适用于 pKa 与 macropKa 预测、构象与互变异构体集合、对接与类似物对接、蛋白质-配体共折叠、MSA 生成、分子动力学、渗透性、描述符工作流及相关小分子或蛋白质建模任务。适合程序化批量筛选、多步化学流水线，以及原本需要维护本地 HPC/GPU 基础设施的工作流。
- **[TorchDrug](../skills/torchdrug/SKILL.md)** - 构建并排查 TorchDrug 0.2.1 工作流，用于分子图、性质预测、自监督预训练、分子生成、逆合成、蛋白质表示学习与知识图谱推理。适用于代码导入 torchdrug，或需要其数据集、模型、任务或 Engine 的情形。

### 药理学与定量药理学
- **[PK/PD Modelling](../skills/pkpd-modeling/SKILL.md)** - 药代动力学与药效学建模与仿真——非房室分析、房室与群体 PK、PK/PD 与暴露-反应、TMDD、PBPK 方向、生物等效性、异速生长缩放与首次人体剂量、药物相互作用预测，以及贝叶斯治疗药物监测。适用于分析浓度-时间数据、推导暴露指标、拟合 PK 或 PD 模型，或评估给药方案。触发词包括 “pharmacokinetics”“pharmacodynamics”“PK/PD”“NCA”“non-compartmental”“AUC”“Cmax”“lambda z”“half-life”“clearance”“volume of distribution”“compartmental model”“population PK”“popPK”“NONMEM”“nlmixr2”“Pharmpy”“Monolix”“exposure-response”“Emax”“EC50”“indirect response”“effect compartment”“TMDD”“PBPK”“bioequivalence”“RSABE”“ABEL”“allometric scaling”“first-in-human”“MABEL”“drug-drug interaction”“DDI”“ICH M12”“concentration-QTc”“therapeutic drug monitoring”“MIPD” 与 “dosing regimen”。

### 临床前研究与动物福利
- **[RELSA Severity Assessment](../skills/relsa-severity-assessment/SKILL.md)** - 使用 RELSA（RELative Severity Assessment）评分与基于 ARIMA 的 foRcast 预测，支持实验动物研究的多变量严重程度评估与探索性终点时间评分预测。适用于：将多项福利读数——体重或体重下降、体温、临床或筑巢评分、生物标志物、活动、心率、挖掘、跑轮——合并为每只动物每日的单一严重程度评分；询问在指定未来观察时间哪些动物有达到人道终点的风险；通过核密度估计在严重程度量表上定义关注区/危险区或阈值；或在 3Rs、优化、动物福利或 EU Directive 2010/63/EU 严重程度评估语境下报告严重程度。涵盖方向性（“反转”变量）、基线归一化、参考集、RELSA 权重、ARIMA 预测区间与 RMSE/PICP/MPIW 评估。

### 蛋白质组学与质谱
- **[matchms](../skills/matchms/SKILL.md)** - 使用 matchms 处理、清洗、比较与检索串联质谱。适用于 MS/MS 文件 I/O、元数据统一、峰过滤、谱相似性、库匹配、评分矩阵与分子相似性网络。若需 LC-MS 特征检测或蛋白质组学流水线，请改用 pyopenms。
- **[pyOpenMS](../skills/pyopenms/SKILL.md)** - 使用 pyOpenMS 处理质谱数据。支持蛋白质组学与代谢组学工作流——特征检测、肽/蛋白质鉴定、无标记定量、加合物/精确质量注释，以及复杂的 LC-MS/MS 流水线。支持大量文件格式与算法。若仅需简单谱比较与小分子库匹配，请使用 matchms。

### 显微成像、医学影像与数字病理

- **[CellProfiler](../skills/cellprofiler/SKILL.md)** - 运行可复现的 CellProfiler 显微成像流水线，用于细胞核分割、细胞计数与逐对象荧光测量。支持图像/通道清单、无头批量执行、分割叠加显示与测量质控，适用于二维荧光检测。
- **[DeepSpot-M](../skills/deepspot-m/SKILL.md)** - 使用 DeepSpot-M 从 H&E 组织学图像生成全转录组虚拟空间转录组学。适用于从约 20x 下的 224x224 图块预测 log1p-CPM 表达、按基因符号查询已发布的蛋白编码基因面板，以及使用 histolab 进行分辨率感知切块后的全切片预测。
- **[histolab](../skills/histolab/SKILL.md)** - 使用 Histolab 提取并预处理全切片组织学图像图块。适用于 WSI 检查、组织掩膜、随机/网格/基于评分的图块提取、H&E 染色归一化与图块数据集准备。若需多重成像或深度学习推理流水线，请使用 pathml。
- **[PathML](../skills/pathml/SKILL.md)** - 使用 PathML 支持本地计算病理研究：切片加载与切块、预处理与质控、h5path 存储、多重定量、空间图与有界模型推理。适用于全切片 H&E、CODEX、Vectra、Mesmer、HoVer-Net 与 HACTNet 工作流。
- **[pydicom](../skills/pydicom/SKILL.md)** - 读取、检查、写入、转换并预检本地 DICOM 数据集与像素数据。适用于 DICOM 元数据、传输语法、压缩插件、帧、私有元素、JSON 与有界去标识化审查。

### 医疗健康 AI 与临床机器学习
- **[PyHealth](../skills/pyhealth/SKILL.md)** - 构建并验证 PyHealth 临床机器学习流水线，用于 EHR、信号、影像与医疗编码。适用于 PyHealth 数据集加载、MIMIC-III/IV、eICU 或 OMOP 预测任务、患者级评估、死亡率/再入院/住院时长建模、用药推荐、睡眠分期、Trainer 检查点与 ICD/ATC/NDC/RxNorm 映射。

### 临床文档与决策支持
- **[Clinical Decision Support](../skills/clinical-decision-support/SKILL.md)** - 准备并验证仅用于研究的临床决策支持评估、证据画像、队列、生存、生物标志物/模型、隐私与治理制品。支持汇总或合成研究文档与可追溯性，不涵盖患者护理与实际临床运行。
- **[Clinical Reports](../skills/clinical-reports/SKILL.md)** - 创建有安全边界的草稿结构，并对临床病例、诊断、试验、安全与汇总研究报告运行本地确定性检查。仅可与合成、去标识或汇总输入及经过核验的源事实清单一起使用；每项输出均需合格人员审核。
- **[Treatment Plans](../skills/treatment-plans/SKILL.md)** - 在临床决策已由具备资质的专业人员提供并核验后，对本地治疗计划文档进行格式化与结构化校验。适用于来源可追溯、临床医生撰写的干预记录、目标与检查点、共享决策记录、对账交接与发布门禁——不用于临床决策。

### 神经科学与电生理

- **[NWB Conversion](../skills/nwb-conversion/SKILL.md)** - 使用 NeuroConv 与 PyNWB 将神经科学采集数据转换为 Neurodata Without Borders 文件，保留元数据与时间基准，检查基于证据的时钟对齐，并生成模式校验、NWB Inspector 结果与往返检查。适用于 NWB 转换，以及平面单通道双光子 TIFF 成像加带时间戳行为位置 CSV 的同步；本技能不执行 spike sorting，也不宣称已测试支持任意采集格式。
- **[BIDS](../skills/bids/SKILL.md)** - 组织、查询、校验并转换 Brain Imaging Data Structure（BIDS）数据集。支持组织神经科学与生物医学数据（MRI、EEG、MEG、iEEG、PET、显微成像、NIRS、动作捕捉、EMG、MR 波谱、行为），查询 BIDS 布局、校验合规性、将 DICOM 转换为 BIDS、编写元数据 sidecar，或创建 BIDS 衍生数据。
- **[NeuroKit2](../skills/neurokit2/SKILL.md)** - 构建并审计可复现的 NeuroKit2 研究工作流，用于生理时间序列预处理、事件/区间分析、多模态对齐、变异性与复杂度。适用于代码导入 neurokit2，或需要其当前 API、模式与方法感知校验的情形——不用于诊断或设备验证。
- **[Neuropixels-Analysis](../skills/neuropixels-analysis/SKILL.md)** - 使用 SpikeInterface 端到端分析 Neuropixels 胞外记录。涵盖加载 SpikeGLX/Open Ephys/NWB 数据、预处理、漂移/运动校正、Kilosort4（及 CPU）spike sorting、质量指标与单元策管（基于阈值、基于模型的 UnitRefine 与 AI 辅助视觉审查）。适用于处理 Neuropixels 1.0/2.0 记录、spike sorting 或胞外电生理分析。

### 蛋白质工程与设计

- **[RELION](../skills/relion/SKILL.md)** - 校验并执行 RELION 单颗粒冷冻电镜精修与半图后处理。支持 STAR 光学/采集检查、颗粒堆栈一致性、金标准半集、软掩膜校验、诊断性傅里叶壳层相关分析以及重启指导。
- **[Adaptyv](../skills/adaptyv/SKILL.md)** - 使用 Adaptyv Bio Foundry API 与 Python SDK 设计蛋白质表征实验、估算成本、提交序列、监控实验室进度并获取结果。适用于 Adaptyv Foundry、其靶点目录、结合筛选与亲和力检测、热稳定性、表达、荧光、表位分组以及酶活工作流，也包括使用 adaptyv 或 FoundryClient 的代码。
- **[ESM（进化尺度建模）](../skills/esm/SKILL.md)** - 使用 Biohub esm Python SDK 进行 ESM3 蛋白质生成、ESMC 嵌入与 ESMFold2 全原子折叠。适用于本地模型推理与 Biohub 托管客户端，包括原 Forge 工作流；并区分独立的旧版 fair-esm 发行包。
- **[糖工程](../skills/glycoengineering/SKILL.md)** - 通过扫描规范 N-糖基化序列子、描述富含 S/T 的区域、核查精选糖基证据，以及准备 NetNGlyc、NetOGlyc 与 GlycoSHIELD 工作流，来分析并改造蛋白质糖基化。用于糖蛋白工程、抗体 Fc 糖基化、糖基屏蔽以及位点特异性糖蛋白组学解读。
- **[分子动力学](../skills/molecular-dynamics/SKILL.md)** - 使用 OpenMM 与 MDAnalysis 运行并分析分子动力学模拟。搭建蛋白质/小分子体系、定义力场、执行能量最小化与生产相 MD，并分析轨迹（RMSD、RMSF、接触图、自由能面）。适用于结构生物学、药物结合与生物物理学。
- **[Tamarind](../skills/tamarind/SKILL.md)** - 通过 REST API 或 MCP 服务器，提供对 Tamarind Bio 平台上系列开源分子设计与结构生物学工具的访问——无需本地 GPU。Tamarind 集成了常用的开源模型，涵盖结构预测（AlphaFold、Boltz、Chai、ESMFold）、蛋白质、结合体与从头设计（RFdiffusion、ProteinMPNN、BoltzGen）、抗体与纳米抗体设计及可开发性、蛋白质-配体对接（DiffDock、Autodock Vina）、结合亲和力预测、MSA 生成与分子动力学。当用户提及 Tamarind 或 tamarind.bio、希望在云端运行上述任一开源工具、引用 app.tamarind.bio/api 或 x-api-key 请求头，或需要批量提交序列以进行结构或生物物理表征时使用。

### 系统生物学与动力学建模

- **[13C 代谢通量](../skills/13c-metabolic-flux/SKILL.md)** - 基于经验证的原子映射、mfapy 同位素模拟、带约束的多起点拟合与通量谱诊断，从稳态碳-13 同位素示踪测量中估算胞内代谢通量。用于 13C-MFA、碳示踪、质量同位素异构体分布（MDV/MID）、位置同位素异构体、平行示踪实验，以及判定标记数据是否约束某条通路通量。区分实测标记推断与 COBRA 通量平衡分析，并标记需要非稳态 MFA 的实验。
- **[Tellurium](../skills/tellurium/SKILL.md)** - 使用 Tellurium 与 libRoadRunner 模拟来自 SBML 或 Antimony 的生化动力学模型，检查模型单位，比较确定性参数扰动，并导出与重放 SBML 加 SED-ML 的 COMBINE 归档。用于反应网络时间进程、动力学参数、浓度动态与可复现的模拟实验；稳态约束型代谢通量分析属于 cobrapy。

### 机器学习与深度学习
- **[aeon](../skills/aeon/SKILL.md)** - 本技能适用于时间序列机器学习任务，包括分类、回归、聚类、预测、异常检测、分割与相似性搜索。在处理时间数据、序列模式或按时间索引的观测，且需要超出标准机器学习方法的专用算法时使用。尤其适合基于 scikit-learn 兼容 API 的单变量与多变量时间序列分析。
- **[Cirq](../skills/cirq/SKILL.md)** - Google 量子计算框架。在面向 Google Quantum AI 硬件、设计噪声感知电路或运行量子表征实验时使用。最适合 Google 硬件、噪声建模与底层电路设计。IBM 硬件请使用 qiskit；带自动微分的量子机器学习请使用 pennylane；物理模拟请使用 qutip。
- **[PufferLib](../skills/pufferlib/SKILL.md)** - 针对 PufferLib 强化学习环境、向量化、策略、PuffeRL 训练、评估与安全检查点审查的版本感知指南。涵盖原生 5.0 构建与环境 API、已发布的 3.0.0 Gymnasium/PettingZoo 适配，以及固定版本的历史 4.0 配置。
- **[PyMC](../skills/pymc/SKILL.md)** - 使用 PyMC 构建并检查贝叶斯模型，包括层次模型、NUTS MCMC、变分推断、可变数据预测、后验预测检查、诊断以及 PSIS-LOO 模型比较。用于 PyMC 中的概率建模与不确定性推断。
- **[PyMOO](../skills/pymoo/SKILL.md)** - 使用 pymoo 求解并校验单目标、多目标与超多目标优化，包括 NSGA-II、NSGA-III、MOEA/D、约束、帕累托近似、参考方向以及面向工程与研究问题的 ZDT/DTLZ 基准测试。
- **[PyTorch Lightning](../skills/pytorch-lightning/SKILL.md)** - 深度学习框架（PyTorch Lightning / lightning 包）。将 PyTorch 代码组织为 LightningModule，配置 Trainer 以支持多 GPU/TPU，实现数据流水线、回调、日志记录（W&B、TensorBoard、MLflow）与分布式训练（DDP、FSDP、DeepSpeed），用于可扩展的神经网络训练。
- **[PennyLane](../skills/pennylane/SKILL.md)** - 构建并微分 PennyLane 量子电路、PyTorch 或 JAX 混合模型、分子 VQE 与 QAOA 工作流。用于变分量子算法、量子机器学习、模拟器校验，以及将已验证电路迁移到提供商插件。硬件专用编译请使用 qiskit 或 cirq；开放系统动力学请使用 qutip。
- **[Qiskit](../skills/qiskit/SKILL.md)** - 使用 Qiskit 与 IBM Quantum Runtime 构建、模拟、转译并执行量子电路。用于 Qiskit 2.x 电路与算符、V2 Sampler 或 Estimator 原语、目标感知转译、本地或含噪模拟、IBM QPU 执行、Runtime 会话或批处理、误差缓解以及 Qiskit 生态包。
- **[QuTiP](../skills/qutip/SKILL.md)** - 使用 QuTiP 5 模拟并审查封闭与开放量子系统模型，包括确定性、轨迹、稳态、谱与相空间工作流。用于本地量子动力学工作，且物理假设、维度与数值收敛性必须明确给出。
- **[scikit-learn](../skills/scikit-learn/SKILL.md)** - 支持使用 scikit-learn 进行 Python 机器学习。适用于监督学习（分类、回归）、无监督学习（聚类、降维）、模型评估、超参数调优、预处理或构建机器学习流水线。提供算法、预处理技术、流水线与最佳实践的完整参考文档。
- **[scikit-survival](../skills/scikit-survival/SKILL.md)** - 使用 scikit-survival 构建、评估并审查右删失或竞争风险生存分析工作流，包括防泄漏预处理、模型选择、概率预测与删失感知指标。
- **[SHAP](../skills/shap/SKILL.md)** - 使用 SHAP 解释并审查机器学习预测。用于选择 SHAP 解释器与掩码器、计算并校验特征归因、处理多输出解释，以及生成局部或全局 SHAP 可视化。
- **[Stable Baselines3](../skills/stable-baselines3/SKILL.md)** - 使用 Stable Baselines3（PPO、SAC、DQN、TD3、DDPG、A2C）、Gymnasium 自定义环境、向量化 rollout、回调与检查点归一化来训练并评估单智能体强化学习。适用于可复现的强化学习实验、连续控制、离散动作以及 SB3-Contrib 的循环或掩码策略。
- **[statsmodels](../skills/statsmodels/SKILL.md)** - 拟合并诊断 Python 统计模型，包括 OLS、GLM、离散与混合模型、ARIMA 与 SARIMAX。支持系数推断、边际效应、模型比较与时间序列预测，并显式进行设计与不确定性检查。用于计量经济学与统计建模；若需带 APA 报告格式的检验选择指导，请参阅 statistical-analysis。
- **[TimesFM 预测](../skills/timesfm-forecasting/SKILL.md)** - 使用 Google 的 TimesFM 进行零样本时间序列预测，包括规则网格 CSV 准备、分位数预测、XReg 协变量与留出评估。默认使用 Apache 许可的 TimesFM 2.5 checkpoint，并说明与之不同的 TimesFM 3.0 多变量 API 与权重许可要求。
- **[Torch Geometric](../skills/torch-geometric/SKILL.md)** - 支持 PyTorch Geometric（PyG）图神经网络——节点/边/图分类、消息传递（GCN、GAT、GraphSAGE、GIN）、异构图、邻居采样与自定义数据集。在处理 torch_geometric 时使用，不适用于通用 NetworkX 分析或非图 PyTorch 模型。
- **[Transformers](../skills/transformers/SKILL.md)** - 使用 Hugging Face Transformers 加载 Hub 模型、运行流水线推理、文本生成，并在 NLP、视觉、音频与多模态任务上进行 Trainer 微调。适用于在 Transformers 内使用 AutoModel、pipelines、tokenizers、生成配置或 TrainingArguments 的场景。
- **[UMAP-learn](../skills/umap-learn/SKILL.md)** - 将 UMAP-learn 应用于非线性降维、2D/3D 嵌入、聚类预处理、监督或半监督 UMAP、DensMAP、AlignedUMAP 与参数化 UMAP 工作流。

### 化学海洋学

- **[海洋碳酸盐化学](../skills/marine-carbonate-chemistry/SKILL.md)** - 使用 PyCO2SYS 求解海水碳酸盐化学，服务于化学海洋学、海洋酸化与海洋碳循环研究。用于配对的总碱度、溶解无机碳、pH 或海水 pCO2/fCO2 测量；碳酸盐形态分布；文石与方解石饱和度；Revelle 因子；实验室到原位温度与压力校正；以及测量不确定度传播。适用于碳酸盐体系计算，不适用于通用水溶液形态分布或海气气体通量估算。

### 材料科学与化学

- **[pycalphad](../skills/pycalphad/SKILL.md)** - 使用 pycalphad 从热力学 TDB 数据库计算有限温度下的 CALPHAD 平衡、相分数与相组成。用于合金相稳定性、平衡温度扫描、联络线、杠杆定律检查，或在明确组分与摩尔分数条件下进行可复现的相分数计算。
- **[Astropy](../skills/astropy/SKILL.md)** - 天文学与天体物理学工作流所需的核心 Python 库，需使用 Astropy API，包括单位/量、坐标、FITS 输入输出、表格、时间系统、WCS 与宇宙学。在使用 Astropy 实现或调试天文数据分析代码时使用。
- **[COBRApy](../skills/cobrapy/SKILL.md)** - 使用 COBRApy 进行约束型代谢建模，包括 FBA、pFBA、FVA、基因敲除、通量采样、生长培养基、生产包络、间隙填充与 SBML 模型校验，服务于系统生物学与代谢工程。
- **[Pymatgen](../skills/pymatgen/SKILL.md)** - 使用 pymatgen 分析、校验、转换并变换材料结构与计算材料数据。用于本地相图、对称性敏感性、电子结构输入输出与有边界的 Materials Project 查询。

### 工程与仿真

- **[Cantera](../skills/cantera/SKILL.md)** - 运行 Cantera 均相化学反应器，评估点火延迟，并附机理溯源、守恒检查与数值加密。适用于燃烧动力学、封闭绝热理想气体定容或定压点火、温度历程，或特定机理下的点火延迟对比。
- **[PyBaMM](../skills/pybamm/SKILL.md)** - 使用 PyBaMM 模拟锂离子电池的充电、放电与静置实验，记录参数集溯源，检查网格与求解器敏感性，并将预测电压曲线与实测循环数据对比。适用于 SPM 或 DFN 电化学电池建模、C 倍率协议、电压截止、参数研究以及电池仿真的数值验证。
- **[Lab Hardware CAD](../skills/lab-hardware-cad/SKILL.md)** - 以参数化 build123d 模型设计定制实验室硬件，并将制造产物导出为 STEP、STL 和 DXF 文件——微流控芯片与模具、光机械支架与面包板转接件、比色皿与微孔板支架、试管架、动物行为实验装置，以及 3D 打印仪器夹具。当研究任务需要一个必须与标准化实验室器皿、光学平台、笼式系统或打印机、CNC、激光工艺配合的物理零件时使用。
- **[Fictiv](../skills/fictiv/SKILL.md)** - 在用户浏览器中端到端操作按需制造平台 Fictiv（app.fictiv.com）。涵盖上传 CAD 零件，配置工艺、材料、表面处理、螺纹、公差与检验，获取即时或人工报价，读取并修复 DFM 反馈，选择交期与地区，结账付款（银行卡或采购订单），跟踪订单、再次下单与故障排查。适用于用户提到 Fictiv，希望借助在线服务对零件进行 CNC 加工、3D 打印、钣金加工、聚氨酯浇注、注塑或压塑、压铸，或对 STEP/SLDPRT/STL 文件「获取报价」「订购零件」，或想查询 Fictiv 报价或订单状态，或在上传、DFM 警告、价格或结账环节遇到问题。当用户想制造定制零件且拥有 Fictiv 账户时同样适用，即使未提及 Fictiv。
- **[MATLAB/Octave](../skills/matlab/SKILL.md)** - 构建、审查、迁移并规划 MATLAB 或 GNU Octave 数值工作流。适用于数组、表格与时间数据、测试、项目、图形、MAT 文件，以及显式的 Python 互操作。
- **[FluidSim](../skills/fluidsim/SKILL.md)** - 规划、配置、检查、重启并分析有界 FluidSim 计算流体力学仿真，附明确的数值有效性与 HPC 安全检查。适用于 FluidSim 求解器选择、参数审查、FFT/MPI 设置、输出诊断或重启兼容性。
- **[OpenPIV](../skills/openpiv/SKILL.md)** - 使用 OpenPIV 进行粒子图像测速（PIV）分析。适用于从 PIV 图像对中提取速度场、分析流体动力学或流动可视化实验、对查询窗口做互相关、验证并替换异常 PIV 矢量，或基于实测速度场计算涡量、应变率与湍流统计量。
- **[SimPy](../skills/simpy/SKILL.md)** - 使用 SimPy 构建、检查、测试并分析有界的基于过程的离散事件仿真。适用于事件调度、资源队列、中断、监控、独立重复、预热期与可复现的输出分析。
- **[SymPy](../skills/sympy/SKILL.md)** - 使用 SymPy 进行精确符号数学运算，涵盖代数、微积分、方程求解、符号线性代数、物理，以及 lambdify 或 LaTeX 代码生成。适用于需要符号结果、显式假设或精确算术的任务；纯数值工作负载请使用 NumPy 或 SciPy。

### 数据分析与可视化
- **[Dask](../skills/dask/SKILL.md)** - 使用 Dask 将 pandas、NumPy 及自定义 Python 研究工作流扩展到超出内存或跨集群运行。涵盖 DataFrame、Array、Bag、Future、分块、调度器与分布式诊断。适用于分区文件处理、科学数组计算，或内存与依赖结构需要 Dask 的并行任务。
- **[GeoMaster](../skills/geomaster/SKILL.md)** - 支持遥感、矢量与栅格 GIS、空间统计、地形与网络分析，以及地球观测机器学习的空间研究工作流。适用于处理卫星影像、对齐坐标系与栅格网格、访问 STAC 目录、分析空间时间序列，或用 Python、R、Julia、JavaScript、C++、Java、Go 或 Rust 实现科学 GIS 工作流。
- **[GeoPandas](../skills/geopandas/SKILL.md)** - 为直接使用 GeoPandas GeoSeries、GeoDataFrame、空间操作或矢量数据 I/O 的 Python 工作流提供指导与本地审计工具。
- **[Matplotlib](../skills/matplotlib/SKILL.md)** - 使用 Matplotlib 创建并定制科学图表。用于对图表元素进行细粒度控制、构造新颖图表类型以及科学工作流。导出为 PNG/PDF/SVG 以供发表。快速统计图表请使用 seaborn；交互式图表请使用 plotly；带期刊排版风格、可直接发表的组合图请使用 scientific-visualization。
- **[NetworkX](../skills/networkx/SKILL.md)** - 使用 NetworkX 在 Python 中创建、分析并可视化复杂网络与图。适用于处理网络与图数据结构、计算图算法（最短路径、中心性、聚类）、检测社区、生成合成网络（随机、无标度、小世界）、读写图文件格式，或绘制网络拓扑。常见应用包括社会网络、生物网络、交通网络与引文网络。
- **[Polars](../skills/polars/SKILL.md)** - 高性能 DataFrame 库，用于 Python ETL、分析与 pandas 迁移。支持基于表达式的数据操作，具备惰性查询优化、并行执行、流式外存处理、Arrow 互操作以及可选的 GPU 执行。
- **[Seaborn](../skills/seaborn/SKILL.md)** - 使用 Seaborn 创建统计可视化，并与 pandas 集成，适用于分布、关系、分类比较、回归展示、成对图与热图。支持函数式与对象式接口，可显式处理聚合、不确定性与缺失数据。最适合静态探索性图表；plotly 覆盖交互式图表，scientific-visualization 覆盖发表级排版。
- **[Uncertainty & Units](../skills/uncertainty-and-units/SKILL.md)** - 使用 pint 与 uncertainties 在科学计算中跟踪物理单位并传播测量不确定度。适用于单位换算与量纲检查、GUM 不确定度预算、A 类与 B 类评定、包含因子与扩展不确定度、蒙特卡洛传播、有效数字与正负号报告、经由曲线拟合的误差传播、CODATA 常数、审计 Python 代码中被剥离的单位或失效的不确定度传播，以及使用无量纲群（Reynolds、Peclet、Damkohler、Knudsen、Biot、Womersley）、扩散时间或德拜长度等特征尺度、实测数量级范围进行数量级合理性检查。当出现「这个数值在物理上是否合理」「核对这些单位」「该流动处于什么流态」，或某个结果看起来偏离数量级时触发。
- **[Vaex](../skills/vaex/SKILL.md)** - 使用 Vaex 表达式、过滤视图、流式统计、分箱可视化与文件转换处理大型表格科学数据集。适用于超出内存的 HDF5、Arrow、CSV 或 Parquet 分析、虚拟特征工程，或 Vaex 机器学习预处理；并将这些操作与会实体化数据的估计器和转换区分开。

### 系统发育与进化生物学
- **[ETE Toolkit](../skills/etetoolkit/SKILL.md)** - 使用 ETE 4 分析、操作、比较、注释并可视化系统发育树或其他层次树。支持 Newick/Nexus 树 I/O、拓扑编辑与模式匹配、Robinson-Foulds 比较、基因树进化事件与调和分析、NCBI/GTDB 分类学、SmartView 探索与发表级渲染。适用于比对与系统发育推断完成后的已有树，而非从原始序列推断树。
- **[Phylogenetics](../skills/phylogenetics/SKILL.md)** - 使用 MAFFT 多序列比对、结合 ModelFinder 与分支支持的 IQ-TREE 最大似然法，以及 FastTree 近似推断构建并分析系统发育树。使用 ETE3 生成树摘要与可视化。适用于同源核苷酸或蛋白质序列、微生物基因树、蛋白质家族，以及解读需谨慎的定年系统发育。

### 智能体框架
- **[Pi Agent](../skills/pi-agent/SKILL.md)** - 使用并基于 Pi 构建，Pi 是最小化的终端编码框架。适用于安装 Pi，配置提供方、模型、设置与环境变量，创建 Pi 技能、扩展、包、主题与提示模板，通过 SDK 嵌入 Pi，经 RPC 或 JSON 事件流集成，解析会话，通过 llama.cpp 路由器运行本地模型，开发自定义 Pi 提供方与 TUI 组件，或使用 pi-subagents（委派与编排）、pi-mcp-adapter（MCP 服务器）、pi-interview（交互式表单）、pi-web-access（网页搜索、抓取、视频理解）等生态包。

### 自主研究与优化框架
- **[Arbor](../skills/arbor/SKILL.md)** - 使用可重复的评估器将 Arbor 假设树精炼应用于研究产物，包括模型训练、智能体执行框架、数据合成与基准测试优化。使用持久假设、隔离实验、证据传播与留出候选对比，支撑多实验研究运行。包含标准库状态管理器与 RUC-NLPIR Arbor CLI 的使用指导。

### 科学传播与出版
- **[BGPT Paper Search](../skills/bgpt-paper-search/SKILL.md)** - 按主题或 DOI 检索 BGPT 科学论文，并获取从全文中提取的论断级证据，包括实验、报告的统计数据、适用范围、局限与溯源信息。适用于文献综述、证据综合，以及查找摘要之外的实验细节。
- **[pyzotero](../skills/pyzotero/SKILL.md)** - 使用 pyzotero Python 客户端管理 Zotero 参考文献库：通过 Zotero Web API v3 或本地 API 检索、创建、更新和删除条目、分类、标签与附件。适用于以编程方式操作 Zotero 文献库、管理书目参考、导出引文、搜索库内容、上传 PDF 附件，或构建与 Zotero 集成的研究自动化工作流。
- **[Citation Management](../skills/citation-management/SKILL.md)** - 面向学术研究的综合引文管理。在 OpenAlex、PubMed 和 Google Scholar 中检索论文，提取准确的元数据，校验引文，并生成格式规范的 BibTeX 条目。当你需要查找论文、核实引文信息、将 DOI 转换为 BibTeX，或确保科学写作中的参考文献准确性时使用本技能。
- **[Generate Image](../skills/generate-image/SKILL.md)** - 通过 OpenRouter Image API（Gemini、Seedream、Recraft、GPT-Image、Riverflow）使用 AI 模型生成或编辑图像。适用于照片、插画、艺术作品、概念图、视觉素材、徽标，以及基于参考图的图像编辑或合成。流程图、电路图、通路图等技术示意图请改用 scientific-schematics 技能。
- **[Infographics](../skills/infographics/SKILL.md)** - 通过 OpenRouter 使用 Nano Banana 2 创建并审阅信息图。适用于统计摘要、时间线、对比、流程，以及基于所提供数据或可选 Sonar 研究的可视化说明。支持十种版式、八种风格预设、参考图像和可访问的调色板起点。
- **[LaTeX Posters](../skills/latex-posters/SKILL.md)** - 使用 beamerposter、tikzposter 或 baposter 在 LaTeX 中制作研究海报。适用于会议海报、学术展示、多栏科学版式、图形整合、排版、编译与 PDF 预检。
- **[Market Research Reports](../skills/market-research-reports/SKILL.md)** - 构建证据可追溯的市场研究报告，以及假设驱动的市场规模测算或预测情景。适用于市场界定、行业与客户证据、竞争格局、TAM/SAM/SOM 核对、预测敏感性分析，以及可审计的报告框架。
- **[PPTX Posters](../skills/pptx-posters/SKILL.md)** - 依据作者确认的本地内容与素材，创建并审核无宏 PowerPoint（.pptx）格式的可编辑科学海报。当交付物要求为 PowerPoint 研究或会议海报，且需要严格的物理尺寸、打印、无障碍、溯源与包安全检查时使用。
- **[Scientific Schematics](../skills/scientific-schematics/SKILL.md)** - 使用 Nano Banana 2 AI 并配合智能迭代优化生成科学示意图草稿。使用 Gemini 3.7 Flash 进行质量审阅。当审阅要求改进时进行优化，最多生成两次。专长于神经网络架构、系统图、流程图、生物通路和复杂科学可视化。
- **[Scientific Slides](../skills/scientific-slides/SKILL.md)** - 为研究报告构建幻灯片与演示文稿。适用于制作 PowerPoint 幻灯片、会议报告、研讨会报告、研究汇报、学位论文答辩幻灯片或任何科学演讲。提供幻灯片结构、设计模板、时间把控建议与视觉校验。支持 PowerPoint 和 LaTeX Beamer。
- **[Venue Templates](../skills/venue-templates/SKILL.md)** - 依据期刊或会议特定的格式指南和随附的 LaTeX 脚手架，准备期刊稿件、会议论文、研究海报和基金申请文档。支持选择官方模板、核对当前页数或匿名规则、调整学术写作以适配特定期刊或会议，或检查投稿 PDF。

### 文档处理与转换
- **[MarkItDown](../skills/markitdown/SKILL.md)** - 使用 Microsoft MarkItDown 将各类文档和指定 URI 转换为 Markdown，用于文本分析、检索和 LLM/RAG 摄取。涵盖安全的本地转换、流、Office/PDF/数据格式、批处理工作流、插件、视觉 OCR、Azure 提取以及官方 MCP 服务器。
- **[LiteParse](../skills/liteparse/SKILL.md)** - 本地文档与 PDF 解析，返回带边界框的空间文本。适用于从 PDF、DOCX、Office 文件和图像中提取文本；对扫描件执行 OCR；生成保留版式的 JSON 以供 RAG 使用；批量摄取论文文件夹；或将页面渲染为 PNG 供多模态智能体使用。其特色能力包括空间文本框、Markdown、页面栅格输出，以及可选自定义 HTTP OCR 的本地解析。
- **[Markdown & Mermaid Writing](../skills/markdown-mermaid-writing/SKILL.md)** - 编写科学 Markdown 文档与 Mermaid 图表，用于表达工作流、关系、时间线和模式。提供语法参考、文档模板、无障碍指南和版本感知的渲染检查。当用户要求 Markdown、Mermaid 或基于文本的结构图时使用；定量科学图形需要合适的绘图工具。

### 实验室自动化与设备控制
- **[PyLabRobot](../skills/pylabrobot/SKILL.md)** - 开发并审阅 PyLabRobot 实验室自动化资源、液体处理方案、离线仿真和受支持设备的集成。支持 PyLabRobot 协议与 API 相关问题；物理执行须置于明确的操作员安全门禁之后。

### 工具发现与计算资源
- **[Autoskill](../skills/autoskill/SKILL.md)** - 分析用户指定的 Screenpipe 历史窗口，以识别重复出现的研究工作流、匹配现有科学技能，并暂存新的技能草稿或组合配方以供审阅。需要可访问的 Screenpipe HTTP API，通常位于 localhost:3030。检测与嵌入推理在本地运行；所选 LLM 仅接收经脱敏的应用与标题聚类摘要以及匹配的技能描述。仅在用户明确要求分析其近期工作并提出技能建议时使用。
- **[Get Available Resources](../skills/get-available-resources/SKILL.md)** - 当用户要求资源感知的规划时，或在启动明显资源敏感的本地负载之前，检测主机清单以及实际可用的 CPU、内存、磁盘、调度器、容器和加速器限制。生成经脱敏的 JSON 快照和保守的规划辅助信息，不进行压力测试，也不假设可见的主机硬件均可使用。

### 研究方法与项目书撰写
- **[Paperclip](../skills/paperclip/SKILL.md)** - 使用 GXL Paperclip CLI 和 Python SDK 检索并阅读生物医学论文、FDA/PMDA/EMA 文件、临床试验和蛋白质记录。支持限定来源的检索、全文 grep、元数据 SQL 查询、map/reduce 提取、图表分析、可选仓库与论断核验，以及行级定位引用。当任务提及 GXL paperclip、要求安装或认证它，或要求通过 Paperclip 进行文献检索与证据提取时使用。
- **[Paperzilla](../skills/paperzilla/SKILL.md)** - 通过 pz CLI 读取 Paperzilla 中的项目、搜索项目信息流，并获取推荐与权威论文。支持近期推荐、论文详情、基于 Markdown 的摘要、推荐反馈、JSON 导出和 Atom 信息流 URL。
- **[Paper Lookup](../skills/paper-lookup/SKILL.md)** - 检索 18 个学术 API，查找论文、预印本、引文、开放获取全文、仓库记录和期刊 OA 状态，并返回带有可复现溯源信息的结果。涵盖 PubMed、PMC、Europe PMC、bioRxiv、medRxiv、arXiv、OpenAlex、Crossref、Semantic Scholar、CORE、Unpaywall、OpenCitations、PubTator3、Zenodo、Figshare、ROR、BioStudies 和 DOAJ。适用于检索论文、引文、DOI/PMID/arXiv 查询、摘要、全文、开放获取 PDF、预印本、引文图、作者发表记录、生物医学实体注释、存档记录（Zenodo、Figshare、BioStudies）、机构 ROR ID，或任何学术文献查询。当提及任一受支持的数据库，或出现「查找关于 X 的论文」「查询这个 DOI」「谁引用了这篇论文」「帮我拿到 PDF」等请求时触发。
- **[Research Grants](../skills/research-grants/SKILL.md)** - 支持面向 NSF、NIH、DOE、DARPA 和台湾 NSTC 的研究项目书撰写与审阅，涵盖各资助机会的具体要求、研究目标、评审标准、预算、广泛影响、表格和重新提交。适用于研究者撰写的基金申请撰写、合规矩阵和项目书评审。
- **[Research Lookup](../skills/research-lookup/SKILL.md)** - 当用户明确要求收集文献、参考文献、背景证据、相竞争的研究发现或稿件研究资料包时，为科学稿件或研究简报汇编当前学术证据。默认使用 Parallel Search，来源获取使用 Parallel Extract，明确的深度或穷尽性工作使用 Parallel Research，可选显式 Parallel Chat，且仅在用户要求或允许作为失败回退时选用 Perplexity。
- **[Scholar Evaluation](../skills/scholar-evaluation/SKILL.md)** - 提供以质性为主、证据可追溯的学术成果发展性评审，并通过可选的本地质量控制审计低风险的研究评估评分标准。绝不用于对人进行排名或作出重大决策。

### 法规与标准证据准备
- **[ISO Standards Readiness](../skills/iso-standards-readiness/SKILL.md)** - 为 ISO 管理体系与实验室能力标准准备并结构化审阅就绪证据，涵盖 ISO 13485 医疗器械 QMS、ISO 14971 器械风险管理、ISO/IEC 17025 检测和校准实验室，以及 ISO 15189 医学实验室。适用于组织申报范围、受控文件、风险管理档案、认可范围、可追溯性、CAPA、外部供方控制或有边界的本地证据清单，以及区分 ISO 认证与实验室认可、FDA QMSR 检查、CLIA 认证、MDSAP 和 EU MDR/IVDR 证据边界。不用于法律适用性、合规性、认证或认可决策；不含条款正文。
- **[Analytical Method Validation](../skills/analytical-method-validation/SKILL.md)** - 在适用框架下规划、执行并记录分析方法的验证、确认与转移，包括 ICH Q2(R2) 与 Q14、USP <1220>/<1225>/<1226>、ICH M10 生物分析、CLSI EP 或 ISO/IEC 17025。适用于 HPLC、LC-MS/MS、GC、CE、ICP-MS、溶出度、qNMR、qPCR、NIR 以及配体结合或细胞检测，只要问题在于某方法是否适合其预期用途。触发词包括 method validation、analytical method validation、AMV、validation protocol、acceptance criteria、linearity、reportable range、accuracy and precision、repeatability、intermediate precision、recovery、LOD、LOQ、detection limit、quantitation limit、specificity、robustness、method transfer、method comparison、Deming、Passing-Bablok、Bland-Altman、equivalence testing、OOS investigation、ICH Q2、Q2(R2)、Q14、USP 1225、ICH M10、incurred sample reanalysis、ISR、CLSI EP，以及任何要求证明某检测确实有效的请求。

## 科学思维与分析

### 分析与方法学
- **[实验设计](../skills/experimental-design/SKILL.md)** - 在数据收集之前设计实验与研究——选择设计类型、随机化、区组化，并安排处理组合，使结果可解释。适用于有人规划研究、询问如何将受试者/样本分配到各组，或提及随机化、区组化、分层、对照、析因或部分析因设计、实验设计（DOE）、多因子筛选、响应面优化、交叉或重复测量或裂区设计、整群/分组随机化、拉丁方、孔板布局、批次/运行顺序效应、重复与伪重复、序贯/自适应/成组序贯设计时。即使措辞不正式也应触发，如“我该如何设置这个实验”“如何避免混杂”“检验这 6 个因子的最佳方式是什么”或“把这些小鼠分配到各条件”。设计确定后如需计算样本量或功效，请使用 statistical-power；如需分析已收集的数据，请使用 statistical-analysis。
- **[探索性数据分析](../skills/exploratory-data-analysis/SKILL.md)** - 对明确支持的科研文件执行有边界的本地探索性分析。支持脱敏的 CSV/TSV/JSON 概览；可选的 NumPy、HDF5、FASTA/FASTQ 及基础图像元数据检查；缺失/泄漏审计；异常值与变换敏感性；以及严谨的 EDA 报告框架。其他领域格式仅供参照，未知格式一律拒绝处理。
- **[假设生成](../skills/hypothesis-generation/SKILL.md)** - 提出以证据为边界的科学问题、候选假设、竞争性解释、因果或关联主张、可区分预测、测量方案，以及可直接预注册的分析计划。用于将观察或初步发现转化为透明、可检验的研究计划，而不把假设当作事实。
- **[HypoGeniC](../skills/hypogenic/SKILL.md)** - 规划并审计使用 ChicagoHAI HypoGeniC/HypoRefine 从带标签文本数据集进行 LLM 辅助假设生成的过程。适用于 `hypogenic` 包、其任务配置、假设库或 HypoBench 数据集——不适用于人工假设构建或科学验证。
- **[文献综述](../skills/literature-review/SKILL.md)** - 使用 PubMed、arXiv、bioRxiv、Semantic Scholar 及其他合适来源开展系统综述、范围综述和叙述性综述。用于研究综合、可复现的文献检索、筛选、引文核查，或准备 Markdown 与 PDF 综述。跟踪检索覆盖范围、记录与研究的区分及证据局限；支持荟萃分析规划，但不提供荟萃分析引擎。
- **[同行评审](../skills/peer-review/SKILL.md)** - 撰写以证据为边界、建设性的同行评审意见稿与结构化稿件评估。支持对科学稿件、研究方案、预印本或研究计划进行获授权的评审；报告规范选择；主张—证据核查；方法、统计、可复现性、伦理、图表与引文批评；或修改答复规划。
- **[科学头脑风暴](../skills/scientific-brainstorming/SKILL.md)** - 促进具备证据意识的科学构思，包括独立生成、结构化讨论、明确假设、透明评估、对抗性审查与决策记录。用于早期研究构思或候选方向排序；将实证验证、研究设计、伦理或监管审查及临床问题交由相应专家或技能处理。
- **[科学批判性思维](../skills/scientific-critical-thinking/SKILL.md)** - 评估科学主张与证据质量。适用于实验设计有效性、偏倚与混杂因素、统计解释、证据分级框架（GRADE、Cochrane 偏倚风险）及批判性分析教学。支持证据评价与缺陷识别；正式同行评审写作归 peer-review 负责。
- **[科学可视化](../skills/scientific-visualization/SKILL.md)** - 使用 Matplotlib、Seaborn 或 Plotly 创建并审计真实、可访问、可直接发表的科学图表。用于图表设计、多面板布局、不确定性与缺失数据展示、色彩/对比度审查、图像元数据验证及期刊导出规划。
- **[科学写作](../skills/scientific-writing/SKILL.md)** - 起草、修订并审计科学稿件或报告，包含明确的证据溯源、报告规范覆盖、作者责任、保密控制与本地一致性检查。当科学准确性与可追溯性至关重要时，用于稿件各部分、参考文献、声明、表格、图表或投稿准备。
- **[统计分析](../skills/statistical-analysis/SKILL.md)** - 为研究数据提供引导式统计分析——检验选择、假设检查、效应量、功效分析、贝叶斯替代方法及 APA 格式报告。只要用户想比较组间差异、检验假设、分析实验或调查数据、检查统计假设、计算所需样本量或撰写结果，即使从未指明具体检验，也应使用。涵盖 t 检验、ANOVA、卡方、相关、回归、非参数与贝叶斯方法。底层模型 API 请参阅 statsmodels 与 pymc 技能。
- **[统计功效](../skills/statistical-power/SKILL.md)** - 为研究规划计算样本量与统计功效。适用于有人询问“我需要多少受试者/样本/重复”、想要先验功效分析、最小可检测效应（MDE）、功效曲线，或需要为基金申请、IRB 方案或预注册论证样本量时。涵盖 t 检验、ANOVA、比例、相关、卡方与回归的闭式功效计算，以及复杂设计的基于模拟（蒙特卡洛）功效——逻辑/泊松回归、混合模型、整群随机试验、生存分析与交互作用。也处理仅提及效应量、alpha 或“80% 功效”而未明说“功效分析”的请求。研究布局（随机化、区组化、析因/DOE、交叉、序贯设计）请使用 experimental-design；分析已收集数据并报告请使用 statistical-analysis。

### 决策与情景分析
- **[意识委员会](../skills/consciousness-council/SKILL.md)** - 为决策、研究权衡与创造性挑战组织多视角委员会演练。模拟思维原型，将证据与假设和价值观分离，并综合出条件性建议。适用于用户请求委员会、专家组、魔鬼代言人分析、“思维委员会”，或就艰难选择对多种视角进行审慎比较时。
- **[DHDNA 剖析器](../skills/dhdna-profiler/SKILL.md)** - 将 DHDNA 框架作为探索性评分标准，用于分析所提供文本中的推理与写作模式。用于明确请求 DHDNA、认知风格反思、思维模式画像或文本推理比较。评分描述的是样本中的证据，而非经过验证的心理特质或个人身份。
- **[假设情景推演](../skills/what-if-oracle/SKILL.md)** - 支持结构化的假设情景分析，用于研究规划、实验应急方案与科学项目决策。探索有利、基准、不利、黑天鹅、逆向与二阶情景，并明确假设、证据与决策触发条件。用于在不确定性下压力测试研究计划；情景叙述不估计因果效应，也不给出经校准的预测概率。

### 网络搜索与信息检索
- **[Exa 搜索](../skills/exa-search/SKILL.md)** - 使用 Exa 搜索科学与技术网络内容，并批量从 URL 提取页面或 PDF 文本。通过出版物类别与学术领域过滤支持学术发现。适用于使用 Exa 搜索网络、查找当前研究、抓取页面或提取文章的请求。
- **[Parallel Web](../skills/parallel-web/SKILL.md)** - 使用 Parallel CLI 进行网络搜索、URL 提取、深度研究、结构化数据补全、实体发现与持续性网络监测。最适合明确需要当前网络证据、学术来源发现、重复实体查询、详尽报告或持续变化跟踪的请求。
