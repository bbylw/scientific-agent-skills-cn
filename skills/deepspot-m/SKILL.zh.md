---
name: deepspot-m
description: 使用 DeepSpot-M 从 H&E 组织学生成转录组范围的虚拟空间转录组学。用于从约 20x 的 224x224 图块预测 log1p-CPM 表达、按符号查询已发布的蛋白质编码基因面板，以及在使用 histolab 进行分辨率感知的切块后进行全切片预测。
license: PolyForm-Noncommercial-1.0.0
compatibility: 需要 deepspotm 1.0.0、Python >=3.10 与 PyTorch；初次下载门控权重需要网络与经批准的 Hugging Face 访问。支持 CPU；CUDA 可选。可选的 histolab 0.7.0 切块需要单独的 Python 3.10/3.11 环境与 OpenSlide。导出 H5AD 需要 AnnData。
allowed-tools: Read Write Edit Bash
metadata:
  version: "1.2"
  skill-author: Ratschlab, ETH Zurich
  last-reviewed: "2026-09-30"
---

# DeepSpot-M

## 概述

DeepSpot-M 是一个多模态基础模型，将 224x224 的 H&E 组织学图块映射为
log1p-CPM 的空间基因表达。输出为虚拟空间转录组学：每个查询基因每个图块
一个值，按图块来源的网格排布。

一个经 LoRA 适配的病理基础骨干（Midnight）对图块进行词元化。一个
交叉注意力基因解码器让每个基因查询关注 patch 词元，一个基因
路由器超网络从冻结的生物学嵌入
（Evo 2、Orthrus、ProtT5、scGPT、Apertus）构建基因特异的投影。基因作为可查询嵌入
进入模型，而非固定的输出槽位，因此已发布的模型覆盖约 19k 蛋白质编码基因
面板，包括训练中未见的基因。该面板随权重以
`tokens.csv` 发布，并暴露为 `model.gene_names`；此版本中无法查询其外的基因。

应用于 TCGA 时，该模型生成了涵盖 32 种癌症类型、28,664 张
切片的虚拟空间转录组学图谱。

## 许可

代码为 PolyForm Noncommercial 1.0.0，权重为 CC-BY-NC-SA-4.0。
当前的模型访问表单还将资格限制为学术/公共非营利研究人员，且不得同时拥有商业隶属关系，
并排除商业资助/合作使用。在申请访问前请阅读实时声明；仅凭非商业意图
并不确立资格。仅供研究使用，不得用于临床或诊断。请保留适用的
署名与许可。

## 安装

```bash
uv pip install deepspotm==1.0.0
```

PyPI 1.0.0 声明 Python >=3.10 且无上限；这并不意味着
与每一个未来依赖版本都兼容。请使用隔离环境。
若使用 GPU，请安装与你的 CUDA 运行时匹配的 PyTorch 构建。
可选的 histolab 0.7.0 切块器需要 Python <3.12 与较旧的科学计算栈：
请单独运行切块，并交换 PNG 图块与坐标清单。

## 模型访问

权重受门控：

1. 打开 <https://huggingface.co/ratschlab/DeepSpotM> 并申请访问。
2. 获准访问后，对将要下载它们的机器进行认证：

```bash
hf auth login
```

Hugging Face 下载器使用缓存的凭证或 `HF_TOKEN`；批准与
认证是两个独立步骤。若选择缓存位置，请在导入 Hub 库前设置 `HF_HOME`。不要将令牌写入代码。
经批准的本地模型目录可离线加载。

## 快速开始

示例性门控推理；加载/查询 API 与本地预处理已在未下载权重的情况下
核验：

```python
import torch
from PIL import Image
from deepspotm import DeepSpotM

device = "cuda" if torch.cuda.is_available() else "cpu"
revision = "48be27af436a50e5c74175680ac2b7b2596a506b"
model, image_processor = DeepSpotM.from_pretrained(
    "ratschlab/DeepSpotM", source="scgpt", device=device, revision=revision
)

with Image.open("tile.png") as image:
    if image.size != (224, 224):
        raise ValueError("Expected a pre-tiled 224x224 image at verified ~0.5 um/px")
    batch = image_processor(image.convert("RGB")).unsqueeze(0).to(device)
genes = ["EPCAM", "CD3D"]
vals = model.predict_genes(batch, genes).cpu()  # shape (1, 2)
```

`image_processor` 将 PIL 图像转为张量；`unsqueeze(0)` 增加批次
维度，`predict_genes` 接收批次加上一个
HGNC 基因符号列表。返回值以 log1p-CPM 给出，与你传入的基因列表对齐，
因此请将该列表放在输出旁，以保持列标注。符号必须在
已发布的约 19k 基因面板（`model.gene_names`）中；未知符号会引发 `KeyError`，
并指出有问题的基因。

## 图块要求

图块必须为 224x224 RGB，放大倍数约 20x（约每像素 0.5 微米）。请
在你流水线的边界处检查尺寸，而非将未经检查的裁剪直接传入：

