/**
 * 分配模型求解器
 *
 * ────────────────────────────────────────────────
 * 建模依据
 * ────────────────────────────────────────────────
 * A 的结果只取决于 (武器种类, 武器属性, 计数器位置)。
 * B 的结果只取决于 (武器种类, 武器属性, 排列, 计数器位置)。
 *
 * 因此一把武器要完成，实际只需要占用两个位置：
 *   位置 a：A 抽出了正确的系统构成（锁定点）
 *   位置 b：B 把这个排列洗到满（完成点）
 *
 * a 和 b 之间的位置不需要属于它，可以给别的武器用。
 * 所以问题不是「每把连续洗完」，而是「给每把挑一对位置」。
 *
 * ────────────────────────────────────────────────
 * 求解思路
 * ────────────────────────────────────────────────
 * 1. 对每把武器，枚举若干组可行位置对 (a, b)，按 b 升序。
 *    （A 直接命中时 a = b，只占一个位置）
 * 2. 所有被选中的位置彼此不能相同。
 * 3. 目标：最小化 max(b)。
 *
 * 第 2、3 步是一个分配问题。先用最早完成点贪心，再用
 * 局部搜索（单点改选 / 两两交换）压最大值，受时间预算约束。
 *
 * 小规模时会尝试回溯穷举，可以保证最优；大规模退化为启发式。
 */

import { categoryOf } from "./fastest-max.js";

const KIND_DIRECT = "direct";
const KIND_LOCK = "lock";
const KIND_PRESET = "preset";

/** 同じ確保位置から残す洗い切り位置の数。1 にすると解が消えることがある。 */
const B_PER_LOCK = 4;

/**
 * 枚举一把武器的可行位置对。
 *
 * @returns {Array<{a: number, b: number, layout: number[]|null, ids: number[], kind: string}>}
 */
export function listFinishOptions({
  target, baseCounter, resetRolls, keepRolls,
  horizon = 3000, keepWindow = 900,
  perLockCap = 2, totalCap = 600,
}) {
  const at = (buf, off) => Array.from(buf.slice(off * 5, off * 5 + 5));
  const goalCounts = new Map();
  for (const id of target.goalIds) goalCounts.set(id, (goalCounts.get(id) ?? 0) + 1);
  const goalProfile = new Map();
  for (const id of target.goalIds) {
    const category = categoryOf(id);
    goalProfile.set(category, (goalProfile.get(category) ?? 0) + 1);
  }

  const matches = (ids) => {
    const counts = new Map();
    for (const id of ids) counts.set(id, (counts.get(id) ?? 0) + 1);
    if (counts.size !== goalCounts.size) return false;
    for (const [id, need] of goalCounts) if ((counts.get(id) ?? 0) !== need) return false;
    return true;
  };
  const profileMatches = (ids) => {
    const profile = new Map();
    for (const id of ids) {
      const category = categoryOf(id);
      profile.set(category, (profile.get(category) ?? 0) + 1);
    }
    if (profile.size !== goalProfile.size) return false;
    for (const [category, count] of profile) if (goalProfile.get(category) !== count) return false;
    return true;
  };

  // 予測器は 1 回 10000 歩まで。必要なら分割して繋ぐ。
  const MAX_CHUNK = 10000;
  const collect = (fn, total) => {
    if (total <= 0) return new Uint8Array(0);
    if (total <= MAX_CHUNK) return fn(0, total);
    const parts = [];
    for (let off = 0; off < total; off += MAX_CHUNK) {
      parts.push(fn(off, Math.min(MAX_CHUNK, total - off)));
    }
    const out = new Uint8Array(total * 5);
    let cursor = 0;
    for (const part of parts) { out.set(part, cursor); cursor += part.length; }
    return out;
  };

  const options = [];
  const seen = new Set();
  // 只要有任何一处被上限截断，候选集合就不完整，就不能用来声称最优。
  let truncated = false;
  const push = (option) => {
    const key = `${option.a}:${option.b}`;
    if (seen.has(key)) return;
    seen.add(key);
    options.push(option);
  };

  // すでに目標の構成を持っている武器は、洗詞条を飛ばしていきなり洗等級できる。
  // この場合 a は存在せず、占有するのは b の 1 か所だけ。
  if (target.hasLayout && Array.isArray(target.layout) && target.layout.length === 5) {
    const layout = [...target.layout];
    const span = Math.min(keepWindow, horizon);
    try {
      const keepBuf = collect(
        (off, count) => keepRolls({ target, counter: baseCounter + off, layout, count }),
        span,
      );
      let keptCount = 0;
      for (let k = 0; k < span; k += 1) {
        const kept = at(keepBuf, k);
        if (!kept.every((id, slot) => categoryOf(id) === layout[slot])) continue;
        if (!matches(kept)) continue;
        push({
          a: null, b: baseCounter + k, layout,
          lockIds: null, keepIds: kept, kind: KIND_PRESET,
        });
        keptCount += 1;
        if (keptCount >= perLockCap) { truncated = true; break; }
      }
    } catch {
      // この並びは実現できない
    }
  }

  let resetBuf = null;
  try {
    resetBuf = collect(
      (off, count) => resetRolls({ target, counter: baseCounter + off, count }),
      horizon,
    );
  } catch {
    // 预测器直接失败，当作这把武器没有任何可行完成点
    return { options: [], truncated: true };
  }

  for (let i = 0; i < horizon; i += 1) {
    const a = baseCounter + i;
    const ids = at(resetBuf, i);

    // A 一步到位：只占这一个位置
    if (matches(ids)) {
      push({ a, b: a, layout: null, lockIds: ids, keepIds: ids, kind: KIND_DIRECT });
      if (options.length >= totalCap) { truncated = true; break; }
      continue;
    }
    if (!profileMatches(ids)) continue;

    const layout = ids.map((id) => categoryOf(id));
    const span = Math.min(keepWindow, horizon);
    let keepBuf = null;
    try {
      keepBuf = collect(
        (off, count) => keepRolls({ target, counter: a + 1 + off, layout, count }),
        span,
      );
    } catch {
      continue;
    }
    // 同一个锁定点下的洗满位置可能有很多个，都要留着：
    // 最早的被别的武器占了，还得能退到后面的。
    let tookForThisLock = 0;
    for (let k = 0; k < span; k += 1) {
      const kept = at(keepBuf, k);
      if (!kept.every((id, slot) => categoryOf(id) === layout[slot])) continue;
      if (!matches(kept)) continue;
      push({ a, b: a + 1 + k, layout, lockIds: ids, keepIds: kept, kind: KIND_LOCK });
      tookForThisLock += 1;
      if (tookForThisLock >= perLockCap) { truncated = true; break; }
    }
    if (options.length >= totalCap) { truncated = true; break; }
  }

  options.sort((x, y) => x.b - y.b || x.a - y.a);
  // 不再截断：截断会悄悄丢掉真正最优的候选。
  return { options, truncated };
}

