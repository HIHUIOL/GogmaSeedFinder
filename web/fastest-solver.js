import { categoryOf } from "./fastest-max.js";

const STOPPED = Symbol("search budget exhausted");
const BATCH = 2048; // WASM accepts at most 10,000 consecutive predictions.

function targetKey(target) {
  return JSON.stringify([target.weaponType, target.attributeForce,
    [...target.goalIds].sort((a, b) => a - b), target.hasLayout ? target.layout : null]);
}

// Base six encodes the multiplicities of five slots without carries. Unknown IDs
// contribute zero, so a row containing one cannot equal a five-slot goal.
function signature(values) {
  const weights = new Map();
  let goal = 0;
  for (const value of values) {
    if (!weights.has(value)) weights.set(value, 6 ** weights.size);
    goal += weights.get(value);
  }
  return { weights, goal };
}

function matches(buf, offset, { weights, goal }) {
  let sum = 0;
  for (let j = offset; j < offset + 5; j++) sum += weights.get(buf[j]) ?? 0;
  return sum === goal;
}

function rows(buf, count) {
  if (buf?.length !== count * 5) throw new Error("Incomplete five-slot prediction table");
  return buf;
}

/** Complete for feasibility at EVERY deadline within [baseCounter, end). */
function listPrefix(target, baseCounter, end, n, api, check) {
  const goal = signature(target.goalIds);
  const profile = signature(target.goalIds.map(categoryOf));
  const categoryWeights = new Map();
  const layouts = new Map();
  function groupFor(layout) {
    const key = layout.join(",");
    if (!layouts.has(key)) layouts.set(key, { layout, locks: [], preset: false });
    return layouts.get(key);
  }
  if (target.hasLayout && target.layout?.length === 5) groupFor(target.layout).preset = true;

  // The other n-1 weapons occupy at most 2n-2 positions. For a fixed layout
  // and finish, one of the earliest 2n-1 eligible locks is therefore free.
  // After replacing the lock, the same argument applies to its 2n-1 earliest
  // finishes. Both substitutions can only make the deadline earlier.
  const equivalent = 2 * n - 1;
  const options = [];
  const singles = new Set();
  function single(at, ids, layout, kind) {
    if (singles.has(at)) return;
    singles.add(at);
    options.push({ a: kind === "direct" ? at : null, b: at, kind, layout,
      lockIds: kind === "direct" ? ids : null, keepIds: ids });
  }
  for (let start = baseCounter; start < end; start += BATCH) {
    check();
    const next = Math.min(end, start + BATCH);
    const resets = rows(api.resetRolls({ target, counter: start, count: next - start }), next - start);
    for (let off = 0; off < resets.length; off += 5) {
      const a = start + off / 5;
      if (matches(resets, off, goal)) {
        single(a, Array.from(resets.slice(off, off + 5)), null, "direct");
        continue;
      }
      let weight = 0;
      for (let j = off; j < off + 5; j++) {
        const id = resets[j];
        if (!categoryWeights.has(id)) categoryWeights.set(id, profile.weights.get(categoryOf(id)) ?? 0);
        weight += categoryWeights.get(id);
      }
      if (weight !== profile.goal) continue;
      const ids = Array.from(resets.slice(off, off + 5));
      const group = groupFor(ids.map(categoryOf));
      if (!group.preset && group.locks.length < equivalent) group.locks.push({ a, ids, finishes: 0 });
    }
    // The preset was inserted first. A singleton at b dominates all pairs ending at b.
    for (const { layout, locks, preset } of layouts.values()) {
      check();
      const from = preset ? start : Math.max(start, locks[0].a + 1);
      if (from >= next) continue;
      const count = next - from;
      const kept = rows(api.keepRolls({ target, counter: from, layout, count }), count);
      for (let off = 0; off < kept.length; off += 5) {
        const b = from + off / 5;
        if (singles.has(b) || !matches(kept, off, goal)) continue;
        const ids = Array.from(kept.slice(off, off + 5));
        if (!ids.every((id, j) => categoryOf(id) === layout[j])) continue;
        if (preset) { single(b, ids, layout, "preset"); continue; }
        for (const lock of locks) {
          if (lock.a >= b) break;
          if (lock.finishes >= equivalent) continue;
          options.push({ a: lock.a, b, kind: "lock", layout, lockIds: lock.ids, keepIds: ids });
          lock.finishes++;
        }
      }
    }
    // At least one of these singletons is free in any assignment of the others.
    if (singles.size >= equivalent) break;
  }
  return options.sort((x, y) => x.b - y.b || (x.a ?? x.b) - (y.a ?? y.b));
}

