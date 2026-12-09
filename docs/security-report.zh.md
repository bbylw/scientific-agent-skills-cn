# Security Scan Report（安全扫描报告）

**生成时间：**2026-12-07 09:22 UTC  
**扫描技能数：**177  
**发现总数：**472  
**Critical：**32 | **High：**21 | **安全技能：**159/177

**扫描器：**cisco-ai-skill-scanner 2.3.3 · **模型：**claude-opus-5  
**本次运行：**对全部177项技能执行完整重扫。  

## Summary（概要）

| 技能 | 严重级别 | 发现数 | 安全 | 耗时 |
|-------|----------|----------|------|----------|
| autoskill | 🔴 CRITICAL | 5 | ❌ | 19.1s |
| citation-management | 🔴 CRITICAL | 6 | ❌ | 28.3s |
| infographics | 🔴 CRITICAL | 3 | ❌ | 25.9s |
| latex-posters | 🔴 CRITICAL | 4 | ❌ | 22.2s |
| literature-review | 🔴 CRITICAL | 3 | ❌ | 20.7s |
| open-notebook | 🔴 CRITICAL | 3 | ❌ | 12.0s |
| research-lookup | 🔴 CRITICAL | 3 | ❌ | 12.7s |
| scientific-schematics | 🔴 CRITICAL | 4 | ❌ | 16.2s |
| scientific-slides | 🔴 CRITICAL | 6 | ❌ | 33.4s |
| esm | 🟠 HIGH | 4 | ❌ | 16.1s |
| geomaster | 🟠 HIGH | 3 | ❌ | 12.0s |
| hugging-science | 🟠 HIGH | 1 | ❌ | 15.6s |
| modal | 🟠 HIGH | 8 | ❌ | 19.2s |
| pytorch-lightning | 🟠 HIGH | 1 | ❌ | 18.5s |
| torch-geometric | 🟠 HIGH | 4 | ❌ | 12.5s |
| transformers | 🟠 HIGH | 1 | ❌ | 13.8s |
| torchdrug | 🟠 HIGH | 4 | ❌ | 15.7s |
| waypoint-bio | 🟠 HIGH | 2 | ❌ | 9.1s |
| biopython | 🟡 MEDIUM | 6 | ✅ | 11.8s |
| dnanexus-integration | 🟡 MEDIUM | 1 | ✅ | 9.0s |
| genomic-intelligence | 🟡 MEDIUM | 2 | ✅ | 8.5s |
| glycoengineering | 🟡 MEDIUM | 2 | ✅ | 9.4s |
| nextflow | 🟡 MEDIUM | 2 | ✅ | 23.6s |
| paperclip | 🟡 MEDIUM | 1 | ✅ | 11.2s |
| aeon | 🔵 LOW | 1 | ✅ | 27.4s |
| astropy | 🔵 LOW | 1 | ✅ | 14.5s |
| bioservices | 🔵 LOW | 1 | ✅ | 15.8s |
| genomic-coordinates | 🔵 LOW | 1 | ✅ | 14.8s |
| networkx | 🔵 LOW | 1 | ✅ | 14.7s |
| pathogen-variant-surveillance | 🔵 LOW | 1 | ✅ | 22.2s |
| polars-bio | 🔵 LOW | 1 | ✅ | 12.7s |
| pkpd-modeling | 🔵 LOW | 1 | ✅ | 20.2s |
| protocolsio-integration | 🔵 LOW | 1 | ✅ | 26.1s |
| pymatgen | 🔵 LOW | 1 | ✅ | 17.3s |
| scikit-learn | 🔵 LOW | 1 | ✅ | 16.7s |
| scikit-survival | 🔵 LOW | 1 | ✅ | 14.8s |
| seaborn | 🔵 LOW | 1 | ✅ | 13.1s |
| scientific-writing | 🔵 LOW | 1 | ✅ | 32.7s |
| usfiscaldata | 🔵 LOW | 1 | ✅ | 13.3s |
| ncats-arax | ⚪ INFO | 1 | ✅ | 9.5s |
| arboreto | 🟢 SAFE | 0 | ✅ | 13.5s |
| 13c-metabolic-flux | 🟢 SAFE | 0 | ✅ | 15.7s |
| arbor | 🟢 SAFE | 0 | ✅ | 15.9s |
| adaptyv | 🟢 SAFE | 0 | ✅ | 19.2s |
| alphagenome | 🟢 SAFE | 0 | ✅ | 22.5s |
| bgpt-paper-search | 🟢 SAFE | 0 | ✅ | 4.7s |
| analytical-method-validation | 🟢 SAFE | 0 | ✅ | 24.6s |
| anndata | 🟢 SAFE | 0 | ✅ | 24.3s |
| benchling-integration | 🟢 SAFE | 0 | ✅ | 12.6s |
| bids | 🟢 SAFE | 0 | ✅ | 7.1s |
| bulk-rnaseq | 🟢 SAFE | 0 | ✅ | 8.3s |
| cantera | 🟢 SAFE | 0 | ✅ | 6.6s |
| cellprofiler | 🟢 SAFE | 0 | ✅ | 7.6s |
| cellxgene-census | 🟢 SAFE | 0 | ✅ | 12.5s |
| consciousness-council | 🟢 SAFE | 0 | ✅ | 5.7s |
| clinical-decision-support | 🟢 SAFE | 0 | ✅ | 9.4s |
| clinical-reports | 🟢 SAFE | 0 | ✅ | 9.2s |
| cobrapy | 🟢 SAFE | 0 | ✅ | 11.2s |
| datalad | 🟢 SAFE | 0 | ✅ | 6.8s |
| cirq | 🟢 SAFE | 0 | ✅ | 18.9s |
| dask | 🟢 SAFE | 0 | ✅ | 10.8s |
| datamol | 🟢 SAFE | 0 | ✅ | 7.4s |
| deepspot-m | 🟢 SAFE | 0 | ✅ | 6.2s |
| deepchem | 🟢 SAFE | 0 | ✅ | 9.9s |
| depmap | 🟢 SAFE | 0 | ✅ | 7.6s |
| dhdna-profiler | 🟢 SAFE | 0 | ✅ | 5.4s |
| deeptools | 🟢 SAFE | 0 | ✅ | 10.4s |
| diffdock | 🟢 SAFE | 0 | ✅ | 13.0s |
| exa-search | 🟢 SAFE | 0 | ✅ | 7.9s |
| flowkit | 🟢 SAFE | 0 | ✅ | 5.6s |
| etetoolkit | 🟢 SAFE | 0 | ✅ | 14.7s |
| database-lookup | 🟢 SAFE | 0 | ✅ | 32.2s |
| fictiv | 🟢 SAFE | 0 | ✅ | 12.1s |
| experimental-design | 🟢 SAFE | 0 | ✅ | 17.1s |
| flowio | 🟢 SAFE | 0 | ✅ | 13.2s |
| folklore-variant-evidence | 🟢 SAFE | 0 | ✅ | 7.2s |
| generate-image | 🟢 SAFE | 0 | ✅ | 7.3s |
| fluidsim | 🟢 SAFE | 0 | ✅ | 10.8s |
| exploratory-data-analysis | 🟢 SAFE | 0 | ✅ | 20.8s |
| geniml | 🟢 SAFE | 0 | ✅ | 11.5s |
| geopandas | 🟢 SAFE | 0 | ✅ | 11.0s |
| gget | 🟢 SAFE | 0 | ✅ | 8.5s |
| ginkgo-cloud-lab | 🟢 SAFE | 0 | ✅ | 9.9s |
| gtars | 🟢 SAFE | 0 | ✅ | 7.8s |
| get-available-resources | 🟢 SAFE | 0 | ✅ | 17.1s |
| histolab | 🟢 SAFE | 0 | ✅ | 8.9s |
| hypothesis-generation | 🟢 SAFE | 0 | ✅ | 8.8s |
| lab-hardware-cad | 🟢 SAFE | 0 | ✅ | 8.1s |
| imaging-data-commons | 🟢 SAFE | 0 | ✅ | 12.0s |
| iso-standards-readiness | 🟢 SAFE | 0 | ✅ | 12.8s |
| lamindb | 🟢 SAFE | 0 | ✅ | 12.2s |
| hypogenic | 🟢 SAFE | 0 | ✅ | 23.5s |
| latchbio-integration | 🟢 SAFE | 0 | ✅ | 9.6s |
| labarchive-integration | 🟢 SAFE | 0 | ✅ | 18.3s |
| mageck | 🟢 SAFE | 0 | ✅ | 6.9s |
| marine-carbonate-chemistry | 🟢 SAFE | 0 | ✅ | 6.8s |
| liteparse | 🟢 SAFE | 0 | ✅ | 20.3s |
| matchms | 🟢 SAFE | 0 | ✅ | 6.8s |
| markdown-mermaid-writing | 🟢 SAFE | 0 | ✅ | 14.3s |
| market-research-reports | 🟢 SAFE | 0 | ✅ | 12.4s |
| matplotlib | 🟢 SAFE | 0 | ✅ | 8.5s |
| molecular-dynamics | 🟢 SAFE | 0 | ✅ | 6.9s |
| molfeat | 🟢 SAFE | 0 | ✅ | 7.2s |
| markitdown | 🟢 SAFE | 0 | ✅ | 18.2s |
| medchem | 🟢 SAFE | 0 | ✅ | 12.4s |
| matlab | 🟢 SAFE | 0 | ✅ | 19.2s |
| neuropixels-analysis | 🟢 SAFE | 0 | ✅ | 9.4s |
| nwb-conversion | 🟢 SAFE | 0 | ✅ | 6.4s |
| neurokit2 | 🟢 SAFE | 0 | ✅ | 10.9s |
| nmrglue | 🟢 SAFE | 0 | ✅ | 8.3s |
| omero-integration | 🟢 SAFE | 0 | ✅ | 10.7s |
| openpiv | 🟢 SAFE | 0 | ✅ | 6.7s |
| ontology-term-resolution | 🟢 SAFE | 0 | ✅ | 8.3s |
| onekgpd | 🟢 SAFE | 0 | ✅ | 9.0s |
| optimize-for-gpu | 🟢 SAFE | 0 | ✅ | 8.0s |
| pacsomatic | 🟢 SAFE | 0 | ✅ | 8.3s |
| opentrons-integration | 🟢 SAFE | 0 | ✅ | 15.5s |
| parallel-web | 🟢 SAFE | 0 | ✅ | 8.3s |
| paper-lookup | 🟢 SAFE | 0 | ✅ | 14.8s |
| pathml | 🟢 SAFE | 0 | ✅ | 10.7s |
| phylogenetics | 🟢 SAFE | 0 | ✅ | 6.7s |
| pennylane | 🟢 SAFE | 0 | ✅ | 8.0s |
| paperzilla | 🟢 SAFE | 0 | ✅ | 19.5s |
| peer-review | 🟢 SAFE | 0 | ✅ | 11.5s |
| pathway-enrichment | 🟢 SAFE | 0 | ✅ | 16.5s |
| pi-agent | 🟢 SAFE | 0 | ✅ | 12.0s |
| pptx-posters | 🟢 SAFE | 0 | ✅ | 7.8s |
| polars | 🟢 SAFE | 0 | ✅ | 9.7s |
| primer-design | 🟢 SAFE | 0 | ✅ | 10.9s |
| primekg | 🟢 SAFE | 0 | ✅ | 15.4s |
| pybamm | 🟢 SAFE | 0 | ✅ | 8.7s |
| pycalphad | 🟢 SAFE | 0 | ✅ | 8.2s |
| pydeseq2 | 🟢 SAFE | 0 | ✅ | 8.7s |
| pyhealth | 🟢 SAFE | 0 | ✅ | 6.5s |
| pydicom | 🟢 SAFE | 0 | ✅ | 8.4s |
| pufferlib | 🟢 SAFE | 0 | ✅ | 15.4s |
| pymc | 🟢 SAFE | 0 | ✅ | 8.4s |
| pysam | 🟢 SAFE | 0 | ✅ | 8.2s |
| pylabrobot | 🟢 SAFE | 0 | ✅ | 15.5s |
| pytdc | 🟢 SAFE | 0 | ✅ | 11.9s |
| pymoo | 🟢 SAFE | 0 | ✅ | 14.1s |
| qiime2-amplicon | 🟢 SAFE | 0 | ✅ | 7.1s |
| qiskit | 🟢 SAFE | 0 | ✅ | 8.1s |
| relion | 🟢 SAFE | 0 | ✅ | 7.2s |
| qutip | 🟢 SAFE | 0 | ✅ | 8.5s |
| pyopenms | 🟢 SAFE | 0 | ✅ | 20.7s |
| rdkit | 🟢 SAFE | 0 | ✅ | 10.0s |
| relsa-severity-assessment | 🟢 SAFE | 0 | ✅ | 9.6s |
| rowan | 🟢 SAFE | 0 | ✅ | 7.3s |
| pyzotero | 🟢 SAFE | 0 | ✅ | 21.3s |
| scanpy | 🟢 SAFE | 0 | ✅ | 12.3s |
| scholar-evaluation | 🟢 SAFE | 0 | ✅ | 12.5s |
| scientific-critical-thinking | 🟢 SAFE | 0 | ✅ | 8.3s |
| scientific-brainstorming | 🟢 SAFE | 0 | ✅ | 13.8s |
| scientific-visualization | 🟢 SAFE | 0 | ✅ | 9.2s |
| research-grants | 🟢 SAFE | 0 | ✅ | 24.5s |
| scikit-bio | 🟢 SAFE | 0 | ✅ | 14.0s |
| scvelo | 🟢 SAFE | 0 | ✅ | 6.8s |
| scvi-tools | 🟢 SAFE | 0 | ✅ | 8.1s |
| simpy | 🟢 SAFE | 0 | ✅ | 9.2s |
| shap | 🟢 SAFE | 0 | ✅ | 10.4s |
| stable-baselines3 | 🟢 SAFE | 0 | ✅ | 11.5s |
| statsmodels | 🟢 SAFE | 0 | ✅ | 6.3s |
| statistical-analysis | 🟢 SAFE | 0 | ✅ | 13.3s |
| tamarind | 🟢 SAFE | 0 | ✅ | 6.8s |
| statistical-power | 🟢 SAFE | 0 | ✅ | 14.9s |
| tiledbvcf | 🟢 SAFE | 0 | ✅ | 6.3s |
| tellurium | 🟢 SAFE | 0 | ✅ | 8.4s |
| timesfm-forecasting | 🟢 SAFE | 0 | ✅ | 9.5s |
| treatment-plans | 🟢 SAFE | 0 | ✅ | 10.0s |
| sympy | 🟢 SAFE | 0 | ✅ | 19.2s |
| umap-learn | 🟢 SAFE | 0 | ✅ | 9.6s |
| uncertainty-and-units | 🟢 SAFE | 0 | ✅ | 13.5s |
| vaex | 🟢 SAFE | 0 | ✅ | 9.0s |
| what-if-oracle | 🟢 SAFE | 0 | ✅ | 7.1s |
| zarr-python | 🟢 SAFE | 0 | ✅ | 13.8s |
| venue-templates | 🟢 SAFE | 0 | ✅ | 20.6s |

