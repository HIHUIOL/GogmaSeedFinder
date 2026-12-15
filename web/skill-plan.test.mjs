import test from "node:test";
import assert from "node:assert/strict";
import { planSkills } from "./skill-plan.js";

const anyGroup = { seriesIndex: 0, groupIndex: -1 };
const both = { seriesIndex: 0, groupIndex: 1 };

test("a flexible target gives up the first roll to the exact target", () => {
  const stream = [1, 0, 1];
  assert.deepEqual(planSkills([anyGroup, both], [stream, stream], 2), [1, 0]);
});

test("duplicates need distinct rolls, including when the prefix is too short", () => {
  const stream = [3, 0, 1, 1];
  assert.deepEqual(planSkills([both, both, both], [stream, stream, stream], 2), [2, 3, -1]);
});

test("group-only goal accepts any series", () => {
  assert.deepEqual(planSkills([{ seriesIndex: -1, groupIndex: 1 }], [[0, 2, 3]], 2), [2]);
});

test("all 3-by-3 hit matrices agree with exhaustive prefix search", () => {
  for (let bits = 0; bits < 512; bits++) {
    const streams = [0, 1, 2].map(i => [0, 1, 2, 3, 4, 5].map(j =>
      Number(j >= 3 || Boolean(bits & (1 << (i * 3 + j))))));
    const result = planSkills([both, both, both], streams, 2);
    let best = Infinity;
    for (const a of streams[0].keys()) for (const b of streams[1].keys()) for (const c of streams[2].keys()) {
      if (a !== b && b !== c && c !== a && streams[0][a] && streams[1][b] && streams[2][c]) {
        best = Math.min(best, Math.max(a, b, c));
      }
    }
    assert.equal(new Set(result).size, 3);
    assert.ok(result.every((slot, i) => streams[i][slot]));
    assert.equal(Math.max(...result), best);
  }
});
