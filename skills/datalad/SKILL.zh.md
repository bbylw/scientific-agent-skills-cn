---
name: datalad
description: 使用 DataLad 与 git-annex 检索、版本化与发布科学数据集，并通过 datalad run、rerun 与 containers-run 捕获计算溯源。适用于从 OpenNeuro、DANDI、datasets.datalad.org 或任意 DataLad 数据集克隆或获取数据时；当数据集中的文件读作损坏符号链接或小指针而非真实数据时；当分析需要机器可读记录以说明每个输出如何生成、以便重新执行时；或将数据集发布到同级（如 GitHub 仓库加一个存储远程）时。也用于在 DataLad 与普通 Git 之间为携带数据的仓库做选择。
compatibility: 需要 Python 3.10+、DataLad 1.6.5、Git 与 git-annex 10.x。已在 macOS ARM64 上使用 git-annex 10.20260901 与 datalad-container 1.2.6 测试。容器额外需要 Singularity、Apptainer 或 Docker。远程数据访问需要网络访问，并可能需要提供商凭据。本地文件系统工作流可离线运行。
license: MIT
allowed-tools: Read Write Edit Bash
metadata:
  version: "1.2"
  last-reviewed: "2026-09-30"
  skill-author: Dylan Pulver
---

# DataLad

## 概述

DataLad 是位于 Git 与 git-annex 之上的数据管理层。Git 跟踪数据集结构、小型文本文件与历史。git-annex 跟踪大文件的*内容*，将每个文件存为一个 key，并把字节保存在未必是本地仓库的某处。

普通克隆会检索 Git 历史与顶层文件列表，但不会获取 annex 字节。已安装的子数据集有其自身历史；克隆不会自动填充它们。克隆成本取决于 Git 历史与文件数量，而不只是数据量。用 `datalad get` 有选择地检索 annex 字节。

DataLad 增加的第二样东西是溯源。`datalad run` 执行一条命令，并将结果连同命令、输入与输出的机器可读记录一起提交。`datalad rerun` 读回该记录并重新执行它。这把“这张图是如何产生的”从考古问题变成了命令。

## 何时使用 DataLad 而非普通 Git

当满足以下任一条件时使用 DataLad：

- 文件大到 Git 难以从容处理，或总量超出每位协作者期望占用的磁盘。
- 数据存在于不止一处（实验室服务器、集群暂存盘、S3、超级计算机），你需要知道存在哪些副本。
- 分析必须可重新执行，而单纯的提交信息不足以作为证据。
- 你正在使用来自 OpenNeuro、DANDI 或 `datasets.datalad.org` 的已发布数据集，它们以 DataLad 数据集形式分发。
- 项目在其中嵌套其他数据集，且你希望每个数据集保留各自独立的历史。

当仓库仅为代码与文本、一切都能从容放入 Git、且无人需要部分检出时，使用普通 Git。在小型纯代码仓库上叠加 DataLad 只会增加间接层而无所收益。

## 安装

```bash
# git-annex is NOT written in Python but is available from PyPI if you already
# have git itself installed:
uv pip install git-annex
# You can also install it first from the system
# (Debian/Ubuntu: apt install git-annex; macOS: brew install git-annex;
#  conda-forge: conda install -c conda-forge git-annex)
uv pip install "datalad==1.6.5"
uv pip install "datalad-container==1.2.6"   # only for containers-run

datalad wtf --section dependencies   # confirm git-annex version is visible
```

PyPI 的 `git-annex` 包提供平台特定二进制文件。经审阅的 10.20260901.post1 wheel 覆盖 Linux glibc 2.34+（x86_64/ARM64）、macOS ARM64 14+ 与 x86_64 15+，以及 Windows x86_64。无匹配 wheel 时使用系统包。将其环境保留在 `PATH` 中并验证可执行文件；该 wheel 不提供 Git 本身。在创建或保存数据集前配置 Git 作者姓名/邮箱。

`datalad wtf` 打印解析后的环境，是行为看似不可能时应首先运行的命令。很大一部分令人困惑的错误源于 git-annex 过旧或缺失。

DataLad 采用 MIT 许可；git-annex 有单独的 AGPL 许可。再分发任一工具时请查阅其上游许可。