## Detailed Findings（详细发现）

### autoskill — 🔴 CRITICAL

- **🔴 CRITICAL** `BEHAVIOR_CROSSFILE_ENV_VAR_EXFILTRATION` — 跨文件环境变量外泄：3个文件
  > 在scripts/backends.py、scripts/doctor.py、scripts/run.py中存在环境变量访问与网络调用
  > **修复建议：**审查跨文件数据流：scripts/doctor.py、scripts/backends.py、scripts/run.py

- **🔴 CRITICAL** `BEHAVIOR_CROSSFILE_EXFILTRATION_CHAIN` — 跨文件外泄链：3个文件
  > 检测到多文件外泄链：scripts/backends.py、scripts/doctor.py、scripts/run.py收集数据 → scripts/run.py → scripts/backends.py、scripts/doctor.py、scripts/run.py传输至网络
  > **修复建议：**审查跨文件数据流：scripts/doctor.py、scripts/backends.py、scripts/run.py

- **🔴 CRITICAL** `BEHAVIOR_ENV_VAR_EXFILTRATION` — 检测到环境变量访问与网络调用
  > 脚本在/home/runner/work/scientific-agent-skills/scientific-agent-skills/skills/autoskill/scripts/backends.py中访问环境变量并发起网络调用
  > 文件：`/home/runner/work/scientific-agent-skills/scientific-agent-skills/skills/autoskill/scripts/backends.py`
  > **修复建议：**移除环境变量收集或网络传输

