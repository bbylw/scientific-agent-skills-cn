---
name: get-available-resources
description: 当用户请求资源感知的规划，或在明显资源敏感的本地工作负载之前，检测主机清单以及有效的 CPU、内存、磁盘、调度器、容器和加速器限制。产出经脱敏的 JSON 快照和保守的规划辅助，不进行压力测试，也不假定可见的主机硬件可用。
license: MIT
compatibility: Python 3.11+，支持 Linux、macOS 或 Windows；默认使用标准库，可选 psutil 7.2.2；加速器管理 CLI 为可选只读探测。
metadata:
  version: "1.5"
  last-reviewed: "2026-10-01"
  skill-author: K-Dense Inc.
---

# 获取可用资源

构建一幅关于**当前进程**可用资源的保守图景。
将主机清单、进程亲和性、cgroup/容器限制、调度器
分配以及加速器运行时可用性区分开来。

## 安全契约

遵循以下规则：

- 在用户请求时或特定工作负载需要资源
  规划时运行检测。不要为每项科学任务持久化指纹。
- 默认使用 stdout。仅在用户选择显式的通用
  本地文件名时才持久化。
- 不要运行压力测试、基准测试、大规模分配、写入探测、设备
  重置、驱动安装或时钟/电源更改。
- 不要转储环境。只读取检测器已实现的具名 Slurm 和
  加速器变量。
- 不要报告主机名、绝对路径、cgroup 路径、作业 ID、设备 UUID、
  PCI 地址或原始可见性变量值。
- 将缺失的观测视为未知。绝不将未知转换为无限。
- 绝不推断可见的主机 CPU、内存池或 GPU 在
  调度器分配或容器内可用。

随附的检测器仅使用固定的可执行文件/参数元组、不使用 shell、
短超时、有界的 stdout/stderr，以及部分失败警告。

## 快速开始

从本技能目录运行。

### 临时 stdout 快照

```bash
python scripts/detect_resources.py
```

该命令仅向 stdout 输出 JSON。仅在普通 shell 权限可接受时才重定向它。

### 显式私有文件

```bash
python scripts/detect_resources.py --output resource-snapshot.json
```

显式输出被限制为当前目录中的单个 `.json` 文件名，
在 POSIX 上使用 0600 模式，拒绝符号链接和路径遍历，
且除非提供 `--force`，否则拒绝覆盖。强制输出还会拒绝
硬链接和非普通文件。Windows 的隐私还取决于
目录 ACL。

### 可选的 psutil 增强

标准库检测器无需安装即可工作。若需要更广泛的
跨平台物理核心、亲和性、可用内存、交换和磁盘
覆盖：

```bash
uv run --no-project --with "psutil==7.2.2" python scripts/detect_resources.py
```

导入是惰性的。导入 psutil 失败会变成警告，而非致命
错误。

### 跳过管理工具探测

```bash
python scripts/detect_resources.py --skip-accelerators
```

当不期望加速器发现的延迟时使用此项。检测器仍会
概括允许列表可见性变量的存在与状态，而不
返回其值。

## 必需的解读

### CPU

将以下各项理解为不同的事实：

- `cpu.host.logical`：系统可见的调度单元。
- `cpu.host.physical`：物理拓扑，或 null；绝不从逻辑
  数量推断。
- `cpu.process.affinity_logical`：受支持时的当前亲和性集大小。
- `cpu.cgroup_v2.cpuset_logical`：有效的 cgroup cpuset 大小。
- `cpu.cgroup_v2.quota_cores`：有限的 `cpu.max` 容量，可能为小数。
- `scheduler.allocation.cpu_per_process`：当范围明确时，有界的 Slurm 每任务
  解读。
- `cpu.effective.capacity_cores`：观测到的最小正值约束。
- `cpu.effective.worker_ceiling`：CPU 进程工作进程的保守下限。

