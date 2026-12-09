---
name: relion
description: 校验并执行 RELION 单颗粒冷冻电镜精修与半图后处理。支持 STAR 光学/采集检查、颗粒栈一致性、金标准半集、软掩膜校验、诊断性傅里叶壳相关以及重启指导。
license: MIT
compatibility: 随附校验需要 Python 3.12+ 与 numpy、mrcfile 和 starfile；精修与后处理需要 RELION 5.0.1 CPU/MPI 可执行文件。原生工作流需要 MPI、OpenMP 与 FFT 库（FFTW 或 MKL）。GPU 构建需要其支持的加速器栈。网络仅在安装时需要。
metadata:
  version: "1.1"
  skill-author: K-Dense Inc.
  upstream-version: "5.0.1"
  last-reviewed: "2026-10-01"
---

# RELION 单颗粒精修

用于 RELION 单颗粒项目，尤其是 提取颗粒 → 均一筛选颗粒子集 → 金标准精修 → 半图校验与后处理。随附
运行器从 **带 CTF 标注的提取颗粒与初始 3D 参考**开始。它不
替代运动校正、拾取、2D/3D 筛选或对图质量的生物学解读。
对于断层成像、螺旋重建、Blush 或异质状态建模，使用适当的
上游工作流，而不是将这些数据强行纳入此有界 SPA 运行器。

## 保留采集与坐标约定

从电影开始或恢复作业时，阅读 [references/acquisition-and-restarts.md](references/acquisition-and-restarts.md)。
确认以 **Å/pixel** 表示的像素尺寸、以 **kV** 表示的电压、以 **mm** 表示的球差、
以 **Å** 表示的离焦、作为分数的振幅对比度，以及样本所证明的对称性。
不要通过猜测单位来"修正"可疑值。

`data_optics` 描述采集/图像组；`data_particles` 通过
`_rlnOpticsGroup` 引用它们。颗粒文件名使用**基于一**的 `index@stack.mrcs`；诸如
`00000001@stack.mrcs` 的前导零是有效的。相对路径从
RELION 项目目录解析，而非 STAR 文件所在目录。合并
或取子集 STAR 文件时保留光学组。`_rlnOriginXAngst`/`_rlnOriginYAngst` 为 Å 平移，而非像素。

从本 skill 目录运行，路径指向真实项目：

```bash
python scripts/spa_workflow.py validate-star project/particles.star --project project
```

这会打开引用的栈并检查光学组成员关系、有限采集/CTF 值、索引、
盒尺寸、重复颗粒引用与现有半集分配。仅当栈确实不可用时才使用 `--metadata-only`；
JSON 会记录 `stack_checks_performed: false`。
它不扫描每个颗粒像素的损坏，也不确立正确的图像归一化。
物理范围警告是审阅提示，而非异常显微镜设置错误的证明。

## 精修选定的颗粒群体

运行前，检查代表性颗粒与类平均、离焦分布、CTF
拟合、颗粒朝向分布与初始参考。确保在任何降采样后图与颗粒
盒/像素尺寸一致。运行器有意在所有光学组中支持一种有效
盒/像素尺寸；对异质采样使用显式上游
重采样工作流。使用常规提取、归一化的颗粒，且这些颗粒尚未
被相位翻转或维纳滤波；此运行器不配置这些特殊输入情形。

```bash
python scripts/spa_workflow.py refine \
  --star project/particles.star --reference project/initial.mrc \
  --project project --diameter 180 --symmetry C1 \
  --initial-lowpass 40 --mpi-ranks 3 --threads 2 --output project/RefinePilot
```

上方的直径与低通滤波器为说明性 **Å** 值。使用适合样本的
值。精修以 `--auto_refine`、
`--split_random_halves`、`--ctf` 及低通起始参考执行 `mpirun -np 3 relion_refine_mpi`。金标准划分
需要 MPI；普通的顺序 `relion_refine` 可执行文件无法执行此划分。
使用 ≥3 的奇数秩（主进程加均衡的半集工作进程），并配以匹配的 MPI 安装。
CPU 命令适用于有界试点；对完整数据选择有文档的 GPU/MPI 启动方式。

