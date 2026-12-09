"""Repo-level pytest guard.

There is intentionally no per-skill test suite in this Chinese fork:
upstream's tests/ tree was not synced (see CONTRIBUTING.md).
The structural checks live in scripts/validate_repo.py and run in CI
(.github/workflows/validate.yml). This conftest only documents that
split so contributors do not add suites inside skills/.
"""