function startOf(o) { return o.a ?? o.b; }
function free(o, used) { return !used.has(o.b) && !used.has(startOf(o)); }
function occupy(o, used) { used.add(o.b); used.add(startOf(o)); }
function release(o, used) { used.delete(o.b); used.delete(startOf(o)); }
function finish(picks, baseCounter) {
  return picks.reduce((end, o) => Math.max(end, o.b + 1), baseCounter);
}

// Both the first occupied slots (including preset b) and the finish slots must
// be distinct. Stop when each interchangeable group has enough of both.
function capacityBound(groups, baseCounter, limit) {
  const count = groups.reduce((sum, g) => sum + g.weapons.length, 0);
  let lower = baseCounter + count;
  for (const { list, weapons } of groups) {
    const starts = new Set(), ends = new Set();
    let enough = false;
    for (const o of list) {
      if (o.b >= limit) break;
      starts.add(startOf(o)); ends.add(o.b);
      if (Math.min(starts.size, ends.size) >= weapons.length) {
        lower = Math.max(lower, o.b + 1);
        enough = true;
        break;
      }
    }
    if (!enough) return limit + 1;
  }
  // Across groups, every start and every finish must still be unique.
  // The n-th distinct occurrence of either type is a valid relaxed bound.
  for (const position of [startOf, o => o.b]) {
    const earliest = new Map();
    for (const { list } of groups) {
      for (const o of list) {
        if (o.b >= limit) break;
        const p = position(o);
        if (o.b < (earliest.get(p) ?? Infinity)) earliest.set(p, o.b);
      }
    }
    if (earliest.size < count) return limit + 1;
    const required = [...earliest.values()].sort((a, b) => a - b)[count - 1];
    lower = Math.max(lower, required + 1);
  }
  return lower;
}

function greedy(groups, n, limit) {
  const used = new Set();
  const picks = Array(n).fill(null);
  const ordered = [...groups].sort((a, b) => a.list.length / a.weapons.length - b.list.length / b.weapons.length);
  for (const { list, weapons } of ordered) {
    let next = 0;
    for (const o of list) {
      if (o.b >= limit) break;
      if (!free(o, used)) continue;
      picks[weapons[next++]] = o;
      occupy(o, used);
      if (next === weapons.length) break;
    }
  }
  return picks.every(Boolean) ? picks : null;
}

// Injectively match one physical position per item using alternating paths.
function matchSlots(domains, check) {
  const owner = new Map(), seen = new Map();
  const slots = new Array(domains.length);
  function augment(i, stamp) {
    check();
    for (const slot of domains[i].keys()) {
      if (seen.get(slot) === stamp) continue;
      seen.set(slot, stamp);
      if (!owner.has(slot) || augment(owner.get(slot), stamp)) {
        owner.set(slot, i); slots[i] = slot;
        return true;
      }
    }
    return false;
  }
  for (let i = 0; i < domains.length; i++) if (!augment(i, i + 1)) return null;
  return slots;
}

// Match one endpoint, then try to match the other without disturbing it. Only
// failure of the first matching rules out the deadline for every assignment.
function matchEndpoints(groups, n, limit, finishFirst, check) {
  const domains = new Array(n);
  for (const { list, weapons } of groups) {
    const slots = new Map();
    for (const o of list) {
      if (o.b >= limit) break;
      const p = finishFirst ? o.b : startOf(o);
      if (!slots.has(p)) slots.set(p, []);
      slots.get(p).push(o);
    }
    for (const i of weapons) domains[i] = slots;
    check();
  }
  const first = matchSlots(domains, check);
  if (!first) return { picks: null, infeasible: true };
  const reserved = new Set(first);
  const picks = new Array(n), paired = [], seconds = [];
  for (let i = 0; i < n; i++) {
    const choices = domains[i].get(first[i]);
    const single = choices.find(o => startOf(o) === o.b);
    if (single) { picks[i] = single; continue; }
    const available = new Map();
    for (const o of choices) {
      const p = finishFirst ? startOf(o) : o.b;
      if (!reserved.has(p)) available.set(p, o);
    }
    if (!available.size) return { picks: null, infeasible: false };
    paired.push(i); seconds.push(available);
  }
  const second = matchSlots(seconds, check);
  if (!second) return { picks: null, infeasible: false };
  paired.forEach((i, j) => { picks[i] = seconds[j].get(second[j]); });
  return { picks, infeasible: false };
}

