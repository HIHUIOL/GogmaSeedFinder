/**
 * 精确求解器：多武器共享计数器的最短完成调度
 *
 * ────────────────────────────────────────────────
 * 一、状态模型
 * 每把武器处于三种状态之一：
 *
 *   U   未锁定。可以执行 A。
 *   L   已锁定某个排列（可能来自 A，也可能是出厂自带）。保存具体排列。
 *       A 与 B 都可以执行 —— 游戏里两个按钮随时都能点，各占一个位置。
 *   DONE 已完成，不再参与。
 *
 * 转移表：
 *
 *   U --A(不匹配)-->      U
 *   U --A(构成匹配)-->     L(本次排列)
 *   U --A(完全命中)-->     DONE
 *
 *   L --A(不匹配)-->       U        （放弃当前排列）
 *   L --A(构成匹配)-->     L(新排列)
 *   L --A(完全命中)-->     DONE
 *
 *   L --B(失败)-->         L
 *   L --B(命中)-->         DONE
 *
 * 出厂自带排列只是「初始状态就是 L(layout)」，转移与洗出来的排列完全相同，
 * 因此状态签名不需要区分排列来源。
 *
 * ────────────────────────────────────────────────
 * 二、搜索模型
 * ────────────────────────────────────────────────
 * 每个计数器位置只分配给一把武器，只执行一次 A 或 B，随后位置 +1。
 * 不做任何跳跃：每次转移就是「一个位置 + 一个操作」。
 *
 * 用 A* 求最短路径：
 *
 *   g(s) = 从起点到 s 已消耗的位置数
 *   h(s) = 尚未完成的武器数量
 *   f(s) = g(s) + h(s)
 *
 * h 的可采纳性：每把未完成武器至少还要执行一次操作（A 或 B），
 * 而这些操作各占一个位置，所以真实剩余代价 ≥ 未完成武器数。
 * 因此 h 从不高估，f 是真实完成位置的合法下界。
 *
 * h 的一致性：一次操作最多让一把武器完成，所以
 *   h(s') ≥ h(s) - 1  即  h(s) ≤ 1 + h(s')
 * 满足一致的启发函数条件，A* 无需重新打开已关闭节点即可保证最优。
 *
 * ────────────────────────────────────────────────
 * 三、最优性
 * ────────────────────────────────────────────────
 * 加上上界剪枝后：
 *   - 队列中所有 f < bestUpper 的节点都被展开；
 *   - 队列为空时，不存在完成位置小于 bestUpper 的路径；
 *   - 因此 bestUpper 即为全局最优。
 * 若中途弹出 DONE 状态，其 g 也是最优。
 *
 * 超时或达到节点上限时返回当前最好方案，并标记 proven=false。
 *
 * ────────────────────────────────────────────────
 * 四、复杂度
 * ────────────────────────────────────────────────
 * 每把武器 1 + 1 + 1024 + 1024 ≈ 2050 种状态（layout 用 4^5 编码）。
 * 理论上界为 位置范围 × 2050^n，实际可达状态远少于此。
 * n ≤ 4 通常可在数秒内证明最优；n ≥ 6 大概率超时，此时只能给出上界。
 */

import { categoryOf } from "./fastest-max.js";

const ST_U = 0;
const ST_L = 1;
const ST_P = 2;
const ST_DONE = 3;

/** 5 个 0..3 的系统编号压成一个整数（0..1023）。 */
export function encodeLayout(layout) {
  let code = 0;
  for (let i = 0; i < 5; i += 1) code = code * 4 + layout[i];
  return code;
}

export function decodeLayout(code) {
  const out = [0, 0, 0, 0, 0];
  for (let i = 4; i >= 0; i -= 1) {
    out[i] = code % 4;
    code = Math.floor(code / 4);
  }
  return out;
}

/**
 * 每个武器的紧凑状态码：
 *   U    -> 0
 *   DONE -> 1
 *   L(c) -> 2 + c
 *   P(c) -> 1026 + c
 */
