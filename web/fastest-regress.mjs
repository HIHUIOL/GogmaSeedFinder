/**
 * 跨 seed / 目标 / 规模的回归。
 *
 * 记录每组的 proven、truncated、上下界差距与耗时，
 * 任何一项退化都能直接看出来。
 *
 * 用法：node fastest-regress.mjs
 */
import { readFileSync } from "node:fs";
import { solveOptimal, buildCertificate, verifyCertificate } from "./fastest-assign.js";

const mod = await import("./pkg/gogma_wasm_search.js");
await mod.default(readFileSync(new URL("./pkg/gogma_wasm_search_bg.wasm", import.meta.url)));

const SEEDS = [67723575, 12345678, 86315169];
const GOALS = [
  ["4攻1斩", [15, 15, 12, 12, 10]],
  ["3攻1会1斩", [15, 12, 12, 16, 10]],
  ["攻会斩", [15, 15, 16, 16, 10]],
];
const SIZES = [5, 10, 20, 50, 100];

let total = 0;
let proven = 0;
let truncatedCount = 0;
let certOk = 0;
let certChecked = 0;
const failures = [];

console.log("seed / 目标 / 把数 | 结果 | 下界 | proven | trunc | 证书 | 耗时");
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
      const targets = Array.from({ length: n }, (_, i) => ({
        label: `W${i}`, weaponType: 3, attributeForce: (i % 5) + 1, goalIds: goal,
      }));
      const t0 = Date.now();
      const solved = solveOptimal({
        targets, baseCounter: 92, ...api,
        perLockCap: 32, totalCap: 4000,
        deadline: Date.now() + 12000,
      });
      const ms = Date.now() - t0;
      total += 1;
      if (solved.proven) proven += 1;
      if (solved.truncated) truncatedCount += 1;

      let certLabel = "—";
      if (solved.plan) {
        const cert = buildCertificate({ solved, targets, baseCounter: 92, seed });
        const checked = verifyCertificate(cert, api);
        certChecked += 1;
        if (checked.ok) { certOk += 1; certLabel = "✔"; }
        else { certLabel = "✘"; failures.push(`${seed}/${name}/${n}把 证书: ${checked.problems[0]}`); }
      }

      const gap = Number.isFinite(solved.lowerBound) ? solved.totalAt - solved.lowerBound : "?";
      console.log(`${seed} ${name} ${n}把 | ${solved.totalAt} | ${solved.lowerBound} | ${solved.proven ? "✔" : "✘"} | ${solved.truncated ? "是" : "否"} | ${certLabel} | ${ms}ms 差${gap}`);
    }
  }
}

console.log("");
console.log(`共 ${total} 组，proven ${proven} 组，候选截断 ${truncatedCount} 组`);
console.log(`证书复核 ${certOk}/${certChecked} 通过`);
if (failures.length) {
  console.log("失败项：");
  for (const f of failures) console.log("  " + f);
  process.exitCode = 1;
}