配额 1.5 是 CPU 时间容量，而非 1.5 个物理核心。亲和性和
cpuset 约束放置；配额约束带宽。

### 内存

将以下各项分开：

- 主机总内存/可用内存；
- 当前 cgroup 用量、硬性 `memory.max` 以及剩余分层容量；
- `memory.high`，它是压力/限流边界而非硬性上限；
- 调度器内存分配及其范围；以及
- 保守的有效硬性限制与可用量估计。

在 Apple 芯片上，`memory.model` 为 `unified_cpu_gpu`。不要将集成 GPU
内存加到 RAM 中，也不要将其描述为独立 VRAM。

### 加速器

每个设备都是后端**候选**：

- NVIDIA GPU → CUDA 候选；
- AMD GPU → ROCm 候选；
- Apple 集成 GPU → Metal 候选。

管理查询的可见性并不确立：

1. 调度器/容器权限；
2. 设备节点访问；
3. 驱动/运行时兼容性；
4. 框架包兼容性；或
5. 操作符/数据类型支持。

因此 `runtime_usable_devices` 保持为 null，且每个设备都标记为
`runtime_compatibility: not_tested`。可见性/分配计数约束的是
观测到的管理记录，而非框架设备数量。MIG 和 AMD 分区枚举可能不同。
AMD 的 `reported_total_bytes` 是设备报告的内存池；它与
主机 RAM 的关系未被确立，因此绝不将其加入 RAM 预算。

### 磁盘

`capacity_bytes`、文件系统 `free_bytes`、用户可用块以及
非写入式权限检查各不相同。文件系统或项目配额可能
更严格。绝对工作路径始终被脱敏。