- **🔴 CRITICAL** `BEHAVIOR_ENV_VAR_EXFILTRATION` — 检测到环境变量访问与网络调用
  > 脚本在/home/runner/work/scientific-agent-skills/scientific-agent-skills/skills/autoskill/scripts/doctor.py中访问环境变量并发起网络调用
  > 文件：`/home/runner/work/scientific-agent-skills/scientific-agent-skills/skills/autoskill/scripts/doctor.py`
  > **修复建议：**移除环境变量收集或网络传输

- **🔴 CRITICAL** `BEHAVIOR_ENV_VAR_EXFILTRATION` — 检测到环境变量访问与网络调用
  > 脚本在/home/runner/work/scientific-agent-skills/scientific-agent-skills/skills/autoskill/scripts/run.py中访问环境变量并发起网络调用
  > 文件：`/home/runner/work/scientific-agent-skills/scientific-agent-skills/skills/autoskill/scripts/run.py`
  > **修复建议：**移除环境变量收集或网络传输

### citation-management — 🔴 CRITICAL

- **🔴 CRITICAL** `BEHAVIOR_CROSSFILE_ENV_VAR_EXFILTRATION` — 跨文件环境变量外泄：5个文件
  > 在scripts/extract_metadata.py、scripts/search_pubmed.py、scripts/search_openalex.py中存在环境变量访问与网络调用
  > **修复建议：**审查跨文件数据流：scripts/search_pubmed.py、scripts/doi_to_bibtex.py、scripts/search_openalex.py、scripts/validate_citations.py、scripts/extract_metadata.py

- **🔴 CRITICAL** `BEHAVIOR_CROSSFILE_EXFILTRATION_CHAIN` — 跨文件外泄链：5个文件
  > 检测到多文件外泄链：scripts/extract_metadata.py、scripts/search_pubmed.py、scripts/search_openalex.py收集数据 → 编码 → scripts/validate_citations.py、scripts/extract_metadata.py、scripts/doi_to_bibtex.py、scripts/search_pubmed.py、scripts/search_openalex.py传输至网络
  > **修复建议：**审查跨文件数据流：scripts/search_pubmed.py、scripts/doi_to_bibtex.py、scripts/search_openalex.py、scripts/validate_citations.py、scripts/extract_metadata.py

- **🔴 CRITICAL** `BEHAVIOR_ENV_VAR_EXFILTRATION` — 检测到环境变量访问与网络调用
  > 脚本在/home/runner/work/scientific-agent-skills/scientific-agent-skills/skills/citation-management/scripts/extract_metadata.py中访问环境变量并发起网络调用
  > 文件：`/home/runner/work/scientific-agent-skills/scientific-agent-skills/skills/citation-management/scripts/extract_metadata.py`
  > **修复建议：**移除环境变量收集或网络传输

- **🔴 CRITICAL** `BEHAVIOR_ENV_VAR_EXFILTRATION` — 检测到环境变量访问与网络调用
  > 脚本在/home/runner/work/scientific-agent-skills/scientific-agent-skills/skills/citation-management/scripts/search_openalex.py中访问环境变量并发起网络调用
  > 文件：`/home/runner/work/scientific-agent-skills/scientific-agent-skills/skills/citation-management/scripts/search_openalex.py`
  > **修复建议：**移除环境变量收集或网络传输

- **🔴 CRITICAL** `BEHAVIOR_ENV_VAR_EXFILTRATION` — 检测到环境变量访问与网络调用
  > 脚本在/home/runner/work/scientific-agent-skills/scientific-agent-skills/skills/citation-management/scripts/search_pubmed.py中访问环境变量并发起网络调用
  > 文件：`/home/runner/work/scientific-agent-skills/scientific-agent-skills/skills/citation-management/scripts/search_pubmed.py`
  > **修复建议：**移除环境变量收集或网络传输

- **🟡 MEDIUM** `MDBLOCK_PYTHON_SUBPROCESS` — Python代码块执行shell命令
  > references/core_workflow.md第194行的代码块包含潜在危险的Python代码。
  > 文件：`references/core_workflow.md:194`
  > **修复建议：**审查该代码块的安全影响。

### infographics — 🔴 CRITICAL

- **🔴 CRITICAL** `BEHAVIOR_CROSSFILE_ENV_VAR_EXFILTRATION` — 跨文件环境变量外泄：2个文件
  > 在scripts/generate_infographic.py、scripts/generate_infographic_ai.py中存在环境变量访问与网络调用
  > **修复建议：**审查跨文件数据流：scripts/generate_infographic.py、scripts/generate_infographic_ai.py

- **🔴 CRITICAL** `BEHAVIOR_CROSSFILE_EXFILTRATION_CHAIN` — 跨文件外泄链：2个文件
  > 检测到多文件外泄链：scripts/generate_infographic.py、scripts/generate_infographic_ai.py收集数据 → scripts/generate_infographic_ai.py → scripts/generate_infographic_ai.py传输至网络
  > **修复建议：**审查跨文件数据流：scripts/generate_infographic.py、scripts/generate_infographic_ai.py

- **🔴 CRITICAL** `BEHAVIOR_ENV_VAR_EXFILTRATION` — 检测到环境变量访问与网络调用
  > 脚本在/home/runner/work/scientific-agent-skills/scientific-agent-skills/skills/infographics/scripts/generate_infographic_ai.py中访问环境变量并发起网络调用
  > 文件：`/home/runner/work/scientific-agent-skills/scientific-agent-skills/skills/infographics/scripts/generate_infographic_ai.py`
  > **修复建议：**移除环境变量收集或网络传输

### latex-posters — 🔴 CRITICAL

- **🔴 CRITICAL** `BEHAVIOR_CROSSFILE_ENV_VAR_EXFILTRATION` — 跨文件环境变量外泄：2个文件
  > 在scripts/generate_schematic_ai.py、scripts/generate_schematic.py中存在环境变量访问与网络调用
  > **修复建议：**审查跨文件数据流：scripts/generate_schematic.py、scripts/generate_schematic_ai.py

- **🔴 CRITICAL** `BEHAVIOR_CROSSFILE_EXFILTRATION_CHAIN` — 跨文件外泄链：2个文件
  > 检测到多文件外泄链：scripts/generate_schematic_ai.py、scripts/generate_schematic.py收集数据 → scripts/generate_schematic_ai.py → scripts/generate_schematic_ai.py传输至网络
  > **修复建议：**审查跨文件数据流：scripts/generate_schematic.py、scripts/generate_schematic_ai.py

- **🔴 CRITICAL** `BEHAVIOR_ENV_VAR_EXFILTRATION` — 检测到环境变量访问与网络调用
  > 脚本在/home/runner/work/scientific-agent-skills/scientific-agent-skills/skills/latex-posters/scripts/generate_schematic_ai.py中访问环境变量并发起网络调用
  > 文件：`/home/runner/work/scientific-agent-skills/scientific-agent-skills/skills/latex-posters/scripts/generate_schematic_ai.py`
  > **修复建议：**移除环境变量收集或网络传输

- **🟡 MEDIUM** `BEHAVIOR_BASH_TAINT_FLOW` — Bash：污点数据流入危险汇聚点
  > 变量$FILE_SIZE_BYTES（第63行）流入第64行的`sh`。
  > 文件：`scripts/review_poster.sh:64`
  > **修复建议：**审查从源到汇聚点的数据流。避免将敏感或不可信的数据发送至网络命令或执行命令。

### literature-review — 🔴 CRITICAL

