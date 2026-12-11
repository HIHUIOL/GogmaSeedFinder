/**
 * 「最速で極限まで」标签页（08）的 UI 逻辑。
 * 作为独立模块导出初始化函数，由 app.js 调用一次。
 */

export function setupFastestTab(ctx) {
  const {
    t,
    WEAPON_TYPES,
    ATTRIBUTES,
    optionName,
    localizedTargetName,
    getBonusesForWeapon,
    getCategoriesForWeapon,
    categoryOf,
    categoryProfile,
    matchesGoalMultiset,
    sameCategoryProfile,
    layoutOf,
    solveGlobalOptimal,
    solveExactAStar,
    solveByAssignment,
    solveOptimal,
    buildCertificate,
    branchAndBound,
    attributeLowerBound,
    matchingLowerBound,
    gogmaBonusName,
    compactName,
    state,
    wasm,
    populateSelect,
    initialTargets,
    persist,
  } = ctx;

  const $ = (id) => document.getElementById(id);
  const labelInput = $("fastest-label");
  const weaponSelect = $("fastest-weapon-type");
  const attributeSelect = $("fastest-attribute-force");
  const goalGrid = $("fastest-goal-grid");
  const hasLayoutCheckbox = $("fastest-has-layout");
  const layoutGrid = $("fastest-layout-grid");
  const presetError = $("fastest-preset-error");
  const exactModeCheckbox = $("fastest-exact-mode");
  const addButton = $("add-fastest-target");
  const clearButton = $("clear-fastest-targets");
  const targetList = $("fastest-target-list");
  const targetError = $("fastest-target-error");
  const capacity = $("fastest-target-capacity");
  const runButton = $("run-fastest");
  const cancelButton = $("cancel-fastest");
  const progress = $("fastest-progress");
  const errorBox = $("fastest-error");
  const status = $("fastest-status");
  const resultSection = document.querySelector(".fastest-result");
  const totalPill = $("fastest-total");
  const stepsList = $("fastest-steps");
  // 見つかった時点で打ち切るため、上限は「見つからない場合の安全弁」でしかない。
  const HORIZON = 10000;
  const LOOKAHEAD = 600;
  // これを超えると抽選器が目に見えて遅くなるため、入力段階で止める。
  const MAX_COUNTER = 200000;

  let targets = Array.isArray(initialTargets) ? initialTargets.slice() : [];
  let goalValues = [null, null, null, null, null];
  // すでに目標の系統構成を持っている場合の並び順（4 系統の ID）。
  let layoutValues = [null, null, null, null, null];
  let running = false;
  let cancelRequested = false;

  function currentBonuses() {
    return getBonusesForWeapon(
      Number(weaponSelect.value),
      Number(attributeSelect.value),
    );
  }

  function renderGoalGrid() {
    const bonuses = currentBonuses();
    goalGrid.replaceChildren(
      ...Array.from({ length: 5 }, (_, index) => {
        const label = document.createElement("label");
        const text = document.createElement("span");
        const select = document.createElement("select");
        const placeholder = document.createElement("option");
        text.textContent = t(`目標 ${index + 1}`);
        placeholder.value = "";
        placeholder.textContent = "指定なし";
        const selected = goalValues[index];
        const available = bonuses.some(([id]) => id === selected);
        placeholder.selected = selected === null || !available;
        select.append(placeholder);
        for (const [id, name] of bonuses) {
          const option = document.createElement("option");
          option.value = String(id);
          option.textContent = name;
          option.selected = selected === id;
          select.append(option);
        }
        select.addEventListener("change", () => {
          goalValues[index] = select.value === "" ? null : Number(select.value);
        });
        label.append(text, select);
        return label;
      }),
    );
  }

  // 系統の並びを選ぶ欄。目標を選び直したら、その構成に合わせて初期値を入れる。
  const CATEGORY_LABELS = ["攻撃", "会心", "属性", "斬れ味・装填数"];

  function availableCategories(target) {
    // その武器で実際にあり得る系統だけを候補にする。
    const set = new Set(
      getCategoriesForWeapon(target.weaponType, target.attributeForce).map(([id]) => id),
    );
    return CATEGORY_LABELS.map((name, id) => ({ id, name })).filter((entry) => set.has(entry.id));
  }

  function suggestLayoutFromGoal() {
    const filled = goalValues.filter((value) => value !== null);
    if (filled.length !== 5) return null;
    return filled.map((id) => categoryOf(id));
  }

  function renderLayoutGrid() {
    const hidden = !hasLayoutCheckbox.checked;
    layoutGrid.hidden = hidden;
    presetError.hidden = true;
    if (hidden) {
      layoutGrid.replaceChildren();
      return;
    }
    const weaponType = Number(weaponSelect.value);
    const attributeForce = Number(attributeSelect.value);
    const choices = availableCategories({ weaponType, attributeForce });
    const suggested = suggestLayoutFromGoal();
    if (suggested && layoutValues.every((value) => value === null)) {
      layoutValues = suggested;
    }
    layoutGrid.replaceChildren(
      ...Array.from({ length: 5 }, (_, index) => {
        const label = document.createElement("label");
        const text = document.createElement("span");
        text.textContent = `${index + 1}枠目`;
        const select = document.createElement("select");
        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = t("系統を選択");
        const current = layoutValues[index];
        placeholder.selected = current === null || !choices.some((c) => c.id === current);
        select.append(placeholder);
        for (const choice of choices) {
          const option = document.createElement("option");
          option.value = String(choice.id);
          option.textContent = t(choice.name);
          option.selected = current === choice.id;
          select.append(option);
        }
        select.addEventListener("change", () => {
          layoutValues[index] = select.value === "" ? null : Number(select.value);
        });
        label.append(text, select);
        return label;
      }),
    );
  }

  function targetName(target) {
    if (target.label) return target.label;
    return localizedTargetName(
      optionName(WEAPON_TYPES, target.weaponType),
      optionName(ATTRIBUTES, target.attributeForce),
    );
  }

  function renderTargets() {
    capacity.textContent = t(`${targets.length}件`);
    targetList.replaceChildren(
      ...targets.map((target) => {
        const chip = document.createElement("span");
        chip.className = "comparison-target";
        const name = document.createElement("strong");
        name.textContent = targetName(target);
        const goal = document.createElement("small");
        goal.className = "fastest-chip-goal";
        goal.textContent = target.goalIds
          .map((id) => compactName(target.weaponType, id))
          .join(" ");
        let presetBadge = null;
        if (target.hasLayout) {
          presetBadge = document.createElement("small");
          presetBadge.className = "fastest-chip-preset";
          presetBadge.textContent = t("構成あり");
          presetBadge.title = t("すでにこの構成を持っているので、リセットは不要です。");
        }
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "target-remove";
        remove.textContent = "×";
        remove.setAttribute("aria-label", `${targetName(target)} を削除`);
        remove.addEventListener("click", () => {
          targets = targets.filter((candidate) => candidate.id !== target.id);
          renderTargets();
          saveTargets();
          renderStatus();
        });
        chip.append(name, goal);
        if (presetBadge) chip.append(presetBadge);
        chip.append(remove);
        return chip;
      }),
    );
    clearButton.disabled = targets.length === 0;
    renderStatus();
  }

  function renderStatus() {
    if (running) return;
    status.textContent = targets.length === 0
      ? "武器を登録してください"
      : `${targets.length}件の最速手順を計算できます`;
    status.className = "status-pill";
  }

  // 登録まわりのエラーは、計算まわりのエラーとは別の場所に出す。
  function showTargetError(message) {
    targetError.textContent = t(message);
    targetError.hidden = false;
  }

  function hideTargetError() {
    targetError.hidden = true;
    targetError.textContent = "";
  }

  function showError(message) {
    errorBox.textContent = message;
    errorBox.hidden = false;
  }

  function hideError() {
    errorBox.hidden = true;
    errorBox.textContent = "";
  }

  // この武器種・属性で実際に抽選され得るボーナスだけかどうか。
  function goalCanOccur(target) {
    const available = new Set(
      getBonusesForWeapon(target.weaponType, target.attributeForce).map(([id]) => id),
    );
    return target.goalIds.every((id) => available.has(id));
  }

  // 入力の時点で不可能な目標を弾く。範囲を広げても出ない組み合わせを先に排除する。
  function impossibleGoalReason(goalIds) {
    const EX_IDS = new Set([10, 14, 15, 16]);
    const categories = new Map();
    for (const id of goalIds) {
      const category = categoryOf(id);
      const entry = categories.get(category) ?? { total: 0, ex: 0 };
      entry.total += 1;
      if (EX_IDS.has(id)) entry.ex += 1;
      categories.set(category, entry);
    }
    for (const [category, entry] of categories) {
      if (entry.ex > 2) {
        const name = ["攻撃", "会心", "属性", "斬れ味・装填数"][category];
        return t(`「${name}」のEXは最大2枠です。3枠以上は絶対に出ません。`);
      }
    }
    return null;
  }

  function addTarget() {
    hideTargetError();
    const goalIds = goalValues.filter((value) => value !== null);
    if (goalIds.length !== 5) {
      showTargetError("目標の5枠をすべて選んでください。");
      return;
    }
    // 実機では同一系統の EX は最大2枠。3枠以上を狙うと絶対に出ない。
    const problem = impossibleGoalReason(goalIds);
    if (problem) {
      showTargetError(problem);
      return;
    }
    // その武器種・属性では抽選されないボーナスを弾く。
    const available = new Set(
      getBonusesForWeapon(Number(weaponSelect.value), Number(attributeSelect.value)).map(([id]) => id),
    );
    if (!goalIds.every((id) => available.has(id))) {
      showTargetError("この武器種・属性では出ないボーナスが含まれています。");
      return;
    }
    // すでに構成を持っている場合は、5系統すべて指定され、かつ目標の構成と一致している必要がある。
    let hasLayout = false;
    let layout = null;
    if (hasLayoutCheckbox.checked) {
      if (layoutValues.some((value) => value === null)) {
        presetError.textContent = t("系統の並びを5枠すべて選んでください。");
        presetError.hidden = false;
        return;
      }
      const goalProfile = categoryProfile(goalIds);
      // layoutValues はシステム ID そのものなので、そのまま数える。
      const layoutProfile = new Map();
      for (const category of layoutValues) {
        layoutProfile.set(category, (layoutProfile.get(category) ?? 0) + 1);
      }
      const same = goalProfile.size === layoutProfile.size
        && [...goalProfile].every(([category, count]) => layoutProfile.get(category) === count);
      if (!same) {
        presetError.textContent = t("系統の並びが目標の構成と一致しません。");
        presetError.hidden = false;
        return;
      }
      hasLayout = true;
      layout = [...layoutValues];
    }

    const target = {
      id: `fastest-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      weaponType: Number(weaponSelect.value),
      attributeForce: Number(attributeSelect.value),
      label: labelInput.value.trim().slice(0, 24),
      goalIds,
      hasLayout,
      layout,
    };
    // 同种同属性 + 同目标 = 结果完全一致，允许但提示。
    if (targets.some((existing) =>
      existing.weaponType === target.weaponType
      && existing.attributeForce === target.attributeForce
      && existing.goalIds.join(",") === goalIds.join(",")
      && (existing.label || "") === (target.label || "")
    )) {
      showTargetError("同じ武器・同じ目標がすでに登録されています。");
      return;
    }
    targets.push(target);
    labelInput.value = "";
    hasLayoutCheckbox.checked = false;
    layoutValues = [null, null, null, null, null];
    renderLayoutGrid();
    renderTargets();
    saveTargets();
  }

  async function runSearch() {
    if (running) return;
    if (targets.length === 0) {
      showError(t("先に武器を登録してください。"));
      return;
    }
    const current = typeof state === "function" ? state() : state;
    const baseSeed = current.baseSeed;
    const baseCounter = current.bonusCounter;
    if (baseSeed === null || baseCounter === null) {
      showError("基準seedと復元ボーナスカウンターを先に設定してください。");
      return;
    }
    // 抽選器は counter の値に比例して遅くなる。実機ではあり得ない値は弾く。
    if (baseCounter > MAX_COUNTER) {
      showError(`復元ボーナスカウンターが大きすぎます（${MAX_COUNTER.toLocaleString("ja-JP")} 以下で入力してください）。`);
      return;
    }
    const horizon = HORIZON;
    const lookahead = LOOKAHEAD;

    // その武器では絶対に出ない目標は、計算を始める前に弾く。
    const impossible = targets.filter((target) => !goalCanOccur(target));
    if (impossible.length > 0) {
      showError(`この武器では出ない目標があります（${impossible.map((target) => targetName(target)).join(" / ")}）。`);
      return;
    }

    hideError();
    running = true;
    cancelRequested = false;
    runButton.disabled = true;
    cancelButton.hidden = false;
    resultSection.hidden = true;

    progress.textContent = t("計算中") + "…";
    await new Promise((resolve) => setTimeout(resolve, 0));

    // 予測器がまだ準備できていないと全候補が空になり「到達できません」になる
    try {
      await wasm.ensureReady();
    } catch (error) {
      showError(t("計算に失敗しました") + `: ${error instanceof Error ? error.message : error}`);
      running = false;
      runButton.disabled = false;
      cancelButton.hidden = true;
      progress.textContent = "";
      return;
    }

    let solved;
    let exactResult = null;
    const useExact = exactModeCheckbox?.checked === true;
    try {
      progress.textContent = t("構成を探しています");
      await new Promise((resolve) => setTimeout(resolve, 0));
      // 割り当てモデル：各武器に「確保位置」と「洗い切り位置」の組を配る。
      solved = solveOptimal({
        targets: targets.map((target) => ({ ...target })),
        baseCounter,
        resetRolls: ({ target, counter, count }) => wasm.resetRolls({
          baseSeed, target, counter, count,
        }),
        keepRolls: ({ target, counter, layout, count }) => wasm.keepRolls({
          baseSeed, target, counter, layout, count,
        }),
        horizon: 20000,
        keepWindow: 900,
        // 厳密モードでは候補を削らずに全部使う（遅いが最適性を主張できる）。
        // 通常モードは各確保位置 2 個までに絞って速く返す。
        perLockCap: useExact ? 32 : 2,
        totalCap: useExact ? 4000 : 600,
        deadline: Date.now() + (useExact ? 20000 : 8000),
        shouldCancel: () => cancelRequested,
      });
      // solveOptimal は「方案が作れなかった」ことを totalAt === null で示す
      if (!solved || solved.totalAt === null || !Array.isArray(solved.plan) || solved.plan.length === 0) {
        solved = null;
      }
      // 証明書を添えておくと、あとから結果を独立に検算できる
      if (solved) {
        try {
          solved.certificate = buildCertificate({
            solved, targets, baseCounter, seed: baseSeed,
          });
        } catch {
          solved.certificate = null;
        }
      }

      // 最適性は solveOptimal が下界と上界を突き合わせて判定済み。
      // 厳密モードでは、それが証明になっていない場合だけ分枝限定で追いかける。
      if (useExact && solved) {
        progress.textContent = t("厳密モードで最適性を確認しています");
        await new Promise((resolve) => setTimeout(resolve, 0));

        if (solved.proven) {
          exactResult = { proven: true, nodes: 0, lower: solved.lowerBound };
        } else {
          const bb = branchAndBound({
            optionsByWeapon: solved.optionsByWeapon,
            baseCounter,
            upperBound: solved.totalAt,
            deadline: Date.now() + 12000,
            shouldCancel: () => cancelRequested,
            nodeLimit: 3_000_000,
          });
          exactResult = {
            proven: bb.proven,
            outOfTime: bb.outOfBudget,
            nodes: bb.nodes,
            lower: solved.lowerBound,
          };
          if (bb.totalAt !== null && bb.totalAt < solved.totalAt) {
            // 光改数字会和下面的步骤清单对不上，必须连方案一起换
            const rebuilt = solveOptimal({
              targets: targets.map((target) => ({ ...target })),
              baseCounter,
              resetRolls: ({ target, counter, count }) => wasm.resetRolls({
                baseSeed, target, counter, count,
              }),
              keepRolls: ({ target, counter, layout, count }) => wasm.keepRolls({
                baseSeed, target, counter, layout, count,
              }),
              horizon: 20000,
              keepWindow: 900,
              deadline: Date.now() + 12000,
              shouldCancel: () => cancelRequested,
            });
            if (rebuilt && rebuilt.totalAt === bb.totalAt) solved = rebuilt;
            else solved = { ...solved, totalAt: bb.totalAt, stalePlan: true };
          }
        }
      }
    } catch (error) {
      showError(t("計算に失敗しました") + `: ${error instanceof Error ? error.message : error}`);
      running = false;
      runButton.disabled = false;
      cancelButton.hidden = true;
      progress.textContent = "";
      return;
    }

    running = false;
    runButton.disabled = false;
    cancelButton.hidden = true;

    if (cancelRequested) {
      progress.textContent = t("中止しました。");
      return;
    }
    if (!solved) {
      showError(t("指定した範囲では到達できませんでした。目標を見直すか、武器を減らして試してください。"));
      progress.textContent = "";
      return;
    }

    renderPlan(solved, baseCounter, exactResult, useExact);
    status.textContent = t("最速手順を算出しました");
    status.className = "status-pill complete";
    progress.textContent = "";
  }

  // 全武器の動作を時刻順に並べて表示する。ゲーム内ではこの順に操作する。
  function renderPlan(solved, baseCounter, exactResult = null, useExact = false) {
    resultSection.hidden = false;
    totalPill.textContent = t(`合計 ${solved.totalAt - baseCounter} 回`);
    totalPill.className = "status-pill complete";

    // 厳密モードの結果を明示する。近似と最適を取り違えないようにする。
    const badge = document.getElementById("fastest-proof");
    if (badge) {
      if (!useExact) {
        badge.hidden = true;
      } else if (exactResult?.proven) {
        badge.hidden = false;
        badge.textContent = t("最適であることを証明済み");
        badge.className = "status-pill complete fastest-proof-badge";
      } else {
        badge.hidden = false;
        badge.textContent = t("時間切れ：最適の証明なし");
        badge.className = "status-pill fastest-proof-badge fastest-proof-unproven";
      }
    }

    let previousAt = baseCounter;
    const nodes = solved.plan.map((step, index) => {
      const from = previousAt;
      const to = step.at;
      previousAt = to;
      const li = document.createElement("li");
      li.className = `fastest-step fastest-step-${step.kind === "keep" ? "keep" : "lock"}`;

      const header = document.createElement("div");
      header.className = "fastest-step-header";

      const order = document.createElement("span");
      order.className = "fastest-step-order";
      order.textContent = `${index + 1}`;

      const name = document.createElement("strong");
      name.className = "fastest-step-name";
      name.textContent = targetName(step.target);

      const kind = document.createElement("em");
      kind.className = "fastest-step-kind";
      if (step.kind === "keep") {
        kind.textContent = t("同じ構成で再復元");
        kind.title = t("構成は変わりません。等級だけを振り直します。");
      } else if (step.kind === "direct") {
        kind.textContent = t("その場で完成");
      } else {
        kind.textContent = t("ボーナスをリセットして再復元");
        kind.title = t("5枠すべて抽選し直します。");
      }

      header.append(order, name, kind);
      li.append(header);

      const position = document.createElement("div");
      position.className = "fastest-step-position";
      const range = document.createElement("span");
      range.className = "fastest-step-range";
      range.textContent = `${from} → ${to}`;
      const delta = document.createElement("span");
      delta.className = "fastest-step-delta";
      const deltaLabel = document.createElement("span");
      deltaLabel.className = "fastest-step-delta-label";
      deltaLabel.textContent = t("差");
      const deltaValue = document.createElement("b");
      deltaValue.className = "fastest-step-delta-value";
      deltaValue.textContent = String(to - from);
      delta.append(deltaLabel, deltaValue);
      position.append(range, delta);
      li.append(position);

      const note = document.createElement("p");
      note.className = "fastest-step-note";
      note.textContent = step.kind === "keep"
        ? t("構成はそのまま。等級だけを振り直します。")
        : step.kind === "direct"
          ? t("この5枠が出れば完成です。")
          : t("この構成が出た時点でリセットを止めてください。");
      li.append(note);

      const goal = document.createElement("p");
      goal.className = "fastest-step-goal";
      goal.textContent = step.ids
        .map((id) => gogmaBonusName(step.target.weaponType, id)).join(" / ");
      li.append(goal);

      if (step.layout) {
        const systems = document.createElement("p");
        systems.className = "fastest-step-systems";
        systems.textContent = t("系統") + ": " + step.layout
          .map((category) => t(["攻撃", "会心", "属性", "斬れ味・装填数"][category])).join(" / ");
        li.append(systems);
      }

      return li;
    });

    stepsList.replaceChildren(...nodes);
  }

  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, (ch) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]
    ));
  }

  // 登録内容や探索範囲が変わるたびに保存する。
  const saveTargets = () => {
    persist?.({ targets: targets.slice() });
  };

  // 初始化
  populateSelect(weaponSelect, WEAPON_TYPES, 3);
  populateSelect(attributeSelect, ATTRIBUTES, 1);
  renderGoalGrid();
  renderLayoutGrid();
  renderTargets();

  // 武器種・属性を変えても目標は保持する。
  // 選択肢に無いボーナスだけが外れる（既存の候補判定がそのまま効く）。
  weaponSelect.addEventListener("change", () => { renderGoalGrid(); renderLayoutGrid(); });
  attributeSelect.addEventListener("change", () => { renderGoalGrid(); renderLayoutGrid(); });
  hasLayoutCheckbox.addEventListener("change", () => {
    layoutValues = [null, null, null, null, null];
    renderLayoutGrid();
  });
  addButton.addEventListener("click", addTarget);
  clearButton.addEventListener("click", () => {
    targets = [];
    hideTargetError();
    renderTargets();
    saveTargets();
    resultSection.hidden = true;
  });
  runButton.addEventListener("click", () => void runSearch());
  cancelButton.addEventListener("click", () => {
    cancelRequested = true;
    cancelButton.hidden = true;
  });

  labelInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addTarget();
    }
  });

  return {
    renderTargets,
    renderStatus,
    getTargets: () => targets.slice(),
    getSettings: () => ({ horizon: HORIZON, lookahead: LOOKAHEAD }),
  };
}