// null means exhaustively infeasible. Budget exhaustion always throws STOPPED.
function feasible(groups, n, limit, check, nodeLimit) {
  check();
  const initial = greedy(groups, n, limit);
  if (initial) return initial;
  for (const finishFirst of [true, false]) {
    const result = matchEndpoints(groups, n, limit, finishFirst, check);
    if (result.infeasible || result.picks) return result.picks;
  }
  const used = new Set(), picks = new Array(n);
  const states = groups.map(g => ({ ...g, next: 0, begin: 0 }));
  let nodes = 0;
  function visit(left) {
    if (left === 0) return true;
    check();
    if (++nodes > nodeLimit) throw STOPPED;
    let choice = null, slack = Infinity;
    for (const s of states) {
      const need = s.weapons.length - s.next;
      if (!need) continue;
      const starts = new Set(), ends = new Set();
      for (let k = s.begin; k < s.list.length; k++) {
        const o = s.list[k];
        if (o.b >= limit) break;
        if (!free(o, used)) continue;
        starts.add(startOf(o)); ends.add(o.b);
        if (Math.min(starts.size, ends.size) >= need + Math.min(slack, 8)) break;
      }
      const extra = Math.min(starts.size, ends.size) - need;
      if (extra < 0) return false;
      if (extra < slack) { choice = s; slack = extra; }
    }
    const begin = choice.begin;
    const weapon = choice.weapons[choice.next++];
    for (let k = begin; k < choice.list.length; k++) {
      const o = choice.list[k];
      if (o.b >= limit) break;
      if (!free(o, used)) continue;
      picks[weapon] = o;
      occupy(o, used);
      // Identical weapons can be numbered in increasing order of their picks.
      choice.begin = k + 1;
      if (visit(left - 1)) return true;
      release(o, used);
    }
    choice.next--; choice.begin = begin;
    return false;
  }
  return visit(n) ? picks : null;
}

function planFor(picks, targets) {
  const plan = [];
  picks.forEach((o, weaponIndex) => {
    const target = targets[weaponIndex];
    if (o.kind === "lock") plan.push({ kind: "lock", target, weaponIndex, at: o.a, ids: o.lockIds, layout: o.layout });
    plan.push({ kind: o.kind === "direct" ? "direct" : "keep", target, weaponIndex, at: o.b, ids: o.keepIds, layout: o.layout });
  });
  return plan.sort((x, y) => x.at - y.at);
}

/** Prove a minimum post-operation counter. A finite horizon limits both A and B. */
export function solveOptimal({ targets, baseCounter, resetRolls, keepRolls, horizon = 2 ** 32 - baseCounter,
  deadline = Date.now() + 12000, shouldCancel = () => false, nodeLimit = Infinity, onImprovement = null }) {
  if (!Number.isSafeInteger(baseCounter) || baseCounter < 0 || !Number.isSafeInteger(horizon) || horizon < 0
      || baseCounter + horizon > 2 ** 32) throw new RangeError("Invalid counter range");
  const n = targets.length;
  const byKey = new Map();
  targets.forEach((t, i) => {
    const key = targetKey(t);
    if (!byKey.has(key)) byKey.set(key, { target: t, weapons: [] });
    byKey.get(key).weapons.push(i);
  });
  const check = () => { if (shouldCancel() || Date.now() >= deadline) throw STOPPED; };
  let lower = baseCounter + n, totalAt = n ? null : baseCounter, picks = [];
  let optionsByWeapon = [], searchedThrough = baseCounter;
  function record(candidate) {
    picks = candidate;
    totalAt = finish(picks, baseCounter);
    if (lower < totalAt) onImprovement?.({ totalAt, lowerBound: lower, proven: false, status: "feasible", plan: planFor(picks, targets) });
  }
  try {
    for (let span = Math.min(horizon, Math.max(128, n)); n && span > 0; span = Math.min(horizon, span * 2)) {
      const end = baseCounter + span;
      const groups = [];
      for (const g of byKey.values()) {
        const list = listPrefix(g.target, baseCounter, end, n, { resetRolls, keepRolls }, check);
        groups.push({ list, weapons: g.weapons });
      }
      searchedThrough = end;
      optionsByWeapon = new Array(n);
      for (const { list, weapons } of groups) for (const i of weapons) optionsByWeapon[i] = list;
      lower = Math.max(lower, capacityBound(groups, baseCounter, end));
      if (lower <= end) {
        let trial;
        try {
          // While growing the prefix, reserve time to find a feasible upper bound further out.
          trial = feasible(groups, n, end, check, span === horizon ? nodeLimit : Math.min(1500, nodeLimit));
        } catch (error) {
          if (error !== STOPPED || span === horizon) throw error;
          check();
        }
        if (trial) {
          record(trial);
          // Try inexpensive witnesses first, including looser deadlines if a
          // tight one is hard. An interrupted probe never raises the lower bound.
          if (n >= 20 && lower < totalAt) {
            let probe = lower;
            while (probe < totalAt) {
              let candidate;
              try { candidate = feasible(groups, n, probe, check, Math.min(32, nodeLimit)); }
              catch (error) { if (error !== STOPPED) throw error; check(); }
              if (candidate) {
                record(candidate);
                break;
              }
              if (candidate === null) lower = probe + 1;
              probe += Math.ceil((totalAt - probe) / 2);
            }
          }
          while (lower < totalAt) {
            const threshold = lower + Math.floor((totalAt - lower) / 2);
            const better = feasible(groups, n, threshold, check, nodeLimit);
            if (better) record(better);
            else lower = threshold + 1;
          }
          break;
        }
        if (trial === null) lower = end + 1;
      }
      if (span === horizon) break;
    }
  } catch (error) { if (error !== STOPPED) throw error; }
  const proven = totalAt !== null && totalAt === lower;
  const status = proven ? "optimal" : totalAt !== null ? "feasible"
    : lower > baseCounter + horizon ? "infeasible-in-range" : "unknown";
  return { totalAt, lowerBound: lower, proven, status, truncated: searchedThrough < (totalAt ?? baseCounter + horizon),
    searchedThrough, optionsByWeapon, picks, plan: totalAt === null ? null : planFor(picks, targets) };
}