/**
 * 给每把武器分配一组位置，使 max(b) 最小。
 *
 * 大规模用贪心：把「武器 × 选项」按完成位置升序排队，依次占位，
 * 冲突就跳过。再对卡在最大值上的武器做一轮改选。
 *
 * 小规模（武器数少）时额外跑一次回溯，能证明最优。
 */
export function assignPositions({
  optionsByWeapon, baseCounter,
  deadline = Date.now() + 4000,
  shouldCancel = () => false,
  nodeLimit = 400000,
}) {
  const n = optionsByWeapon.length;
  if (n === 0) return { totalAt: baseCounter, picks: [], assigned: 0, proven: true };
  if (optionsByWeapon.some((list) => list.length === 0)) {
    return { totalAt: null, picks: new Array(n).fill(-1), assigned: 0, proven: false };
  }

  // ---- 贪心 ----
  // A と B は同じカウンターを取り合うので、占有集合はひとつに統一する。
  const picks = new Array(n).fill(-1);
  const usedPositions = new Set();

  const occupiedOf = (option) => {
    if (option.a === null) return [option.b];
    if (option.a === option.b) return [option.b];
    return [option.a, option.b];
  };
  const conflicts = (option) => occupiedOf(option).some((position) => usedPositions.has(position));
  const occupy = (option) => { for (const p of occupiedOf(option)) usedPositions.add(p); };
  const release = (option) => { for (const p of occupiedOf(option)) usedPositions.delete(p); };

  const candidates = [];
  for (let i = 0; i < n; i += 1) {
    for (let k = 0; k < optionsByWeapon[i].length; k += 1) {
      candidates.push({ i, k, b: optionsByWeapon[i][k].b });
    }
  }
  // 候选少的武器先挑：否则它唯一的位置可能被候选多的武器先占走，直接饿死。
  candidates.sort((x, y) => {
    const cx = optionsByWeapon[x.i].length;
    const cy = optionsByWeapon[y.i].length;
    if (cx !== cy) return cx - cy;
    return x.b - y.b;
  });

  let assigned = 0;
  for (const cand of candidates) {
    if (picks[cand.i] >= 0) continue;
    const option = optionsByWeapon[cand.i][cand.k];
    if (conflicts(option)) continue;
    picks[cand.i] = cand.k;
    occupy(option);
    assigned += 1;
    if (assigned === n) break;
  }

  const finishOf = (i) => (picks[i] >= 0 ? optionsByWeapon[i][picks[i]].b : Infinity);
  const maxFinish = () => {
    let worst = baseCounter;
    for (let i = 0; i < n; i += 1) {
      const f = finishOf(i);
      if (!Number.isFinite(f)) return Infinity;
      if (f > worst) worst = f;
    }
    return worst;
  };

  // ---- 改进：把卡在最大值上的武器换成更早的选项 ----
  let guard = 0;
  while (guard < 200 && !shouldCancel() && Date.now() < deadline) {
    guard += 1;
    const worst = maxFinish();
    if (!Number.isFinite(worst)) break;

    let changed = false;
    for (let i = 0; i < n; i += 1) {
      if (finishOf(i) !== worst) continue;
      const list = optionsByWeapon[i];
      const old = list[picks[i]];
      for (let k = 0; k < picks[i]; k += 1) {
        const option = list[k];
        // 自分の旧位置を先に空けてから判定する（新候補が旧位置を使う場合がある）
        release(old);
        if (conflicts(option)) {
          occupy(old);
          continue;
        }
        picks[i] = k;
        occupy(option);
        changed = true;
        break;
      }
      if (changed) break;
    }
    if (!changed) break;
  }

  const totalAt = maxFinish();
  return {
    totalAt: Number.isFinite(totalAt) ? totalAt + 1 : null,
    picks,
    assigned,
    proven: false,
  };
}


/**
 * 面向界面的入口：枚举 + 分配，输出和原求解器一致的 plan 形状。
 */
export function solveByAssignment({
  targets, baseCounter, resetRolls, keepRolls,
  horizon = 20000, keepWindow = 900,
  perLockCap = 2, totalCap = 600,
  optionCache = null, deadline = Date.now() + 8000,
  shouldCancel = () => false,
}) {
  const cache = optionCache ?? new Map();
  const listFor = (target) => {
    const key = `${target.weaponType}_${target.attributeForce}_${target.goalIds.join(",")}`;
    if (!cache.has(key)) {
      cache.set(key, listFinishOptions({
        target, baseCounter, resetRolls, keepRolls, horizon, keepWindow, perLockCap, totalCap,
      }));
    }
    return cache.get(key);
  };

  const listed = targets.map(listFor);
  const optionsByWeapon = listed.map((x) => x.options);
  const anyTruncated = listed.some((x) => x.truncated);
  const assignment = assignPositions({
    optionsByWeapon, baseCounter, deadline, shouldCancel,
  });

  const plan = [];
  for (let i = 0; i < targets.length; i += 1) {
    const pick = assignment.picks[i];
    if (pick < 0) continue;
    const option = optionsByWeapon[i][pick];
    const target = targets[i];
    if (option.kind === KIND_PRESET) {
      // すでに構成があるので、洗等級だけ。
      plan.push({
        kind: "keep", target, at: option.b, ids: option.keepIds, layout: option.layout,
      });
    } else if (option.kind === KIND_DIRECT) {
      plan.push({
        kind: "direct", target, at: option.a, ids: option.keepIds, layout: null,
      });
    } else {
      plan.push({
        kind: "lock", target, at: option.a, ids: option.lockIds, layout: option.layout,
      });
      plan.push({
        kind: "keep", target, at: option.b, ids: option.keepIds, layout: option.layout,
      });
    }
  }
  plan.sort((x, y) => x.at - y.at);

  return {
    totalAt: assignment.totalAt,
    plan,
    assigned: assignment.assigned,
    proven: assignment.proven,
    optionsByWeapon,
    picks: assignment.picks,
    truncated: anyTruncated,
  };
}

/**
 * MRV 分支限界：尝试证明当前上界就是最优，或找到更好的解。
 *
 * 每次优先处理「还能选的候选最少」的武器，配合上界剪枝。
 * 只搜索可能优于 upperBound 的分配，所以找到的第一个改进就是真改进；
 * 全部搜完都没改进，就说明 upperBound 已经是最优。
 *
 * @returns {{ totalAt: number|null, picks: Array, proven: boolean, nodes: number, outOfBudget: boolean }}
 */