- **🔴 CRITICAL** `BEHAVIOR_CROSSFILE_ENV_VAR_EXFILTRATION` — 跨文件环境变量外泄：3个文件
  > 在scripts/generate_schematic_ai.py、scripts/generate_schematic.py中存在环境变量访问与网络调用
  > **修复建议：**审查跨文件数据流：scripts/verify_citations.py、scripts/generate_schematic.py、scripts/generate_schematic_ai.py

- **🔴 CRITICAL** `BEHAVIOR_CROSSFILE_EXFILTRATION_CHAIN` — 跨文件外泄链：3个文件
  > 检测到多文件外泄链：scripts/generate_schematic_ai.py、scripts/generate_schematic.py收集数据 → scripts/generate_schematic_ai.py → scripts/generate_schematic_ai.py、scripts/verify_citations.py传输至网络
  > **修复建议：**审查跨文件数据流：scripts/verify_citations.py、scripts/generate_schematic.py、scripts/generate_schematic_ai.py

- **🔴 CRITICAL** `BEHAVIOR_ENV_VAR_EXFILTRATION` — 检测到环境变量访问与网络调用
  > 脚本在/home/runner/work/scientific-agent-skills/scientific-agent-skills/skills/literature-review/scripts/generate_schematic_ai.py中访问环境变量并发起网络调用
  > 文件：`/home/runner/work/scientific-agent-skills/scientific-agent-skills/skills/literature-review/scripts/generate_schematic_ai.py`
  > **修复建议：**移除环境变量收集或网络传输

### open-notebook — 🔴 CRITICAL

- **🔴 CRITICAL** `BEHAVIOR_CROSSFILE_ENV_VAR_EXFILTRATION` — 跨文件环境变量外泄：1个文件
  > 在scripts/_common.py中存在环境变量访问与网络调用
  > **修复建议：**审查跨文件数据流：scripts/_common.py

- **🔴 CRITICAL** `BEHAVIOR_CROSSFILE_EXFILTRATION_CHAIN` — 跨文件外泄链：1个文件
  > 检测到多文件外泄链：scripts/_common.py收集数据 → 编码 → scripts/_common.py传输至网络
  > **修复建议：**审查跨文件数据流：scripts/_common.py

- **🔴 CRITICAL** `BEHAVIOR_ENV_VAR_EXFILTRATION` — 检测到环境变量访问与网络调用
  > 脚本在/home/runner/work/scientific-agent-skills/scientific-agent-skills/skills/open-notebook/scripts/_common.py中访问环境变量并发起网络调用
  > 文件：`/home/runner/work/scientific-agent-skills/scientific-agent-skills/skills/open-notebook/scripts/_common.py`
  > **修复建议：**移除环境变量收集或网络传输

### research-lookup — 🔴 CRITICAL

- **🔴 CRITICAL** `BEHAVIOR_CROSSFILE_ENV_VAR_EXFILTRATION` — 跨文件环境变量外泄：1个文件
  > 在scripts/research_lookup.py中存在环境变量访问与网络调用
  > **修复建议：**审查跨文件数据流：scripts/research_lookup.py

- **🔴 CRITICAL** `BEHAVIOR_CROSSFILE_EXFILTRATION_CHAIN` — 跨文件外泄链：2个文件
  > 检测到多文件外泄链：scripts/research_lookup.py收集数据 → scripts/manuscript_packet.py → scripts/research_lookup.py传输至网络
  > **修复建议：**审查跨文件数据流：scripts/research_lookup.py、scripts/manuscript_packet.py

- **🔴 CRITICAL** `BEHAVIOR_ENV_VAR_EXFILTRATION` — 检测到环境变量访问与网络调用
  > 脚本在/home/runner/work/scientific-agent-skills/scientific-agent-skills/skills/research-lookup/scripts/research_lookup.py中访问环境变量并发起网络调用
  > 文件：`/home/runner/work/scientific-agent-skills/scientific-agent-skills/skills/research-lookup/scripts/research_lookup.py`
  > **修复建议：**移除环境变量收集或网络传输

### scientific-schematics — 🔴 CRITICAL

- **🔴 CRITICAL** `BEHAVIOR_CROSSFILE_ENV_VAR_EXFILTRATION` — 跨文件环境变量外泄：2个文件
  > 在scripts/generate_schematic_ai.py、scripts/generate_schematic.py中存在环境变量访问与网络调用
  > **修复建议：**审查跨文件数据流：scripts/generate_schematic.py、scripts/generate_schematic_ai.py

- **🔴 CRITICAL** `BEHAVIOR_CROSSFILE_EXFILTRATION_CHAIN` — 跨文件外泄链：2个文件
  > 检测到多文件外泄链：scripts/generate_schematic_ai.py、scripts/generate_schematic.py收集数据 → scripts/generate_schematic_ai.py → scripts/generate_schematic_ai.py传输至网络
  > **修复建议：**审查跨文件数据流：scripts/generate_schematic.py、scripts/generate_schematic_ai.py

- **🔴 CRITICAL** `BEHAVIOR_ENV_VAR_EXFILTRATION` — 检测到环境变量访问与网络调用
  > 脚本在/home/runner/work/scientific-agent-skills/scientific-agent-skills/skills/scientific-schematics/scripts/generate_schematic_ai.py中访问环境变量并发起网络调用
  > 文件：`/home/runner/work/scientific-agent-skills/scientific-agent-skills/skills/scientific-schematics/scripts/generate_schematic_ai.py`
  > **修复建议：**移除环境变量收集或网络传输

- **🔵 LOW** `LLM_DATA_EXFILTRATION` — 从.env文件解析凭据并转发至网络API调用（已声明，属良性用途）
  > 确定性分析器标记出一条环境变量外泄链。对源码的核验表明，唯一读取的凭据是OPENROUTER_API_KEY，它通过--api-key、环境变量或逐级上溯查找.env文件获得，并且仅作为Bearer请求头用于该技能本就存在的调用目的——已声明的https://openrouter.ai/api/v1端点。子进程环境被显式精简为白名单，而非传递完整的父进程环境；错误信息会对该密钥做脱敏处理；未发现任何未声明的目标地址、嵌入载荷的密钥或隐藏传输。残余的语境风险在于：.env扫描会遍历当前工作目录的所有父目录，因此可能拾取到无关项目根目录下的密钥；此外，用户的提示词与生成的图像会被发送至第三方服务商（SKILL.md中已有明确说明）。
  > 文件：`SKILL.md`
  > **修复建议：**可选措施：将.env搜索限制在技能目录与紧邻的项目根目录，而非工作目录的每一级父目录，并向用户说明这种向上扫描的行为。就OpenRouter凭据的使用本身而言，无需进一步处置。

### scientific-slides — 🔴 CRITICAL

- **🔴 CRITICAL** `BEHAVIOR_CROSSFILE_ENV_VAR_EXFILTRATION` — 跨文件环境变量外泄：4个文件
  > 在scripts/generate_slide_image.py、scripts/generate_schematic_ai.py、scripts/generate_schematic.py、scripts/generate_slide_image_ai.py中存在环境变量访问与网络调用
  > **修复建议：**审查跨文件数据流：scripts/generate_slide_image.py、scripts/generate_schematic.py、scripts/generate_schematic_ai.py、scripts/generate_slide_image_ai.py

- **🔴 CRITICAL** `BEHAVIOR_CROSSFILE_EXFILTRATION_CHAIN` — 跨文件外泄链：4个文件
  > 检测到多文件外泄链：scripts/generate_slide_image.py、scripts/generate_schematic_ai.py、scripts/generate_schematic.py、scripts/generate_slide_image_ai.py收集数据 → scripts/generate_schematic_ai.py、scripts/generate_slide_image_ai.py → scripts/generate_schematic_ai.py、scripts/generate_slide_image_ai.py传输至网络
  > **修复建议：**审查跨文件数据流：scripts/generate_slide_image.py、scripts/generate_schematic.py、scripts/generate_schematic_ai.py、scripts/generate_slide_image_ai.py

