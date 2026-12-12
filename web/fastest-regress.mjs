/**
 * 跨 seed / 目标 / 规模的回归。
 *
 * 用法：
 *   node fastest-regress.mjs                 与基线对比（首次运行时自动建立基线）
 *   node fastest-regress.mjs --save-baseline 用本次结果覆盖基线
 *   node fastest-regress.mjs --quiet         只输出汇总和异常
 *
 * 基线文件 fastest-regress-baseline.json 记录每组的结果、下界、证明状态、
 * 候选规模与各阶段耗时。任何一项相对基线退化都会让进程以非零码退出，
 * 避免「proven 数量没变但其实方案变差了」这类静默退化。
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { solveOptimal, buildCertificate, verifyCertificate } from "./fastest-assign.js";

const here = dirname(fileURLToPath(import.meta.url));
const baselinePath = join(here, "fastest-regress-baseline.json");
const saveBaseline = process.argv.includes("--save-baseline");
const quiet = process.argv.includes("--quiet");

const mod = await import("./pkg/gogma_wasm_search.js");
await mod.default({ module_or_path: readFileSync(join(here, "pkg/gogma_wasm_search_bg.wasm")) });

const SEEDS = [67723575, 12345678, 86315169];
const GOALS = [
  ["4攻1斩", [15, 15, 12, 12, 10]],
  ["3攻1会1斩", [15, 12, 12, 16, 10]],
  ["攻会斩", [15, 15, 16, 16, 10]],
];
const SIZES = [5, 10, 20, 50, 100];

const savedBaseline = (!saveBaseline && existsSync(baselinePath))
  ? JSON.parse(readFileSync(baselinePath, "utf8"))
  : null;

const baseline = savedBaseline?.results ?? savedBaseline;

const results = {};
let total = 0;
let proven = 0;
let truncatedCount = 0;
let certOk = 0;
const problems = [];

if (!quiet) {
  console.log("seed / 目标 / 把数 | 结果 | 下界 | proven | trunc | 证书 | 候选 | 求解 | 验证");
}

for (const seed of SEEDS) {
  const api = {
    resetRolls: ({ target, counter, count }) => mod.predict_gogma_rolls(
      seed, target.weaponType, target.attributeForce, counter, 35, count,
    ),
    keepRolls: ({ target, counter, layout, count }) => mod.predict_gogma_keep_rolls(
      seed, target.weaponType, target.attributeForce, counter, 35, count, new Uint8Array(layout),
    ),
  };
  for (const [name, goal] of GOALS) {
    for (const n of SIZES) {
      const key = `${seed}/${name}/${n}`;
      const targets = Array.from({ length: n }, (_, i) => ({
        label: `W${i}`, weaponType: 3, attributeForce: (i % 5) + 1, goalIds: goal,
      }));

      const t0 = Date.now();
      const solved = solveOptimal({
        targets, baseCounter: 92, ...api,
        deadline: Date.now() + 12000,
      });
      const solveMs = Date.now() - t0;

      total += 1;
      if (solved.proven) proven += 1;
      if (solved.truncated) truncatedCount += 1;

      const candidates = (solved.optionsByWeapon ?? []).reduce((a, l) => a + l.length, 0);

      // 复刻界面的成功判定：这里曾经用过一个不存在的字段，
      // 导致求解明明成功、界面却显示「无法达成」。
      const uiAccepted = !(!solved || solved.totalAt === null
        || !Array.isArray(solved.plan) || solved.plan.length === 0);
      if (!uiAccepted) problems.push(`${key} 界面判定为失败（totalAt=${solved?.totalAt}）`);

      const t1 = Date.now();
      let certOkHere = null;
      let firstProblem = null;
      if (solved.plan) {
        const cert = buildCertificate({ solved, targets, baseCounter: 92, seed });
        const checked = verifyCertificate(cert, api);
        certOkHere = checked.ok;
        if (checked.ok) certOk += 1;
        else firstProblem = checked.problems[0];
      }
      const verifyMs = Date.now() - t1;

      results[key] = {
        totalAt: solved.totalAt,
        lowerBound: solved.lowerBound,
        proven: solved.proven === true,
        truncated: solved.truncated === true,
        certOk: certOkHere,
        candidates,
        solveMs,
        verifyMs,
      };

      if (certOkHere === false) problems.push(`${key} 证书: ${firstProblem}`);

      if (!quiet) {
        console.log(`${key} | ${solved.totalAt} | ${solved.lowerBound} | ${solved.proven ? "✔" : "✘"} | ${solved.truncated ? "是" : "否"} | ${certOkHere === null ? "—" : certOkHere ? "✔" : "✘"} | ${candidates} | ${solveMs}ms | ${verifyMs}ms`);
      }
    }
  }
}

// ---- 与基线对比 ----
if (baseline) {
  for (const [key, now] of Object.entries(results)) {
    const was = baseline[key];
    if (!was) { problems.push(`${key} 缺少基线`); continue; }
    if (now.totalAt === null || now.totalAt > was.totalAt) {
      problems.push(`${key} 结果变化 ${was.totalAt} → ${now.totalAt}`);
    }
    if (now.proven && now.lowerBound !== now.totalAt) problems.push(`${key} 最优解与下界不符`);
    if (now.lowerBound > now.totalAt) problems.push(`${key} 下界超过可行解`);
    if (was.proven && !now.proven) problems.push(`${key} 证明状态退化（曾经 proven）`);
    if (now.truncated && !was.truncated) problems.push(`${key} 候选变为截断`);
    if (was.certOk && now.certOk === false) problems.push(`${key} 证书复核退化`);
  }
  if (!quiet) console.log("\n已与基线对比");
}

console.log("");
console.log(`共 ${total} 组，proven ${proven} 组，候选截断 ${truncatedCount} 组，证书通过 ${certOk}/${total}`);
if (problems.length) {
  console.log(`异常 ${problems.length} 项：`);
  for (const p of problems) console.log("  " + p);
  process.exitCode = 1;
}

if (saveBaseline) {
  const payload = {
    savedAt: new Date().toISOString(),
    note: "稳定基线：结果、下界、证明状态与候选规模。修改求解器后请跑本脚本对比。",
    results,
  };
  writeFileSync(baselinePath, JSON.stringify(payload, null, 2) + "\n");
  console.log(`\n基线已保存到 ${baselinePath}`);
}