function codeU() { return 0; }
function codeDone() { return 1; }
function codeL(layoutCode) { return 2 + layoutCode; }
function codeP(layoutCode) { return 1026 + layoutCode; }
function isDoneCode(code) { return code === 1; }
function isLockedCode(code) { return code >= 2; }
function layoutCodeOf(code) {
  return code >= 1026 ? code - 1026 : code - 2;
}
function isPresetCode(code) { return code >= 1026; }

/**
 * 简易二叉堆，按 f 升序。
 */
class MinHeap {
  constructor() { this.items = []; }
  get size() { return this.items.length; }
  push(item) {
    const a = this.items;
    a.push(item);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (a[p].f <= a[i].f) break;
      [a[p], a[i]] = [a[i], a[p]];
      i = p;
    }
  }
  pop() {
    const a = this.items;
    if (a.length === 0) return undefined;
    const top = a[0];
    const last = a.pop();
    if (a.length > 0) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1;
        const r = l + 1;
        let smallest = i;
        if (l < a.length && a[l].f < a[smallest].f) smallest = l;
        if (r < a.length && a[r].f < a[smallest].f) smallest = r;
        if (smallest === i) break;
        [a[smallest], a[i]] = [a[i], a[smallest]];
        i = smallest;
      }
    }
    return top;
  }
}

/**
 * 精确 A* 求解。
 *
 * @param {object} params
 * @param {Array} params.targets    每项 { weaponType, attributeForce, goalIds, hasLayout?, layout? }
 * @param {number} params.baseCounter 起始计数器位置
 * @param {Function} params.resetRolls ({target, counter, count}) => Uint8Array
 * @param {Function} params.keepRolls  ({target, counter, layout, count}) => Uint8Array
 * @param {number} params.horizonEffective   单个武器连续扫描的上限
 * @param {number} params.lookahead 同 keepRing 上限
 * @param {number} params.timeBudgetMs
 * @param {number} params.nodeLimit
 */
