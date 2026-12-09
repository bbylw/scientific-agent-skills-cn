/**
 * 汉化覆盖率统计。
 * 用法：node --experimental-strip-types scripts/i18n-status.ts [--json]
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

interface Group {
  name: string;
  pattern: RegExp;
  dirs: string[];
  recursive?: boolean;
}

const GROUPS: Group[] = [
  { name: "技能目录 docs/skills.md", pattern: /^docs\/skills\.md$/, dirs: ["docs"] },
  { name: "工作流示例 docs/examples.md", pattern: /^docs\/examples\.md$/, dirs: ["docs"] },
  {
    name: "安全报告 docs/security-report.md",
    pattern: /^docs\/security-report\.md$/,
    dirs: ["docs"],
  },
  {
    name: "技能导览 docs/skill-guides",
    pattern: /^docs\/skill-guides\/[^/]+\.md$/,
    dirs: ["docs/skill-guides"],
  },
  { name: "技能文档 SKILL.md", pattern: /^skills\/[^/]+\/SKILL\.md$/, dirs: ["skills"] },
  {
    name: "参考资料 references",
    pattern: /^skills\/[^/]+\/references\/.*\.md$/,
    dirs: ["skills"],
    recursive: true,
  },
];

function walk(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith(".md") && !e.name.endsWith(".zh.md")) out.push(path.relative(root, p));
  }
  return out;
}

interface Row {
  name: string;
  total: number;
  done: number;
  bytes: number;
  doneBytes: number;
  percent: number;
}

const rows: Row[] = [];
let allTotal = 0;
let allDone = 0;

for (const g of GROUPS) {
  const files: string[] = [];
  for (const d of g.dirs) walk(d, files);
  const hit = files.filter((f) => g.pattern.test(f));
  let done = 0;
  let bytes = 0;
  let doneBytes = 0;
  for (const f of hit) {
    const size = fs.statSync(f).size;
    bytes += size;
    if (fs.existsSync(f.replace(/\.md$/, ".zh.md"))) {
      done += 1;
      doneBytes += size;
    }
  }
  const percent = hit.length ? (done / hit.length) * 100 : 100;
  rows.push({ name: g.name, total: hit.length, done, bytes, doneBytes, percent });
  allTotal += hit.length;
  allDone += done;
}

if (process.argv.includes("--json")) {
  const out = {
    generatedAt: new Date().toISOString(),
    overall: {
      total: allTotal,
      done: allDone,
      percent: allTotal ? +((allDone / allTotal) * 100).toFixed(1) : 100,
    },
    groups: rows,
  };
  fs.writeFileSync(
    path.join(root, "docs", "translation-progress.json"),
    JSON.stringify(out, null, 2) + "\n",
    "utf8",
  );
  console.log("已写入 docs/translation-progress.json");
} else {
  const pad = (s: string, n: number) => {
    const w = [...s].reduce((a, c) => a + (c.charCodeAt(0) > 127 ? 2 : 1), 0);
    return s + " ".repeat(Math.max(1, n - w));
  };
  console.log("");
  console.log(pad("模块", 34) + pad("已译/总数", 14) + pad("覆盖率", 10) + "体积");
  console.log("-".repeat(76));
  for (const r of rows) {
    console.log(
      pad(r.name, 34) +
        pad(`${r.done}/${r.total}`, 14) +
        pad(`${r.percent.toFixed(1)}%`, 10) +
        `${(r.bytes / 1024 / 1024).toFixed(2)} MB`,
    );
  }
  console.log("-".repeat(76));
  console.log(`总体：${allDone}/${allTotal} 个文件，${((allDone / allTotal) * 100).toFixed(1)}%`);
  console.log("");
}
