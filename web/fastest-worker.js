import init, { predict_gogma_keep_rolls, predict_gogma_rolls } from "./pkg/gogma_wasm_search.js";
import { solveOptimal } from "./fastest-solver.js";

self.onmessage = async ({ data: { seed, targets, baseCounter, exact } }) => {
  try {
    await init();
    const solved = solveOptimal({
      targets, baseCounter, deadline: exact ? Infinity : Date.now() + 8000,
      onImprovement: result => self.postMessage({ type: "progress", result }),
      resetRolls: ({ target, counter, count }) => predict_gogma_rolls(
        seed, target.weaponType, target.attributeForce, counter, 35, count,
      ),
      keepRolls: ({ target, counter, layout, count }) => predict_gogma_keep_rolls(
        seed, target.weaponType, target.attributeForce, counter, 35, count, Uint8Array.from(layout),
      ),
    });
    const { totalAt, plan, proven, status, lowerBound } = solved;
    self.postMessage({ type: "done", result: { totalAt, plan, proven, status, lowerBound } });
  } catch (error) {
    self.postMessage({ type: "error", error: String(error?.message ?? error) });
  }
};