export async function solveExactAStar({
  targets, baseCounter, resetRolls, keepRolls,
  horizon = 4000, lookahead = 800,
  shouldCancel = () => false, onProgress = null,
  timeBudgetMs = 8000, nodeLimit = 2_000_000,
  initialBound = null,
}) {
  const n = targets.length;
  if (n === 0) return { status: "OPTIMAL", totalAt: baseCounter, plan: [], nodes: 0, proven: true };

  const at = (buf, off) => Array.from(buf.slice(off * 5, off * 5 + 5));
  const deadline = Date.now() + timeBudgetMs;

  // 既知の上界より先まで見ないと「その上界が最適か」を判定できない。
  // 上界が遠い場合は予測窓を広げる（広げないと下界が INF になり全部刈られる）。
  let horizonEffective = horizon;
  if (initialBound && Number.isFinite(initialBound.totalAt)) {
    const needed = initialBound.totalAt - baseCounter + 100;
    if (needed > horizonEffective) horizonEffective = needed;
  }

  // ---- 目标预计算 ----
  const goalCounts = targets.map((target) => {
    const counts = new Map();
    for (const id of target.goalIds) counts.set(id, (counts.get(id) ?? 0) + 1);
    return counts;
  });
  const goalProfiles = targets.map((target) => {
    const profile = new Map();
    for (const id of target.goalIds) {
      const category = categoryOf(id);
      profile.set(category, (profile.get(category) ?? 0) + 1);
    }
    return profile;
  });

  // 予測器は 1 回 10000 歩までしか返せないので、必要なら分割して繋ぐ。
  const MAX_CHUNK = 10000;
  function collectRolls(fn, total) {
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
  }

  // ---- 预测结果预计算 ----
  // A：每把武器从 baseCounter 起 horizonEffective 步。
  // B：每把武器 × 每种目标构成可能的排列，各 horizonEffective 步。
  const resetCache = new Array(n);
  const keepCache = new Array(n);
  for (let i = 0; i < n; i += 1) {
    const target = targets[i];
    resetCache[i] = collectRolls(
      (off, count) => resetRolls({ target, counter: baseCounter + off, count }),
      horizonEffective,
    );
    const profile = goalProfiles[i];
    const codes = [...profile.entries()]
      .flatMap(([category, count]) => Array.from({ length: count }, () => category));
    // 该目标构成的所有不同排列
    const layouts = permutationsOf(codes);
    const table = new Map();
    for (const layout of layouts) {
      // 弓に斬れ味、弩に属性など、その武器では実現できない並びは予測器が例外を投げる。
      // 目標の入力段階で弾いているが、算法側でも握りつぶして探索から外す。
      try {
        table.set(encodeLayout(layout), collectRolls(
          (off, count) => keepRolls({ target, counter: baseCounter + off, layout, count }),
          horizonEffective,
        ));
      } catch {
        // この並びはこの武器では起こり得ない。キャッシュしない。
      }
    }
    keepCache[i] = table;
  }

  // ────────────────────────────────────────────────
  // 単体武器の最早完了距離 D[p][state]
  //
  // その武器だけを見て「位置 p（次の空き位置）から、状態 state で、
  // 最短あと何歩で終われるか」を求める。他の武器がその位置を使う場合を
  // 「待つ」遷移として許すので、実際の全体スケジュールより必ず楽になる。
  //
  // よって D は真の残りコストを超えない ＝ 採用可能な下界。
  // また 1 歩進むごとに D は高々 1 しか減らないので、ヒューリスティックの
  // 一致性も満たす（A* で閉じたノードを開き直す必要がない）。
  // ────────────────────────────────────────────────
  const soloState = new Array(n);   // i -> { codes: number[], index: Map, transitions… }
  const soloDist = new Array(n);    // i -> Int32Array((horizonEffective+1) * stateCount)

  for (let i = 0; i < n; i += 1) {
    const target = targets[i];
    const layoutCodes = [...keepCache[i].keys()];
    // 0 = U, 1 = DONE, 2+k = L(layoutCodes[k])
    const index = new Map();
    index.set(codeU(), 0);
    index.set(codeDone(), 1);
    layoutCodes.forEach((lc, k) => index.set(codeL(lc), 2 + k));
    const stateCount = 2 + layoutCodes.length;

    const dist = new Int32Array((horizonEffective + 1) * stateCount);
    const INF = 0x3fffffff;
    const at2 = (p, s) => dist[p * stateCount + s];

    // 末端：これ以上進めない位置では、完了済み以外は到達不能。
    for (let sIdx = 0; sIdx < stateCount; sIdx += 1) {
      dist[horizonEffective * stateCount + sIdx] = sIdx === 1 ? 0 : INF;
    }

    for (let p = horizonEffective - 1; p >= 0; p -= 1) {
      const offset = p; // baseCounter からの通し番号
      const resetIds = offset < horizonEffective ? at(resetCache[i], offset) : null;
      for (let sIdx = 0; sIdx < stateCount; sIdx += 1) {
        if (sIdx === 1) { dist[p * stateCount + sIdx] = 0; continue; }

        // 現在の状態に対応する武器状態コード
        const stateCode = sIdx === 0 ? codeU() : codeL(layoutCodes[sIdx - 2]);
        let bestv = INF;

        // (1) 他の武器がこの位置を使う＝待つ
        const wait = at2(p + 1, sIdx);
        if (wait + 1 < bestv) bestv = wait + 1;

        // (2) この武器が A を打つ
        if (resetIds) {
          let nextIdx;
          if (matches(resetIds, i)) nextIdx = 1;
          else if (profileMatches(resetIds, i)) {
            const nc = codeL(encodeLayout(resetIds.map((id) => categoryOf(id))));
            nextIdx = index.get(nc);
          } else nextIdx = 0;
          if (nextIdx !== undefined) {
            const v = at2(p + 1, nextIdx);
            if (v + 1 < bestv) bestv = v + 1;
          }
        }

        // (3) この武器が B を打つ
        if (isLockedCode(stateCode)) {
          const lc = layoutCodeOf(stateCode);
          const buf = keepCache[i].get(lc);
          if (buf && (offset + 1) * 5 <= buf.length) {
            const ids = at(buf, offset);
            const nextIdx = matches(ids, i) ? 1 : sIdx;
            const v = at2(p + 1, nextIdx);
            if (v + 1 < bestv) bestv = v + 1;
          }
        }

        dist[p * stateCount + sIdx] = bestv > INF ? INF : bestv;
      }
    }

    soloState[i] = { index, stateCount };
    soloDist[i] = dist;
  }

  const SOLO_INF = 0x3fffffff;

  /** 状態コード -> 単体武器の状態番号。未知の並びは -1。 */
  function soloIndexOf(i, code) {
    return soloState[i].index.get(code) ?? -1;
  }

  /**
   * 安全な下界。未完了の各武器について「その武器だけを見た最早完了距離」を取り、
   * その最大値を返す。到達不能（上界までに終わらない）なら SOLO_INF。
   */
  function heuristic(pos, codes) {
    const offset = pos - baseCounter;
    if (offset < 0) return 0;
    if (offset > horizonEffective) return SOLO_INF;
    let h = 0;
    for (let i = 0; i < n; i += 1) {
      if (isDoneCode(codes[i])) continue;
      const sIdx = soloIndexOf(i, codes[i]);
      if (sIdx < 0) return SOLO_INF;
      const d = soloDist[i][offset * soloState[i].stateCount + sIdx];
      if (d >= SOLO_INF) return SOLO_INF;
      if (d > h) h = d;
    }
    return h;
  }

  function resetAt(i, offset) {
    if (offset >= horizonEffective) return null;
    return at(resetCache[i], offset);
  }
  function keepAt(i, layoutCode, offset) {
    // offset は探索開始点からの通し番号。B の予測も baseCounter から
    // horizonEffective 歩ぶん用意してあるので、その範囲だけを有効とする。
    // （以前はここで lookahead を使っていたため、途中から B が打てなくなっていた）
    if (offset < 0 || offset >= horizonEffective) return null;
    const buf = keepCache[i].get(layoutCode);
    if (!buf || (offset + 1) * 5 > buf.length) return null;
    return at(buf, offset);
  }

  function matches(ids, i) {
    const counts = new Map();
    for (const id of ids) counts.set(id, (counts.get(id) ?? 0) + 1);
    const goal = goalCounts[i];
    if (counts.size !== goal.size) return false;
    for (const [id, need] of goal) if ((counts.get(id) ?? 0) !== need) return false;
    return true;
  }
  function profileMatches(ids, i) {
    const profile = new Map();
    for (const id of ids) {
      const category = categoryOf(id);
      profile.set(category, (profile.get(category) ?? 0) + 1);
    }
    const goal = goalProfiles[i];
    if (profile.size !== goal.size) return false;
    for (const [category, count] of profile) if (goal.get(category) !== count) return false;
    return true;
  }

  // ---- 初始状态 ----
  // 出厂排列与洗出来的排列行为完全相同，因此统一用 L 编码。
  // 若用不同的码，同样的局面会生成两个签名，白白扩大搜索。
  const startCodes = targets.map((target) => (
    target.hasLayout && Array.isArray(target.layout) && target.layout.length === 5
      ? codeL(encodeLayout(target.layout))
      : codeU()
  ));

  const keyOf = (pos, codes) => `${pos}|${codes.join(",")}`;

  // 上界：由外部（宏搜索）提供可行解。若 A* 没能改进它，
  // 队列扫空即证明该上界本身就是最优，因此仍可标记为已证明。
  let best = initialBound && Number.isFinite(initialBound.totalAt)
    ? { totalAt: initialBound.totalAt, plan: initialBound.plan }
    : null;

  const gScore = new Map();
  const cameFrom = new Map();
  const startKey = keyOf(baseCounter, startCodes);
  gScore.set(startKey, 0);

  const heap = new MinHeap();
  {
    const h0 = heuristic(baseCounter, startCodes);
    if (h0 < SOLO_INF) {
      heap.push({ f: baseCounter + h0, g: 0, key: startKey, pos: baseCounter, codes: startCodes });
    }
  }

  let nodes = 0;
  let outOfTime = false;
  let hitNodeLimit = false;
  let nextYield = 0;

  // 把逐位置的动作序列压成「玩家看得懂的关键步骤」。
  // 失败的 A / B 不单独列出：玩家只需要知道「一直点，直到出现这个」。
  const toRenderable = (actions) => {
    const out = [];
    for (const action of actions) {
      if (action.kind === "missA" || action.kind === "missB" || action.kind === "discard") continue;
      const layout = action.layoutCode !== null && action.layoutCode !== undefined
        ? decodeLayout(action.layoutCode)
        : (action.kind === "lock" ? action.ids.map((id) => categoryOf(id)) : null);
      const item = {
        kind: action.kind === "keepDone" ? "keep" : action.kind,
        target: targets[action.weapon],
        at: action.at,
        ids: action.ids,
        layout,
      };
      // 同じ武器が続けて構成を引き直した場合、実際に使うのは最後の1回だけ。
      const last = out[out.length - 1];
      if (item.kind === "lock" && last && last.kind === "lock" && last.target === item.target) {
        out[out.length - 1] = item;
      } else {
        out.push(item);
      }
    }
    return out;
  };

  const reconstruct = (key) => {
    const steps = [];
    let cursor = key;
    while (cameFrom.has(cursor)) {
      const { parent, action } = cameFrom.get(cursor);
      steps.push(action);
      cursor = parent;
    }
    steps.reverse();
    return steps;
  };

  while (heap.size > 0) {
    const current = heap.pop();
    if (current.g > (gScore.get(current.key) ?? Infinity)) continue;

    nodes += 1;
    if (nodes >= nextYield) {
      nextYield = nodes + 2000;
      if (shouldCancel()) {
        return { status: "CANCELLED", totalAt: best?.totalAt ?? null, plan: best?.plan ?? null, nodes, proven: false };
      }
      if (Date.now() > deadline) { outOfTime = true; break; }
      if (nodes > nodeLimit) { hitNodeLimit = true; break; }
      await onProgress?.({ phase: "exact", nodes, f: current.f, upper: best?.totalAt ?? null });
    }

    // 已到终点
    if (current.codes.every(isDoneCode)) {
      best = { totalAt: current.pos, plan: toRenderable(reconstruct(current.key)) };
      return {
        status: "OPTIMAL", totalAt: best.totalAt, plan: best.plan, nodes, proven: true, outOfTime: false,
      };
    }

    const pos = current.pos;
    const offset = pos - baseCounter;

    // 枚举所有合法单步操作
    for (let i = 0; i < n; i += 1) {
      const code = current.codes[i];
      if (isDoneCode(code)) continue;

      // --- 操作 A：任何未完成状态都可以执行（游戏里随时可点）---
      if (code !== codeDone()) {
        const ids = resetAt(i, offset);
        if (ids) {
          let nextCode;
          let actionKind;
          if (matches(ids, i)) {
            nextCode = codeDone();
            actionKind = "direct";
          } else if (profileMatches(ids, i)) {
            nextCode = codeL(encodeLayout(ids.map((id) => categoryOf(id))));
            actionKind = "lock";
          } else {
            nextCode = codeU();
            actionKind = "missA";
          }
          if (actionKind !== "missA") {
            const nextCodes = current.codes.slice();
            nextCodes[i] = nextCode;
            const nextKey = keyOf(pos + 1, nextCodes);
            const nextG = current.g + 1;
            if (nextG < (gScore.get(nextKey) ?? Infinity)) {
              const hNext = heuristic(pos + 1, nextCodes);
              const f = pos + 1 + hNext;
              if (hNext < SOLO_INF && f < (best?.totalAt ?? Infinity)) {
                gScore.set(nextKey, nextG);
                cameFrom.set(nextKey, {
                  parent: current.key,
                  action: { weapon: i, kind: actionKind, at: pos, ids, layoutCode: actionKind === "lock" ? layoutCodeOf(nextCode) : null },
                });
                heap.push({ f, g: nextG, key: nextKey, pos: pos + 1, codes: nextCodes });
              }
            }
          } else {
            // A 失败。原本已锁定的排列会被放弃，退回未锁定。
            const nextCodes = current.codes.slice();
            if (isLockedCode(code)) nextCodes[i] = codeU();
            const nextKey = keyOf(pos + 1, nextCodes);
            const nextG = current.g + 1;
            if (nextG < (gScore.get(nextKey) ?? Infinity)) {
              const hNext = heuristic(pos + 1, nextCodes);
              const f = pos + 1 + hNext;
              if (hNext < SOLO_INF && f < (best?.totalAt ?? Infinity)) {
                gScore.set(nextKey, nextG);
                cameFrom.set(nextKey, {
                  parent: current.key,
                  action: { weapon: i, kind: isLockedCode(code) ? "discard" : "missA", at: pos, ids, layoutCode: null },
                });
                heap.push({ f, g: nextG, key: nextKey, pos: pos + 1, codes: nextCodes });
              }
            }
          }
        }
      }

      // --- 操作 B：L 或 P 可以执行 ---
      if (isLockedCode(code)) {
        const layoutCode = layoutCodeOf(code);
        const ids = keepAt(i, layoutCode, offset);
        if (ids) {
          const hit = matches(ids, i);
          const nextCodes = current.codes.slice();
          if (hit) nextCodes[i] = codeDone();
          const nextKey = keyOf(pos + 1, nextCodes);
          const nextG = current.g + 1;
          if (nextG < (gScore.get(nextKey) ?? Infinity)) {
            const hNext = heuristic(pos + 1, nextCodes);
            const f = pos + 1 + hNext;
            if (hNext < SOLO_INF && f < (best?.totalAt ?? Infinity)) {
              gScore.set(nextKey, nextG);
              cameFrom.set(nextKey, {
                parent: current.key,
                action: { weapon: i, kind: hit ? "keepDone" : "missB", at: pos, ids, layoutCode },
              });
              heap.push({ f, g: nextG, key: nextKey, pos: pos + 1, codes: nextCodes });
            }
          }
        }
      }
    }
  }

  // 队列空：所有 f < 上界的路径都扫过且到不了终点，说明上界就是最优。
  // 但只有在「搜索覆盖到上界所需的深度」时，这个结论才成立。
  if (best) {
    const requiredHorizon = best.totalAt - baseCounter;
    const coverageComplete = horizonEffective >= requiredHorizon;
    const proved = !outOfTime && !hitNodeLimit && coverageComplete;
    return {
      status: proved ? "OPTIMAL" : "TIMEOUT",
      totalAt: best.totalAt,
      plan: best.plan,
      nodes,
      proven: proved,
      coverageComplete,
      outOfTime,
    };
  }
  return {
    status: "NO_SOLUTION_WITHIN_BOUND",
    totalAt: null,
    plan: null,
    nodes,
    proven: false,
    outOfTime,
  };
}

/** 枚举数组的所有不同排列。 */
function permutationsOf(list) {
  const result = [];
  const seen = new Set();
  const walk = (prefix, rest) => {
    if (rest.length === 0) {
      const key = prefix.join("");
      if (!seen.has(key)) { seen.add(key); result.push(prefix); }
      return;
    }
    for (let i = 0; i < rest.length; i += 1) {
      walk([...prefix, rest[i]], [...rest.slice(0, i), ...rest.slice(i + 1)]);
    }
  };
  walk([], list);
  return result;
}
