---
name: nwb-conversion
description: 使用 NeuroConv 与 PyNWB 将神经科学采集数据转换为 Neurodata Without Borders 文件，保留元数据与时间基，检查基于证据的时钟对齐，并生成 schema 校验、NWB Inspector 发现与往返检查。适用于平面单通道双光子 TIFF 成像加带时间戳行为位置 CSV 的 NWB 转换与同步；本 skill 不执行 spike sorting，也不声称已测试支持任意采集格式。
license: MIT
compatibility: 需要 Python 3.12 与 neuroconv[tiff] 0.10.2、PyNWB 4.2.0、NWB Inspector 0.7.2、roiextractors 0.10.0、tifffile 2026.9.20、zarr 2.18.7 与 hdmf-zarr 0.11.3。需要本地 HDF5 文件访问。网络仅在安装时需要；无需凭证。
metadata:
  version: "1.1"
  skill-author: K-Dense Inc.
  last-reviewed: "2026-10-01"
  upstream-neuroconv: "0.10.2"
  upstream-pynwb: "4.2.0"
  upstream-nwbinspector: "0.7.2"
---

# 经验证的 NWB 转换

## 支持的流

可执行工作流在单个会话中覆盖两个明确的输入流：

| 输入 | NWB 表示 | 已测试约束 |
| --- | --- | --- |
| 双光子灰度多页 TIFF + 帧时间戳 CSV | 通过 NeuroConv 的采集 `TwoPhotonSeries`，命名为 `Imaging` | 单通道、单平面、每页单张 2D 图像、固定形状与 dtype |
| 已标定的位置 CSV（`time_s,x,y`） | 通过 PyNWB 的行为 `Position` / `SpatialSeries` | 坐标以 m、cm 或 mm 为单位；转换为米，不做时间重采样 |

其他采集读取器需要各自格式特定的测试。特别是，此辅助工具不
解码 SpikeGLX、Open Ephys、多通道 TIFF、体积 TIFF、压缩视频或像素到世界
标定。不要将任意数值表重命名为受支持的流。

## 安装经测试的环境

```bash
uv venv --python 3.12 nwb-env
uv pip install --python nwb-env/bin/python 'neuroconv[tiff]==0.10.2' pynwb==4.2.0 \
  nwbinspector==0.7.2 roiextractors==0.10.0 tifffile==2026.9.20 \
  zarr==2.18.7 hdmf-zarr==0.11.3
```

即使仅进行 HDF5 转换，也要保留两个 Zarr 固定版本：NeuroConv 0.10.2 在启动时
导入其后端配置模块，且经测试未加约束的 Zarr 3.4.0 安装在
`zarr.codec_registry` 上失败。固定的环境在 macOS ARM64 上成功运行了真实转换、PyNWB 校验与
Inspector。依赖解析器提供 NumPy 与 HDF5 支持。
这些是兼容性固定版本，并不声称 Zarr 2 与 hdmf-zarr 0.11.3 是最新发行版。
当前接口检查与经测试的依赖例外记录于
[references/upstream-review.md](references/upstream-review.md)。

## 工作流

1. 清点实际输入与采集元数据。识别每个流的图像平面/通道、光学
   设置、受试者/会话标识符、时区、行为坐标系、单位与
   时间戳时钟。保留原始文件。不要用示例配置中貌似合理的默认值
   替换缺失的元数据。
2. 将 [assets/session-template.json](assets/session-template.json) 复制到原始数据旁，并
   替换明确为合成的值。路径从该 JSON 文件解析。阅读
   [references/input-contract.md](references/input-contract.md) 以了解确切的 CSV 与元数据
   契约以及脉冲对变体。TIFF 像素按采集原样保留；任意单位的原始
   强度不会仅因更改单位标签就变为光子计数。
3. 从采集证据建立共同时间基。帧时间戳必须已经是
   自时区感知会话开始以来的参考时钟秒。对于位置，提供
   有文档的共享时钟或匹配的同步脉冲。辅助工具拟合单个仿射时钟
   变换，根据指定容差检查其残差，并拒绝超出
   脉冲范围的外推。它绝不根据看似重合的神经/行为
   信号估计同步。时钟重置或非线性漂移需要有明确验证的分段映射。
4. 执行转换器。输入必须具有有限、严格递增的时间戳与匹配的
   图像/时间戳计数。显式声明单通道与单平面；已知的 TIFF 通道/平面
   元数据必须一致。仅凭灰度页无法排除未记录的隔行交织。
   采集样本保持完整；仅坐标单位与（在有证据时）行为时间戳
   被变换。
5. 阅读 NWB 文件旁的 `.validation.json`。Schema 合规、Inspector 发现与
   数据相等性回答不同的问题。脚本对 schema 失败以错误退出，
   并在报告中标记关键 Inspector 发现以供审阅。在情境中审阅所有发现；
   成功校验无法确立用户提供的解剖标签、脉冲配对或标定
   是正确的。
6. 交付 NWB、校验 JSON、原始转换配置，以及剩余
   元数据缺口或 Inspector 发现的说明。本工作流不包含上传或归档提交。

## 执行

从 skill 目录运行以下命令，路径指向实际分析文件：

```bash
nwb-env/bin/python scripts/convert_session.py /path/to/session.json --output /path/to/session.nwb
```

`nwb-env` 必须指向上文创建的环境；绝对示例输入路径
仅为说明。命令要求 `.nwb` 输出，并拒绝覆盖现有 NWB 或
校验报告。输出在草稿记录
与校验报告中均包含来源与转换器校验和、
包版本、完整提供的元数据、单位与时钟拟合溯源。为大数据适配此命令时，TIFF 写入为迭代式，
相等性检查一次加载一帧；位置 CSV 当前加载到内存。
往返检查还核验 dtype、单位缩放、光学通道链接、受试者元数据、
位置参考坐标系、共同时间原点与嵌入的溯源。需要审阅的 Inspector 发现
出现在 CLI 摘要中；仅退出码为零并不意味着文件在科学上正确。
写入或往返检查期间的异常可能留下没有报告的未完成 NWB；
保留错误并在修正原因后使用新的输出路径。

真实库测试转换八张非方形 uint16 图像，具有不规则帧时序，外加
四个位置样本，断言精确的像素与时间戳往返，并检查厘米到米
转换。第二个集成测试从三个匹配脉冲恢复已知的 1000-ppm 时钟漂移与 50-ms 偏移。
重复时间戳、帧数不匹配、缺少时钟证据、
非线性脉冲不一致与缺少时区为拒绝情形。映射为
TIFF `(time,y,x)` 到 NWB `(time,x,y)`，并针对每个转置的源页显式检查。NWB Inspector 以关键方向启发式标记该短夹具，
因为宽度超过帧数；报告保留该
发现并添加精确的帧/时间戳相等性证据。不会仅为
满足最长轴启发式而执行转置。

## 主要参考

- [NeuroConv TIFF conversion](https://neuroconv.readthedocs.io/en/stable/conversion_examples_gallery/imaging/tiff.html)
- [NeuroConv temporal alignment](https://neuroconv.readthedocs.io/en/stable/user_guide/temporal_alignment.html)
- [PyNWB](https://github.com/NeurodataWithoutBorders/pynwb)
- [NWB Inspector and its relation to schema validation](https://github.com/NeurodataWithoutBorders/nwbinspector)
