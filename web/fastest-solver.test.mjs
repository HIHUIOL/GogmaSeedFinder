import test from "node:test";
import assert from "node:assert/strict";
import { solveOptimal, buildCertificate, verifyCertificate } from "./fastest-assign.js";

const goal = [15, 15, 12, 12, 10];
const otherGoal = [15, 12, 12, 12, 10];
const lock = [8, 8, 8, 8, 6];
const miss = [9, 9, 9, 9, 9];
const normal = [0, 0, 0, 0, 3], reversed = [...normal].reverse();
const weapon = (attributeForce, layout = null) => ({ weaponType: 3, attributeForce, goalIds: goal, hasLayout: !!layout, layout });
const apiFor = (reset, keep) => {
  function batch(fn) {
    return ({ target, counter, layout, count }) => {
      assert.ok(count >= 1 && count <= 10000);
      return Uint8Array.from(Array.from({ length: count }, (_, i) => fn(target.attributeForce, counter + i, layout)).flat());
    };
  }
  return { resetRolls: batch(reset), keepRolls: batch(keep) };
};

function checkPlan(config, expected) {
  const result = solveOptimal(config);
  assert.equal(result.totalAt, expected);
  if (expected === null) { assert.equal(result.status, "infeasible-in-range"); return result; }
  assert.equal(result.lowerBound, expected);
  assert.equal(result.proven, true);
  const cert = buildCertificate({ ...config, solved: result });
  assert.deepEqual(verifyCertificate(cert, config), { ok: true, problems: [], notes: [] });
  return result;
}

test("a lock remains valid beyond 900 positions, including across WASM batches", () => {
  for (const b of [901, 10031]) {
    const api = apiFor((_, p) => p === 0 ? lock : p === b + 99 ? goal : miss,
      (_, p) => p === b ? goal : lock);
    const config = { targets: [weapon(1)], baseCounter: 0, horizon: b + 100, ...api };
    assert.deepEqual(checkPlan(config, b + 1).plan.map(s => s.at), [0, b]);
    checkPlan({ ...config, horizon: b }, null);
  }
});

test("reassigns occupied positions when the greedy assignment fails", () => {
  const api = apiFor((i, p) => (i === 1 ? [1, 4] : [1, 2]).includes(p) ? goal : miss, () => lock);
  const result = checkPlan({ targets: [weapon(1), weapon(2), weapon(3)], baseCounter: 0, horizon: 5, ...api }, 5);
  assert.deepEqual(result.plan.map(s => s.at), [1, 2, 4]);
});

test("interruption during proof preserves the executable incumbent and its bounds", () => {
  const api = apiFor((i, p) => (i === 1 ? [0, 1] : [0, 5]).includes(p) ? goal : miss, () => lock);
  const config = { targets: [weapon(1), weapon(2)], baseCounter: 0, horizon: 6, ...api };
  let checkpoints = 0, interrupted = false;
  checkPlan({ ...config, shouldCancel: () => { checkpoints++; return false; } }, 2);
  for (let budget = 0; budget <= checkpoints; budget++) {
    let calls = 0;
    const trial = solveOptimal({ ...config, shouldCancel: () => ++calls > budget });
    if (trial.proven) break;
    if (trial.status !== "feasible") continue;
    interrupted = true;
    assert.equal(trial.totalAt, 6);
    assert.ok(trial.lowerBound <= 2);
    assert.ok(verifyCertificate(buildCertificate({ ...config, solved: trial }), api).ok);
  }
  assert.ok(interrupted);
});

