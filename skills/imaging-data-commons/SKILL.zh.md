---
name: imaging-data-commons
description: 查询并下载来自NCI Imaging Data Commons的公共癌症影像数据。支持IDC集合发现、DICOM访问、放射学（CT、MR、PET）与病理AI数据集、元数据SQL、可视化、许可与引用。使用无需认证的公共元数据与下载路由；可选的BigQuery与Google Healthcare路由需要Google凭据。
compatibility: 托管API、索引获取、引用和下载需要网络访问。本地Python工作流面向idc-index 0.12.5；BigQuery与Google Healthcare需要Google凭据。
license: This skill is provided under the MIT License. IDC data itself has individual licensing (mostly CC-BY, some CC-NC) that must be respected when using the data.
metadata:
  version: "1.8"
  last-reviewed: "2026-09-30"
  source-skill-version: "1.8.1"
  skill-author: Andrey Fedorov, @fedorov
  idc-index: "0.12.5"
  idc-data-version: "v24"
  repository: https://github.com/ImagingDataCommons/imaging-data-commons-skill
---

# Imaging Data Commons

## 概述

从美国国家癌症研究所影像数据公共库（IDC）查询并下载公共癌症影像数据。数据访问无需认证。

**预期网络访问：** IDC元数据有三种可达方式——内置的本地DuckDB索引（安装后离线；额外索引从GitHub获取，临床表从S3获取），或通过MCP或REST访问的托管IDC服务（`api.imaging.datacommons.cancer.gov`，无需认证）。文件下载使用公共GCS（`storage.googleapis.com`）与AWS S3（`s3.amazonaws.com`）——无需认证。DICOMweb访问使用公共IDC代理（`proxy.imaging.datacommons.cancer.gov`，无需认证）或Google Cloud Healthcare API（`healthcare.googleapis.com`，需要GCP认证）。可选的BigQuery查询（`bigquery.googleapis.com`）也需要GCP认证。引用解析会联系DOI服务。公共IDC路由无需凭据；可选的Google客户端使用应用默认凭据。

**审查于 2026-09-30：** idc-index 0.12.5、idc-index-data 24.2.2、IDC v24；托管API 3.0.0b3。使用时请重新核查。

**先选择访问路径。** 不存在单一默认值：最经济的正确路径取决于会话与任务。

1. **会话已具备IDC MCP服务器？** 将发现与元数据路由到那里——参见 *IDC MCP服务器*。
2. **否则，`idc-index`是否已安装且为当前版本？** 运行`python scripts/check_version.py`。若通过，则一切使用`idc-index`。
3. **未安装，且任务为只读元数据**——计数、属性值、集合查找、10 000 行以内的SQL、许可、引用、查看器URL？**使用`curl`走REST API；不要安装任何东西。** 安装会花费约 77 MB的打包索引数据，外加pandas、pyarrow和duckdb，而元数据问题并不需要这些。参见 *数据访问选项*。
4. **未安装，且任务需要的多于元数据**——下载文件、pandas或绘图、pydicom/SimpleITK、病理切片分块、超过 10 000 行的结果，或用户会重跑的版本固定脚本？安装`idc-index`：`check_version.py`以非零退出并打印针对运行解释器的确切安装命令。优先使用虚拟环境，然后重启Python。