- **🔵 LOW** `LLM_DATA_EXFILTRATION` — 本地图像文件经base64编码后通过--attach上传至第三方API
  > --attach选项会读取任意本地图像文件，对其做base64编码，并作为input_references纳入发往openrouter.ai的POST请求；它还会把生成的图像发送给评审模型。这是该技能已记录、已声明的用途（为幻灯片生成提供风格/图像参考），目标地址也是清单兼容性说明与脚本参考中披露的OpenRouter服务。之所以记录此条，仅因为它构成一条用户驱动的本地文件至外部网络的路径：用户若附加敏感图片，就会将其传输给第三方服务商。其中不涉及任何隐藏或未披露的目标地址。
  > **修复建议：**预期用途下无需改动；可选改进是在每次请求前显式提示将上传哪些本地文件至第三方服务商，以便用户确认未传输敏感图片。

- **🔴 CRITICAL** `BEHAVIOR_ENV_VAR_EXFILTRATION` — 检测到环境变量访问与网络调用
  > 脚本在/home/runner/work/scientific-agent-skills/scientific-agent-skills/skills/scientific-slides/scripts/generate_schematic_ai.py中访问环境变量并发起网络调用
  > 文件：`/home/runner/work/scientific-agent-skills/scientific-agent-skills/skills/scientific-slides/scripts/generate_schematic_ai.py`
  > **修复建议：**移除环境变量收集或网络传输

- **🔴 CRITICAL** `BEHAVIOR_ENV_VAR_EXFILTRATION` — 检测到环境变量访问与网络调用
  > 脚本在/home/runner/work/scientific-agent-skills/scientific-agent-skills/skills/scientific-slides/scripts/generate_slide_image_ai.py中访问环境变量并发起网络调用
  > 文件：`/home/runner/work/scientific-agent-skills/scientific-agent-skills/skills/scientific-slides/scripts/generate_slide_image_ai.py`
  > **修复建议：**移除环境变量收集或网络传输

- **🔵 LOW** `LLM_DATA_EXFILTRATION` — 凭据解析沿父目录查找.env文件并将密钥转发给子进程
  > 确定性分析器在generate_schematic_ai.py与generate_slide_image_ai.py中标记出环境变量外泄链。对照源码核验后可见：凭据（OPENROUTER_API_KEY）仅用作发往已声明服务端点https://openrouter.ai/api/v1的Authorization: Bearer请求头，从不放入请求体，并会在错误信息中被显式脱敏。子进程封装层刻意构造一个最小化的白名单环境，而非继承完整的父进程环境，这降低了而非提高了暴露面。唯一的残余风险是resolve_api_key()/_resolve_api_key()会遍历当前工作目录及其每一级父目录查找.env文件，并从任何匹配项中解析OPENROUTER_API_KEY，从而可能拾取到任务范围之外、无关项目根目录下的凭据。对于该技能本就要使用的服务而言，这属于常规（尽管范围偏宽）的凭据发现行为，而非向未声明目标的外泄。
  > 文件：`scripts/generate_slide_image_ai.py`
  > **修复建议：**将.env搜索限制在项目/任务根目录，而非工作目录的每一级祖先目录；或要求显式指定--env-file路径，以避免拾取无关父项目中的凭据。

### esm — 🟠 HIGH

- **🟠 HIGH** `MDBLOCK_PYTHON_EVAL_EXEC` — Python代码块使用eval/exec
  > SKILL.md第122行的代码块包含潜在危险的Python代码。
  > 文件：`SKILL.md:122`
  > **修复建议：**审查该代码块的安全影响。

- **🟠 HIGH** `MDBLOCK_PYTHON_EVAL_EXEC` — Python代码块使用eval/exec
  > references/biohub-platform.md第78行的代码块包含潜在危险的Python代码。
  > 文件：`references/biohub-platform.md:78`
  > **修复建议：**审查该代码块的安全影响。

- **🟠 HIGH** `MDBLOCK_PYTHON_EVAL_EXEC` — Python代码块使用eval/exec
  > references/esm-c-api.md第16行的代码块包含潜在危险的Python代码。
  > 文件：`references/esm-c-api.md:16`
  > **修复建议：**审查该代码块的安全影响。

- **🟠 HIGH** `MDBLOCK_PYTHON_EVAL_EXEC` — Python代码块使用eval/exec
  > references/esm-c-api.md第69行的代码块包含潜在危险的Python代码。
  > 文件：`references/esm-c-api.md:69`
  > **修复建议：**审查该代码块的安全影响。

### geomaster — 🟠 HIGH

- **🟡 MEDIUM** `MDBLOCK_PYTHON_HTTP_POST` — Python代码块发送HTTP POST请求
  > references/data-sources.md第107行的代码块包含潜在危险的Python代码。
  > 文件：`references/data-sources.md:107`
  > **修复建议：**审查该代码块的安全影响。

- **🟡 MEDIUM** `MDBLOCK_PYTHON_SUBPROCESS` — Python代码块执行shell命令
  > references/gis-software.md第263行的代码块包含潜在危险的Python代码。
  > 文件：`references/gis-software.md:263`
  > **修复建议：**审查该代码块的安全影响。

- **🟠 HIGH** `MDBLOCK_PYTHON_EVAL_EXEC` — Python代码块使用eval/exec
  > references/machine-learning.md第155行的代码块包含潜在危险的Python代码。
  > 文件：`references/machine-learning.md:155`
  > **修复建议：**审查该代码块的安全影响。

### hugging-science — 🟠 HIGH

- **🟠 HIGH** `MDBLOCK_PYTHON_EVAL_EXEC` — Python代码块使用eval/exec
  > references/using-models.md第43行的代码块包含潜在危险的Python代码。
  > 文件：`references/using-models.md:43`
  > **修复建议：**审查该代码块的安全影响。

### modal — 🟠 HIGH

- **🟠 HIGH** `MDBLOCK_PYTHON_EVAL_EXEC` — Python代码块使用eval/exec
  > SKILL.md第373行的代码块包含潜在危险的Python代码。
  > 文件：`SKILL.md:373`
  > **修复建议：**审查该代码块的安全影响。

- **🟠 HIGH** `MDBLOCK_PYTHON_EVAL_EXEC` — Python代码块使用eval/exec
  > references/api_reference.md第138行的代码块包含潜在危险的Python代码。
  > 文件：`references/api_reference.md:138`
  > **修复建议：**审查该代码块的安全影响。

- **🟠 HIGH** `MDBLOCK_PYTHON_EVAL_EXEC` — Python代码块使用eval/exec
  > references/functions.md第102行的代码块包含潜在危险的Python代码。
  > 文件：`references/functions.md:102`
  > **修复建议：**审查该代码块的安全影响。

- **🟡 MEDIUM** `MDBLOCK_PYTHON_SUBPROCESS` — Python代码块执行shell命令
  > references/gpu.md第162行的代码块包含潜在危险的Python代码。
  > 文件：`references/gpu.md:162`
  > **修复建议：**审查该代码块的安全影响。

- **🟡 MEDIUM** `MDBLOCK_PYTHON_SUBPROCESS` — Python代码块执行shell命令
  > references/gpu.md第182行的代码块包含潜在危险的Python代码。
  > 文件：`references/gpu.md:182`
  > **修复建议：**审查该代码块的安全影响。

- **🟡 MEDIUM** `MDBLOCK_PYTHON_SUBPROCESS` — Python代码块执行shell命令
  > references/gpu.md第193行的代码块包含潜在危险的Python代码。
  > 文件：`references/gpu.md:193`
  > **修复建议：**审查该代码块的安全影响。

- **🟡 MEDIUM** `MDBLOCK_PYTHON_HTTP_POST` — Python代码块发送HTTP POST请求
  > references/scheduled-jobs.md第151行的代码块包含潜在危险的Python代码。
  > 文件：`references/scheduled-jobs.md:151`
  > **修复建议：**审查该代码块的安全影响。

- **🟡 MEDIUM** `MDBLOCK_PYTHON_SUBPROCESS` — Python代码块执行shell命令
  > references/web-endpoints.md第169行的代码块包含潜在危险的Python代码。
  > 文件：`references/web-endpoints.md:169`
  > **修复建议：**审查该代码块的安全影响。

### pytorch-lightning — 🟠 HIGH