test("preset order matters and may be replaced with a faster reset", () => {
  const api = apiFor((_, p) => p === 102 ? lock : miss, (_, p, layout) => {
    const row = p === 103 ? goal : lock;
    return layout[0] === 3 ? [...(p === 108 ? goal : lock)].reverse() : row;
  });
  const targets = [weapon(1, reversed), weapon(1, normal)];
  const config = { targets, baseCounter: 100, horizon: 9, ...api };
  checkPlan(config, 109);
  assert.deepEqual(checkPlan({ ...config, targets: targets.slice(0, 1) }, 104).plan.map(s => s.kind), ["lock", "keep"]);
  const preset = checkPlan({ ...config, targets: targets.slice(1) }, 104);
  assert.deepEqual(preset.plan.map(s => s.kind), ["keep"]);
});

test("timeout is unknown, incomplete predictors are errors, empty and first-slot plans count correctly", () => {
  const config = { targets: [weapon(1)], baseCounter: 7, horizon: 5, ...apiFor(() => goal, () => lock) };
  assert.equal(solveOptimal({ ...config, deadline: 0 }).status, "unknown");
  assert.throws(() => solveOptimal({ ...config, resetRolls: () => [] }), /Incomplete/);
  assert.throws(() => solveOptimal({ ...config, targets: [weapon(1, normal)], keepRolls() { throw new Error("table failed"); } }), /table failed/);
  checkPlan(config, 8);
  checkPlan({ ...config, targets: [] }, 7);
  checkPlan({ ...config, horizon: 0 }, null);
  const solved = checkPlan(config, 8);
  const cert = buildCertificate({ ...config, solved });
  cert.lowerBound = cert.upperBound = 9;
  cert.plan[0].at = cert.proof.excludedThrough = 8;
  assert.equal(verifyCertificate(cert, config).ok, false);
});

// Independent oracle: choose a weapon and A or B at EVERY position, tracking
// its actual layout and completed weapons. Equal states at one time can merge.
const layoutId = ids => ids[0] === 9 ? 0 : ids[0] === 6 || ids[0] === 10 ? 2 : 1;
const goalKey = ids => [...ids].sort((a, b) => a - b).join(",");
function exhaustive(targets, from, horizon, reset, keep) {
  let states = [targets.map(t => t.hasLayout ? (t.layout[0] === 3 ? 2 : 1) : 0)];
  for (let p = from; p < from + horizon; p++) {
    const next = new Map();
    for (const state of states) {
      for (let i = 0; i < targets.length; i++) {
        if (state[i] === 3) continue;
        const t = targets[i];
        const draws = [reset(t.attributeForce, p)];
        draws.push(state[i] === 0 ? miss : keep(t.attributeForce, p, state[i] === 1 ? normal : reversed));
        for (const ids of draws) {
          const after = [...state];
          after[i] = goalKey(ids) === goalKey(t.goalIds) ? 3 : layoutId(ids);
          if (after.every(s => s === 3)) return p + 1;
          next.set(after.join(","), after);
        }
      }
    }
    states = [...next.values()];
  }
  return null;
}

test("400 deterministic tables agree with exhaustive play, including competing A/B and duplicate weapons", () => {
  let seed = 234901;
  const random = max => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return (seed >>> 8) % max; };
  const pool = [miss, lock, [...lock].reverse(), goal, otherGoal, [...goal].reverse()];
  for (let trial = 0; trial < 400; trial++) {
    const from = random(40), horizon = 4 + random(7);
    const tables = Array.from({ length: 3 }, () => Array.from({ length: horizon }, () => ({
      a: pool[random(pool.length)], b: [lock, goal, otherGoal][random(3)],
      reverse: [...[lock, goal, otherGoal][random(3)]].reverse(),
    })));
    const reset = (i, p) => tables[i][p - from].a;
    const keep = (i, p, layout) => tables[i][p - from][layout[0] === 3 ? "reverse" : "b"];
    const targets = Array.from({ length: 1 + random(4) }, () => ({ ...weapon(random(3), [null, normal, reversed][random(3)]),
      goalIds: random(2) ? goal : otherGoal }));
    const expected = exhaustive(targets, from, horizon, reset, keep);
    checkPlan({ targets, baseCounter: from, horizon, ...apiFor(reset, keep) }, expected);
  }
});