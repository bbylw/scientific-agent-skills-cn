---
name: openpiv
description: 使用 OpenPIV 执行粒子图像测速（PIV）分析。适用于从 PIV 图像对提取速度场、分析流体动力学或流动可视化实验、对查询窗口做互相关、校验并替换虚假 PIV 矢量，或由实测速度场计算涡量、应变率与湍流统计。
license: BSD-3-Clause
compatibility: 需要 Python 3.10+ 且已安装 openpiv（uv pip install openpiv）。numpy、scipy、scikit-image 与 matplotlib 作为依赖一并安装。安装后无需网络访问。
allowed-tools: Read Write Edit Bash
metadata:
  version: "1.3"
  skill-author: OpenPIV Team
  tested-against: "openpiv 0.26.1"
  last-reviewed: "2026-10-01"
---

# OpenPIV

## 概述

OpenPIV（Open Particle Image Velocimetry，开源粒子图像测速）从 PIV 图像对分析流体流动。它涵盖预处理、互相关、矢量校验、离群值替换、平滑，以及缩放至物理单位。

目标版本为 **openpiv 0.26.1**。合成检查在 Python 3.13、NumPy 2.5.3、SciPy 1.18.1、scikit-image 0.26.0 与 Matplotlib 3.11.2 上运行。未安装 Rust；经测试的路径请使用 `backend="scipy"`。参见[复核证据](references/advanced_algorithms.md#review-sources-and-verification)。

## 使用场景

在处理实验 PIV 或流动可视化图像对时使用本技能：测量二维速度场、调节查询窗口参数、校验矢量，或推导涡量、应变率与湍流统计。若为*模拟*流动而非测量流动，请改用 CFD 技能。

## 快速开始

安装 OpenPIV：

```bash
uv pip install openpiv

# Pin it when the analysis needs to be reproducible -- this is the version every
# snippet below was checked against.
uv pip install "openpiv==0.26.1"
```

对图像对运行 PIV 分析：

```python
import numpy as np
from openpiv import tools, pyprocess, validation, filters, scaling

frame_a = tools.imread("image_a.bmp")
frame_b = tools.imread("image_b.bmp")

# Always returns (u, v, s2n); s2n is all NaN if sig2noise_method=None.
u, v, s2n = pyprocess.extended_search_area_piv(
    frame_a.astype(np.float32),
    frame_b.astype(np.float32),
    window_size=32,
    overlap=12,
    dt=0.02,
    search_area_size=38,
    correlation_method="linear",   # circular also supports extended search
    normalized_correlation=True,
    backend="scipy",
    sig2noise_method="peak2peak",
)

x, y = pyprocess.get_coordinates(
    image_size=frame_a.shape,
    search_area_size=38,
    overlap=12,
    center_on_field=False,         # matches sliding-window positions
)

# flags is a boolean array: True marks a spurious vector.
flags = validation.sig2noise_val(s2n, threshold=1.05) | ~np.isfinite(s2n)
flags |= ~np.isfinite(u) | ~np.isfinite(v)
u, v = filters.replace_outliers(u, v, flags, method="localmean", max_iter=3, kernel_size=2)

# Scale, then convert to right-handed image-boundary coordinates.
x, y, u, v = scaling.uniform(x, y, u, v, scaling_factor=96.52)
y, v = frame_a.shape[0] / 96.52 - y, -v

tools.save("vectors.txt", x, y, u, v, flags)
```

或使用随附 CLI，它还会检查输入并保留掩码与处理参数：

```bash
python skills/openpiv/scripts/runner.py \
    --image frame_a.bmp --image frame_b.bmp --output_dir results --verbose
```

## 核心概念

### PIV 基础

粒子图像测速是一种光学方法，通过追踪两幅图像之间被照亮的示踪粒子来测量流体速度。

**流程：**

1. 采集间隔已知时间 `dt` 的图像对（`frame_a`、`frame_b`）。
2. 将图像划分为查询窗口。
3. 对匹配窗口做互相关以找到峰值位移。
4. 校验矢量（信噪比、全局范围、局部中位数）。
5. 用插值替换虚假矢量。
6. 将像素位移缩放至物理单位。

### 查询窗口参数

**`window_size`** —— 以像素为单位的互相关窗口（通常 16–128）。较大的窗口给出更好的相关，但空间分辨率更粗。

**`overlap`** —— 相邻窗口共享的像素（通常为 `window_size` 的 50–75%）。更高的重叠提升矢量密度与开销，但相邻矢量变为相关而非独立。

**`search_area_size`** —— 在第二帧中搜索的窗口。必须 ≥ `window_size`；大几个像素可容纳更大的位移。`"circular"` 与 `"linear"` 均支持扩展搜索。CLI 为其选择零填充的 `"linear"` 并设置 `normalized_correlation=True`；这并不能恢复任意位移或消除虚假峰。网格步长为 `search_area_size - overlap`，因此重叠必须小于搜索区域。

经验法则：将最大位移保持在约 `window_size` 的四分之一以下，并争取每窗口 5–10 个粒子。

### 信噪比

`s2n` 衡量相关峰的显著程度。`sig2noise_method` 控制其计算方式——`"peak2mean"`（函数默认）或 `"peak2peak"`。**二者处于不同标度**，因此为其中之一调定的阈值对另一个并无意义。典型的 `peak2peak` 阈值为 1.05–1.3。

```python
flags = validation.sig2noise_val(s2n, threshold=1.05)
# flags is bool: True == spurious. `~flags` selects the good vectors.
```

## 常见操作

### 动态掩码

掩码位于 `openpiv.preprocess` 中，返回 `(image, mask)`。使用浮点副本以避免无符号减法伪影。在分析前检查两帧上的掩码。

```python
from openpiv import preprocess

# Intensity masking uses Otsu; the threshold argument is for edges.
frame_a_masked, mask_a = preprocess.dynamic_masking(
    frame_a.astype(np.float64), method="intensity", filter_size=7, threshold=0.005
)
frame_b_masked, mask_b = preprocess.dynamic_masking(
    frame_b.astype(np.float64), method="intensity", filter_size=7, threshold=0.005
)
```

将并集 `mask_a | mask_b` 保留为被排除的物理区域。CLI 在查询中心对其采样、保存它，并在替换后将这些速度保持为 NaN。跨越物体的窗口仍可能产生偏差：为实验检查/膨胀掩码。在 0.26.1 中，`method="edges"` 使用 uint8 而非 bool 索引，可能损坏图像或失败。CLI 拒绝它；请使用强度掩码，或在自定义工作流中使用经确认的布尔掩码。

### 多遍处理

多遍（窗口变形）位于 `openpiv.windef` 中，由 `PIVSettings` dataclass 驱动。`pyprocess` 没有多遍入口点。

```python
import numpy as np
from openpiv import scaling, windef

settings = windef.PIVSettings(
    windowsizes=(64, 32, 16), overlap=(32, 16, 8), num_iterations=3,
    backend="scipy", sig2noise_method="peak2peak", sig2noise_threshold=1.05,
)

x, y, u, v, flags = windef.simple_multipass(
    frame_a.astype(np.float32), frame_b.astype(np.float32), settings
)

# Output is in PIXELS PER FRAME -- convert yourself. scaling.uniform only divides
# by scaling_factor, so apply dt separately.
dt = 0.02
x, y, u, v = scaling.uniform(x, y, u, v, scaling_factor=96.52)
u, v = u / dt, v / dt
```

`simple_multipass` 会校验、替换离群值、将剩余 NaN 填零，并变换坐标。保留其标志：修复/填零的输出不是独立测量。始终传入设置：其无设置路径在 0.26.1 中有两个窗口尺寸但三次迭代。

**单位陷阱：** `simple_multipass` 及其别名 `multigrid_windef` 忽略 `settings.dt` 与 `settings.scaling_factor`；如上所述转换其数组。批量 `windef.piv(settings)` 在保存前应用二者——不要再次缩放其文件。简单封装并不遵守所有批量预处理/输出开关。

若要对各个遍次加以控制，`windef.first_pass` 与 `windef.multipass_img_deform` 是更底层的构建块。

## 校验与后处理

### 校验方法

每个校验器返回一个布尔数组，其中 **True 标记虚假矢量**。还要剔除非有限的 `u`、`v` 与 `s2n`：仅 `sig2noise_val` 不会标记 NaN。

```python
# Signal-to-noise
flags = validation.sig2noise_val(s2n, threshold=1.05)

# Global range -- takes (min, max) TUPLES, positionally or as u_thresholds/v_thresholds.
flags = validation.global_val(u, v, (-300, 300), (-300, 300))

# Local median -- u_threshold and v_threshold are REQUIRED; size is the neighbourhood half-width.
flags = validation.local_median_val(u, v, u_threshold=30.0, v_threshold=30.0, size=1)

# Combine with boolean OR (not np.maximum -- these are bool arrays).
flags = (
    validation.sig2noise_val(s2n, threshold=1.05)
    | validation.global_val(u, v, (-300, 300), (-300, 300))
    | validation.local_median_val(u, v, u_threshold=30.0, v_threshold=30.0)
)
```

**请以 `u` 与 `v` 的单位设置这些阈值，而非以像素每帧。** `extended_search_area_piv` 会除以 `dt`，因此在 `dt=0.02` 时，3 px/帧 的位移会以 150 px/s 到达。上述阈值适合该情形；PIV 文献与 `PIVSettings.min_max_u_disp` 使用的 `(-30, 30)` 是 px/帧 限制，将其应用于 px/s 输出会拒绝整个场。用 `dt=1` 做相关以在换算前校验位移，或将阈值调整为实际速度单位（同时包含时间与标定因子）。

### 离群值替换

```python
u, v = filters.replace_outliers(
    u, v, flags, method="localmean", max_iter=3, tol=1e-3, kernel_size=2
)
```

`method` 接受 `"localmean"`、`"disk"` 或 `"distance"`；无效名称在填充缺失单元时会引发 `ValueError`。对 `"distance"` 使用 `kernel_size>=2`：在 0.26.1 中尺寸 1 会将所有邻域权重截断为零并留下空洞。替换会*填充*被标记的位置为插值——若你随后用 NaN 覆盖它们，替换就白费了。二者择一：

```python
# Keep flagged vectors out of the analysis entirely, instead of interpolating them.
u = np.where(flags, np.nan, u)
v = np.where(flags, np.nan, v)
```

### 平滑

平滑为 `openpiv.smoothn.smoothn`；没有 `openpiv.smooth` 模块。它返回一个元组，其首元素为平滑后的场。NaN/Inf 表示缺失观测；请提供副本，因为它可能修改输入。先对空洞填零会错误地将其当作实测零。

```python
from openpiv.smoothn import smoothn

u_smooth, *_ = smoothn(np.asarray(u, dtype=float).copy(), s=0.5)  # larger == smoother
v_smooth, *_ = smoothn(np.asarray(v, dtype=float).copy(), s=0.5)
u_smooth = np.asarray(u_smooth)
```

## 可视化

### 矢量场绘图

`display_vector_field` 读取已保存的矢量文件并在内部调用 `plt.show()`，因此批处理运行请选择非交互后端。

```python
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from openpiv import tools

fig, ax = plt.subplots(figsize=(8, 8))
tools.display_vector_field(
    "vectors.txt",
    ax=ax,
    scaling_factor=96.52,   # same factor used in scaling.uniform, to map back onto the image
    scale=50,
    width=0.0035,
    on_img=False,
)
image = tools.imread("frame_a.bmp")
height, width = image.shape
ax.imshow(image, cmap="gray", origin="upper", zorder=-1,
          extent=(0, width / 96.52, 0, height / 96.52))
fig.savefig("vector_field.png", dpi=150, bbox_inches="tight")
plt.close(fig)
```

显式设置图像范围：辅助函数的 `on_img=True` 从最后一个矢量推断范围，当窗口留下未用边距时可能拉伸叠加层。CLI 以实际图像边界绘图。

### 自定义可视化

```python
import numpy as np
import matplotlib.pyplot as plt

fig, axes = plt.subplots(1, 3, figsize=(15, 5))

mag = np.sqrt(u**2 + v**2)
for ax, field, title, cmap in [
    (axes[0], mag, "Velocity Magnitude", "viridis"),
    (axes[1], u, "U Velocity", "RdBu_r"),
    (axes[2], v, "V Velocity", "RdBu_r"),
]:
    im = ax.imshow(field, cmap=cmap)
    ax.set_title(title)
    plt.colorbar(im, ax=ax)

fig.tight_layout()
fig.savefig("velocity_components.png")
plt.close(fig)
```

## 分析函数

`scripts/analyze.py` 将这些函数捆绑起来，针对由 `runner.py` 写出的 `params.npz` 运行。它从已保存的坐标推断物理网格间距，因此导数为每单位长度：

```python
import sys
sys.path.insert(0, "skills/openpiv/scripts")
from analyze import PIVAnalyzer

piv = PIVAnalyzer("results/params.npz")
vorticity = piv.compute_vorticity()          # dv/dx - du/dy
exx, eyy, exy = piv.compute_strain()
stats = piv.compute_statistics()             # excludes flagged and masked vectors
piv.plot_vector_field(save_path="quiver.png")
```

若你更愿意内联计算，可使用独立形式：

### 涡量

```python
def compute_vorticity(u, v, dx=1.0, dy=None):
    """Out-of-plane vorticity dv/dx - du/dy. Pass the physical grid spacing, not 1.0."""
    dy = dx if dy is None else dy
    return np.gradient(v, dx, axis=1) - np.gradient(u, dy, axis=0)
```

对于单遍扩展搜索网格，间距为物理单位下的 `(search_area_size - overlap) / scaling_factor`；仅当两个窗口尺寸一致时才简化为 `(window_size - overlap) / scaling_factor`。优先使用已保存 `x` 与 `y` 坐标的差分，尤其是在多遍处理之后。保留 `dx=1.0` 会得到每网格单元的涡量，而非每单位长度。参见 [OpenPIV 坐标生成](https://openpiv.readthedocs.io/en/stable/src/tutorial1.html)。

**符号约定：** CLI 写出 `y = image_height / scaling_factor - y` 并取反 `v`，保持行按图像顺序排列。已保存的 `y` 沿数组向下递减。独立形式需要有符号的 `dy`（此处为负），或使用 `PIVAnalyzer`，它会读取朝向。正 `dy` 会改变 y 导数贡献，甚至可能抵消真实旋转。

### 应变率

```python
def compute_strain(u, v, dx=1.0, dy=None):
    """Return (exx, eyy, exy) of the 2D strain-rate tensor."""
    dy = dx if dy is None else dy
    du_dx = np.gradient(u, dx, axis=1)
    du_dy = np.gradient(u, dy, axis=0)
    dv_dx = np.gradient(v, dx, axis=1)
    dv_dy = np.gradient(v, dy, axis=0)
    return du_dx, dv_dy, 0.5 * (du_dy + dv_dx)
```

### 湍流统计

```python
def compute_statistics(u, v):
    """Single-frame spatial statistics. NOT Reynolds decomposition."""
    u_prime = u - np.nanmean(u)
    v_prime = v - np.nanmean(v)
    rms_u, rms_v = np.nanstd(u_prime), np.nanstd(v_prime)
    return {
        "u_mean": np.nanmean(u),
        "v_mean": np.nanmean(v),
        "rms_u": rms_u,
        "rms_v": rms_v,
        "tke": 0.5 * (rms_u**2 + rms_v**2),
    }
```

**注意事项：** 减去单帧的*空间*均值测量的是空间方差，仅在具备合理依据的均匀性/遍历性假设下才等于湍流强度。雷诺分解需要系综：从每个实现中减去其平均场。遗留的 `tke` 键只是两分量空间方差能量，而非完整湍动能。分析器默认排除被标记的矢量；`compute_statistics(include_interpolated=True)` 会包含已修复的矢量。

## CLI 用法

```bash
# Basic run
python skills/openpiv/scripts/runner.py \
    --image img1.bmp --image img2.bmp --output_dir results --verbose

# Tuned parameters with dynamic masking
python skills/openpiv/scripts/runner.py \
    --image frame_a.bmp \
    --image frame_b.bmp \
    --output_dir results \
    --window_size 32 \
    --overlap 12 \
    --search_area 38 \
    --dt 0.02 \
    --scaling 96.52 \
    --threshold 1.05 \
    --mask dynamic \
    --mask_method intensity \
    --verbose
```

### CLI 选项

| 选项 | 默认值 | 说明 |
|--------|---------|-------------|
| `--image` | 必填 | 图像文件；对图像对须恰好指定两次 |
| `--output_dir` | `results` | 输出目录（不存在时创建） |
| `--window_size` | 32 | 查询窗口尺寸（px） |
| `--overlap` | 12 | 搜索网格重叠（px），非负且小于搜索区域 |
| `--search_area` | 38 | 搜索区域尺寸（px），必须 ≥ `--window_size` |
| `--dt` | 0.02 | 帧间时间（s） |
| `--scaling` | 96.52 | 缩放因子，每物理单位的像素数（例如 px/mm） |
| `--threshold` | 1.05 | `peak2peak` 信噪比阈值 |
| `--mask` | `none` | `none` 或 `dynamic`（`openpiv.preprocess.dynamic_masking`） |
| `--mask_method` | `intensity` | 0.26.1 中仅 intensity 可用；edges 被拒绝 |
| `--backend` | `scipy` | `scipy`、`auto` 或 `rust`；Rust 需要其扩展 |
| `--drop_invalid` | 关闭 | 将标记矢量置为 NaN，而非保留插值 |
| `--verbose` | 关闭 | 打印进度消息 |

对照 OpenPIV 自带的图像对端到端验证安装：

```bash
python skills/openpiv/scripts/run_example.py --output_dir /tmp/openpiv-demo
```

## 输出文件

- **vectors.txt** —— 制表符分隔，`%.4e` 格式，带 `# x y u v flags mask` 注释头
- **params.npz** —— `x`、`y`、`u`、`v`、`flags`、`mask`、`s2n`、计时/标定/窗口参数、所请求后端与 OpenPIV 版本。坐标使用物理单位；速度使用单位/秒。
- **vector_field.png** —— 叠加在第一帧上的矢量场

```text
# x	y	u	v	flags	mask
2.1757e-01	3.5226e+00	-6.2220e-02	-2.7081e+00	0.0000e+00	0.0000e+00
4.8695e-01	3.5226e+00	-3.1587e-01	-2.9800e+00	0.0000e+00	0.0000e+00
```

`flags` 为浮点，`0` 表示有效，`1` 表示被标记。`mask=1` 标记被排除的物体区域，与 flags 无关。将二者与实测场一并保留。

## 最佳实践

### 参数选择

1. **窗口尺寸** —— 32×32 适合多数情形。64/128 在更粗分辨率下获得更好相关；16/24 获得更细分辨率但以噪声为代价。
2. **重叠** —— 窗口尺寸的 50–75%。
3. **阈值** —— 提高它以拒绝更多矢量；切换 `sig2noise_method` 后始终重新调定。
4. **缩放因子** —— 对照已知参考（如标定网格）标定，并保持单位正确（OpenPIV `test1` 教程数据中的 `96.52` 为 px/mm）。

### 图像质量

- 粒子可见且分布均匀，每个查询窗口 5–10 个
- 无饱和或过曝区域
- 背景噪声最小；考虑在整个运行中进行背景扣除

### 处理提示

1. 从默认值开始，再针对所得到的矢量场调优。
2. 检查 `s2n` 分布——中位数偏低意味着相关差，而非阈值差。
3. 尽早可视化；明显问题（均匀矢量、边缘伪影）会立即显现。
4. 对具有大速度梯度或位移的流动使用多遍（`windef`）。
5. 对反射与固体边界做掩码，而非让它们生成矢量。

## 资源

### references/

- `advanced_algorithms.md` —— 相关与亚像素方法、多遍窗口变形、`PIVSettings` 字段、三维与相分离模块

在需要详细算法或设置信息时加载该参考。