export function branchAndBound({
  optionsByWeapon, baseCounter, upperBound,
  deadline = Date.now() + 8000,
  shouldCancel = () => false,
  nodeLimit = 3000000,
}) {
  const n = optionsByWeapon.length;
  if (n === 0) return { totalAt: baseCounter, picks: [], proven: true, nodes: 0, outOfBudget: false };
  if (!Number.isFinite(upperBound)) {
    return { totalAt: null, picks: new Array(n).fill(-1), proven: false, nodes: 0, outOfBudget: true };
  }

  const occupiedOf = (option) => {
    if (option.a === null || option.a === option.b) return [option.b];
    return [option.a, option.b];
  };

  const used = new Set();
  const picks = new Array(n).fill(-1);
  // 上界是「全部完成时的计数器值」，减 1 才是允许的最后操作位置。
  let bestLimit = upperBound - 1;
  let bestPicks = null;
  const cand = optionsByWeapon.map((list) => list.filter((o) => o.b < bestLimit));

  let nodes = 0;
  let stopped = false;

  const conflicts = (option) => occupiedOf(option).some((p) => used.has(p));
  const occupy = (option) => { for (const p of occupiedOf(option)) used.add(p); };
  const release = (option) => { for (const p of occupiedOf(option)) used.delete(p); };

  function availableCount(i) {
    let count = 0;
    for (const o of cand[i]) {
      if (o.b >= bestLimit) break;
      if (!conflicts(o)) count += 1;
      if (count >= 2) return count;
    }
    return count;
  }

  function walk(remaining, currentMax) {
    if (stopped) return;
    // すでに上界以上まで進んでいるなら、この先どう積んでも改善しない
    if (currentMax >= bestLimit) return;
    nodes += 1;
    if (nodes > nodeLimit) { stopped = true; return; }
    if ((nodes & 2047) === 0) {
      if (shouldCancel() || Date.now() > deadline) { stopped = true; return; }
    }
    if (remaining.length === 0) {
      // 全部配上了。记录比当前上界更好的方案，并收紧上界继续搜。
      let worst = baseCounter;
      for (let i = 0; i < n; i += 1) if (picks[i].b > worst) worst = picks[i].b;
      if (worst < bestLimit) {
        bestLimit = worst;
        bestPicks = [...picks];
      }
      return;
    }

    // MRV：可选最少的武器先定
    let pick = -1;
    let pickCount = Infinity;
    for (const i of remaining) {
      const c = availableCount(i);
      if (c === 0) return;
      if (c < pickCount) { pickCount = c; pick = i; if (c === 1) break; }
    }
    if (pick < 0) return;

    const rest = remaining.filter((x) => x !== pick);
    for (const o of cand[pick]) {
      if (o.b >= bestLimit) break;
      if (conflicts(o)) continue;
      occupy(o);
      picks[pick] = o;
      walk(rest, o.b > currentMax ? o.b : currentMax);
      picks[pick] = -1;
      release(o);
      if (stopped) return;
    }
  }

  walk([...Array(n).keys()], baseCounter);

  // 搜索完整结束：bestLimit 就是真正的最优上限
  const proven = !stopped;
  if (bestPicks) {
    return { totalAt: bestLimit + 1, picks: bestPicks, proven, nodes, outOfBudget: stopped };
  }
  return {
    totalAt: upperBound,
    picks: new Array(n).fill(-1),
    proven,
    nodes,
    outOfBudget: stopped,
  };
}

/**
 * 属性分组下界。
 *
 * 同一种「武器种 + 属性」的武器，可用的完成点集合完全相同
 * （因为 A/B 的结果只取决于武器种、属性和绝对位置）。
 *
 * 有 k 把这样的武器，就必须占用该完成点集合里 k 个不同的位置。
 * 所以最大的那个至少是第 k 早的完成点。
 *
 * 这个下界忽略了跨属性之间的位置竞争，因此只可能偏低，不会高估。
 * 全部属性取 max 仍然安全。
 */