/** Replay the actual plan and independently decide the strictly earlier prefix. */
export function verifyPrefixCertificate(cert, { resetRolls, keepRolls }) {
  const problems = [], notes = [];
  const same = (a, b) => a?.length === 5 && b?.length === 5 && a.every((v, i) => v === b[i]);
  try {
    const { baseCounter, goals } = cert.meta;
    const { plan, lowerBound, upperBound } = cert;
    if (!Array.isArray(plan) || !Array.isArray(goals) || !Number.isSafeInteger(baseCounter)
      || !Number.isSafeInteger(upperBound) || !Number.isSafeInteger(lowerBound)
      || baseCounter < 0 || lowerBound < baseCounter || lowerBound > upperBound || upperBound > 2 ** 32) {
      throw new Error("Invalid plan bounds");
    }
    const optimal = cert.status === "OPTIMAL";
    if (!optimal && cert.status !== "FEASIBLE") throw new Error("Unknown proof status");
    if (optimal && (upperBound !== lowerBound || !cert.candidatesComplete
      || cert.proof?.type !== "COUNTER_PREFIX" || cert.proof.excludedThrough !== upperBound - 1)) {
      throw new Error("Invalid optimality proof");
    }
    const replay = typeof resetRolls === "function" && typeof keepRolls === "function";
    const layouts = goals.map(t => t.hasLayout ? t.layout : null);
    const completed = new Set();
    let counter = baseCounter;
    for (const step of plan) {
      const { weaponIndex, kind, at, ids, layout } = step;
      const target = goals[weaponIndex];
      if (!Number.isInteger(weaponIndex) || !target || completed.has(weaponIndex)
        || !Number.isSafeInteger(at) || at < counter || at >= upperBound || ids?.length !== 5) {
        throw new Error("Invalid weapon or counter in plan");
      }
      counter = at + 1;
      const categories = ids.map(categoryOf);
      if (kind === "keep") {
        if (!same(layout, layouts[weaponIndex]) || !same(categories, layout)) throw new Error("Keep layout mismatch");
      } else if (kind === "lock") {
        if (!same(categories, layout)) throw new Error("Reset layout mismatch");
        layouts[weaponIndex] = categories;
      } else if (kind !== "direct") throw new Error("Unknown plan action");
      if (replay) {
        const predict = kind === "keep" ? keepRolls : resetRolls;
        if (!same(ids, predict({ target, counter: at, count: 1, layout }))) throw new Error(`Roll mismatch at ${at}`);
      }
      if (kind !== "lock") {
        if (!matches(ids, 0, signature(target.goalIds))) throw new Error("Goal mismatch");
        completed.add(weaponIndex);
      }
    }
    if (completed.size !== goals.length || counter !== upperBound) throw new Error("Incomplete plan or wrong finish counter");
    if (replay && optimal && goals.length) {
      const limit = upperBound - 1;
      const check = () => {};
      const groups = new Map();
      goals.forEach((target, i) => {
        const key = targetKey(target);
        if (!groups.has(key)) groups.set(key, { list: listPrefix(target, baseCounter, limit, goals.length, { resetRolls, keepRolls }, check), weapons: [] });
        groups.get(key).weapons.push(i);
      });
      const lists = [...groups.values()];
      if (capacityBound(lists, baseCounter, limit) <= limit && feasible(lists, goals.length, limit, check, Infinity)) {
        throw new Error("An earlier feasible plan exists");
      }
    }
    if (!replay) notes.push("Only the recorded plan and bounds were checked. Supply both predictors for replay.");
  } catch (error) { problems.push(String(error?.message ?? error)); }
  return { ok: problems.length === 0, problems, notes };
}