运行器将命令、原生版本与日志保存在新的输出目录中，记录
显式随机种子（默认 1），呈现运行时警告，在进程失败时停止，并
要求收敛的未滤波半图才报告成功。它不会自动重试
昂贵作业，也不会悄然丢弃失败作业的工件。保留 `_optimiser.star`、模型/采样
STAR 文件与引用的颗粒路径以供重启。使用原作业的优化器
而非从部分处理的表开始新的随机划分。

## 检查独立的半图

使用两个独立精修的**未滤波**半图，绝不要使用合并、
锐化图的两份副本。匹配的头部无法确立统计独立性；独立的
颗粒分配与精修历史提供该证据。检查方向性
各向异性、优选朝向与局部分辨率，以及全局 FSC 曲线。

```bash
python scripts/spa_workflow.py fsc \
  project/RefinePilot/run_half1_class001_unfil.mrc \
  project/RefinePilot/run_half2_class001_unfil.mrc --output diagnostic-fsc.tsv
```

这会检查图维度、有限值、像素尺寸、原点、轴顺序与重复图，然后
写入 **未掩膜的诊断 FSC**。报告的 0.143 交叉使用线性插值；
`null` 表示未检测到下穿，而非无限分辨率。Nyquist 分辨率为
2 × 像素尺寸。此诊断仅限于 ≤256³ 的偶数立方图；对更大的图使用 RELION 原生的
`relion_image_handler --fsc`。它不能替代掩膜校正的 FSC。
辅助工具要求具有规范轴、零 MRC 起始索引与正交
晶胞角的实空间图。以溯源方式显式转换其他网格；仅编辑头部可能使
密度错位。匹配的头部与 FSC 都无法确定绝对手性。

## 使用软掩膜后处理

从适当低通滤波的密度构建溶剂掩膜，具有扩展的
边界与平滑边缘。检查所有切片；紧致的掩膜可能夸大相关性。避免使用
由半图间共享的高频噪声导出的掩膜。

```bash
python scripts/spa_workflow.py postprocess \
  --half1 project/RefinePilot/run_half1_class001_unfil.mrc \
  --half2 project/RefinePilot/run_half2_class001_unfil.mrc \
  --mask project/soft_mask.mrc --output project/PostProcessPilot
```

辅助工具检查 [0,1] 范围内的非常量掩膜、软边缘体素与匹配的图网格，然后以
显式半图、掩膜与像素尺寸运行
`relion_postprocess`。RELION 执行其自身的掩膜/随机化校正并写入 `postprocess.star`。有界命令将
B 因子保留为零（无自动 B 因子估计）；仅在选择有依据的拟合
范围并检查图质量后添加自动/手动锐化。有效范围与一些分数掩膜体素并不能证明
掩膜在科学上适当。检查报告的
分辨率附近的相位随机化掩膜 FSC：残余相关需要更平滑/更宽的掩膜并另一次后处理运行。

关于经测试的原生工具以及流水线执行与重建校验之间的区别，参见
[references/runtime-and-validation.md](references/runtime-and-validation.md)。

## 主要参考

- [RELION 5.0 installation](https://relion.readthedocs.io/en/release-5.0/Installation.html)。
- [STAR and map conventions](https://relion.readthedocs.io/en/release-5.0/Reference/Conventions.html)。
- [Single-particle tutorial](https://relion.readthedocs.io/en/release-5.0/SPA_tutorial/index.html)。
- [Gold-standard refinement](https://relion.readthedocs.io/en/release-5.0/SPA_tutorial/Refine3D.html)。
- [Mask creation and postprocessing](https://relion.readthedocs.io/en/release-5.0/SPA_tutorial/Mask.html)。
