# tests/

汉化版仓库不含上游的逐技能测试套件（`tests/<skill-name>/`、`tests/_meta` 等未同步）。
结构校验改为 `scripts/validate_repo.py`（纯标准库，CI 的 validate 工作流会运行）：
版本同步、目录/catalog/marketplace 一致性、frontmatter、Python 语法、密钥模式。

如需为单个技能新增测试，请参考上游仓库的 `tests/<name>/` 约定，放在本目录下同名子目录，
不要放进 `skills/<name>/`（技能目录只放智能体加载的内容）。
