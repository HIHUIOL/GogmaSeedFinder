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
        chip.append(name, goal, remove);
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
    const target = {
      id: `fastest-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      weaponType: Number(weaponSelect.value),
      attributeForce: Number(attributeSelect.value),
      label: labelInput.value.trim().slice(0, 24),
      goalIds,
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

    let solved;
    try {
      solved = await solveGlobalOptimal({
        targets: targets.map((target) => ({ ...target })),
        baseCounter,
        resetRolls: ({ target, counter, count }) => wasm.resetRolls({
          baseSeed, target, counter, count,
        }),
        keepRolls: ({ target, counter, layout, count }) => wasm.keepRolls({
          baseSeed, target, counter, layout, count,
        }),
        horizon: 6000,
        lookahead: 600,
        timeBudgetMs: 4000,
        shouldCancel: () => cancelRequested,
        onProgress: async ({ phase, done, total }) => {
          if (phase === "weapon") {
            progress.textContent = t("計算中") + ` ${done + 1}/${total}`;
          } else if (phase === "lock") {
            progress.textContent = t("構成を探しています");
          } else if (phase === "keep") {
            progress.textContent = t("洗い切りを計算しています");
          } else if (phase === "strategy") {
            progress.textContent = t("手順を比較しています");
          }
          // 1フレーム待って描画させる。
          await new Promise((resolve) => setTimeout(resolve, 0));
        },
      });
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
      progress.textContent = "中止しました。";
      return;
    }
    if (!solved) {
      showError("指定した範囲では到達できませんでした。目標を見直すか、武器を減らして試してください。");
      progress.textContent = "";
      return;
    }

    renderPlan(solved, baseCounter);
    status.textContent = t("最速手順を算出しました");
    status.className = "status-pill complete";
    progress.textContent = "";
  }

  // 全武器の動作を時刻順に並べて表示する。ゲーム内ではこの順に操作する。
  function renderPlan(solved, baseCounter) {
    resultSection.hidden = false;
    totalPill.textContent = t(`合計 ${solved.totalAt - baseCounter} 回`);
    totalPill.className = "status-pill complete";

    const nodes = solved.plan.map((step, index) => {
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
      range.textContent = `${step.from} → ${step.to}`;
      const delta = document.createElement("span");
      delta.className = "fastest-step-delta";
      const deltaLabel = document.createElement("span");
      deltaLabel.className = "fastest-step-delta-label";
      deltaLabel.textContent = t("差");
      const deltaValue = document.createElement("b");
      deltaValue.className = "fastest-step-delta-value";
      deltaValue.textContent = String(step.to - step.from);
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
  renderTargets();

  // 武器種・属性を変えても目標は保持する。
  // 選択肢に無いボーナスだけが外れる（既存の候補判定がそのまま効く）。
  weaponSelect.addEventListener("change", () => renderGoalGrid());
  attributeSelect.addEventListener("change", () => renderGoalGrid());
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