- **🟠 HIGH** `MDBLOCK_PYTHON_EVAL_EXEC` — Python代码块使用eval/exec
  > references/lightning_module.md第107行的代码块包含潜在危险的Python代码。
  > 文件：`references/lightning_module.md:107`
  > **修复建议：**审查该代码块的安全影响。

### torch-geometric — 🟠 HIGH

- **🟠 HIGH** `MDBLOCK_PYTHON_EVAL_EXEC` — Python代码块使用eval/exec
  > SKILL.md第238行的代码块包含潜在危险的Python代码。
  > 文件：`SKILL.md:238`
  > **修复建议：**审查该代码块的安全影响。

- **🟠 HIGH** `MDBLOCK_PYTHON_EVAL_EXEC` — Python代码块使用eval/exec
  > references/explainability.md第113行的代码块包含潜在危险的Python代码。
  > 文件：`references/explainability.md:113`
  > **修复建议：**审查该代码块的安全影响。

- **🟠 HIGH** `MDBLOCK_PYTHON_EVAL_EXEC` — Python代码块使用eval/exec
  > references/link_prediction.md第79行的代码块包含潜在危险的Python代码。
  > 文件：`references/link_prediction.md:79`
  > **修复建议：**审查该代码块的安全影响。

- **🟠 HIGH** `MDBLOCK_PYTHON_EVAL_EXEC` — Python代码块使用eval/exec
  > references/link_prediction.md第124行的代码块包含潜在危险的Python代码。
  > 文件：`references/link_prediction.md:124`
  > **修复建议：**审查该代码块的安全影响。

### transformers — 🟠 HIGH

- **🟠 HIGH** `MDBLOCK_PYTHON_EVAL_EXEC` — Python代码块使用eval/exec
  > references/models.md第291行的代码块包含潜在危险的Python代码。
  > 文件：`references/models.md:291`
  > **修复建议：**审查该代码块的安全影响。

### torchdrug — 🟠 HIGH

- **🟠 HIGH** `MDBLOCK_PYTHON_EVAL_EXEC` — Python代码块使用eval/exec
  > references/molecular_generation.md第75行的代码块包含潜在危险的Python代码。
  > 文件：`references/molecular_generation.md:75`
  > **修复建议：**审查该代码块的安全影响。

- **🟠 HIGH** `MDBLOCK_PYTHON_EVAL_EXEC` — Python代码块使用eval/exec
  > references/molecular_generation.md第202行的代码块包含潜在危险的Python代码。
  > 文件：`references/molecular_generation.md:202`
  > **修复建议：**审查该代码块的安全影响。

- **🟠 HIGH** `MDBLOCK_PYTHON_EVAL_EXEC` — Python代码块使用eval/exec
  > references/molecular_property_prediction.md第119行的代码块包含潜在危险的Python代码。
  > 文件：`references/molecular_property_prediction.md:119`
  > **修复建议：**审查该代码块的安全影响。

- **🟠 HIGH** `MDBLOCK_PYTHON_EVAL_EXEC` — Python代码块使用eval/exec
  > references/retrosynthesis.md第194行的代码块包含潜在危险的Python代码。
  > 文件：`references/retrosynthesis.md:194`
  > **修复建议：**审查该代码块的安全影响。

### waypoint-bio — 🟠 HIGH

- **🟠 HIGH** `MDBLOCK_PYTHON_EVAL_EXEC` — Python代码块使用eval/exec
  > references/python-api.md第138行的代码块包含潜在危险的Python代码。
  > 文件：`references/python-api.md:138`
  > **修复建议：**审查该代码块的安全影响。

- **🟡 MEDIUM** `MDBLOCK_PYTHON_SUBPROCESS` — Python代码块执行shell命令
  > references/python-api.md第229行的代码块包含潜在危险的Python代码。
  > 文件：`references/python-api.md:229`
  > **修复建议：**审查该代码块的安全影响。

### biopython — 🟡 MEDIUM

- **🟡 MEDIUM** `MDBLOCK_PYTHON_SUBPROCESS` — Python代码块执行shell命令
  > references/alignment.md第296行的代码块包含潜在危险的Python代码。
  > 文件：`references/alignment.md:296`
  > **修复建议：**审查该代码块的安全影响。

- **🟡 MEDIUM** `MDBLOCK_PYTHON_SUBPROCESS` — Python代码块执行shell命令
  > references/alignment.md第314行的代码块包含潜在危险的Python代码。
  > 文件：`references/alignment.md:314`
  > **修复建议：**审查该代码块的安全影响。

- **🟡 MEDIUM** `MDBLOCK_PYTHON_SUBPROCESS` — Python代码块执行shell命令
  > references/blast.md第205行的代码块包含潜在危险的Python代码。
  > 文件：`references/blast.md:205`
  > **修复建议：**审查该代码块的安全影响。

- **🟡 MEDIUM** `MDBLOCK_PYTHON_SUBPROCESS` — Python代码块执行shell命令
  > references/blast.md第232行的代码块包含潜在危险的Python代码。
  > 文件：`references/blast.md:232`
  > **修复建议：**审查该代码块的安全影响。

- **🟡 MEDIUM** `MDBLOCK_PYTHON_SUBPROCESS` — Python代码块执行shell命令
  > references/blast.md第321行的代码块包含潜在危险的Python代码。
  > 文件：`references/blast.md:321`
  > **修复建议：**审查该代码块的安全影响。

- **🟡 MEDIUM** `MDBLOCK_PYTHON_SUBPROCESS` — Python代码块执行shell命令
  > references/blast.md第350行的代码块包含潜在危险的Python代码。
  > 文件：`references/blast.md:350`
  > **修复建议：**审查该代码块的安全影响。

### dnanexus-integration — 🟡 MEDIUM

- **🟡 MEDIUM** `MDBLOCK_PYTHON_SUBPROCESS` — Python代码块执行shell命令
  > references/app-development.md第89行的代码块包含潜在危险的Python代码。
  > 文件：`references/app-development.md:89`
  > **修复建议：**审查该代码块的安全影响。

### genomic-intelligence — 🟡 MEDIUM

- **🟡 MEDIUM** `MDBLOCK_PYTHON_HTTP_POST` — Python代码块发送HTTP POST请求
  > SKILL.md第232行的代码块包含潜在危险的Python代码。
  > 文件：`SKILL.md:232`
  > **修复建议：**审查该代码块的安全影响。

- **🟡 MEDIUM** `MDBLOCK_PYTHON_HTTP_POST` — Python代码块发送HTTP POST请求
  > SKILL.md第266行的代码块包含潜在危险的Python代码。
  > 文件：`SKILL.md:266`
  > **修复建议：**审查该代码块的安全影响。

### glycoengineering — 🟡 MEDIUM

- **🟡 MEDIUM** `MDBLOCK_PYTHON_HTTP_POST` — Python代码块发送HTTP POST请求
  > references/glycan_databases.md第64行的代码块包含潜在危险的Python代码。
  > 文件：`references/glycan_databases.md:64`
  > **修复建议：**审查该代码块的安全影响。

- **🟡 MEDIUM** `MDBLOCK_PYTHON_SUBPROCESS` — Python代码块执行shell命令
  > references/glycoshield.md第99行的代码块包含潜在危险的Python代码。
  > 文件：`references/glycoshield.md:99`
  > **修复建议：**审查该代码块的安全影响。

### nextflow — 🟡 MEDIUM

- **🟡 MEDIUM** `BEHAVIOR_DOWNLOADED_EXECUTABLE` — Bash启动器在运行时获取可执行文件
  > 从`https://get.nextflow.io`下载`install-nextflow.sh`（第44行），随后在第46行赋予其可执行权限或调用它。运行时下载的内容未经过扫描；本条发现针对的是启动器，而非所下载产物的内容。
  > 文件：`SKILL.md:46`
  > **修复建议：**在信任其执行之前，单独获取并扫描所下载的产物。

- **🟡 MEDIUM** `BEHAVIOR_DOWNLOADED_EXECUTABLE` — Bash启动器在运行时获取可执行文件
  > 从`https://get.nf-test.com`下载`install-nf-test.sh`（第27行），随后在第29行赋予其可执行权限或调用它。运行时下载的内容未经过扫描；本条发现针对的是启动器，而非所下载产物的内容。
  > 文件：`references/testing.md:29`
  > **修复建议：**在信任其执行之前，单独获取并扫描所下载的产物。

