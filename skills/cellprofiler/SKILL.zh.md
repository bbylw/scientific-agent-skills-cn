---
name: cellprofiler
description: 运行可复现的 CellProfiler 显微流水线，用于核分割、细胞计数与逐对象荧光测量。支持图像/通道清单、无头批处理执行、分割叠加图，以及用于 2D 荧光检测的测量 QC。
license: MIT
compatibility: 当前仅依赖辅助脚本时需 Python 3.12+ 及 numpy 与 tifffile；分割需单独的 CellProfiler 4.2.8 应用/容器。完整 CellProfiler 带有较旧的原生依赖。仅在安装时需要网络访问。无需凭证。
metadata:
  version: "1.1"
  skill-author: K-Dense Inc.
  upstream-version: "4.2.8"
  last-reviewed: "2026-09-30"
---

# CellProfiler 定量显微

当用户需要可重复的 CellProfiler `.cppipe`、核计数、
核荧光或批量显微测量时，使用本技能。捆绑的检测接受**每个视野一个 2D 灰度
TIFF 核通道**，像素为黑即零（MINISBLACK），亮核位于
暗背景上。调色板与白即零的 TIFF 需要显式转换。对于体积
分割、多通道细胞涂色或组织特异模型，请设计单独的流水线
并验证这些假设，而非悄然对图像进行投影或拆分。

官方应用与手册仍为 **4.2.8**。PyPI 发布 **4.2.8.1**；此处使用的其七个
模块与内嵌的 Threshold 模块与 4.2.8 源码一致，但本次审查
未执行该原生发行版。请将辅助环境与 CellProfiler 较旧的
依赖栈分开；核验边界参见运行时参考。

## 工作流

1. 确立采集单元：板、孔、位点、时间点（若存在）、像素尺寸、核
   通道身份、相机位深、曝光与生物学重复。保留原始图像
   强度。使用此辅助脚本前，先用 Bio-Formats 显式转换专有格式。
2. 创建下方的 CSV 清单。`image_path` 为绝对路径或相对于清单；样本 ID 使用字母、数字、点、短横线或下划线；样本 ID
   与板/孔/位点组合唯一。使用非数值样本 ID，如 `sample_001`：
   LoadData 会推断列类型，否则可能将 `001` 变成 `1`。避免标识符中
   出现首尾空白。TIFF 必须为 uint8 或 uint16、单一平面/序列/分辨率，且
   非恒定。辅助脚本会拒绝 RGB、z 堆栈与浮点图像，而非猜测通道。
3. 使用 [assets/nuclei.cppipe](assets/nuclei.cppipe) 作为起始流水线：LoadData →
   IdentifyPrimaryObjects → 强度/尺寸测量 → 轮廓叠加图 → CSV 导出。
   初始直径范围为 8–80 **像素**，采用全局 Otsu 阈值化、无阈值
   平滑，并排除边界对象。在比较条件前，根据代表性图像与采集像素尺寸，
   校准该范围。
4. 运行一次小规模试点，覆盖对照、低/高密度、暗图像与板边缘。检查
   保存的叠加图，查看遗漏的核、分裂、合并与边缘排除。在 CellProfiler 中调整阈值化
   与去聚堆，导出调优后的 `.cppipe`，并传入 `--pipeline` 以保留
   它。不要为每个处理单独选择设置以使其计数一致。
5. 冻结调优后的流水线并分析批次。检查输入饱和警告、零
   计数、计数/面积分布与对照行为。用于推断的聚合应放在
   生物学重复层面；来自一个孔的数千个细胞并非独立的孔。

## 运行有界检测

从本技能目录创建 `images.csv`：

```csv
sample_id,image_path,plate,well,site
control_A01_1,images/control_A01_1_DAPI.tif,Plate1,A01,1
```

```bash
python scripts/nuclei_assay.py prepare images.csv load_data.csv
python scripts/nuclei_assay.py run images.csv results --executable cellprofiler
python scripts/nuclei_assay.py summarize results
```

`run` 需要全新/空的输出目录，并以 `-c -r`、保存的
流水线副本、`--data-file`、输出文件夹与 `--done-file` 执行 CellProfiler。成功要求退出码为零、
存在 `Complete` 标记以及有效的测量表。它在执行前将命令、流水线校验和、
输入图像校验和与样本 QC 记录到 `assay_qc.json`，若执行或输出校验失败，
则保留 `failed` 状态与错误。CellProfiler 输出写入
`cellprofiler.log`。请在新的输出文件夹中重新运行。`summarize` 独立检查 CSV 内容；
它并不证明引擎运行已完成。

自定义流水线必须保留 `DNA`、`Nuclei`、`Metadata_Sample`、整数 dtype 缩放，以及
无前缀的单一对象 `Image.csv`/`Nuclei.csv` 导出约定。保留所需的
强度/面积测量。重命名的对象集或不同的强度标度需要
相应的辅助脚本适配，而非未经检查的 `--pipeline` 替换。

可执行文件也可以是 CellProfiler 应用启动器或本地容器启动器；
容器目标、文件系统映射与核验证据参见 [references/runtime-and-qc.md](references/runtime-and-qc.md)。
`prepare` 与 `summarize` 无需 CellProfiler 即可工作。

## 解读输出

- `Image.csv`：每个图像/视野一行，包括 `Count_Nuclei` 与采集元数据。
- `Nuclei.csv`：每个接受的对象一行，含平均/积分 DNA 强度、面积与形状。
- `*_nuclei.png`：叠加在输入图像上的绿色核边界，用于视觉 QC。
- `pipeline.cppipe` 与 `cellprofiler.done`：确切的流水线副本与引擎完成标记。
- `assay_qc.json`：运行状态、唯一图像/对象键、确切计数、有限平均/积分
  强度与正面积检查、以像素计的视野平均面积，以及存储饱和标志。

该资源中 LoadData 在缩放时忽略相机元数据，并除以整数存储
最大值：uint8 → 255，uint16 → 65535。因此以 uint16 存储的 12 位相机其最大值
接近 0.0625。没有显式校准，不要跨不同位深、曝光、增益或染色
批次比较强度。饱和图像可能通过分割，而其
强度测量不可用。照明校正与背景减除是
检测特异的附加项；本起始脚本两者都不做。

饱和比例仅统计位于**存储最大值**的像素。12 位探测器可能在 4095 处
饱和，而 uint16 存储最大值为 65535；请单独检查已知的采集上限。
积分强度对像素值求和，可能超过 1；仅逐像素平均
强度被约束在 0–1。视野的核平均强度对每个核等权，
而非对每个像素等权。

计数检查无法证明分割正确。请检查叠加图与经独立注释的
视野；在报告生物学结果的同时报告边界排除与分割误差。
可选的合成引擎测试针对已知的三核示例，而非在未见细胞类型上的
检测性能。由于未配置引擎，本次审查中跳过了该测试。

## 来源

- [官方示例流水线](https://cellprofiler.org/examples)：选择一个检测特异的起点。
- [CellProfiler 4.2.8 手册](https://cellprofiler-manual.s3.amazonaws.com/CellProfiler-4.2.8/index.html)：模块设置与解读。
- [无头批处理](https://cellprofiler-manual.s3.amazonaws.com/CellProfiler-4.2.8/help/other_batch.html)：命令行执行。
- [当前应用下载](https://cellprofiler.org/releases)与 [PyPI 发行版](https://pypi.org/project/cellprofiler/)：不同的发行目标。
