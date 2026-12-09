---
name: pacsomatic
description: 从比对前的 BAM 输入准备并启动 nf-core/pacsomatic 配对肿瘤-正常 PacBio HiFi 基因组学工作流。支持 samplesheet 生成、固定版本的 Nextflow 启动产物、本地检查、LSF/Slurm/PBS Pro/SGE 启动器提交以及启动故障排查。用于 pacsomatic 运行准备与执行，不适用于通用短读长体细胞分析或医学影像 PACS。
license: MIT
compatibility: 标准库辅助脚本需要 Python 3.10+。执行需要 Bash、Nextflow >=24.04.2、兼容的 Java 运行时（当前 Nextflow 支持 Java 17-26）、所选容器运行时，以及可选的调度器。未缓存的流水线代码、插件、参考序列与容器需要网络访问。
metadata:
  version: "1.4"
  skill-author: Beifang Niu
  contributors: Haidong, Wenchao
  upstream-pipeline: https://github.com/nf-core/pacsomatic
  upstream-revision: "24c84cb371b0339c1d65a4de9451671945e19772"
  last-reviewed: "2026-10-01"
---

# pacsomatic

## 何时使用

使用 [scripts/run_pacsomatic.py](scripts/run_pacsomatic.py) 准备一对配对的 PacBio HiFi 肿瘤/正常样本，生成 samplesheet 与可复现的启动产物，并在本地启动或将 **Nextflow driver** 提交到调度器。该流水线会重新比对输入 BAM；本辅助脚本面向未比对的 HiFi BAM 与可选的 PacBio `.pbi` 索引。不要用短读长替代，也不要把 BAM 文件名当作平台、配对身份或甲基化信息的证据。

已审查的上游 `dev` 提交为 `24c84cb371b0339c1d65a4de9451671945e19772`。尽管内部清单声称 `1.0.0`，2026-10-01 时 GitHub 上没有任何 release 或 tag。辅助脚本默认将 `nf-core/pacsomatic` 固定到该提交；它不会杜撰发布标签。这是经源码审查的开发工作流，而非经临床验证的检测。来源与科学检查见 [references/pacsomatic_guide.md](references/pacsomatic_guide.md)。

## 工作流

1. 获取互不相同的肿瘤与正常 BAM 路径、患者 ID、互不相同的样本 ID、输出目录，以及且仅一种参考模式：`--fasta` 或 `--genome`。ID 与 BAM/PBI/FASTA 路径不得含空白字符。本地输入必须是非空的常规文件。远程 BAM/PBI/FASTA URI 会原样传递，不进行下载或认证；请使用受管的文件系统/云凭据，切勿在生成的文件中内嵌密钥或签名 URL。
2. 从采集元数据确认 PacBio HiFi read group 与样本身份；确认甲基化所需的 MM/ML 修饰标签已被保留。为每个注释资源校验参考序列/contig 的兼容性。
3. 使用 `--dry-run` 生成产物。该操作会执行辅助检查并写出文件，但**不会**调用流水线、校验 BAM 内容、检查远程可用性、解析全部流水线参数，或验证生物学适用性。此处缺少运行时工具仅记为警告。`--dry-run` 不能与 `--run`/`--submit`、克隆或环境创建同时使用。
4. 审查 samplesheet、生成的 params YAML、脚本、流水线版本、profiles 以及分支相关的资源/skip。已存在的产物需要显式 `--overwrite`；输入文件绝不能作为产物目标。`config.yaml` 是操作者参考，而非自动加载的配置文件。
5. 执行时，通过 `--use-current-path` 或已有的 `--conda-env` 选择实际运行时。在调用辅助脚本**之前**加载集群模块；`--module-load` 只是把这些命令重复写入生成的脚本。不附带 Conda YAML；创建环境需显式指定 `--conda-env-file`。
6. 仅在确有执行需求时使用 `--run`。对于 HPC，区分外层启动器调度器（`--executor`）与 Nextflow 的逐任务 `process.executor`，后者由站点 profile 或 `--nextflow-config` 配置。driver 的 CPU/内存请求不约束任务资源。请阅读 [references/config-and-output.md](references/config-and-output.md)。
7. 报告产物路径、版本、检查/警告、运行类型、提交 ID（如存在），以及具体的下一步 QC 或故障排查步骤。调度器受理并不等于流水线完成。为 `--resume` 保持输出目录与 work/cache 状态稳定；脚本以输出目录作为工作目录运行。

## 示例

从仓库根目录运行这些命令。路径与站点设置仅供参考；本地测试仅使用合成占位符，而非人类基因组数据。

```bash
python skills/pacsomatic/scripts/run_pacsomatic.py \
  --tumor-bam /data/P001_T.bam --normal-bam /data/P001_N.bam \
  --patient-id P001 --tumor-sample-id P001_T --normal-sample-id P001_N \
  --outdir /results/P001 --fasta /refs/GRCh38.fa \
  --profile apptainer --use-current-path --dry-run
```

审查产物后，Slurm 启动可使用相同输入并追加以下选项（将 `--dry-run` 替换为 `--run`）：

```text
--executor slurm --queue compute --project my_account
--cpus 2 --memory-gb 8 --walltime 48:00
--nextflow-config /configs/slurm.config --overwrite --run
```

这些资源属于 driver，前提是已审查的基础设施配置将 `process.executor = 'slurm'` 并设置了合适的任务队列/资源。辅助脚本会把 `48:00` 规范化为 Slurm 的 `48:00:00`（48 小时）。除非确实使用该机构的 LSF 基础设施，否则不要添加 `sanger` profile。

自定义流水线参数放入 `--params-file`；基础设施配置放入 `--nextflow-config`（`-c`）。辅助脚本显式的 input/outdir/reference 选项优先于 params-file 中的值。`--extra-args` 会被分词并进行 shell 引用，但无法覆盖这些受管的输入/配置选项。由于启动器的工作目录是 outdir，请保持外部 params/config 文件中的路径为绝对路径。

## 验证与参考

```bash
uv run skills-ref validate skills/pacsomatic
python tests/run_all.py --isolated pacsomatic
```

标准库测试套件检查本地产物行为、路径保护、CLI 模式、运行时失败以及模拟的调度器提交。原生 Nextflow 检查使用一个极小的本地工作流；它们并不证明 pacsomatic 完整的容器化科学流水线在给定数据集或集群上能够成功。

- [操作手册](references/agent-playbook.md)
- [配置、调度器与输出契约](references/config-and-output.md)
- [上游来源与科学检查](references/pacsomatic_guide.md)