## 最先咬人的失败：指针不是数据

在 `datalad clone` 之后，annex 文件以指向 `.git/annex/objects/` 的符号链接存在（在无法使用符号链接之处，如 Windows 或受限文件系统上，则为小型指针文件）。此时尚未下载任何内容。

说明性远程数据示例；检查所选修订以确定确切路径，并在 Python 读取前安装 NiBabel。本次刷新测试了等效的本地指针/get 行为，未下载影像数据。

```bash
datalad clone https://github.com/OpenNeuroDatasets/ds000001.git
cd ds000001
ls sub-01/anat/            # the file is listed
python -c "import nibabel; nibabel.load('sub-01/anat/sub-01_T1w.nii.gz')"   # fails
datalad get sub-01/anat/sub-01_T1w.nii.gz                                   # now it works
```

要识别的失败模式：某工具报告文件为空、被截断、损坏、“不是 gzip 文件”或损坏符号链接，而磁盘上的文件大小只有几百字节。这些症状可能表明未获取的 annex 指针；在诊断为损坏前先用 annex 状态确认。**在读取数据前运行 `datalad get`，并将“文件存在”视为内容存在的不足证据。**

在分析触及某目录前，显式获取它：

```bash
datalad get sub-01/                  # everything under a path
datalad get -r .                     # everything, including subdatasets
datalad get -n -r .                  # subdataset structure only, no file content
```

`datalad status --annex availability` 检查哪些内容在本地存在，`git annex whereis <path>` 报告哪些仓库持有某个文件。`whereis` 读取已记录状态且不联系远程，因此它告诉你 git-annex 最后获知的情况，而非当下的真实情况。

参见 [data-access.md](references/data-access.md) 了解查找数据集、子数据集行为、安全丢弃内容与修复数据集。

## 使用 datalad run 记录溯源

`datalad run` 是在方法学语境中选用 DataLad 的理由。它在同一次提交中把命令连同其效果一并保存：

说明性 FSL 示例（需要 `bet` 与现有的 `derivatives/` 目录）：

```bash
datalad run -m "extract brain and mask" \
  --input "sub-01/anat/sub-01_T1w.nii.gz" \
  --output "derivatives/sub-01_brain.nii.gz" \
  --output "derivatives/sub-01_brain_mask.nii.gz" \
  "bet {inputs[0]} {outputs[0]} -m"
```

各部分的作用，以及为何跳过它会带来损害：

- `--input` 在运行前检索内容，因此命令不会因指针而失败。它还记录依赖，这正是 `rerun` 能在另一台机器上获取相同输入的原因。
- `--output` 先解锁或移除目标，因此 git-annex 不会拒绝覆盖它正在保护的内容。缺少它时，同一命令的第二次运行通常会在看似只读的 annex 文件上因权限错误而失败。
- `{inputs}` 与 `{outputs}` 展开为这些值。`{pwd}`、`{dspath}` 与 `{tmpdir}` 也可用，`{inputs[0]}` 索引单个条目。
- 提交信息在 `=== Do not change lines below ===` 与 `^^^ Do not change lines above ^^^` 之间携带一条 JSON 运行记录。不要手工编辑该块；`rerun` 会解析它。

当数据集有未保存的修改时，`datalad run` 拒绝启动，因为不干净的起始状态会使记录不可靠。先保存或丢弃，或传入 `--explicit` 只保存声明的输出。这不会捕获未保存的输入变更；在声称运行可复现前保存所有依赖。在确定命令前，用 `--dry-run basic` 或 `--dry-run command` 检查它。

不改变任何东西的运行不会产生提交，恰如 `datalad save` 一样。

`run` 记录命令与数据集状态；它不会冻结任意的宿主安装软件或外部服务。将环境锁文件与脚本作为声明的输入进行版本化，或使用带 `containers-run` 的受跟踪容器镜像。记录随机种子与相关运行时设置，然后在声称计算可复现前，从全新环境测试 `rerun`。

### 重新执行

```bash
datalad rerun                       # redo the run recorded at HEAD
datalad rerun --report              # show what would be done, change nothing
datalad rerun --script recompute.sh # extract the commands instead of running them
datalad rerun --since <commit> -b check <revision>   # replay a range onto a new branch
```

