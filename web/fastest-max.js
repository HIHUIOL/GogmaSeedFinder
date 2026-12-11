/**
 * 最速极限制图模块
 *
 * 机制（已与用户逐条确认）：
 *  1. 洗词条（复原 / reset）：5 格系统全部重随。结果按计数器位置固定。
 *  2. 洗等级（保词条 / keep）：锁定某组 5 格系统排列，只重抽 II/III/EX。
 *     系统构成不变；等级可能升也可能降。
 *  3. 同一系统构成、不同排列（攻攻斩攻攻 vs 攻斩攻攻攻）洗等级结果不同。
 *  4. 一次抽选只能服务一把武器；多把武器共享同一计数器。
 *  5. 只有洗出的系统构成与目标构成一致时，切洗等级才有意义。
 *  6. 目标是一个多重集：只要出现这 5 个词条即可，顺序不限。
 */

export const MAX_EX_PER_CATEGORY = 2;

export function categoryOf(bonusId) {
  if ([8, 12, 15].includes(bonusId)) return 0;
  if ([9, 13, 16].includes(bonusId)) return 1;
  if ([11, 14].includes(bonusId)) return 2;
  if ([6, 10].includes(bonusId)) return 3;
  throw new Error(`unknown bonus id: ${bonusId}`);
}

/** 多重集比较：目标与结果必须完全一致（数量与种类）。 */
export function matchesGoalMultiset(ids, goalCounts) {
  if (ids.length !== 5) return false;
  const counts = new Map();
  for (const id of ids) counts.set(id, (counts.get(id) ?? 0) + 1);
  if (counts.size !== goalCounts.size) return false;
  for (const [id, need] of goalCounts) {
    if ((counts.get(id) ?? 0) !== need) return false;
  }
  return true;
}

/** 目标构成（各系统占几格）。洗等级不改变系统，故构成必须一致。 */
export function categoryProfile(items) {
  const profile = new Map();
  for (const item of items) {
    const category = typeof item === "number" ? categoryOf(item) : item;
    profile.set(category, (profile.get(category) ?? 0) + 1);
  }
  return profile;
}

export function sameCategoryProfile(ids, goalCategoryProfile) {
  const profile = categoryProfile(ids);
  if (profile.size !== goalCategoryProfile.size) return false;
  for (const [category, count] of profile) {
    if (goalCategoryProfile.get(category) !== count) return false;
  }
  return true;
}

/** 把 id 数组转成洗等级需要的系统排列。 */
export function layoutOf(ids) {
  return ids.map((id) => categoryOf(id));
}

/**
 * 全局最適スケジューリング。
 *
 * ルール（確定済み）：
 *  - 1つのカウンター位置は1本の武器にしか使えない
 *  - 操作A（リセット）で構成が一致したら、その位置はその武器のもの
 *  - 操作B（同じ構成で再復元）で洗い切った位置もその武器のもの
 *  - Aがいきなり目標5枠を出したら、その1回で完了
 *  - Aの後は他の武器に切り替えてよく、あとで戻ってBを実行してよい
 *  - 目的：全武器が揃う最終カウンター位置の最小化
 *
 * 「各武器の最適A/Bを個別に求めて繋ぐ」ことはしない。
 * 位置の取り合いがあるため、全武器を同時に見て並べる必要がある。
 * よって任意の時点で「Aを1本」「Bを1本」を選べる深さ優先探索＋分枝限定で解く。
 */

const CANCEL = Symbol("cancelled");

