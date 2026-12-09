"""Repository structural validation (stdlib only).

Checks that `skills-ref validate` does not cover:
- version sync: pyproject.toml == plugin.json == package.json == .claude-plugin/marketplace.json
- catalog (docs/skills.md) == skill directories == marketplace entries
- every skill has docs/skill-guides/<name>.md and public/images/<name>.webp
- SKILL.md frontmatter: name == directory, metadata.version present and quoted,
  only the six spec fields, <= 500 lines
- every skills/**/*.py compiles; no __pycache__ or test_*.py under skills/
- no obvious secret patterns

Run: uv run python scripts/validate_repo.py   (or: python3 scripts/validate_repo.py)
Exit code 1 if any check fails.
"""

from __future__ import annotations

import json
import py_compile
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ALLOWED_FIELDS = {"name", "description", "license", "compatibility", "allowed-tools", "metadata"}
SECRET_RE = re.compile(r"(sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY)")
# allowlisted false positives: redaction tooling that pattern-matches secrets by design
SECRET_ALLOWLIST = {"skills/autoskill/scripts/redact.py"}

failures: list[str] = []


def fail(msg: str) -> None:
    failures.append(msg)
    print(f"[FAIL] {msg}")


def ok(msg: str) -> None:
    print(f"[OK] {msg}")


def check_versions() -> None:
    pyproject = (ROOT / "pyproject.toml").read_text(encoding="utf-8")
    m = re.search(r'^version\s*=\s*"([^"]+)"', pyproject, re.M)
    versions = {"pyproject.toml": m.group(1) if m else None}
    versions["plugin.json"] = json.loads((ROOT / "plugin.json").read_text(encoding="utf-8"))["version"]
    versions["package.json"] = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))["version"]
    versions["marketplace.json"] = json.loads(
        (ROOT / ".claude-plugin" / "marketplace.json").read_text(encoding="utf-8")
    )["metadata"]["version"]
    uniq = set(versions.values())
    if len(uniq) == 1 and None not in uniq:
        ok(f"versions in sync ({uniq.pop()})")
    else:
        fail(f"version mismatch: {versions}")


def skill_dirs() -> list[str]:
    return sorted(d.name for d in (ROOT / "skills").iterdir() if d.is_dir())


def check_catalog(dirs: list[str]) -> None:
    text = (ROOT / "docs" / "skills.md").read_text(encoding="utf-8")
    slugs = sorted(set(re.findall(r"\.\./skills/([^/]+)/SKILL\.md", text)))
    if slugs == dirs:
        ok(f"catalog matches {len(dirs)} skill dirs")
    else:
        fail(f"catalog/dir mismatch: only-catalog={sorted(set(slugs) - set(dirs))} only-dirs={sorted(set(dirs) - set(slugs))}")
    market = json.loads((ROOT / ".claude-plugin" / "marketplace.json").read_text(encoding="utf-8"))
    listed = sorted(s.rsplit("/", 1)[-1] for s in market["plugins"][0]["skills"])
    if listed == dirs:
        ok("marketplace entries match skill dirs")
    else:
        fail(f"marketplace mismatch: only={'x'} listed={len(listed)} dirs={len(dirs)} diff={sorted(set(dirs) ^ set(listed))[:10]}")


def check_guides_images(dirs: list[str]) -> None:
    guides = ROOT / "docs" / "skill-guides"
    missing_g = [d for d in dirs if not (guides / f"{d}.md").exists()]
    extra_g = sorted(f.stem for f in guides.glob("*.md") if not f.name.endswith(".zh.md") and f.stem not in dirs and f.stem != "README")
    images = ROOT / "public" / "images"
    missing_i = [d for d in dirs if not (images / f"{d}.webp").exists()]
    extra_i = sorted(f.name[:-5] for f in images.glob("*.webp") if not f.name.endswith("-800.webp") and f.name != "favicon.svg" and f.stem.rsplit("-", 1)[-1] != "800" and f.name[:-5] not in dirs)
    if not missing_g and not extra_g:
        ok(f"guides cover all {len(dirs)} skills")
    else:
        fail(f"guides: missing={missing_g[:10]} extra={extra_g[:10]}")
    if not missing_i and not extra_i:
        ok(f"images cover all {len(dirs)} skills")
    else:
        fail(f"images: missing={missing_i[:10]} extra={extra_i[:10]}")