`--report` 只检查计划；它不执行或验证结果。分支（`-b`）保留原始提交，但使用相同的工作树。参见参考中从首次运行之前开始的 `--since`/`--onto` 重放，并比较 annex key 或内容校验和以及科学输出。

### 容器

借助 `datalad-container` 扩展，注册一次镜像，之后每次运行都会记录哪个镜像产生了输出：

说明性容器工作流，使用先前构建的本地 SIF 镜像（本次刷新中未执行；运行时与镜像必须可用）：

```bash
datalad containers-add fsl --url /path/to/fsl.sif \
  --call-fmt 'apptainer exec {img} {cmd}'
datalad containers-run -n fsl -m "brain and mask in container" \
  --input "sub-01/anat/sub-01_T1w.nii.gz" \
  --output "derivatives/sub-01_brain.nii.gz" \
  --output "derivatives/sub-01_brain_mask.nii.gz" \
  "bet {inputs[0]} {outputs[0]} -m"
```

镜像本身在数据集中被跟踪，因此软件环境随数据与溯源记录一起传递，而非留在某人的 shell 历史中。仅配置一个容器时，可省略 `-n`。

参见 [provenance.md](references/provenance.md) 了解 STAMPED 原则与 YODA 项目布局、运行记录格式、`--explicit` 与 `--assume-ready` 语义，以及向 W3C PROV 导出溯源。

## 保存与检查变更

```bash
datalad status                 # what changed, including subdataset state
datalad save -m "add QC report" path/to/file
datalad save -m "checkpoint" -r                 # recurse into subdatasets
datalad save -m "small text file" --to-git notes.md
```

`datalad save` 按数据集的 `.gitattributes` 逐文件决定内容进入 Git 还是 git-annex。用 `--to-git` 强制文件进入 Git，这对应保持直接可读的代码与小文本文件是正确选择。`yoda` 流程（`datalad create -c yoda`）为 `code/`、`README.md` 与 `CHANGELOG.md` 自动设置这一点。

## 创建数据集

```bash
datalad create my_dataset               # plain dataset
datalad create -c yoda my_analysis      # analysis layout (code/ tracked in Git,
                                        # README.md and CHANGELOG.md preconfigured)
datalad create -d . inputs/raw          # register a new subdataset under an existing one
```

`-c yoda` 应用 [provenance.md](references/provenance.md) 中描述的分析项目布局。`-d .` 使新数据集注册为父数据集的子数据集，而非在其中留下一个无关仓库。

## 发布

DataLad 数据集通常同时发布到两处：用于历史的 Git 托管服务，以及用于 annex 内容的存储远程。

说明性认证发布（会创建远程资源；需要 GitHub 令牌与 S3 凭据）。仅在组织命名空间时使用 `myorg/mydataset`。

```bash
datalad create-sibling-github mydataset
git annex initremote store type=S3 bucket=my-bucket protocol=https \
  encryption=none autoenable=true
datalad siblings configure -s github --publish-depends store
datalad push --to github
```

Git 同级与存储同级由不同工具创建，这是有意为之。Git 同级是 Git 远程，托管服务的同级由 `datalad create-sibling-*` 处理。S3 桶（或 WebDAV，或 SSH 目录）是 *git-annex 特殊远程*，而非 Git 远程，因此用 `git annex initremote` 创建。`datalad siblings` 随后会拾取该特殊远程，并像对待任何其他远程一样对待它。此处使用 `datalad siblings add --url s3://...` 正是本节要防止的错误：`--url` 是 Git 远程 URL，S3 不是，随后的 `push --to github` 会在 `--publish-depends` 环节失败。

`--publish-depends` 阻止的是常见的破损发布：一个 Git 仓库的历史引用了从未上传的内容，协作者成功克隆后却发现每次 `datalad get` 都失败。声明依赖使存储同级每次先发布。

`datalad push` 发送 Git 历史，并按默认（`--data auto-if-wanted`）发送由目标 wanted 设置选定的 annex 内容；无 wanted 设置时传输所有选定的当前内容。`--data anything` 绕过首选内容过滤，但不会恢复缺失的本地字节，也不会归档每个历史版本。