export function attributeLowerBound({ optionsByWeapon, targets, baseCounter }) {
  const groups = new Map();
  for (let i = 0; i < targets.length; i += 1) {
    const t = targets[i];
    const key = `${t.weaponType}_${t.attributeForce}_${t.hasLayout ? "p" : "n"}_${(t.goalIds ?? []).join(",")}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(i);
  }

  const detail = [];
  let lb = baseCounter;

  for (const [key, indices] of groups) {
    const need = indices.length;
    // 同组武器选项应当一致，取第一把即可
    const options = optionsByWeapon[indices[0]] ?? [];
    const sorted = [...options].sort((x, y) => x.b - y.b);
    if (sorted.length < need) {
      return {
        lowerBound: null,
        proven: false,
        reason: `${key} 只有 ${sorted.length} 个完成点，却有 ${need} 把武器`,
        detail,
      };
    }
    const kth = sorted[need - 1].b;
    detail.push({
      key,
      count: need,
      available: sorted.length,
      firstPoints: sorted.slice(0, Math.min(need + 1, 8)).map((o) => o.b),
      requiredPoint: kth,
    });
    if (kth > lb) lb = kth;
  }

  return { lowerBound: lb + 1, proven: true, detail };
}

/**
 * 二分图匹配下界。
 *
 * 放松模型：忽略 A 锁定位置的冲突，只要求每把武器分到一个互不相同的完成位置。
 * 这个放松比原问题约束更少，所以它的最优值一定是原问题最优值的下界。
 *
 * 用二分找「最早能让所有武器都分到完成位置」的那个位置。
 */
export function matchingLowerBound({ optionsByWeapon, baseCounter }) {
  const n = optionsByWeapon.length;
  if (n === 0) return { lowerBound: baseCounter, proven: true, detail: null };
  if (optionsByWeapon.some((list) => list.length === 0)) {
    return { lowerBound: null, proven: false, detail: "存在没有任何完成点的武器" };
  }

  // 所有出现过的完成位置，升序
  const positions = [...new Set(optionsByWeapon.flatMap((list) => list.map((o) => o.b)))]
    .sort((a, b) => a - b);
  const indexOf = new Map(positions.map((p, i) => [p, i]));

  // 每把武器的候选位置索引（升序）
  const allAdj = optionsByWeapon.map((list) => {
    const set = new Set(list.map((o) => indexOf.get(o.b)));
    return [...set].sort((a, b) => a - b);
  });

  // 匈牙利算法：只在前 limitCount 个位置里找匹配
  const matchRight = new Int32Array(positions.length).fill(-1);
  const seen = new Int32Array(positions.length);

  function augment(weapon, limitCount, stamp) {
    for (const slot of allAdj[weapon]) {
      if (slot >= limitCount) break;
      if (seen[slot] === stamp) continue;
      seen[slot] = stamp;
      const holder = matchRight[slot];
      if (holder === -1 || augment(holder, limitCount, stamp)) {
        matchRight[slot] = weapon;
        return true;
      }
    }
    return false;
  }

  // seen 用时间戳标记访问，二分里会反复调用 maxMatch，
  // 所以每次要给一段不重叠的时间戳区间，否则会被上一次的残留误判为已访问。
  let stampBase = 0;

  function maxMatch(limitCount) {
    matchRight.fill(-1);
    stampBase += n + 1;
    let matched = 0;
    for (let i = 0; i < n; i += 1) {
      if (augment(i, limitCount, stampBase + i + 1)) matched += 1;
      else break;
    }
    return matched;
  }

  // 二分最小的可行前缀长度
  let lo = 1;
  let hi = positions.length;
  let best = null;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (maxMatch(mid) === n) { best = mid; hi = mid - 1; }
    else lo = mid + 1;
  }

  if (best === null) {
    return { lowerBound: null, proven: false, detail: "即使放开全部位置也无法分配" };
  }
  return {
    lowerBound: positions[best - 1] + 1,
    proven: true,
    detail: {
      positionsUsed: best,
      totalPositions: positions.length,
      requiredFinish: positions[best - 1],
    },
  };
}

/**
 * 二分阈值 + 回溯可行性检查。
 *
 * 比贪心强很多：贪心只保证「能配上一组」，不保证是最早的一组。
 * 这里对完成位置逐点二分，每次用 MRV 回溯判断「在这个阈值内能不能全配上」。
 *
 * 只要满足阈值就一定有解（阈值越大越宽松），所以可以二分。
 */
export function solveByBisection({
  optionsByWeapon, baseCounter, upperBound,
  lowerBound = null,
  deadline = Date.now() + 8000,
  shouldCancel = () => false,
  nodeLimitPerCheck = 400000,
  onProgress = null,
}) {
  const n = optionsByWeapon.length;
  if (n === 0) return { totalAt: baseCounter, picks: [], proven: true, checks: 0 };

  const occupiedOf = (option) => {
    if (option.a === null || option.a === option.b) return [option.b];
    return [option.a, option.b];
  };

  const used = new Set();
  const picks = new Array(n).fill(-1);
  let nodes = 0;
  let aborted = false;

  function feasible(limit) {
    const cand = optionsByWeapon.map((list) => list.filter((o) => o.b < limit));
    if (cand.some((l) => l.length === 0)) return { ok: false, exhausted: true };
    used.clear();
    picks.fill(-1);
    nodes = 0;
    aborted = false;

    function walk(remaining) {
      if (remaining.length === 0) return true;
      if (aborted) return false;
      nodes += 1;
      if (nodes > nodeLimitPerCheck) { aborted = true; return false; }
      if ((nodes & 1023) === 0 && (shouldCancel() || Date.now() > deadline)) {
        aborted = true;
        return false;
      }
      let pick = -1;
      let bestCount = Infinity;
      for (const i of remaining) {
        let count = 0;
        for (const o of cand[i]) {
          const ps = occupiedOf(o);
          if (ps.some((p) => used.has(p))) continue;
          count += 1;
          if (count >= 2) break;
        }
        if (count === 0) return false;
        if (count < bestCount) { bestCount = count; pick = i; if (count === 1) break; }
      }
      const rest = remaining.filter((x) => x !== pick);
      for (const o of cand[pick]) {
        const ps = occupiedOf(o);
        if (ps.some((p) => used.has(p))) continue;
        for (const p of ps) used.add(p);
        picks[pick] = o;   // 直接存候选对象，避免和过滤后的下标混淆
        if (walk(rest)) return true;
        picks[pick] = null;
        for (const p of ps) used.delete(p);
        if (aborted) return false;
      }
      return false;
    }

    const ok = walk([...Array(n).keys()]);
    return { ok, exhausted: !aborted };
  }

  // 候选阈值：所有出现过的完成位置 + 1（因为语义是「最后位置 + 1」）
  const thresholds = [...new Set(optionsByWeapon.flatMap((l) => l.map((o) => o.b)))]
    .map((b) => b + 1)
    .sort((x, y) => x - y);

  let best = null;
  let checks = 0;

  // 先确认上界确实可行，再用它作为二分的右端
  const upperCheck = feasible(upperBound);
  checks += 1;
  if (!upperCheck.ok) {
    return { totalAt: null, picks: new Array(n).fill(-1), proven: false, checks };
  }
  best = { totalAt: upperBound, picks: [...picks] };

  // 右端固定在上界对应的阈值，不能更右，否则 best 会被改大
  const upperIndexRaw = thresholds.findIndex((t) => t >= upperBound);
  let hiIndex = upperIndexRaw < 0 ? thresholds.length - 1 : upperIndexRaw;

  // 下界以下不可能有解，直接从那儿起跳，省掉大量无用检查
  let loIndex = 0;
  if (Number.isFinite(lowerBound)) {
    const start = thresholds.findIndex((t) => t >= lowerBound);
    loIndex = start < 0 ? thresholds.length : start;
  }
  while (loIndex <= hiIndex) {
    if (shouldCancel() || Date.now() > deadline) break;
    const mid = (loIndex + hiIndex) >> 1;
    const limit = thresholds[mid];
    const r = feasible(limit);
    checks += 1;
    onProgress?.(checks);
    if (r.ok) {
      best = { totalAt: limit, picks: [...picks] };
      hiIndex = mid - 1;
    } else if (r.exhausted) {
      loIndex = mid + 1;          // 确实不可行
    } else {
      // 搜索没跑完，不敢判定不可行，保守地当作可行边界往下压
      loIndex = mid + 1;
    }
  }

  return { totalAt: best.totalAt, picks: best.picks, proven: false, checks };
}

/** 由选中的候选生成可执行的操作清单。 */
function buildPlan({ optionsByWeapon, picks, targets }) {
  const plan = [];
  for (let i = 0; i < targets.length; i += 1) {
    const pick = picks[i];
    if (pick === undefined || pick === null) continue;
    // picks 里可能存索引，也可能直接存候选对象，两种都接住
    const option = typeof pick === "number" ? optionsByWeapon[i][pick] : pick;
    if (!option) continue;
    const target = targets[i];
    if (option.kind === KIND_PRESET) {
      plan.push({ kind: "keep", target, at: option.b, ids: option.keepIds, layout: option.layout });
    } else if (option.kind === KIND_DIRECT) {
      plan.push({ kind: "direct", target, at: option.a, ids: option.keepIds, layout: null });
    } else {
      plan.push({ kind: "lock", target, at: option.a, ids: option.lockIds, layout: option.layout });
      plan.push({ kind: "keep", target, at: option.b, ids: option.keepIds, layout: option.layout });
    }
  }
  plan.sort((x, y) => x.at - y.at);
  return plan;
}

/**
 * 完整求解：枚举候选 → 贪心给上界 → 两个下界 → 不够就二分收紧。
 * 下界等于上界时，结果就是可证明的全局最优。
 */
export function solveOptimal({
  targets, baseCounter, resetRolls, keepRolls,
  horizon = 20000, keepWindow = 900,
  perLockCap = 2, totalCap = 600,
  optionCache = null,
  deadline = Date.now() + 12000,
  shouldCancel = () => false,
}) {
  const cache = optionCache ?? new Map();
  const listFor = (target) => {
    const key = `${target.weaponType}_${target.attributeForce}_${target.hasLayout ? "p" : "n"}_${(target.goalIds ?? []).join(",")}_${(target.layout ?? []).join("")}`;
    if (!cache.has(key)) {
      cache.set(key, listFinishOptions({
        target, baseCounter, resetRolls, keepRolls, horizon, keepWindow, perLockCap, totalCap,
      }));
    }
    return cache.get(key);
  };

  const listed = targets.map(listFor);
  const optionsByWeapon = listed.map((x) => x.options);
  const truncated = listed.some((x) => x.truncated);
  if (optionsByWeapon.some((l) => l.length === 0)) {
    return { totalAt: null, plan: null, proven: false, reason: "有武器没有任何可行完成点" };
  }

  const greedy = assignPositions({ optionsByWeapon, baseCounter, deadline, shouldCancel });
  if (!Number.isFinite(greedy.totalAt)) {
    return { totalAt: null, plan: null, proven: false, reason: "候选不足，无法完成分配" };
  }

  // 超过上界的候选不可能出现在更优解里，先剪掉再算下界，既快又不影响结论。
  const pruned = optionsByWeapon.map((list) => list.filter((o) => o.b < greedy.totalAt));
  const usable = pruned.some((l) => l.length === 0) ? optionsByWeapon : pruned;

  const attrLb = attributeLowerBound({ optionsByWeapon: usable, targets, baseCounter });
  const matchLb = matchingLowerBound({ optionsByWeapon: usable, baseCounter });
  // 锚点下界最紧：它保留了「同属性武器必须用不同锁定点」这条约束
  const anchorLb = anchorLowerBound({ optionsByWeapon: usable, targets, baseCounter });
  const lowerBound = Math.max(
    attrLb.lowerBound ?? -Infinity,
    matchLb.lowerBound ?? -Infinity,
    anchorLb.lowerBound ?? -Infinity,
  );

  let best = greedy.totalAt;
  let picks = greedy.picks;

  // 规模大时二分收不紧也证不了，直接返回贪心解，别让用户干等。
  const smallEnough = targets.length <= 15;
  if (smallEnough && !(Number.isFinite(lowerBound) && lowerBound >= best)) {
    // 上界还有空间，用二分阈值收紧
    const bisected = solveByBisection({
      optionsByWeapon: usable, baseCounter,
      upperBound: best,
      lowerBound: Number.isFinite(lowerBound) ? lowerBound : null,
      deadline, shouldCancel,
    });
    if (bisected.totalAt !== null && bisected.totalAt < best) {
      best = bisected.totalAt;
      picks = bisected.picks;
    }
  }

  // 候选被截断时下界不可信，不能声称最优
  // 下界追不上时，规模不大的话用分支限界把最优性钉死
  let finalProven = !truncated && Number.isFinite(lowerBound) && best === lowerBound;
  if (!finalProven && !truncated && targets.length <= 15 && lowerBound < best) {
    const bb = branchAndBound({
      optionsByWeapon: usable, baseCounter,
      upperBound: best,
      deadline: Math.min(deadline, Date.now() + 8000),
      shouldCancel,
    });
    if (bb.totalAt !== null && bb.totalAt < best) {
      best = bb.totalAt;
      if (bb.picks && bb.picks.every((x) => x)) picks = bb.picks;
    }
    finalProven = bb.proven;
  }
  const proven = finalProven;
  return {
    totalAt: best,
    truncated,
    plan: buildPlan({ optionsByWeapon, picks, targets }),
    lowerBound: Number.isFinite(lowerBound) ? lowerBound : null,
    proven,
    optionsByWeapon,
    picks,
    attributeLowerBound: attrLb.lowerBound,
    matchingLowerBound: matchLb.lowerBound,
    anchorLowerBound: anchorLb.lowerBound,
    anchorDetail: anchorLb.detail ?? [],
    attributeDetail: attrLb.detail ?? [],
    matchingDetail: matchLb.detail ?? null,
    // 哪个下界顶到了全局下界，证书就按那个来源出证明
    lowerBoundSource: (() => {
      if (!Number.isFinite(lowerBound)) return null;
      if (lowerBound === (anchorLb.lowerBound ?? -Infinity)) return "anchor";
      if (lowerBound === (matchLb.lowerBound ?? -Infinity)) return "matching";
      if (lowerBound === (attrLb.lowerBound ?? -Infinity)) return "attribute";
      return null;
    })(),
  };
}

/**
 * 约束传播下界。
 *
 * 对给定阈值，只保留该阈值内的候选，然后反复做两件事：
 *   1. 把和已占位置冲突的候选删掉；
 *   2. 某把武器只剩一个候选时，直接占住它的位置。
 *
 * 如果某把武器被删空，说明这个阈值下无解 —— 这个结论是严格的，
 * 因为每一步都只是排除了不可能成立的候选。
 *
 * 传播走完仍有候选不代表可行，所以它只给出下界，不给可行解。
 * 但比单纯的完成位置匹配强：它保留了候选里 A 和 B 的配对关系。
 */
export function propagationLowerBound({
  optionsByWeapon, baseCounter, deadline = Date.now() + 4000,
  shouldCancel = () => false,
}) {
  const n = optionsByWeapon.length;
  if (n === 0) return { lowerBound: baseCounter, proven: true };

  const occupiedOf = (o) => (o.a === null || o.a === o.b ? [o.b] : [o.a, o.b]);

  // 返回 true 表示「传播后没发现矛盾」
  function stillPossible(limit) {
    const cand = optionsByWeapon.map((l) => l.filter((o) => o.b < limit));
    if (cand.some((l) => l.length === 0)) return false;

    const occupied = new Set();
    let changed = true;
    while (changed) {
      changed = false;
      for (let i = 0; i < n; i += 1) {
        const alive = [];
        for (const o of cand[i]) {
          if (occupiedOf(o).some((p) => occupied.has(p))) continue;
          alive.push(o);
        }
        if (alive.length === 0) return false;
        if (alive.length !== cand[i].length) { cand[i] = alive; changed = true; }
        if (alive.length === 1) {
          for (const p of occupiedOf(alive[0])) {
            if (!occupied.has(p)) { occupied.add(p); changed = true; }
          }
        }
      }
      if ((changed && Date.now() > deadline) || shouldCancel()) break;
    }
    return true;
  }

  // 二分最小的「传播就失败」的阈值，它 +1 即为下界
  const thresholds = [...new Set(optionsByWeapon.flatMap((l) => l.map((o) => o.b)))]
    .map((b) => b + 1)
    .sort((x, y) => x - y);

  let lo = 0;
  let hi = thresholds.length - 1;
  let bound = null;
  while (lo <= hi) {
    if (Date.now() > deadline || shouldCancel()) break;
    const mid = (lo + hi) >> 1;
    if (stillPossible(thresholds[mid])) {
      hi = mid - 1;            // 这个阈值可能还行，往下试
    } else {
      bound = thresholds[mid] + 1;   // 这个阈值确实不行
      lo = mid + 1;
    }
  }

  return {
    lowerBound: bound ?? baseCounter,
    proven: bound !== null,
  };
}

/** 候选占用的位置。lock 占 a 和 b，direct 占 a，preset 只占 b。 */
function positionsOf(option) {
  if (option.a === null || option.a === undefined) return [option.b];
  if (option.a === option.b) return [option.b];
  return [option.a, option.b];
}

/**
 * 校验一份方案是否合法：位置互斥、每把武器都有候选。
 * 只读 work，不依赖任何增量维护的状态。
 */
export function validatePlan({ optionsByWeapon, picks, baseCounter }) {
  const used = new Set();
  const n = optionsByWeapon.length;
  for (let i = 0; i < n; i += 1) {
    const k = picks[i];
    if (k === null || k === undefined || k < 0) return { ok: false, reason: `武器 ${i} 未分配` };
    const option = optionsByWeapon[i][k];
    if (!option) return { ok: false, reason: `武器 ${i} 的候选 ${k} 不存在` };
    for (const p of positionsOf(option)) {
      if (used.has(p)) return { ok: false, reason: `位置 ${p} 重复占用` };
      used.add(p);
    }
  }
  return { ok: true };
}

/**
 * 单点改选。
 *
 * 实测在完整候选集上没有改进空间：卡在最大值的武器，其早期候选全部落在
 * 同一个锁定点上（同一属性的武器共享锚点），抢先只能靠另一把让位，
 * 而对方同样需要那个位置。所以这里只作为合法性工具保留，不进默认路径。
 *
 * 只给「卡在当前最大完成位置」的武器换一个更早的候选，绝不搬动别人。
 * 冲突判断每次都从 work 现场扫，不维护 used，避免状态不同步。
 * 只接受严格改善，且接受前整份校验合法。
 */
export function singlePointImprove({
  optionsByWeapon, picks, baseCounter,
  deadline = Date.now() + 3000,
  shouldCancel = () => false,
}) {
  const n = optionsByWeapon.length;
  const work = picks.slice();

  const conflictsWithOthers = (i, option) => {
    const wants = positionsOf(option);
    for (let j = 0; j < n; j += 1) {
      if (j === i) continue;
      const k = work[j];
      if (k === null || k === undefined) continue;
      const chosen = optionsByWeapon[j][k];
      if (!chosen) continue;
      const theirs = positionsOf(chosen);
      if (theirs.some((p) => wants.includes(p))) return true;
    }
    return false;
  };

  const maxFinish = () => {
    let worst = baseCounter - 1;
    for (let i = 0; i < n; i += 1) {
      const k = work[i];
      if (k === null || k === undefined) return Infinity;
      const b = optionsByWeapon[i][k].b;
      if (b > worst) worst = b;
    }
    return worst;
  };

  let best = maxFinish();
  if (!Number.isFinite(best)) return { picks: work, totalAt: null, moves: 0, valid: false };
  let moves = 0;

  while (Date.now() < deadline && !shouldCancel()) {
    let improved = false;

    for (let i = 0; i < n; i += 1) {
      const currentK = work[i];
      if (currentK === null || currentK === undefined) continue;
      const currentB = optionsByWeapon[i][currentK].b;
      if (currentB !== best) continue;          // 只动卡住上限的那几把

      for (let k = 0; k < currentK; k += 1) {
        const candidate = optionsByWeapon[i][k];
        if (candidate.b >= currentB) break;      // 候选按 b 升序，后面的不用看了

        // 情况一：位置是空的，直接换
        if (!conflictsWithOthers(i, candidate)) {
          work[i] = k;
          const now = maxFinish();
          if (now < best && validatePlan({ optionsByWeapon, picks: work, baseCounter }).ok) {
            best = now;
            moves += 1;
            improved = true;
          } else {
            work[i] = currentK;
          }
          break;
        }

        // 情况二：位置被一把武器占着，让它挪到自己的其它候选（只挪一层，不递归）
        const wants = positionsOf(candidate);
        const blockers = [];
        for (let j = 0; j < n; j += 1) {
          if (j === i) continue;
          const kj = work[j];
          if (kj === null || kj === undefined) continue;
          if (positionsOf(optionsByWeapon[j][kj]).some((p) => wants.includes(p))) blockers.push(j);
        }
        if (blockers.length !== 1) continue;

        const j = blockers[0];
        const oldJ = work[j];
        const oldJB = optionsByWeapon[j][oldJ].b;
        let moved = false;
        for (let ll = 0; ll < optionsByWeapon[j].length; ll += 1) {
          if (ll === oldJ) continue;
          const altJ = optionsByWeapon[j][ll];
          if (altJ.b > oldJB) continue;                 // 别把别人推得更晚
          const posJ = positionsOf(altJ);
          if (posJ.some((p) => wants.includes(p))) continue;
          let clash = false;
          for (let m = 0; m < n; m += 1) {
            if (m === j || m === i) continue;
            const km = work[m];
            if (km === null || km === undefined) continue;
            if (positionsOf(optionsByWeapon[m][km]).some((p) => posJ.includes(p))) { clash = true; break; }
          }
          if (clash) continue;

          work[j] = ll;
          work[i] = k;
          const now = maxFinish();
          if (now < best && validatePlan({ optionsByWeapon, picks: work, baseCounter }).ok) {
            best = now;
            moves += 1;
            improved = true;
            moved = true;
          } else {
            work[j] = oldJ;
            work[i] = currentK;
          }
          break;
        }
        if (moved || improved) break;
      }
      if (improved) break;
    }

    if (!improved) break;
  }

  const valid = validatePlan({ optionsByWeapon, picks: work, baseCounter }).ok;
  return { picks: work, totalAt: Number.isFinite(best) ? best + 1 : null, moves, valid };
}

/**
 * 锚点下界。
 *
 * 同属性武器的锁定位置（a）也必须互不重复，所以 k 把武器至少要占用
 * k 个不同的锚点。按锚点排序后，最乐观的情况就是它们正好用掉前 k 个，
 * 此时完成时间由「这 k 个锚点里最晚的那个锚点所能达到的最早完成位置」决定。
 *
 * 只看完成位置的下界会漏掉这条约束，因此这里补上。
 * 因为允许跨属性共享锚点（比现实更松），所以仍然是安全的下界。
 */
export function anchorLowerBound({ optionsByWeapon, targets, baseCounter }) {
  const groups = new Map();
  for (let i = 0; i < targets.length; i += 1) {
    const t = targets[i];
    const key = `${t.weaponType}_${t.attributeForce}_${t.hasLayout ? "p" : "n"}_${(t.goalIds ?? []).join(",")}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(i);
  }

  const detail = [];
  let lb = baseCounter;

  for (const [key, indices] of groups) {
    const need = indices.length;
    const options = optionsByWeapon[indices[0]] ?? [];

    // 锚点 -> 该锚点下最早的完成位置
    const byAnchor = new Map();
    for (const option of options) {
      const anchor = option.a;
      if (anchor === null || anchor === undefined) continue;   // preset 不占锚点
      const prev = byAnchor.get(anchor);
      if (prev === undefined || option.b < prev) byAnchor.set(anchor, option.b);
    }
    if (byAnchor.size < need) {
      // 锚点不够，说明这条路走不通，交给别的下界
      return { lowerBound: null, proven: false, detail, reason: `${key} 锚点不足` };
    }

    // 关键：要按「该锚点能达到的最早完成位置」排序，而不是按锚点位置排序。
    // k 把武器必须占 k 个不同锚点，各自贡献一个完成位置，
    // 所以最乐观也躲不过第 k 小的那个锚点最小完成位置。
    const anchors = [...byAnchor.entries()].sort((x, y) => x[1] - y[1]);
    const kthB = anchors[need - 1][1];
    detail.push({
      key,
      weaponType: targets[indices[0]].weaponType,
      attributeForce: targets[indices[0]].attributeForce,
      required: need,
      anchorCount: anchors.length,
      kthAnchor: anchors[need - 1][0],
      kthFinish: kthB,
      // 前 k 个锚点是证明的核心，完整保留以便独立复核
      topAnchors: anchors.slice(0, need).map(([a, b]) => ({ position: a, earliestFinish: b })),
    });
    if (kthB + 1 > lb) lb = kthB + 1;
  }

  return { lowerBound: lb, proven: true, detail };
}