```python
TILE_PX = 224

def require_tile(tile):
    """Return an RGB 224x224 tile, or raise if the crop is the wrong size."""
    if tile.size != (TILE_PX, TILE_PX):
        raise ValueError(
            f"DeepSpot-M expects a {TILE_PX}x{TILE_PX} tile at about 20x "
            f"(~0.5 microns per pixel); got {tile.size[0]}x{tile.size[1]}. "
            "Re-tile at the matching level or resample the crop."
        )
    return tile.convert("RGB")
```

仅凭像素尺寸并不能核验放大倍数。请读取两条 MPP 轴以及实际的
层级下采样因子；仅当其物理分辨率与所选目标足够接近时，才使用原生层级。
否则请从足够精细的源像素显式重采样并记录该变换。切勿从层级编号
推断 20x。返回的处理器会缩放/裁剪图像，但无法确立其物理 MPP。

## 保持依赖为可选

`deepspotm` 及其权重是沉重、受门控的依赖。请在需要它的函数内部导入它，
使外围项目无需它即可安装、导入与测试，并将
`ImportError` 转为一条指明每个步骤的消息：

```python
DEEPSPOTM_HELP = (
    "DeepSpot-M is unavailable. Install it with `uv pip install deepspotm==1.0.0`, request "
    "access to the gated weights at https://huggingface.co/ratschlab/DeepSpotM, then "
    "authenticate with `hf auth login`."
)

def load_deepspotm(source="scgpt"):
    try:
        from deepspotm import DeepSpotM
    except ImportError as exc:
        raise RuntimeError(DEEPSPOTM_HELP) from exc
    return DeepSpotM.from_pretrained("ratschlab/DeepSpotM", source=source)
```

## 嵌入来源

`source` 选择路由器据以构建投影的冻结基因嵌入。它是五个值之一：

| `source`  | 基因嵌入                          |
| --------- | --------------------------------- |
| `evo2`    | 基因组序列                        |
| `orthrus` | RNA                               |
| `prott5`  | 蛋白质序列                        |
| `scgpt`   | 单细胞表达                        |
| `apertus` | 语言模型                          |

每种都给出基因身份的不同视角。每次运行选择一个，当该选择对你的分析重要时，
将相同图块跑过不止一个来源。已发布的多来源模型可使用
`model.set_source(name)` 切换；无需重新加载。推理调用接口、批量处理与设备放置、基因符号
处理与输出单位参见
`references/api.md`。

## 全切片工作流

预测按图块进行，因此切片规模的运行是先切块、再批量推理：

1. 核验切片 MPP，使用 `histolab` 技能在组织网格上提取 224x224 图块，
   并保留每个图块的 0 级边界框与实测输出 MPP。
2. 用 `torch.stack` 处理图块并堆叠成批次。
3. 对每个批次用相同基因列表调用一次 `predict_genes`。
4. 按记录的图块 ID 顺序拼接批次；按这些 ID 连接坐标，
   检查唯一性与缺失图块，而非假定文件/报告的行顺序。

请将输出标记为模型预测，而非实测转录本计数。在留出切片/患者上，
针对目标组织与处理条件使用配对检测进行验证；来自一张切片的图块并非独立的生物学重复。
已发布的基座模型也不同于癌症特异的微调 TCGA 图谱模型。

该矩阵就是切片的虚拟空间转录组学图谱，可放入 `AnnData`
用于下游分析。[全切片工作流](references/whole_slide.md)
包含可运行的循环、批次大小设置与 `AnnData` 组装步骤。

## 核验范围

于 2026-09-30 审查了当前 PyPI 1.0.0 wheel 与匹配的上游模型源码。
CPU 检查使用 Python 3.12.10、Torch 2.7.1、Torchvision 0.22.1、
Transformers 5.18.0、PEFT 0.21.1、Lightning 2.6.6 与 Hugging Face Hub 1.33.0。
合成检查涵盖加载/查询约定、归一化、分辨率的拒绝、
坐标连接与 H5AD 往返。门控权重、CUDA、真实切片切块与
生物学预测准确性未经测试；完整推理示例仅供参考。

## 常见用例

- 肿瘤切片上标记基因的空间表达图。
- 在无匹配检测运行的切片队列上进行转录组范围预测。
- 按符号查询约 19k 面板中的任意基因，包括训练中未见的基因——
  远超典型空间检测面板的数百个基因。
- 为仅形态学的组织学流水线添加表达通道。
- 构建切片级队列图谱，如同对 TCGA 所做。

## 详细参考

- `references/api.md`：完整的 `from_pretrained` 与 `predict_genes`、五种嵌入
  来源及其选择、批量处理、设备放置、基因符号处理，以及
  转换 log1p-CPM 输出。
- `references/whole_slide.md`：使用 histolab 切块、切片规模的预测循环、
  组装与存储图块×基因矩阵，以及队列规模的运行。

## 主要来源

- 论文：<https://doi.org/10.64898/2026.06.19.26356060>（medRxiv，2026）
- 代码：<https://github.com/ratschlab/DeepSpotM>
- 权重：<https://huggingface.co/ratschlab/DeepSpotM>
- PyPI：<https://pypi.org/project/deepspotm/>