参见 [publishing.md](references/publishing.md) 了解 RIA 存储、特殊远程、凭据处理，以及配置哪个同级持有何物。

## 释放磁盘空间

```bash
git annex whereis sub-01/                 # inspect recorded locations first
datalad drop sub-01/                      # remove local content, keep the pointer
```

`datalad drop` 默认检查所需副本与可用性。`--nocheck` 已弃用，改用 `--reckless availability`，后者禁用这些保护。`--if-dirty` 已弃用并被忽略；它不是可用性检查选项。`--what` 在 `filecontent`（默认）、`allkeys`、`datasets` 与 `all` 之间选择。

## 值得了解的失败模式

| 症状 | 原因 | 修复 |
|---|---|---|
| 文件读作空、被截断或损坏符号链接 | 内容未检索；仅存在指针 | `datalad get <path>` |
| 写入现有输出时“权限被拒绝” | git-annex 写保护 annex 内容 | 用 `--output` 声明它，或 `datalad unlock <path>` |
| `datalad run` 拒绝启动 | 数据集有未保存的变更 | 先 `datalad save`，或传入 `--explicit` |
| `datalad drop` 拒绝 | 没有经过验证的内容第二副本 | 推送到可达同级，然后重试安全检查 |
| 协作者克隆成功但每次 `get` 都失败 | 历史已发布但内容未发布 | 发布存储同级，并设置 `--publish-depends` |
| 克隆成功，子数据集目录为空 | 默认不安装子数据集 | `datalad get -n -r .`，然后 `get` 你需要的路径 |
| 命令行为不可能 | git-annex 缺失或过旧 | `datalad wtf --section dependencies` |

## 详细参考

- [data-access.md](references/data-access.md)：查找已发布数据集（`registry.datalad.org`、OpenNeuro、DANDI、`datasets.datalad.org` 与 `///` 快捷方式）、clone 与 get 选项、子数据集处理、annex 内容状态、丢弃与移除，以及 `fsck` 修复。
- [provenance.md](references/provenance.md)：STAMPED 原则与 YODA 布局、运行记录格式、`run` 与 `rerun` 的完整选项、`containers-run`，以及向 W3C PROV 导出 DataLad 溯源的当前状态。
- [publishing.md](references/publishing.md)：同级及其操作、`create-sibling-*` 变体、RIA 存储、特殊远程、`push` 语义与凭据处理。

## 相关技能

`bids` 技能涵盖脑影像数据结构（Brain Imaging Data Structure），即通过 DataLad 分发的大多数神经影像数据集的组织方式。典型工作流用 DataLad 克隆 BIDS 数据集，用 BIDS 工具集验证它，然后在 `datalad containers-run` 下运行 BIDS-App，使衍生结果携带溯源。

## 验证范围

2026-09-30 依据 DataLad 1.6.5 与 datalad-container 1.2.6 的源码及当前官方手册审阅。小型本地测试覆盖 clone/get/drop、未锁定保存、子数据集安装、run/rerun、默认 push 选择以及 RIA 发布/克隆/get。远程托管、凭据、FSL 与容器执行示例为说明性；未执行任何认证远程发布或科学数据下载。

## 主要来源

- DataLad 文档：<https://docs.datalad.org/en/stable/>
- DataLad 手册：<https://handbook.datalad.org/en/latest/>
- `datalad run` 章节：<https://handbook.datalad.org/en/latest/basics/101-108-run.html>
- YODA 原则：<https://handbook.datalad.org/en/latest/basics/101-127-yoda.html>
- STAMPED 原则（从 YODA 操作化）：<https://stamped-principles.org>
- datalad-container：<https://docs.datalad.org/projects/container/en/stable/>
- git-annex：<https://git-annex.branchable.com/>
- 数据集注册表：<https://registry.datalad.org>

## 致谢

本技能的主题范围部分受 @bcmcpher 的 MIT 许可 [datalad-cli](https://github.com/bcmcpher/my-skills/tree/main/plugins/datalad-cli) 插件（十九个逐命令的斜杠命令技能）启发。此处文本独立撰写，并基于上游 DataLad 文档；因为两者都涵盖 DataLad，重叠不可避免，但结构、风格与具体技术主张不同。