`idc-index`（[GitHub](https://github.com/imagingdatacommons/idc-index)）仍是能力最强的Python路径，在同一客户端中提供查询与下载辅助功能。`check_version.py`从不自行安装任何东西——它还会在存在较新的
`idc-index`或技能发布版时予以标记。

**`idc-index`路径的设置：** 使用预期的解释器运行`scripts/check_version.py`
并在继续前确认其`meets pinned minimum`消息。启动失败不算通过。

```python
from idc_index import IDCClient
client = IDCClient()

# Verify IDC data version (should be "v24")
print(f"IDC data version: {client.get_idc_version()}")
```

除非另有说明，下载与影像处理示例仅供参考；验证范围见参考审阅说明。

**核心工作流：** 用`client.sql_query()`查询元数据 → 用
`client.download_from_selection()`下载 → 用`client.get_viewer_URL()`可视化。下文Python示例
假定使用此`client`；*数据访问选项* 给出REST等价方式。要了解当前数据
规模，运行`references/sql_patterns.md`中的汇总查询或`GET /v3/stats`。

## IDC MCP服务器

IDC在`https://api.imaging.datacommons.cancer.gov/mcp`
运行托管MCP服务器（streamable HTTP，无需认证）。在可用之处，它补充——而非
取代——下文的`idc-index`工作流。

通过MCP资源`idc://guide`，或通过工具名
`build_cohort`、`get_cohort_urls`、`list_analysis_results`和`get_idc_version`中的三个或更多来 **识别它**。诸如`run_sql`之类的通用名称本身并不构成证据。若识别有歧义，使用
`idc-index`。

**若本会话具备该服务器**，将其视为发现与元数据的权威来源——
IDC版本、计数、属性值、队列构建、元数据SQL——并遵循
服务器自身的说明，而不是从本文件重新推导。其数据版本以服务器所报告的为准：调用`get_idc_version`，而不是依赖本文件固定的
版本。

对于服务器不做的部分，回到本文件：下载文件、本地pandas/notebook
分析、DICOMweb、BigQuery、数字病理切片分块以及可复现脚本。通过
在此时将服务器返回的SeriesInstanceUID传给`client.download_from_selection(...)`完成交接，并在此时运行
`scripts/check_version.py`。

**若它不可用**，同一服务可无需任何配置地通过
`https://api.imaging.datacommons.cancer.gov/v3`的REST API访问——按
*概述* 中的路由门控，用其处理只读元数据，而非安装`idc-index`。最多建议连接一次MCP
服务器，且仅用于重复的交互式发现，绝不自行更改用户
配置。

工具清单、交接模式与各主机说明见`references/mcp_guide.md`。

## 何时使用本技能

- 查找公开可用的放射学（CT、MR、PET）或病理（切片显微）图像
- 按癌症类型、模态、解剖部位或其他元数据选择图像子集
- 从IDC下载DICOM数据
- 在研究或商业应用中使用前检查数据许可
- 在浏览器中可视化医学图像，而无需本地DICOM查看器软件

## 快速导航

下文直接给出：MCP/REST路由规则、IDC数据模型、索引表及其连接方式、核心API模式（查询、下载、可视化、许可、引用）、最佳实践以及
故障排查。

**参考指南（按需加载）：**

| 指南 | 何时加载 |
|-------|--------------|
| `index_tables_guide.md` | 复杂JOIN、模式发现、DataFrame访问 |
| `use_cases.md` | 端到端工作流：训练数据集、批量下载、使用pydicom/SimpleITK读取DICOM、流水线集成 |
| `sql_patterns.md` | 用于过滤器发现、注释、规模估算的快速SQL模式 |
| `clinical_data_guide.md` | 临床/表格数据、影像+临床连接、值映射 |
| `licensing_and_citation.md` | 商业使用问题、混合许可队列、引用格式 |
| `cloud_storage_guide.md` | 直接S3/GCS访问、版本控制、UUID映射 |
| `dicomweb_guide.md` | DICOMweb端点、PACS集成 |
| `digital_pathology_guide.md` | 切片显微（SM）、注释（ANN）、病理工作流 |
| `bigquery_guide.md` | 完整DICOM元数据、私有元素（需要GCP） |
| `cli_guide.md` | 命令行工具（`idc download`、清单文件） |
| `parquet_access_guide.md` | 通过GCS直接查询Parquet（无需安装idc-index） |
| `mcp_guide.md` | 托管IDC MCP服务器：工具清单、识别、交接至`idc-index` |
| `rest_api_guide.md` | 托管IDC REST API：端点、过滤器语法、HTTP上的SQL、清单 |

## IDC数据模型

IDC在标准DICOM层级（Patient → Study → Series → Instance）之上增加了两个分组层级：

- **collection_id**：按疾病、模态或研究重点对患者分组（例如`tcga_luad`、`nlst`）。将`(collection_id, PatientID)`视为患者键；不要假定PatientID全局唯一。
- **analysis_result_id**：跨一个或多个原始集合标识派生对象（分割、注释、放射组学特征）。用它查找AI生成或专家注释，而`collection_id`查找原始影像数据（其本身也可能包含已存入的注释）。

**查询的关键标识符：**
| 标识符 | 范围 | 用于 |
|------------|-------|---------|
| `collection_id` | 数据集分组 | 按项目/研究过滤 |
| `PatientID` | 患者 | 按患者对图像分组 |
| `StudyInstanceUID` | DICOM研究 | 相关序列的分组、可视化 |
| `SeriesInstanceUID` | DICOM序列 | 相关序列的分组、可视化 |

## 索引表

`idc-index`包提供多个元数据索引表，可通过SQL或作为pandas DataFrame访问。REST API通过`GET /tables`和`POST /sql`暴露相同的表。

**重要：** `client.indices_overview`是当前表描述、可用列及其类型的权威来源——在编写SQL或探索数据结构时查询它。它还能回答“哪个表包含列X”；该搜索模式与完整模式发现见`references/index_tables_guide.md`。

### 可用表

查询任何索引表前始终调用`client.fetch_index("table_name")`——它对所有表都是安全且幂等的，包括启动时自动加载的表。

| 族 | 表 | 粒度 |
|--------|--------|-------------|
| 核心 | `index`（所有当前数据的主元数据）、`collections_index`、`analysis_results_index` | 序列 /集合 /分析结果 |
| 模态采集参数 | `ct_index`、`mr_index`、`pt_index`、`contrast_index` | 1 行 = 该模态的 1 个序列 |
| 派生对象 | `seg_index`、`rtstruct_index`、`ann_index`、`ann_group_index` | 1 行 = 1 个序列（或注释组） |
| 显微 | `sm_index`、`sm_instance_index` | 1 行 = 1 个SM序列 /实例 |
| 几何、临床、历史 | `volume_geometry_index`、`clinical_index`、`version_metadata_index`、`prior_versions_index` | 见指南 |

`references/index_tables_guide.md`载有完整清单以及每个表的列和
内容——当你需要了解某个专用表实际存有何物时加载它。

**`prior_versions_index`包含历史序列版本**，包括其DICOM SeriesInstanceUID
仍出现在`index`中的修订版本。为历史内容固定`crdc_series_uuid`。要了解当前发布版的“新增内容”，使用
主`index`表中的`series_init_idc_version` / `series_revised_idc_version`，它们
并不等同于本表的`min_idc_version` / `max_idc_version`。

### 连接表

**`SeriesInstanceUID`是所有序列级专用表的通用连接键**：`sm_index`、`sm_instance_index`、`seg_index`、`ann_index`、`ann_group_index`、`contrast_index`、`volume_geometry_index`、`rtstruct_index`、`ct_index`、`mr_index`、`pt_index`。始终在`SeriesInstanceUID`上将这些表连接到`index`。以下例外使用不同的列名。

| 连接列 | 表 | 用例 |
|-------------|--------|----------|
| `collection_id` | index, prior_versions_index, collections_index, clinical_index | 将序列链接到集合元数据或临床数据 |
| `analysis_result_id` | index, analysis_results_index | 将序列链接到分析结果元数据（注释、分割） |
| `source_DOI` | index, analysis_results_index | 按出版物DOI链接 |
| `segmented_SeriesInstanceUID` | seg_index → index | 将分割链接到其源影像序列（`seg_index.segmented_SeriesInstanceUID = index.SeriesInstanceUID`） |
| `referenced_SeriesInstanceUID` | ann_index → index, rtstruct_index → index | 将注释或RTSTRUCT链接到其源影像序列 |

**注意：** `subjects`、`updated`和`description`出现在多个表中但含义不同（计数与标识符之别、不同更新情境）。仅按UID连接到`prior_versions_index`可能匹配多个历史修订；使用CRDC UUID加以区分。

详细的连接示例、模式发现模式、关键列参考与DataFrame访问，见`references/index_tables_guide.md`。

### 临床数据访问

临床（非影像）属性——分期、人口学、治疗——存放在按集合划分的
表中。`client.fetch_index("clinical_index")`加载将列映射到
集合的字典；`client.get_clinical_table(name)`将一个表作为DataFrame返回。

发现工作流、编码值映射以及临床数据与影像的连接，见`references/clinical_data_guide.md`。

## 数据访问选项

| 方法 | 认证 | 最适合 | 参考 |
|--------|------|----------|-----------|
| `idc-index` | 否 | 下载、pandas分析、无界查询——能力最强的路径 | 本文件 |
| IDC MCP server | 否 | 会话已具备时的发现、队列构建、元数据 | `mcp_guide.md` |
| IDC REST API | 否 | 无需安装的元数据，可用于任何语言或shell——`idc-index`缺失时的默认 | `rest_api_guide.md` |
| Direct Parquet (GCS) | 否 | 版本固定查询，或超过REST行数上限的结果 | `parquet_access_guide.md` |
| Cloud storage (S3/GCS) | 否 | 直接文件访问、批量传输、自定义流水线 | `cloud_storage_guide.md` |
| DICOMweb via IDC proxy | 否 | 工具与PACS集成；有每日配额，故用于测试与适度使用 | `dicomweb_guide.md` |
| DICOMweb via Google Healthcare | 是（GCP） | 生产规模的同一DICOMweb API，无代理配额 | `dicomweb_guide.md` |
| SlicerIDCBrowser | 否 | 在 3D Slicer中进行三维可视化与分析 | https://github.com/ImagingDataCommons/SlicerIDCBrowser |
| BigQuery | 是（GCP） | 完整DICOM元数据、私有元素、SR测量——最后手段 | `bigquery_guide.md` |

**IDC Portal（https://portal.imaging.datacommons.cancer.gov/）仅支持交互式使用**——
基于浏览器的探索、手动队列选择与下载。与上述每个选项不同，它没有程序化接口，因此应引导用户到那里自行浏览或点击数据；绝不将其用作脚本或工作流中的一步。

**REST API——无需安装的元数据路径**

`https://api.imaging.datacommons.cancer.gov/v3`，无需认证：发现、队列计数与
清单、只读SQL、临床表、查看器URL、许可、引用。它与MCP服务器是同一
服务，只是通过普通HTTP提供，因此无需配置。它从不传输影像
字节——要下载、获取DataFrame或处理超过 10 000 行的结果，改用`idc-index`。

```bash
B=https://api.imaging.datacommons.cancer.gov/v3
curl -s $B/version   # idc_version, idc_index_data_version, api_version
curl -s $B/stats     # collections, patients, studies, series, instances, size_TB
curl -s "$B/attributes/Modality/values?limit=5"   # real filter values, with counts
curl -s $B/sql -H 'content-type: application/json' \
  -d '{"sql":"SELECT collection_id, COUNT(*) n FROM index GROUP BY 1 ORDER BY n DESC LIMIT 3"}'
curl -s $B/cohort/counts -H 'content-type: application/json' \
  -d '{"filters":{"terms":{"collection_id":["rider_pilot"]}}}'
```

**过滤器对象始终放在`filters`之下**——在`cohort/counts`、`cohort/manifest`、
`cohort/manifest.txt`、`licenses`和`citations`上皆如此。裸过滤器或无法识别的键会
返回 422 并指明修正方式；未过滤的枚举序列请求返回 400，而非整个档案。
经过滤的JSON响应会回显`filters_applied`和`warnings`（清单中位于`counts`内）——读取它们，因为它们会指明服务器丢弃的任何谓词。因此零计数且`warnings`为空意味着过滤器
未匹配任何内容，而不是某个值大小写有误；大小写错误会产生一条说明此点的警告。

`POST /sql`接受一条只读的`SELECT`/`WITH`，作用于`idc-index`所暴露的表以及
`clinical.<table>`；`max_rows`默认为 5 000，上限为 10 000，`truncated`标记是否被截断。
`GET /attributes`列出 19 个可过滤属性——临床值、分割解剖结构和
采集参数不在其中，需要SQL。请求限制仍然适用。**仅使用
v3：** V1与V2已被取代并计划关停，因此将用户带来的任何`/v1/`或
`Modality_btw`风格示例进行移植，而不是扩展它。

两侧都构建于`idc-index-data`之上，因此混用前先比较API的`idc_index_data_version`与本地
`idc_index_data.__version__`：**主版本即IDC数据发布版**（`24.x.y`
服务`v24`）；次版本/补丁版的索引构建可能修正元数据。若API领先整整一个
发布版，`idc-index` **无法下载额外的序列**——混合选择可能遗漏
无法识别的UID，而完全未匹配的选择会报错——因此要么升级它（运行`scripts/check_version.py`获取正确命令）
要么用`s5cmd --no-sign-request`直接从存储桶传输。

端点参考、过滤器落地、限制以及基于清单的下载流程，见`references/rest_api_guide.md`。

**云存储组织**

所有DICOM文件存放在AWS S3与GCS之间镜像的公共存储桶中，按CRDC UUID
（而非DICOM UID）组织以支持版本控制，形式为`<crdc_series_uuid>/<crdc_instance_uuid>.dcm`。通过
匿名访问使用AWS CLI、gsutil或s5cmd可免费访问（无出站流量费）；S3 URL使用
`series_aws_url`列。存储桶名称并不确立许可；对每个所选序列查询`license_short_name`。完整
存储桶列表与UUID映射见`references/cloud_storage_guide.md`。

**DICOMweb访问**

IDC数据可通过DICOMweb（Google Cloud Healthcare API）用于PACS集成和
兼容DICOMweb的工具：公共代理（无认证，有每日配额）用于测试与适度
查询，或Google Healthcare（GCP认证）用于生产规模。见
`references/dicomweb_guide.md`。

**直接Parquet访问**

idc-index元数据表也以Parquet形式发布在公共GCS存储桶
（`idc-index-data-artifacts`）上，可用DuckDB或pandas查询。这需要安装DuckDB。
对于临时元数据优先使用REST的`/sql`；对于固定版本或大型结果选择Parquet。
另一独立的公共S3导出还包含临床表和完整的BigQuery元数据。见
`references/parquet_access_guide.md`。

## 核心能力

下文这些模式正是凭记忆回想而非核对时容易出错的部分。
每个区域的完整示例位于文中提及的参考指南。

### 1. 发现——在按其过滤前先枚举取值

按猜测的`Modality`或`BodyPartExamined`字符串进行过滤是结果集为空的
最常见原因。先枚举：

```python
modalities = client.sql_query("""
    SELECT DISTINCT Modality, COUNT(*) as series_count
    FROM index
    GROUP BY Modality
    ORDER BY series_count DESC
""")
print(modalities)
```

同样的模式适用于任何过滤列，可选地由另一列收窄——
`Modality`内的`BodyPartExamined`、`Manufacturer`、`collection_id`。在REST路径上，这种
落地只需一次调用——`GET /attributes/{attr}/values`返回值及其计数——而
队列端点会在`warnings`中报告大小写有误的值，而非返回空结果。

两个索引承载主`index`所没有的精选集合级元数据，二者都需先执行
`client.fetch_index(...)`：`collections_index`（癌症类型、肿瘤部位、
物种、受试者计数）和`analysis_results_index`（派生数据集——AI分割、
专家注释、放射组学——及其源集合与模态）。

**癌症类型位于`collections_index.cancer_types`，而非`index`**——按癌症类型过滤需要
连接：

```python
client.fetch_index("collections_index")
results = client.sql_query("""
    SELECT i.collection_id, i.PatientID, i.SeriesInstanceUID, i.Modality
    FROM index i
    JOIN collections_index c ON i.collection_id = c.collection_id
    WHERE c.cancer_types LIKE '%Breast%'
      AND i.Modality = 'MR'
    LIMIT 20
""")
```

`client.sql_query()`返回pandas DataFrame。在编写查询前用
`client.get_index_schema('index')`或`client.indices_overview`确认列名，而不是假定。

过滤器取值发现、注释与分割查询、规模估算、临床连接以及
版本追踪（“vX中的新增内容”——使用`index`中的
`series_init_idc_version` / `series_revised_idc_version`；历史对象使用
`prior_versions_index`），见`references/sql_patterns.md`。

### 2. 下载DICOM文件

**两个下载方法的前两个参数顺序相反。** 这是
IDC代码出错最常见的原因——核对它而非凭记忆回想：

| 方法 | 第一个参数 | 第二个参数 | 何时使用 |
|--------|-----------|------------|----------|
| `download_from_selection` | `downloadDir`（必需） | 过滤器关键字参数（可选） | 按集合、患者、研究或序列过滤 |
| `download_dicom_series` | `seriesInstanceUID`（必需） | `downloadDir`（必需） | 仅按UID下载特定序列 |

**`download_from_selection`接受过滤器关键字参数，而非DataFrame。** “from_selection”
这一名称指的是按条件过滤IDC索引——而非接受pandas
DataFrame。要下载查询结果，先将UID提取到列表中：

```python
# Step 1: Query for series UIDs
series_df = client.sql_query("""
    SELECT SeriesInstanceUID
    FROM index
    WHERE Modality = 'CT'
      AND BodyPartExamined = 'CHEST'
      AND collection_id = 'nlst'
    LIMIT 5
""")

# Step 2: Extract UIDs as a list from the DataFrame
uids = list(series_df['SeriesInstanceUID'].values)

# Step 3: Pass the list to download_from_selection (NOT the DataFrame itself)
client.download_from_selection(
    downloadDir="./data/lung_ct",
    seriesInstanceUID=uids       # list of strings, not a DataFrame
)

# Alternative: download_dicom_series has seriesInstanceUID as FIRST arg (different order!)
client.download_dicom_series(
    seriesInstanceUID=uids,      # FIRST arg here
    downloadDir="./data/lung_ct"
)

# Whole collection: downloadDir is still the FIRST positional argument
client.download_from_selection(downloadDir="./data/rider", collection_id="rider_pilot")
```

两者默认使用AWS；对Google使用`source_bucket_location="gcs"`。在 0.12.5中，最具体的
选取器胜出，因此对相交条件先用SQL，并验证每个请求的UID都存在。

**下载的文件命名为`<crdc_instance_uuid>.dcm`，而非按SOPInstanceUID。** DICOM
UID保留在文件元数据内部，而非文件名中。从DICOM头读取
序列UID；`crdc_instance_uuid`不是序列级`index`的列。

`idc download <collection|series-uid|manifest> --download-dir ./data`在shell中完成同样的事。`dirTemplate`层级选项（Python默认：
`%collection_id/%PatientID/%StudyInstanceUID/%Modality_%SeriesInstanceUID`；`dirTemplate=""`
展平）、带续传的清单下载，以及试运行规模估算，见`references/cli_guide.md`。

### 3. 可视化IDC图像

```python
viewer_url = client.get_viewer_URL(seriesInstanceUID=uid)        # one series
viewer_url = client.get_viewer_URL(studyInstanceUID=study_uid)   # all series in a study
```

返回一个浏览器URL——不下载任何内容。该方法自动为放射学选择OHIF v3，或
为切片显微选择SLIM。当单个DICOM研究
包含多个序列（来自一次MRI检查的T1、T2和DWI）时，按研究查看很有用。

### 4. 许可与引用——义务，而非可选步骤

IDC数据附带许可条款与署名要求，它们会随数据进入任何下游
出版物或产品，且二者都无法从像素数据推断。**使用前检查许可，
并为所下载的任何内容生成引用。**

```python
# License breakdown for a selection
licenses = client.sql_query("""
    SELECT DISTINCT collection_id, license_short_name,
           COUNT(DISTINCT SeriesInstanceUID) as series_count
    FROM index GROUP BY collection_id, license_short_name
""")

# Citations for the same selection you downloaded (APA by default)
for citation in client.citations_from_selection(collection_id="rider_pilot"):
    print(citation)
```

在受审阅的v24快照中，按大小计约 97%的IDC数据为CC BY（允许在署名前提下商业使用），约 3%为
CC BY-NC（仅限非商业）。**许可附着于序列，而非集合**——176 个集合中有 39 个
携带不止一种——因此检查你实际打算使用的选择，并注意
每个组成部分都保留其许可义务。

这两项任务在三条访问路径上都可用，因此保持在会话已在使用的那一条：如上使用`idc-index`，
通过REST使用`POST /v3/licenses`和`POST /v3/citations`，
或使用`get_licenses`和`get_citations` MCP工具。完整许可清单、全部三条路由、
引用格式（APA、BibTeX、CSL JSON、RDF Turtle）以及发布时应包含的内容，见
`references/licensing_and_citation.md`。

### 5. 超出索引范围

用 *概述* 中的路由门控选择访问路径；上方的 *数据访问选项* 是
完整路由表。

在动用BigQuery（需要Google Cloud项目与访问权限）之前，检查某个
专用索引表是否已有所需的列：搜索`client.indices_overview`，
然后`client.fetch_index(...)`并免费本地查询。完整实例元数据、按分段的
行以及SR测量表需要BigQuery或其公共Parquet导出；这些
不在精简的idc-index表之内。

## 最佳实践

- **编写查询前检查模式**——使用`client.get_index_schema('index')`（读取缓存元数据，不执行SQL）或`client.indices_overview`查看所有可用列及其描述。主`index`表中的版本追踪列`series_init_idc_version`和`series_revised_idc_version`直接回答“新增了什么／何时加入的”问题，而无需触及`prior_versions_index`。
- **用索引回答IDC数据内容问题**——直接查询IDC索引，本地通过`client.sql_query()`或HTTP通过`POST /v3/sql`。网络来源（发布说明、博客文章、文档页面）往往过时，会产生错误答案。索引是权威来源；即使网络搜索可用，也使用它。
- **在会话开始时验证IDC数据版本**——依据所用路径使用`client.get_idc_version()`、`GET /v3/version`或MCP `get_idc_version`工具（当前为v24）。对于过时的本地索引，运行`scripts/check_version.py`并使用它打印的升级命令
- **检查许可并生成引用**——查询`license_short_name`并遵守CC BY与CC BY-NC条款；使用`citations_from_selection()`从`source_DOI`为出版物生成引用
- **先小规模探索，再提交**——探索时使用`LIMIT`（或较低的`max_rows`），下载前检查集合大小——部分集合达数TB。见`references/cli_guide.md`
- **保持下载可复现**——用`dirTemplate`（例如`%collection_id/%PatientID/%Modality`）组织，并保存你所构建任何数据集背后的Series UID或清单

## 故障排查

**Issue: `ModuleNotFoundError: No module named 'idc_index'`**
- **原因：** 未安装idc-index包
- **解决方案：** 若任务为只读元数据，不要安装——改用REST API（*数据访问选项*）。否则运行`scripts/check_version.py`并使用它打印的安装命令，该命令针对运行中的解释器并固定经审核的版本。对于数据分析，还需添加pandas、numpy和pydicom（已用pandas>=1.5、numpy>=1.23、pydicom>=2.3测试）

**Issue: Download fails with connection timeout**
- **原因：** 网络不稳定或下载规模过大
- **解决方案：** 分成更小的批次下载（10-20个序列）；见`references/cli_guide.md`的
  `--use-s5cmd-sync`续传与重试指引

**Issue: `BigQuery quota exceeded` or billing errors**
- **原因：** 项目配额、沙盒限制或计费配置阻止了查询
- **解决方案：** 对简单查询使用idc-index迷你索引（无需计费），或见`references/bigquery_guide.md`的成本优化提示

**Issue: Series UID not found or no data returned**
- **原因：** UID拼写错误、数据不在当前IDC版本中，或字段名错误
- **解决方案：** 先用`LIMIT 5`测试，对照`client.indices_overview`检查字段名，
  并确认该序列在当前版本中（部分旧数据已弃用）

**Issue: Column not found in `index` table (e.g., `SliceThickness`, `PixelSpacing`, `KVP`, `EchoTime`, `InjectedDose`)**
- **原因：** `index`表仅包含序列级元数据；模态特异的采集与重建参数位于专用表（`ct_index`、`mr_index`、`pt_index`）
- **解决方案：** 在`client.indices_overview`中搜索该列以找到其所在表——循环见`references/index_tables_guide.md`中的 *Finding which table contains a column*——然后获取并在`SeriesInstanceUID`上连接：
  ```python
  client.fetch_index("ct_index")
  result = client.sql_query("""
      SELECT i.SeriesInstanceUID, i.Modality, c.SliceThickness, c.KVP, c.PixelSpacing_row_mm
      FROM index i
      JOIN ct_index c USING (SeriesInstanceUID)
      WHERE i.collection_id = 'your_collection'
  """)
  ```

**Issue: Downloaded DICOM files won't open**
- **原因：** 下载损坏，或查看器不处理的对象类型——SEG、RTSTRUCT、
  SR和切片显微都需要专用工具
- **解决方案：** 用普通`pydicom.dcmread`检查`Modality`、`SOPClassUID`和传输语法；
  [强制解析并非验证](https://pydicom.github.io/pydicom/stable/reference/generated/pydicom.filereader.dcmread.html)。
  在重新下载前检查下载完整性和解码器/查看器支持；仅对经诊断的非Part-10输入保留`force=True`。

## 资源

参考指南及其决策触发点列于上方 *快速导航*。

- **IDC Portal**：https://portal.imaging.datacommons.cancer.gov/explore/
- **文档**：https://learn.canceridc.dev/——**教程**：https://github.com/ImagingDataCommons/IDC-Tutorials
- **用户论坛**：https://discourse.canceridc.dev/——**idc-index**：https://github.com/ImagingDataCommons/idc-index
- **[indices_reference](https://idc-index.readthedocs.io/en/latest/indices_reference.html)**——外部索引表文档（可能领先于已安装版本）
- **引用**：Fedorov, A., et al. "National Cancer Institute Imaging Data Commons: Toward Transparency, Reproducibility, and Scalability in Imaging Artificial Intelligence." RadioGraphics 43.12 (2023). https://doi.org/10.1148/rg.230180
- **技能更新**：[发布页面](https://github.com/ImagingDataCommons/imaging-data-commons-skill/releases)；关注该仓库（Watch → Custom → Releases）
