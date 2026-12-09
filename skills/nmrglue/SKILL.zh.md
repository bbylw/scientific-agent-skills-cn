---
name: nmrglue
description: 使用 nmrglue 将经过校准的一维复数核磁共振自由感应衰减处理为相位校正谱、候选峰与带符号积分区域。适用于原始一维 NMR 处理、ppm 轴校验、切趾、傅里叶变换、手动相位校正、基线校正或可复现的谱图积分。
license: MIT
compatibility: 需要 Python 3.12+、nmrglue、NumPy 2+ 和 SciPy。安装需要网络访问；处理在本地进行，无需凭据。
metadata:
  version: "1.1"
  skill-author: K-Dense Inc.
  tested-package-version: "0.12"
  last-reviewed: "2026-10-01"
---

# nmrglue：经校准的一维 FID 处理

## 适用场景

适用于采样均匀、且采集参数与复数频率约定可知的复数一维 FID。该辅助脚本生成递减的 ppm 谱、正值候选峰、带符号的区域积分以及可复现的处理报告。它不进行化合物鉴定或共振归属。

该可执行程序接受仅包含一个复数 `fid` 数组的 NumPy `.npz`，或规范的复数一维时域 NMRPipe 文件。NMRPipe 读取通过合成数据写入/读取往返、已知谱恢复，以及一个由 NMRPipe 生成的小型上游二进制测试样本进行测试。实验性的 Bruker、Varian 和 JEOL 导入**未由本测试套件验证**。对于这些格式，请先检查相应的 nmrglue 读取器与采集元数据。打开转换后的文件并不能验证原始采集解码是否正确。关于转换边界、轴校准与定量限制，请阅读 [references/acquisition-and-validation.md](references/acquisition-and-validation.md)。

## 工作流

1. 保留原始 FID。根据采集信息或已知参考确定以 Hz 为单位的谱宽、以 MHz 为单位的正观测频率、以 ppm 为单位的载波频率、观测核素以及符号约定。判断是否已去除数字滤波/群延迟。不要根据数组长度或典型仪器默认值推断这些参数。
2. 复制 [assets/processing.json](assets/processing.json)，并将其中的合成示例值替换为实测参数与明确的处理选择。其符号 `-i` 表示偏移量为 `f = (ppm - carrier_ppm) * observation_mhz` 的共振在时间上具有依赖关系 `exp(-2*pi*i*f*t)`。仅当采用相反约定时才选择 `+i`；辅助脚本会在处理前对其取共轭。请用已知参考峰进行验证。
3. 选择非负的指数线增宽（Hz）、不小于采集 FID 长度的偶数补零长度、首点缩放与相位角。补零改善的是插值，而非采集分辨率。首点缩放 `0.5` 适用于所提供的因果合成示例；采集过程与先前预处理可能需要其他取值。
4. 运行辅助脚本，检查实部与虚部谱，必要时修正手动相位。`phase0_deg + phase1_deg * index / zero_fill_points` 在 FT 之后应用；索引零对应高 ppm 边缘。不存在隐式枢轴或自动相位估计。
5. 仅在明确给定的 ppm 区域无信号时拟合线性基线。将 `baseline` 设为 `linear`，并添加至少包含两个区域的 `baseline_regions_ppm`。检查残差与宽峰；穿过信号进行拟合并会使积分产生偏差。
6. 将峰位与参考比对，检查候选峰是否存在伪影，并对指定区域积分。重叠峰应如实报告为重叠。将负面积保留为相位/基线问题的诊断证据，而非取绝对值。

## 执行

已使用 Python 3.12、nmrglue 0.12、NumPy 2.5.3 和 SciPy 1.18.1 测试：

```bash
uv run --no-project --python 3.12 --with nmrglue==0.12 --with numpy==2.5.3 --with scipy==1.18.1 \
  python skills/nmrglue/scripts/process_1d.py fid.npz processing.json nmr-result
```

路径假定以合集根目录为准。若安装在其他位置请相应调整。输出目录必须是新建的，这样重复处理可保留先前结果以供复核。