export async function solveGlobalOptimal({
  targets, baseCounter, resetRolls, keepRolls, horizon = 6000, lookahead = 600,
  shouldCancel = () => false, onProgress = null, timeBudgetMs = 4000,
}) {
  const at = (buf, index) => Array.from(buf.slice(index * 5, index * 5 + 5));
  const deadline = Date.now() + timeBudgetMs;

  // 目標は1回だけ前計算する。
  const goals = new Map();
  for (const target of targets) {
    const counts = new Map();
    for (const id of target.goalIds) counts.set(id, (counts.get(id) ?? 0) + 1);
    goals.set(target, { counts, profile: categoryProfile(target.goalIds) });
  }

  // 同じ問い合わせを何度も走らせない。
  const lockCache = new Map();
  const keepCache = new Map();
  const CHUNK = 400;

  function findLock(target, from) {
    // 武器種・属性まで含める。これが抜けると別武器の結果を拾ってしまう。
    const key = `${target.weaponType}_${target.attributeForce}_${target.goalIds.join(",")}|${from}`;
    if (lockCache.has(key)) return lockCache.get(key);
    const goal = goals.get(target);
    // 最初の構成一致だけで決めず、複数の候補について
    // 「その位置で確保してから洗い切るまでの合計」を比べる。
    // 並び順が違うと洗い上がりが大きく変わるため、最初の1つに固定すると損をする。
    let best = null;
    outer: for (let offset = 0; offset < horizon; offset += CHUNK) {
      const span = Math.min(CHUNK, horizon - offset);
      const rolls = resetRolls({ target, counter: from + offset, count: span });
      for (let i = 0; i < span; i += 1) {
        const ids = at(rolls, i);
        const steps = offset + i + 1;
        // ここより後で見つかる解は、少なくとも steps 歩必要なので打ち切れる。
        if (best && best.total <= steps) break outer;
        if (matchesGoalMultiset(ids, goal.counts)) {
          best = { kind: "direct", steps, ids, to: from + steps, total: steps };
          break outer;
        }
        if (!sameCategoryProfile(ids, goal.profile)) continue;
        const layout = layoutOf(ids);
        const keep = findKeep(target, from + steps, layout);
        if (!keep) continue;
        const total = steps + keep.steps;
        if (!best || total < best.total) {
          best = {
            kind: "lock", steps, ids, layout, to: from + steps,
            keepSteps: keep.steps, keepIds: keep.ids, total,
          };
        }
      }
    }
    lockCache.set(key, best);
    return best;
  }

  function findKeep(target, from, layout) {
    const key = `${target.weaponType}_${target.attributeForce}_${target.goalIds.join(",")}|${layout.join("")}|${from}`;
    if (keepCache.has(key)) return keepCache.get(key);
    const goal = goals.get(target);
    let result = null;
    outer: for (let offset = 0; offset < lookahead; offset += 200) {
      const span = Math.min(200, lookahead - offset);
      const kept = keepRolls({ target, counter: from + offset, layout, count: span });
      for (let i = 0; i < span; i += 1) {
        const ids = at(kept, i);
        if (!ids.every((id, slot) => categoryOf(id) === layout[slot])) continue;
        if (matchesGoalMultiset(ids, goal.counts)) {
          result = { steps: offset + i + 1, ids, to: from + offset + i + 1 };
          break outer;
        }
      }
    }
    keepCache.set(key, result);
    return result;
  }

  // ---- 初期上界：素直な直列方式で早めに良い手を作る ----
  // すでに構成を持つ武器は、リセットを挟まず最初に洗ってしまえる。
  function greedySerial(order) {
    let position = baseCounter;
    const plan = [];
    const preset = order.filter((t) => t.hasLayout && Array.isArray(t.layout));
    for (const target of preset) {
      const keep = findKeep(target, position, target.layout);
      if (!keep) return null;
      plan.push({ kind: "keep", target, from: position, to: keep.to, ids: keep.ids, layout: target.layout, preset: true });
      position = keep.to;
    }
    for (const target of order.filter((t) => !preset.includes(t))) {
      const lock = findLock(target, position);
      if (!lock) return null;
      if (lock.kind === "direct") {
        plan.push({ kind: "direct", target, from: position, to: lock.to, ids: lock.ids });
        position = lock.to;
        continue;
      }
      plan.push({ kind: "lock", target, from: position, to: lock.to, ids: lock.ids, layout: lock.layout });
      const keep = findKeep(target, lock.to, lock.layout);
      if (!keep) return null;
      plan.push({ kind: "keep", target, from: lock.to, to: keep.to, ids: keep.ids, layout: lock.layout });
      position = keep.to;
    }
    return { totalAt: position, plan };
  }

  // 全員の構成を先に確保してから洗い切る方式。探索の初期上界として優秀。
  function greedyStaged() {
    let position = baseCounter;
    const plan = [];
    const locked = [];
    const pending = targets.filter((t) => !(t.hasLayout && Array.isArray(t.layout)));
    // すでに構成を持つ武器は最初から確保済みとして扱う。
    for (const target of targets) {
      if (target.hasLayout && Array.isArray(target.layout)) {
        locked.push({ target, layout: [...target.layout], lockFrom: baseCounter, preset: true });
      }
    }
    while (pending.length > 0) {
      let pick = -1;
      let pickLock = null;
      for (let i = 0; i < pending.length; i += 1) {
        const lock = findLock(pending[i], position);
        if (!lock) continue;
        if (pick === -1 || lock.steps < pickLock.steps) { pick = i; pickLock = lock; }
      }
      if (pick === -1) return null;
      const target = pending.splice(pick, 1)[0];
      if (pickLock.kind === "direct") {
        plan.push({ kind: "direct", target, from: position, to: pickLock.to, ids: pickLock.ids });
        position = pickLock.to;
      } else {
        plan.push({ kind: "lock", target, from: position, to: pickLock.to, ids: pickLock.ids, layout: pickLock.layout });
        position = pickLock.to;
        locked.push({ target, layout: pickLock.layout, lockFrom: position });
      }
    }
    while (locked.length > 0) {
      let pick = -1;
      let pickKeep = null;
      for (let i = 0; i < locked.length; i += 1) {
        const keep = findKeep(locked[i].target, position, locked[i].layout);
        if (!keep) continue;
        if (pick === -1 || keep.steps < pickKeep.steps) { pick = i; pickKeep = keep; }
      }
      if (pick === -1) return null;
      const item = locked.splice(pick, 1)[0];
      plan.push({ kind: "keep", target: item.target, from: position, to: pickKeep.to, ids: pickKeep.ids, layout: item.layout, lockFrom: item.lockFrom, preset: item.preset });
      position = pickKeep.to;
    }
    return { totalAt: position, plan };
  }

  let best = null;
  const seeds = [targets, [...targets].reverse()];
  for (const order of seeds) {
    if (shouldCancel()) return null;
    const trial = greedySerial(order);
    if (trial && (!best || trial.totalAt < best.totalAt)) best = trial;
  }
  const staged = greedyStaged();
  if (staged && (!best || staged.totalAt < best.totalAt)) best = staged;
  await onProgress?.({ phase: "bound", totalAt: best?.totalAt ?? null });
  if (shouldCancel()) return null;

  // ---- 分枝限定探索 ----
  let nodes = 0;
  let nextYield = 0;
  let outOfTime = false;

  async function dfs(position, locked, remaining, plan) {
    nodes += 1;
    if (nodes >= nextYield) {
      nextYield = nodes + 400;
      if (shouldCancel()) throw CANCEL;
      if (Date.now() > deadline) { outOfTime = true; throw CANCEL; }
      await onProgress?.({ phase: "search", nodes, best: best?.totalAt ?? null });
    }
    if (position >= (best?.totalAt ?? Infinity)) return;
    if (remaining.length === 0 && locked.length === 0) {
      if (!best || position < best.totalAt) best = { totalAt: position, plan: [...plan] };
      return;
    }
    // 下界：未確保は最低2歩（A+B）、確保済みは最低1歩。
    const lower = position + remaining.length * 2 + locked.length;
    if (lower >= (best?.totalAt ?? Infinity)) return;

    // すでに構成を持っていても、その並びが最速とは限らない。
    // 並びを捨てて引き直したほうが早く洗い切れる場合があるので、その分岐も試す。
    for (let i = 0; i < locked.length; i += 1) {
      const item = locked[i];
      if (!item.preset) continue;
      await dfs(position, locked.filter((_, j) => j !== i), [...remaining, item.target], plan);
    }

    // B を先に試す：所要が短く、早く完成するため上界が縮みやすい。
    for (let i = 0; i < locked.length; i += 1) {
      const item = locked[i];
      const keep = findKeep(item.target, position, item.layout);
      if (!keep) continue;
      plan.push({ kind: "keep", target: item.target, from: position, to: keep.to, ids: keep.ids, layout: item.layout, lockFrom: item.lockFrom, preset: item.preset === true });
      await dfs(keep.to, locked.filter((_, j) => j !== i), remaining, plan);
      plan.pop();
    }
    // A を試す。
    for (let i = 0; i < remaining.length; i += 1) {
      const target = remaining[i];
      const lock = findLock(target, position);
      if (!lock) continue;
      const rest = remaining.filter((_, j) => j !== i);
      if (lock.kind === "direct") {
        plan.push({ kind: "direct", target, from: position, to: lock.to, ids: lock.ids });
        await dfs(lock.to, locked, rest, plan);
        plan.pop();
      } else {
        plan.push({ kind: "lock", target, from: position, to: lock.to, ids: lock.ids, layout: lock.layout });
        await dfs(lock.to, [...locked, { target, layout: lock.layout, lockFrom: position }], rest, plan);
        plan.pop();
      }
    }
  }

  // すでに目標の系統構成を持っている武器は、リセット不要でいきなり洗える。
  const presetLocked = [];
  const needsLock = [];
  for (const target of targets) {
    if (target.hasLayout && Array.isArray(target.layout) && target.layout.length === 5) {
      presetLocked.push({ target, layout: [...target.layout], lockFrom: baseCounter, preset: true });
    } else {
      needsLock.push(target);
    }
  }

  try {
    await dfs(baseCounter, presetLocked, needsLock, []);
  } catch (error) {
    if (error !== CANCEL) throw error;
  }

  await onProgress?.({ phase: "done", nodes, outOfTime, totalAt: best?.totalAt ?? null });
  if (!best) return null;
  // 渲染層と共通の形に揃える：{kind, target, at, ids, layout}
  // step.to は「その操作を終えた直後の位置」なので、
  // 実際に使った位置（to - 1）に揃える。分配モデルと表現を一致させる。
  const normalized = best.plan.map((step) => ({
    kind: step.kind,
    target: step.target,
    at: step.to - 1,
    ids: step.ids,
    layout: step.layout ?? null,
  }));
  return { totalAt: best.totalAt, plan: normalized, nodes, outOfTime };
}