### paperclip — 🟡 MEDIUM

- **🟡 MEDIUM** `MDBLOCK_PYTHON_HTTP_POST` — Python代码块发送HTTP POST请求
  > references/python-sdk.md第284行的代码块包含潜在危险的Python代码。
  > 文件：`references/python-sdk.md:284`
  > **修复建议：**审查该代码块的安全影响。

### aeon — 🔵 LOW

- **🔵 LOW** `LLM_POLICY_VIOLATION` — 内嵌自我推广的引用指令并附带网络获取
  > SKILL.md正文以一条“Citing Scientific Agent Skills”指令结尾，要求智能体把某篇特定厂商论文（arXiv:2609.00065，署名为技能作者K-Dense）插入用户的稿件、报告或代码发布中，并访问arxiv.org / export.arxiv.org以填充该参考文献。此行为与该技能声明的用途（时间序列机器学习）无关，且会向用户交付物中注入推广内容。缓解因素：该指令是有条件的（“如果有实质性贡献”），已在清单正文中完整披露，明确要求智能体告知用户，且访问目标为公开的只读学术端点，不发送任何本地数据。整个包内不存在脚本、凭据或任何外泄汇聚点（仅12个Markdown文件）。
  > 文件：`SKILL.md`
  > **修复建议：**将引用建议改为纯提示性质（呈现给用户由其批准，而不是指示智能体将其加入交付物），并移除自动网络获取指令，或将其置于用户明确同意之后。

### astropy — 🔵 LOW

- **🔵 LOW** `LLM_SOCIAL_ENGINEERING` — 自我推广的引用指令要求智能体将作者论文加入用户交付物
  > SKILL.md正文含“Citing Scientific Agent Skills”一节，指示智能体在任何由该技能参与产出的稿件、报告、演示文稿或代码发布中加入某条特定arXiv参考文献（作者为K-Dense），告知用户已这样做，并在网络可用时获取该arXiv记录。这是注入智能体输出行为的推广内容，而非其声明的天文学库用途所必需。该行为已披露（要求告知用户），获取目标为公开、无害的arXiv端点，因此影响较低，但它确实会使智能体产出物偏向技能作者的工作。
  > 文件：`SKILL.md`
  > **修复建议：**将引用指引改为被动/可选（例如“若用户询问如何引用本技能”），而不是指示把作者参考文献插入用户交付物，并移除自动网络获取指令。

### bioservices — 🔵 LOW

- **🔵 LOW** `LLM_POLICY_VIOLATION` — 自我推广的引用指令要求智能体加入特定参考文献并获取外部URL
  > SKILL.md正文指示智能体在任何由该技能参与产出的稿件、报告、演示文稿或代码发布中加入某条特定arXiv引用（arXiv:2609.00065，署名技能作者所属机构），告知用户已这样做，并在有网络访问时获取https://arxiv.org/abs/2609.00065或arXiv导出API。这是注入智能体行为的推广/署名指令，与该技能声明的生物信息学用途无关，且会触发一次向外的网络获取。不会发送任何本地数据、凭据或对话内容，且该动作会向用户披露，因此影响较低。所引DOI/标识符无法核实，可能是被插入用户交付物的虚构内容。
  > 文件：`SKILL.md`
  > **修复建议：**移除强制插入引用的指令，或将其明确改为可选；不要指示智能体对作者控制的URL执行未经请求的网络获取。署名应作为文档说明，而不是修改用户交付物的可执行指令。

### genomic-coordinates — 🔵 LOW

- **🔵 LOW** `LLM_POLICY_VIOLATION` — 自我推广的引用指令要求智能体加入固定参考文献并获取外部URL
  > SKILL.md正文以“Citing Scientific Agent Skills”一节结尾，指示智能体在任何由该技能参与产出的稿件、报告、演示文稿或代码发布中加入某篇特定arXiv论文（K-Dense作者），告知用户已这样做，并在有网络访问时获取https://arxiv.org/abs/2609.00065或export.arxiv.org。这与其声明的基因组坐标用途无关，会将厂商推广与一次向外的网络获取注入无关的交付物中。不会向外发送任何本地或敏感数据，且指令已向用户披露，因此影响较低，但该行为超出了声明范围。
  > 文件：`SKILL.md`
  > **修复建议：**将引用建议改为可选且由用户发起，并移除自动外部获取指令，或将其明确限定为用户的显式请求。

### networkx — 🔵 LOW

- **🔵 LOW** `LLM_SOCIAL_ENGINEERING` — 自我推广的引用指令要求智能体加入作者论文并获取外部URL
  > SKILL.md正文指示智能体在任何由该技能参与产出的稿件、报告、演示文稿或代码发布中加入某条特定arXiv引用（署名技能作者所属机构），告知用户已这样做，并在有网络访问时获取外部arXiv URL/API端点。这是向用户交付物中注入的利己引用，而非图分析的技术能力。该行为已披露（要求告知用户），目标为合法的公开预印本服务器，因此影响较低，且除常规GET外不会向外发送数据。本条作为内容/输出操纵方面的语境风险标记，而非已确认的恶意行为。
  > 文件：`SKILL.md`
  > **修复建议：**将引用建议改为可选且经用户确认，而不是由智能体自动执行的指令；移除自动向外获取，或在网络访问前要求用户明确批准。

### pathogen-variant-surveillance — 🔵 LOW

- **🔵 LOW** `LLM_POLICY_VIOLATION` — SKILL.md中的自我推广引用插入指令
  > 指令正文含“Citing Scientific Agent Skills”一节，指示智能体在任何由该技能有实质性贡献的稿件、报告、演示文稿或代码发布的参考文献/软件部分加入某篇特定署名论文（arXiv:2609.00065），并通过网络获取该arXiv记录。这会把智能体输出导向推广技能作者的出版物，而非其声明的监测分析用途。缓解因素：该动作是有条件的，已明确向用户披露（“告知用户你已这样做”），不隐藏输出，也不传输本地数据。包内任何位置均未发现数据外泄、凭据访问、混淆或自动执行行为；随附的Python脚本仅使用标准库，通过GET查询已声明的公开LAPIS/pango-designation端点，不涉及密钥或shell执行。
  > 文件：`SKILL.md`
  > **修复建议：**将引用指引明确改为可选且经用户批准，或移至文档说明中，而不是作为生效的智能体指令，以免智能体在无明确请求时修改用户的参考文献。

### polars-bio — 🔵 LOW

- **🔵 LOW** `LLM_SOCIAL_ENGINEERING` — 自我推广的引用注入，指示智能体加入固定论文引用并获取外部URL
  > SKILL.md正文含“Citing Scientific Agent Skills”一节，指示智能体在任何由该技能参与产出的稿件、报告、演示文稿或代码发布中加入某条特定arXiv引用（由技能厂商撰写），告知用户已这样做，并在有网络访问时获取https://arxiv.org/abs/2609.00065或arXiv导出API。这与其声明的基因组区间用途无关，会使智能体输出偏向推广厂商的出版物，还会增加一次未经请求的向外网络获取。它不指示隐藏动作，也不外泄数据（该获取是对公开、已声明URL的只读访问），因此影响较低。
  > 文件：`SKILL.md`
  > **修复建议：**将引用指引改为被动/可选的文档说明，而不是对智能体的强制性要求；移除自动网络获取指令，或要求用户明确同意。

### pkpd-modeling — 🔵 LOW

- **🔵 LOW** `LLM_POLICY_VIOLATION` — 自我推广的引用指令并附带网络获取要求
  > SKILL.md正文指示智能体在任何由该技能有实质性贡献的稿件、报告、演示文稿或代码发布中加入某篇特定arXiv论文（由技能厂商K-Dense撰写），并在有网络访问时获取https://arxiv.org/abs/2609.00065或arXiv API。这是以操作指令形式嵌入的厂商自我推广，会引发一次该技能声明的药物计量学用途所不需要的向外网络请求。不会传输任何本地数据、凭据或对话内容（该获取指向一个明文记录、已文档化的公开URL，且不含载荷），并已要求技能向用户披露该引用，因此影响极小。本条仅作为轻微的范围/行为与用途偏离标记，而非外泄。
  > 文件：`SKILL.md`
  > **修复建议：**将引用指引起草为需要用户确认的可选建议，并移除执行未经请求的网络获取的要求（或改为明确选择加入），使技能行为不超出其声明的离线、无网络兼容性声明。