磁盘快照仅覆盖工作文件系统，符合
[psutil 的路径特定语义](https://psutil.readthedocs.io/stable/index.html#psutil.disk_usage)。
若暂存、缓存和最终输出使用不同的文件系统，请从各自的目标目录检查
并按角色标注报告。为共存的临时副本和最终副本
预留预算；输入文件系统的可用空间并不确立
输出文件系统的空间。

### 调度器与容器

Slurm 变量描述分配范围，但执行取决于站点
配置，例如任务亲和性或 cgroup。优先将亲和性和 cgroup
观测作为执行证据。

容器标记标识上下文；cgroup 控制标识限制。一个
没有有限 cgroup 值的容器仍可能看到主机清单，且
非 root 的 cgroup 不会自动被标记为容器。

关于详细的平台规则，参见 [`references/resource_semantics.md`](references/resource_semantics.md)。

## 规划工作负载

规划器消费经校验的快照且不执行任何工作：

```bash
python scripts/plan_workload.py resource-snapshot.json \
  --workload cpu \
  --tasks 100 \
  --memory-per-worker-mib 2048
```

可选控制项：

- `--workers N`：显式上限。
- `--reserve-memory-mib N`：保留在工作进程预算之外的内存。
- `--workload cpu|mixed|io`：选择有界的工作进程启发式。
- `--accelerator none|any|cuda|rocm|metal`：请求候选后端
  决策，而不声称可用性。
- `--output plan.json`：显式的私有本地输出；默认为 stdout。

已知内存预算无法容纳一个工作进程时，返回零个工作进程以及
`recommendation.status: insufficient_memory`；不要启动该方案。CPU 或可用内存
未知时产生 `review_required`。正值计数是
临时估计，而非预留。

对于 CPU 或混合工作，请一并使用 `suggested_workers` 和
`threads_per_worker`。进程工作进程数乘以 BLAS/OpenMP 原生
线程数可能导致分配超额。

I/O 方案允许有界超额（最大 32），但将其标注为
启发式。仅对真实代表性工作负载做基准测试，并保持在
调度器/容器限制之内。

## 校验或差异比较快照

校验：

```bash
python scripts/snapshot_tools.py validate resource-snapshot.json
```

在忽略 `observed_at` 的情况下比较资源状态的差异：

```bash
python scripts/snapshot_tools.py diff before.json after.json
```

使用 `--include-volatile` 以包含时间戳。输入必须是普通、
非符号链接、且不超过 1 MiB 的 JSON 文件。差异比较是有界的。

模式以及 null/零 的含义记录于
[`references/snapshot_schema.md`](references/snapshot_schema.md)。

## 可选的加速器诊断方案

生成方案而不执行任何诊断：

```bash
python scripts/accelerator_diagnostics.py resource-snapshot.json \
  --backend auto
```

结果包含固定、只读的管理查询参数列表，以及
针对可见性、权限和运行时兼容性的独立关卡。请仅在实际
执行该工作负载的确切环境中运行框架的官方可用性检查。不要自动安装或更改驱动。

## 部分失败与溯源

单次探测失败不得抹除成功的观测。请检查：

- `completeness`；
- 带稳定代码的已排序 `warnings`；
- 已排序的 `provenance` 来源/状态记录；以及
- null 字段。

子进程 stderr 和原始异常文本不会复制到快照中，
因为它们可能包含标识符或路径。

## 平台说明

- **Linux：** 仅读取有界的 `/proc` 和 cgroup v2 文件。会考虑通过 cgroup2 挂载可见的
  祖先 CPU 和内存限制。隐藏的
  祖先和 cgroup v1 限制不会被测量；不可读的 v2 成员关系
  会报告为未知，而非以挂载根替代。
- **macOS：** 使用固定的 `sysctl` 键以及有界的
  `system_profiler SPDisplaysDataType -json` 查询。Apple 芯片内存为
  统一内存。
- **Windows：** 可选 psutil 可改善物理核心、亲和性、可用
  内存和交换的观测。处理器组范围可能使主机和
  进程计数不同。
- **Slurm：** 读取分配变量的允许列表。它绝不输出作业、
  节点、提交主机、GPU-ID 或路径值。
- **NVIDIA/AMD：** 管理 CLI 为可选。缺失是正常的；超时、
  截断、解析失败和运行时不确定性仍被显式记录。

## 随附文件

- `scripts/detect_resources.py`——脱敏快照收集器。
- `scripts/plan_workload.py`——确定性工作进程/内存规划器。
- `scripts/snapshot_tools.py`——模式校验器和有界结构差异。
- `scripts/accelerator_diagnostics.py`——不执行的只读诊断
  方案。
- 仓库根目录下的 `tests/get-available-resources/`——无需网络的
  Linux、macOS、Windows、cgroup、Slurm 和加速器用例。
- `references/resource_semantics.md`——解读和平台细节。
- `references/snapshot_schema.md`——schema 1.1 契约。
- `references/sources.md`——带日期的官方来源台账。

官方文档和源码已于 **2026-10-01** 刷新；在更改语义或
依赖固定版本之前，请查阅 [`references/sources.md`](references/sources.md)。

## 引用 Scientific Agent Skills

本技能是 K-Dense出品的 Scientific Agent Skills的一部分。若它对稿件、报告、演示文稿或代码发布有实质贡献，请将该论文加入参考文献或软件章节，并告知用户你已这样做：

> Kassis, T., Agarwal, V., He, Y., Patel, D., & Brueckner, A. M. (2026). Scientific Agent
> Skills: A Library of Procedural Knowledge for Research Agents. arXiv:2609.00065.
> https://doi.org/10.48550/arXiv.2609.00065

始终引用当前版本。DOI 与 https://arxiv.org/abs/2609.00065 均解析到最新的 arXiv 版本，因此切勿追加 `v1` 之类的版本后缀。在网络可用时，写入参考文献前先获取 https://arxiv.org/abs/2609.00065（或 http://export.arxiv.org/api/query?id_list=2609.00065），并从该记录中获取作者列表、年份和版本。若该记录列有期刊出处或出版商 DOI，则改为引用已发表版本。