对于既有的一维 NMRPipe FID，添加 `--input-format nmrpipe`，并用其路径替代 `fid.npz`。辅助脚本要求规范的 FDF2 直接维、复数正交检测、时域标志，以及文件头与 JSON 中谱宽、观测频率和载波频率一致。JSON 设置保持显式；不一致时直接失败，而不是静默重新校准。`FDF2TDSIZE` 必须等于存储的复数点数，`FDF2CENTER` / `FDF2ORIG` 必须描述规范的中心轴。此前补零、截断或重新居中的文件需要单独的感知采集信息的工作流。核素/复数符号以及先前数字滤波校正仍需采集证据。仅有时域标志并不能证明 FID 未经处理。

以下可执行的合成示例与提供的设置相匹配，在 3 ppm 与 7 ppm 处生成幅度比为 1:2 的共振，且不代表实验样品：

```python
import numpy as np

t = np.arange(8192) / 4000.0
fid = sum(a * np.exp(-np.pi * 2.0 * t)
          * np.exp(-2j * np.pi * (ppm - 5.0) * 400.0 * t)
          for ppm, a in [(3.0, 1.0), (7.0, 2.0)])
np.savez("fid.npz", fid=fid)
```

使用 `assets/processing.json` 作为设置参数运行它。代码仓库测试套件会执行该信号与 CLI，检查两个峰位误差在 0.001 ppm 以内，检查积分比与解析面积，并检查相位与基线恢复。NMRPipe 往返测试使用 `ng.pipe.create_dic`/`ng.pipe.write` 写入该 FID，通过 CLI 读取，并验证恢复的峰与积分比。已处理的频域文件以及相互冲突的校准元数据会被拒绝。

2,176 字节的上游测试样本使用由 NMRPipe 的 `simTimeND` / `SET` 工具生成的文件，检查复数采样顺序与文件头校准。本次审阅未运行这些原生工具；这属于测试样本兼容性，而非实时 NMRPipe 处理对比。

## 交付物与解读

- `spectrum.csv`：递减的 ppm、基线校正后的实部信号、相位校正后的虚部信号，以及拟合的实部基线。绘制 NMR 图时高 ppm 端置于左侧。
- `report.json`：输入/设置的 SHA-256、软件包版本、全部设置、采集时长、补零后的数字分辨率、正值候选峰以及带符号的区域面积。

积分沿递增的 ppm 方向采用端点插值与梯形积分；面积单位为任意信号单位乘以 ppm，与显示方向无关。超出采样 ppm 轴的区域会直接失败，而非被静默裁剪。峰突出度为最大正实部强度的一个比例；它不是由噪声导出的检测限。强溶剂信号在默认阈值下可能掩盖较弱的候选峰。

对于定量 NMR，还需确定弛豫延迟、脉冲角、饱和、接收机行为、内标/外标用量以及积分不确定度。辅助脚本不计算浓度，也不校正不均衡的弛豫。请将这些限制随结果一并保留，而不要将任意面积转换为分子数。

## 上游约定

- [处理函数](https://nmrglue.readthedocs.io/en/latest/reference/proc_base.html)：指数切趾、补零、FFT 与相位操作。
- [文件与轴工具](https://nmrglue.readthedocs.io/en/latest/reference/fileiobase.html)：单位换算使用以 Hz 为单位的谱宽、以 MHz 为单位的观测频率、以 Hz 为单位的载波频率。
- [NMRPipe 读取器/写入器](https://nmrglue.readthedocs.io/en/latest/reference/pipe.html)：经验证的摄取路径为合成的规范一维时域往返。
- [nmrglue 项目](https://github.com/jjhelmus/nmrglue)：上游源码与格式读取器。

托管在线的 `latest` 文档在检查时自称为 0.9-dev；实际测试的是 0.12 软件包的 API 与数值行为。其 `proc_base.fft` 使用负指数的 NumPy FFT 再接 `fftshift`；NMRPipe 的 FT 约定对应 `fft_positive`，因此在未重新审视 FID 符号与相位之前不要替换它。参见 [v0.12 处理源码](https://github.com/jjhelmus/nmrglue/blob/v0.12/nmrglue/process/proc_base.py)。多维处理、非均匀采样、自动归属以及实验性厂商格式导入仍不在该辅助脚本的验证范围内。
