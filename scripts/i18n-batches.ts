/**
 * 生成汉化批次清单。
 * 用法：node --experimental-strip-types scripts/i18n-batches.ts <group> [batchSize]
 *   group: references | skills | guides | all
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const outDir = path.join(root, "i18n-batches");

const GROUP_DIRS: Record<string, { dir: string; test: (f: string) => boolean }> = {
  references: {
    dir: "skills",
    test: (f) => /^skills\/[^/]+\/references\/.*\.md$/.test(f),
  },
  skills: {
    dir: "skills",
    test: (f) => /^skills\/[^/]+\/SKILL\.md$/.test(f),
  },
  guides: {
    dir: "docs/skill-guides",
    test: (f) => /^docs\/skill-guides\/[^/]+\.md$/.test(f),
  },
};

function walk(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith(".md") && !e.name.endsWith(".zh.md")) out.push(path.relative(root, p));
  }
  return out;
}

const group = process.argv[2] ?? "references";
const size = Number(process.argv[3] ?? 15);
const groups = group === "all" ? Object.keys(GROUP_DIRS) : [group];

fs.mkdirSync(outDir, { recursive: true });

for (const g of groups) {
  const def = GROUP_DIRS[g];
  if (!def) {
    console.error(`未知分组：${g}，可选 ${Object.keys(GROUP_DIRS).join(" / ")}`);
    process.exit(1);
  }
  const files = walk(def.dir).filter(def.test);
  const todo = files.filter((f) => !fs.existsSync(f.replace(/\.md$/, ".zh.md")));
  const batches: string[][] = [];
  for (let i = 0; i < todo.length; i += size) batches.push(todo.slice(i, i + size));
  batches.forEach((b, i) => {
    const name = `${g}-${String(i + 1).padStart(2, "0")}.txt`;
    fs.writeFileSync(path.join(outDir, name), b.join("\n") + "\n", "utf8");
  });
  console.log(
    `${g}: 待译 ${todo.length} 个，已生成 ${batches.length} 批（每批 ${size} 个）→ ${outDir}`,
  );
}