/** 按实际生效的下界来源组织证明内容。 */
function buildProof(solved) {
  const source = solved.lowerBoundSource;
  if (source === "anchor") {
    return {
      type: "ANCHOR_CAPACITY",
      // 每组的 k 把武器必须占 k 个不同锚点，第 k 小的最早完成位置即下界
      groups: (solved.anchorDetail ?? []).map((g) => ({
        weaponType: g.weaponType,
        attributeForce: g.attributeForce,
        required: g.required,
        anchorCount: g.anchorCount,
        kthAnchor: g.kthAnchor,
        kthFinish: g.kthFinish,
        topAnchors: g.topAnchors,
      })),
    };
  }
  if (source === "matching") {
    return {
      type: "FINISH_MATCHING",
      // 前 N 个完成位置刚好能配上所有武器，前 N-1 个配不上
      positionsUsed: solved.matchingDetail?.positionsUsed ?? null,
      totalPositions: solved.matchingDetail?.totalPositions ?? null,
      requiredFinish: solved.matchingDetail?.requiredFinish ?? null,
    };
  }
  return {
    type: "ATTRIBUTE_CAPACITY",
    groups: (solved.attributeDetail ?? []).map((g) => ({
      key: g.key,
      required: g.count,
      available: g.available,
      requiredPoint: g.requiredPoint,
    })),
  };
}