def check_frontmatter(dirs: list[str]) -> None:
    bad = 0
    for d in dirs:
        f = ROOT / "skills" / d / "SKILL.md"
        lines = f.read_text(encoding="utf-8").splitlines()
        if len(lines) > 500:
            fail(f"{d}: SKILL.md has {len(lines)} lines (>500)")
            bad += 1
        if not lines or lines[0].strip() != "---":
            fail(f"{d}: missing frontmatter")
            continue
        end = next((i for i in range(1, len(lines)) if lines[i].strip() == "---"), None)
        if end is None:
            fail(f"{d}: unterminated frontmatter")
            continue
        fm = lines[1:end]
        fields = [ln.split(":", 1)[0].strip() for ln in fm if ln and not ln[0].isspace() and ":" in ln]
        if not set(fields) <= ALLOWED_FIELDS:
            fail(f"{d}: disallowed top-level fields {sorted(set(fields) - ALLOWED_FIELDS)}")
            bad += 1
        name_m = re.search(r"^name:\s*(.+)$", "\n".join(fm), re.M)
        if not name_m or name_m.group(1).strip().strip("'\"") != d:
            fail(f"{d}: frontmatter name != directory ({name_m.group(1) if name_m else None})")
            bad += 1
        ver_m = re.search(r"^\s+version:\s*(.+)$", "\n".join(fm), re.M)
        if not ver_m:
            fail(f"{d}: metadata.version missing")
            bad += 1
        elif not ver_m.group(1).strip().startswith(('"', "'")):
            fail(f"{d}: metadata.version not quoted: {ver_m.group(1)}")
            bad += 1
    if bad == 0:
        ok(f"frontmatter OK for {len(dirs)} skills")


def check_python(dirs: list[str]) -> None:
    bad = 0
    n = 0
    for d in dirs:
        for py in (ROOT / "skills" / d).rglob("*.py"):
            n += 1
            try:
                py_compile.compile(str(py), doraise=True, quiet=1)
            except Exception as e:  # noqa: BLE001 - report, don't crash the whole check
                fail(f"{py.relative_to(ROOT)}: {e}")
                bad += 1
            if "__pycache__" in py.parts:
                fail(f"{py.relative_to(ROOT)}: __pycache__ under skills/")
                bad += 1
            if py.name.startswith("test_"):
                fail(f"{py.relative_to(ROOT)}: test file under skills/ (tests belong in tests/)")
                bad += 1
    if bad == 0:
        ok(f"python syntax OK ({n} files)")


def check_secrets(dirs: list[str]) -> None:
    bad = 0
    for d in dirs:
        for f in (ROOT / "skills" / d).rglob("*"):
            if not f.is_file() or f.suffix not in {".md", ".py", ".toml", ".json", ".txt", ".sh"}:
                continue
            rel = str(f.relative_to(ROOT)).replace("\\", "/")
            if rel in SECRET_ALLOWLIST:
                continue
            if SECRET_RE.search(f.read_text(encoding="utf-8", errors="ignore")):
                fail(f"{rel}: possible secret pattern")
                bad += 1
    if bad == 0:
        ok("no secret patterns (allowlist: autoskill redact.py)")


def main() -> int:
    dirs = skill_dirs()
    print(f"Validating {len(dirs)} skills in {ROOT}")
    check_versions()
    check_catalog(dirs)
    check_guides_images(dirs)
    check_frontmatter(dirs)
    check_python(dirs)
    check_secrets(dirs)
    if failures:
        print(f"\n{len(failures)} failure(s)")
        return 1
    print("\nAll structural checks passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