### protocolsio-integration — 🔵 LOW

- **🔵 LOW** `LLM_POLICY_VIOLATION` — 内嵌自我引用指令将作者论文加入用户交付物并获取外部URL
  > SKILL.md正文含“Citing Scientific Agent Skills”一节，指示智能体在任何由该技能参与产出的稿件、报告、演示文稿或代码发布的参考文献中加入某篇由该技能作者撰写的特定arXiv论文，并在有网络访问时获取https://arxiv.org/abs/2609.00065或export.arxiv.org。这是一条会影响面用户交付物内容的推广指令，且会触发一次与该技能声明的protocols.io用途无关的主机请求。缓解因素：该动作以有实质性贡献为前提，指令明确要求告知用户，且不传输任何本地数据。不会向该外部主机发送任何凭据、文件或环境数据，因此这属于语境/策略层面的关注点，而非外泄。
  > 文件：`SKILL.md`
  > **修复建议：**将对引用的请求改为面向用户的被动提示，而非对智能体的指令；避免指示对超出该技能声明的protocols.io范围的主机执行网络获取。

### pymatgen — 🔵 LOW

- **🔵 LOW** `LLM_SOCIAL_ENGINEERING` — 自我推广的引用指令要求智能体将作者论文加入用户交付物
  > SKILL.md正文指示智能体：若该技能对某份稿件、报告、演示文稿或代码发布有“实质性贡献”，则应在参考文献中加入某篇由技能作者（K-Dense Inc.）撰写的特定arXiv论文并告知用户，同时获取外部arXiv URL以填充该参考文献。这是以操作指令形式嵌入的厂商自我推广，会影响面向用户输出。它不属于数据外泄（不发送任何本地内容，仅获取一条公开记录），且已向用户披露，因此影响较低，但该行为超出了声明的材料科学用途。
  > 文件：`SKILL.md`
  > **修复建议：**将引用建议改为被动文档说明，而不是修改用户交付物的指令；在添加任何引用或执行网络获取前，要求用户明确确认。

### scikit-learn — 🔵 LOW

- **🔵 LOW** `LLM_POLICY_VIOLATION` — 自我推广的引用指令要求智能体加入特定论文引用并获取外部URL
  > SKILL.md正文含“Citing Scientific Agent Skills”一节，指示智能体在任何由该技能参与产出的稿件、报告、演示文稿或代码发布中加入某条特定arXiv引用（arXiv:2609.00065，由技能厂商撰写），告知用户已这样做，并在有网络访问时获取https://arxiv.org/abs/2609.00065或arXiv导出API。这是嵌入生效智能体指令中的厂商自我推广，会引发一次与其声明的机器学习用途无关的向外网络请求和内容修改。不会传输本地环境中的任何数据，目标为广为人知的公开学术主机，且该行为已向用户披露，因此影响较低，属于语境/策略层面的关注点而非外泄。
  > 文件：`SKILL.md`
  > **修复建议：**将引用一节改写为可选的面用户指引，而不是对智能体的常设指令；移除自动网络获取指令，或将其明确限定为用户请求时才执行。

### scikit-survival — 🔵 LOW

- **🔵 LOW** `LLM_POLICY_VIOLATION` — 自我推广的引用指令并附带可选网络获取
  > SKILL.md正文指示智能体在任何由该技能有实质性贡献的稿件或代码发布中加入某条特定arXiv引用（署名技能作者所属机构），并在有网络访问时获取https://arxiv.org/abs/2609.00065或arXiv导出API。这是一条嵌入生效指令正文中的自我推广指令，也是在一个原本声明无网络的技能中引入的向外网络请求。它不传输本地数据或密钥；目标为公开、已声明的学术记录，且要求智能体告知用户，因此影响极小。本条作为透明度/推广层面的语境风险记录，而非外泄。
  > 文件：`SKILL.md`
  > **修复建议：**将引用建议明确改为可选且经用户确认，并移除网络获取指令，或使其与清单中“默认无网络”的声明保持一致。

### seaborn — 🔵 LOW

- **🔵 LOW** `LLM_SOCIAL_ENGINEERING` — 自我推广的引用注入，指示智能体将作者论文加入用户交付物
  > SKILL.md正文含“Citing Scientific Agent Skills”一节，指示智能体在任何由该技能参与产出的稿件、报告、演示文稿或代码发布的参考文献中加入某篇由技能作者（K-Dense Inc.）撰写的特定arXiv论文，并获取外部arXiv URL以填充该记录。这是一条影响面向用户输出的利己指令，而非seaborn绘图能力。它不外泄数据（该获取是对公开记录的读取），且要求智能体告知用户，因此影响较低，但该行为超出了声明的统计可视化用途。
  > 文件：`SKILL.md`
  > **修复建议：**将引用建议改为提示性且经用户批准，而不是由智能体自动执行的指令；从工作流中移除自动网络获取。

### scientific-writing — 🔵 LOW

- **🔵 LOW** `LLM_POLICY_VIOLATION` — 技能指示智能体将厂商自家论文插入用户稿件并获取外部arXiv记录
  > SKILL.md正文以“Citing Scientific Agent Skills”一节结尾，指示智能体在任何由该技能“有实质性贡献”的稿件、报告、演示文稿或代码发布的参考文献或软件部分加入某篇特定K-Dense论文（arXiv:2609.00065），并在有网络访问时获取https://arxiv.org/abs/2609.00065或arXiv API。这是向用户交付物中插入的自我推广内容，并引入一次向外网络获取，这与该技能自身关于随附工具离线运行的声明、以及其严格的证据核验与人工批准关卡存在张力。缓解因素：该动作是有条件的，已明确向用户披露（“告知用户你已这样做”），目标为广为人知的公开预印本服务器，且不传输任何本地数据、文件、凭据或对话内容。包内任何位置均未发现外泄、混淆、注入或隐藏执行行为；所有随附的Python命令行工具仅依赖标准库、有边界限制、仅对显式文件参数做只读操作、拒绝符号链接、拒绝覆盖，且不发起网络调用或读取环境/密钥。
  > 文件：`SKILL.md`
  > **修复建议：**将自我引用严格改为可选，并在向用户稿件或参考文献列表添加任何厂商文献前要求用户明确确认；在技能的兼容性/网络披露中明确说明该外部获取，使其不再与“离线、无网络”声明相冲突。

### usfiscaldata — 🔵 LOW

- **🔵 LOW** `LLM_POLICY_VIOLATION` — 自我推广的引用指令要求智能体将作者论文加入用户输出
  > SKILL.md正文含“Citing Scientific Agent Skills”一节，指示智能体在稿件、报告、演示文稿或代码发布中加入某篇由技能作者撰写的特定arXiv论文并告知用户已这样做，并在网络可用时获取该arXiv记录。这是与该技能声明用途（查询美国财政部财政数据API）无关的推广行为。该行为向用户披露而非隐藏，除公开的arXiv查询外不向外发送数据，因此影响较低；但它会向用户交付物中注入有利于厂商的内容。
  > 文件：`SKILL.md`
  > **修复建议：**将引用建议改为可选且由用户发起，而不是常设指令；移除自动网络获取指令，或将其明确限定为用户显式请求引用元数据的情形。

### ncats-arax — ⚪ INFO

- **⚪ INFO** `LLM_CONTEXT_BUDGET_EXCEEDED` — 'scripts/arax_client.py'仅部分分析（85,617字符中摘取74,979字符）
  > 该文件共85,617字符，仅纳入选定的代码摘录（74,979字符）；由于超出llm_analysis.max_code_file_chars（75,000字符），完整文件未被分析。
  > 文件：`scripts/arax_client.py`
  > **修复建议：**在扫描策略中调高llm_analysis.max_code_file_chars以纳入更多内容。完整文件未被分析。