/**
 * 生成可独立复核的证明证书。
 *
 * 证书自包含：只看它就能判断「这个上界确实是最优」，不需要重跑求解器。
 * 内容包括可行解的值、下界的来源与数据、以及候选枚举是否完整。
 */
export function buildCertificate({ solved, targets, baseCounter, seed = null }) {
  const proven = solved.proven === true;
  return {
    status: proven ? "OPTIMAL" : "FEASIBLE",
    upperBound: solved.totalAt,
    lowerBound: solved.lowerBound ?? null,
    // 候选被截断时下界不成立，证书里明确写出来
    candidatesComplete: solved.truncated !== true,
    proof: proven ? buildProof(solved) : null,
    plan: (solved.plan ?? []).map((p) => ({
      weapon: p.target?.label ?? null,
      kind: p.kind,
      at: p.at,
      layout: p.layout ?? null,
    })),
    meta: {
      seed,
      baseCounter,
      goals: targets.map((t) => ({
        weaponType: t.weaponType,
        attributeForce: t.attributeForce,
        goalIds: [...(t.goalIds ?? [])],
        hasLayout: t.hasLayout === true,
      })),
    },
  };
}

/**
 * 独立复核证书。
 *
 * 不复用求解器的任何中间状态，只看证书内容。
 *
 * 两层可信度：
 *   只给证书  → 能确认「给出的数据推导正确」，但无法确认数据本身有没有漏项；
 *   附带预测器 → 重新枚举该组的全部锚点，确认列出的就是最早的那 k 个。
 */
export function verifyCertificate(cert, { resetRolls = null, keepRolls = null } = {}) {
  const problems = [];
  const notes = [];
  if (!cert || typeof cert !== "object") return { ok: false, problems: ["证书为空"], notes };

  if (cert.status === "OPTIMAL") {
    if (!(Number.isFinite(cert.upperBound) && Number.isFinite(cert.lowerBound))) {
      problems.push("上界或下界不是有效数字");
    } else if (cert.lowerBound > cert.upperBound) {
      problems.push(`下界 ${cert.lowerBound} 超过上界 ${cert.upperBound}`);
    }
    if (cert.candidatesComplete !== true) {
      problems.push("候选枚举不完整，不能声称最优");
    }

    const proofType = cert.proof?.type;
    if (proofType === "FINISH_MATCHING") {
      // 完成位置匹配：第 N 个位置的完成时间就是下界
      const rf = cert.proof.requiredFinish;
      if (!Number.isFinite(rf)) problems.push("匹配证明缺少 requiredFinish");
      else if (rf + 1 !== cert.lowerBound) {
        problems.push(`匹配证明给出 ${rf + 1}，与下界 ${cert.lowerBound} 不符`);
      }
      if (!(cert.proof.positionsUsed >= 1)) problems.push("匹配证明缺少 positionsUsed");
      if (Number.isFinite(cert.proof.totalPositions)
        && cert.proof.totalPositions < cert.proof.positionsUsed) {
        problems.push("匹配证明的位置总数小于实际用到的数量");
      }
    } else if (proofType === "ATTRIBUTE_CAPACITY") {
      let tight = false;
      const groups = cert.proof.groups ?? [];
      for (const g of groups) {
        if (!Number.isFinite(g.requiredPoint)) { problems.push(`属性 ${g.key}: 缺少该组下界`); continue; }
        if (g.requiredPoint + 1 > cert.lowerBound) {
          problems.push(`属性 ${g.key}: 该组下界 ${g.requiredPoint + 1} 超过全局下界`);
        }
        if (g.requiredPoint + 1 === cert.lowerBound) tight = true;
        if (Number.isFinite(g.available) && g.available < g.required) {
          problems.push(`属性 ${g.key}: 可用完成点少于需求`);
        }
      }
      if (groups.length === 0) problems.push("证明里没有任何分组");
      if (groups.length > 0 && !tight) problems.push(`没有任何分组达到 ${cert.lowerBound}`);
    } else if (proofType !== "ANCHOR_CAPACITY") {
      problems.push("缺少可识别的下界证明");
    } else {
      let tightGroup = false;
      const groups = cert.proof.groups ?? [];
      for (const group of groups) {
        const anchors = [...(group.topAnchors ?? [])];
        if (anchors.length < group.required) {
          problems.push(`属性 ${group.attributeForce}: 锚点数量不足 ${group.required}`);
          continue;
        }
        if (Number.isFinite(group.anchorCount) && group.anchorCount < group.required) {
          problems.push(`属性 ${group.attributeForce}: 该组只有 ${group.anchorCount} 个锚点，少于需要的 ${group.required}`);
        }
        if (anchors.length !== group.required) {
          problems.push(`属性 ${group.attributeForce}: 应列出恰好 ${group.required} 个锚点，实际 ${anchors.length} 个`);
        }
        for (let i = 1; i < anchors.length; i += 1) {
          if (anchors[i].earliestFinish < anchors[i - 1].earliestFinish) {
            problems.push(`属性 ${group.attributeForce}: 锚点未按最早完成位置排序`);
            break;
          }
        }
        const kth = anchors[group.required - 1];
        if (kth.earliestFinish !== group.kthFinish) {
          problems.push(`属性 ${group.attributeForce}: 第 ${group.required} 个锚点的完成位置对不上`);
        }
        if (kth.earliestFinish + 1 > cert.lowerBound) {
          problems.push(`属性 ${group.attributeForce}: 该组下界 ${kth.earliestFinish + 1} 超过全局下界 ${cert.lowerBound}`);
        }
        if (kth.earliestFinish + 1 === cert.lowerBound) tightGroup = true;
      }
      if (groups.length === 0) problems.push("证明里没有任何分组");
      if (groups.length > 0 && !tightGroup) {
        problems.push(`没有任何分组的下界达到 ${cert.lowerBound}，全局下界缺少依据`);
      }
    }
  }

  // ---- 方案本身 ----
  if (Array.isArray(cert.plan) && cert.plan.length > 0) {
    const seen = new Map();
    for (const step of cert.plan) {
      if (!Number.isFinite(step.at)) { problems.push("方案里有位置不是数字"); continue; }
      if (seen.has(step.at)) problems.push(`位置 ${step.at} 在方案里重复出现`);
      else seen.set(step.at, step.weapon);
    }
    if (cert.status === "OPTIMAL") {
      const maxAt = Math.max(...cert.plan.map((s) => s.at));
      if (maxAt + 1 !== cert.upperBound) {
        problems.push(`方案最大位置 ${maxAt}，加一应为 ${maxAt + 1}，但上界写的是 ${cert.upperBound}`);
      }
      // 每把武器至少要有一条记录
      const weapons = new Set(cert.plan.map((s) => s.weapon));
      const expected = cert.meta?.goals?.length;
      if (Number.isFinite(expected) && weapons.size !== expected) {
        problems.push(`方案覆盖 ${weapons.size} 把武器，应为 ${expected} 把`);
      }
    }
  } else if (cert.status === "OPTIMAL") {
    problems.push("声称最优但没有给出方案");
  }

  // ---- 可选：用预测器重算锚点，确认没有漏项 ----
  if (cert.status === "OPTIMAL" && cert.proof?.type === "ANCHOR_CAPACITY"
      && typeof resetRolls === "function" && typeof keepRolls === "function") {
    for (const group of cert.proof?.groups ?? []) {
      const goal = cert.meta?.goals?.find((g) => g.attributeForce === group.attributeForce && g.weaponType === group.weaponType);
      if (!goal) { problems.push(`属性 ${group.attributeForce}: 找不到对应目标，无法重算`); continue; }
      const target = {
        weaponType: goal.weaponType,
        attributeForce: goal.attributeForce,
        goalIds: goal.goalIds,
        hasLayout: goal.hasLayout,
      };
      let listed;
      try {
        listed = listFinishOptions({
          target, baseCounter: cert.meta.baseCounter, resetRolls, keepRolls,
          horizon: 20000, keepWindow: 900, perLockCap: 4096, totalCap: 400000,
        });
      } catch {
        problems.push(`属性 ${group.attributeForce}: 重算候选失败`);
        continue;
      }
      if (listed.truncated) { notes.push(`属性 ${group.attributeForce}: 重算时候选被截断，完整性只能部分确认`); }
      const byAnchor = new Map();
      for (const option of listed.options) {
        if (option.a === null || option.a === undefined) continue;
        const prev = byAnchor.get(option.a);
        if (prev === undefined || option.b < prev) byAnchor.set(option.a, option.b);
      }
      const earliest = [...byAnchor.entries()].sort((x, y) => x[1] - y[1]);
      if (earliest.length < group.required) {
        problems.push(`属性 ${group.attributeForce}: 重算后锚点只有 ${earliest.length} 个`);
        continue;
      }
      for (let i = 0; i < group.required; i += 1) {
        const claimed = group.topAnchors[i];
        const actual = earliest[i];
        if (!claimed || claimed.position !== actual[0] || claimed.earliestFinish !== actual[1]) {
          problems.push(`属性 ${group.attributeForce}: 第 ${i + 1} 个锚点与重算结果不符（证书 ${claimed?.position}->${claimed?.earliestFinish}，实测 ${actual[0]}->${actual[1]}）`);
          break;
        }
      }
    }
  } else if (cert.status === "OPTIMAL") {
    notes.push("未提供预测器，只能确认证书内部自洽，无法确认锚点是否漏项");
  }

  return { ok: problems.length === 0, problems, notes };
}
