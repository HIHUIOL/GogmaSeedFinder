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
    gogmaBonusName,
    compactName,
    state,
    populateSelect,
    makeTargetReorderable,
    initialTargets,
    persist,
  } = ctx;

  const $ = (id) => document.getElementById(id);
  const labelInput = $("fastest-label");
  const boxPositionInput = $("fastest-box-position");
  const weaponSelect = $("fastest-weapon-type");
  const attributeSelect = $("fastest-attribute-force");
  const goalGrid = $("fastest-goal-grid");
  const hasLayoutCheckbox = $("fastest-has-layout");
  const layoutGrid = $("fastest-layout-grid");
  const presetError = $("fastest-preset-error");
  const exactModeCheckbox = $("fastest-exact-mode");
  const addButton = $("add-fastest-target");
  const cancelEditButton = $("cancel-fastest-edit");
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
  // これを超えると抽選器が目に見えて遅くなるため、入力段階で止める。
  const MAX_COUNTER = 200000;

  let targets = Array.isArray(initialTargets) ? initialTargets.slice() : [];
  let goalValues = [null, null, null, null, null];
  // すでに目標の系統構成を持っている場合の並び順（4 系統の ID）。
  let layoutValues = [null, null, null, null, null];
  let running = false;
  let stopSearch = null;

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

  function positionLabel(target) {
    return target.boxPosition == null ? "" : " · " + t("アイテムBOXの位置") + " " + target.boxPosition;
  }

  function targetName(target) {
    if (target.label) return target.label;
    return localizedTargetName(
      optionName(WEAPON_TYPES, target.weaponType),
      optionName(ATTRIBUTES, target.attributeForce),
    );
  }

  let editingId = null;
  let draft = null;

  function fillForm(values) {
    labelInput.value = values.label;
    boxPositionInput.value = values.boxPosition ?? "";
    weaponSelect.value = String(values.weaponType);
    attributeSelect.value = String(values.attributeForce);
    goalValues = [...values.goalIds];
    hasLayoutCheckbox.checked = values.hasLayout;
    layoutValues = values.layout ? [...values.layout] : Array(5).fill(null);
    hideTargetError();
    renderGoalGrid();
    renderLayoutGrid();
  }

  function editTarget(target) {
    if (editingId === target.id) return;
    draft ??= {
      label: labelInput.value,
      boxPosition: boxPositionInput.value,
      weaponType: weaponSelect.value,
      attributeForce: attributeSelect.value,
      goalIds: goalValues,
      hasLayout: hasLayoutCheckbox.checked,
      layout: layoutValues,
    };
    editingId = target.id;
    fillForm(target);
    renderTargets();
    labelInput.focus();
  }

  function finishEdit() {
    if (!draft) return;
    fillForm(draft);
    draft = null;
    editingId = null;
  }

  function targetsChanged() {
    stopSearch?.();
    resultSection.hidden = true;
    hideError();
    renderTargets();
    saveTargets();
  }

  function reorderTargets(list, source, destination, _group, after) {
    const from = list.indexOf(source);
    const to = list.indexOf(destination) + (after ? 1 : 0);
    if (from === to || from + 1 === to) return;
    const keyboard = targetList.contains(document.activeElement)
      && document.activeElement.matches(".target-drag-handle");
    const index = to > from ? to - 1 : to;
    targets.splice(from, 1);
    targets.splice(index, 0, source);
    targetsChanged();
    if (keyboard) targetList.children[index].querySelector(".target-drag-handle").focus();
  }

  function renderTargets() {
    cancelEditButton.hidden = editingId === null;
    addButton.textContent = t(editingId === null ? "この組み合わせを登録" : "変更を保存");
    capacity.textContent = t(`${targets.length}件`);
    targetList.replaceChildren(
      ...targets.map((target, index) => {
        const chip = document.createElement("span");
        chip.className = "comparison-target";
        const name = document.createElement("strong");
        name.textContent = `#${index + 1} ${targetName(target)}` + positionLabel(target);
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
        const handle = document.createElement("span");
        makeTargetReorderable(chip, handle, target, targets, false, reorderTargets);
        const edit = document.createElement("button");
        edit.type = "button";
        edit.className = "fastest-edit";
        edit.textContent = t("編集");
        edit.title = `${t("編集")} #${index + 1} ${targetName(target)}`;
        edit.setAttribute("aria-label", edit.title);
        edit.disabled = target.id === editingId;
        chip.classList.toggle("is-editing", edit.disabled);
        edit.addEventListener("click", () => editTarget(target));
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "target-remove";
        remove.textContent = "×";
        remove.setAttribute("aria-label", `${targetName(target)} を削除`);
        remove.addEventListener("click", () => {
          if (editingId === target.id) finishEdit();
          targets = targets.filter((candidate) => candidate.id !== target.id);
          targetsChanged();
        });
        chip.append(handle, name, goal);
        if (presetBadge) chip.append(presetBadge);
        chip.append(edit, remove);
        return chip;
      }),
    );
    clearButton.disabled = targets.length === 0;
    renderStatus();
  }

  function renderStatus() {
    if (running) return;
    status.textContent = targets.length === 0
      ? t("武器を登録してください")
      : t(`${targets.length}件`);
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
    const boxPosition = boxPositionInput.valueAsNumber;
    if (!boxPositionInput.validity.valid || (boxPositionInput.value !== ""
        && (!Number.isSafeInteger(boxPosition) || boxPosition < 1))) {
      showTargetError("アイテムBOXの位置は1以上の整数で入力してください。");
      boxPositionInput.focus();
      return;
    }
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
      id: editingId ?? `fastest-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      weaponType: Number(weaponSelect.value),
      attributeForce: Number(attributeSelect.value),
      label: labelInput.value.trim().slice(0, 24),
      goalIds,
      hasLayout,
      ...(boxPositionInput.value === "" ? {} : { boxPosition }),
      layout,
    };
    if (editingId !== null) {
      targets = targets.map((item) => item.id === editingId ? target : item);
      finishEdit();
    } else {
      targets.push(target);
      labelInput.value = "";
      boxPositionInput.value = "";
      hasLayoutCheckbox.checked = false;
      layoutValues = Array(5).fill(null);
      renderLayoutGrid();
    }
    targetsChanged();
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
    // その武器では絶対に出ない目標は、計算を始める前に弾く。
    const impossible = targets.filter((target) => !goalCanOccur(target));
    if (impossible.length > 0) {
      showError(`この武器では出ない目標があります（${impossible.map((target) => targetName(target)).join(" / ")}）。`);
      return;
    }

    hideError();
    running = true;
    status.textContent = t("計算中");
    status.className = "status-pill";
    runButton.disabled = true;
    cancelButton.hidden = false;
    resultSection.hidden = true;
    const exact = exactModeCheckbox?.checked === true;
    progress.textContent = t(exact ? "厳密モードで最適性を確認しています" : "手順を比較しています");
    let worker;
    try {
      worker = new Worker(new URL("./fastest-worker.js", import.meta.url), { type: "module" });
      const solved = await new Promise((resolve, reject) => {
        stopSearch = () => resolve(null);
        worker.onerror = event => reject(new Error(event.message));
        worker.onmessage = ({ data }) => {
          if (data.type === "error") { reject(new Error(data.error)); return; }
          if (data.type === "done") { resolve(data.result); return; }
          renderPlan(data.result, baseCounter);
          status.textContent = t("実行可能な手順が見つかりました");
        };
        worker.postMessage({ seed: baseSeed, targets, baseCounter, exact });
      });
      if (!solved) { progress.textContent = t("中止しました。"); return; }
      progress.textContent = "";
      if (solved.totalAt === null) {
        showError(t(solved.status === "infeasible-in-range"
          ? "指定した範囲では到達できませんでした。目標を見直すか、武器を減らして試してください。"
          : "時間内に全武器を完成する手順が見つかりませんでした。"));
        return;
      }
      renderPlan(solved, baseCounter);
      status.textContent = t(solved.proven ? "最速手順を算出しました" : "実行可能な手順が見つかりました");
      status.className = "status-pill complete";
    } catch (error) {
      showError(t("計算に失敗しました") + `: ${error?.message ?? error}`);
      progress.textContent = "";
    } finally {
      worker?.terminate();
      stopSearch = null;
      running = false;
      runButton.disabled = false;
      cancelButton.hidden = true;
      if (resultSection.hidden) renderStatus();
    }
  }

  const setPscSteps = setupPsc(t);

  function renderPlan(solved, baseCounter) {
    const scriptSteps = [];
    resultSection.hidden = false;
    totalPill.textContent = t(`合計 ${solved.totalAt - baseCounter} 回`);
    totalPill.className = "status-pill complete";

    const badge = document.getElementById("fastest-proof");
    if (badge) {
      badge.hidden = false;
      if (solved.proven) {
        badge.textContent = t("最適であることを証明済み");
        badge.className = "status-pill complete fastest-proof-badge";
      } else {
        badge.textContent = t("現在の最短手順（最適性は未証明）");
        badge.className = "status-pill fastest-proof-badge fastest-proof-unproven";
      }
    }

    let previousAt = baseCounter;
    const nodes = solved.plan.map((step, index) => {
      const from = previousAt;
      const to = step.at + 1;
      scriptSteps.push({
        position: targets[step.weaponIndex].boxPosition,
        name: `#${step.weaponIndex + 1} ${targetName(step.target)}`,
        count: to - from,
        mode: step.kind === "keep" ? 1 : 2,
      });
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
      name.textContent = `#${step.weaponIndex + 1} ${targetName(step.target)}` + positionLabel(targets[step.weaponIndex]);

      const kind = document.createElement("em");
      kind.className = "fastest-step-kind";
      if (step.kind === "keep") {
        kind.textContent = t("同じ構成で再復元");
        kind.title = t("構成は変わりません。等級だけを振り直します。");
      } else if (step.kind === "direct") {
        kind.textContent = t("リセットで完成");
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
          : t("指定回数だけリセットしたら、この並びを保持してください。");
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

    setPscSteps(scriptSteps);
    stepsList.replaceChildren(...nodes);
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
  cancelEditButton.addEventListener("click", () => {
    finishEdit();
    renderTargets();
  });
  clearButton.addEventListener("click", () => {
    const message = t("登録した組み合わせをすべて削除しますか？この操作は元に戻せません。");
    if (!window.confirm(message + "\n" + t(`${targets.length}件`))) return;
    finishEdit();
    targets = [];
    hideTargetError();
    targetsChanged();
  });
  runButton.addEventListener("click", () => void runSearch());
  cancelButton.addEventListener("click", () => {
    stopSearch?.();
    cancelButton.hidden = true;
  });

  function submitOnEnter(event) {
    if (event.key === "Enter") {
      event.preventDefault();
      addTarget();
    }
  }
  labelInput.addEventListener("keydown", submitOnEnter);
  boxPositionInput.addEventListener("keydown", submitOnEnter);

  return {
    renderTargets,
    renderStatus,
    getTargets: () => targets.slice(),
  };
}

export function setupPsc(t, skillList = null) {
  const skills = Boolean(skillList);
  const panel = document.getElementById("fastest-psc-panel");
  if (skills) {
    const copy = panel.cloneNode(true);
    copy.id = "sp-psc-panel";
    copy.querySelectorAll("[id]").forEach(el => { el.id = el.id.replace("fastest-", "sp-"); });
    skillList.before(copy);
  }
  const $ = suffix => document.getElementById((skills ? "sp-psc" : "fastest-psc") + suffix);
  const generate = $("");
  const output = $("-output");
  const source = $("-source");
  const warning = $("-error");
  let scriptSteps = [];
  generate.addEventListener("click", () => {
    const invalid = scriptSteps.filter(({ position }) => !Number.isSafeInteger(position)
      || position < 1 || position > 0xffffffff);
    if (invalid.length) {
      warning.textContent = t("アイテムBOXの位置を確認してください。") + " "
        + [...new Set(invalid.map(step => step.name))].join(" / ");
      warning.hidden = false;
      return;
    }
    source.value = buildPsc(scriptSteps, skills);
    output.hidden = false;
  });
  $("-copy").addEventListener("click", async () => {
    source.select();
    try {
      await navigator.clipboard.writeText(source.value);
    } catch {
      if (!document.execCommand("copy")) {
        warning.textContent = t("手動でコピーしてください。");
        warning.hidden = false;
      }
    }
  });
  $("-download").addEventListener("click", () => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([source.value], { type: "text/plain;charset=utf-8" }));
    link.download = skills ? "Gogma-Skills-PSC.txt" : "Gogma-PSC.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  });
  return steps => {
    scriptSteps = steps;
    source.value = "";
    output.hidden = warning.hidden = true;
    generate.disabled = !steps.length;
  };
}

export function buildPsc(steps, skills = false) {
  const action = skills ? "附加技能" : "复原强化";
  const commands = steps.map(({ position, count, mode }, index) => {
    return `$目标位置=${position}
$次数=${count}${skills ? "" : `\n$模式=${mode}`}
CALL 前往位置
CALL ${action}
PRINT "${index + 1}"`;
  });
  return `$当前位置=1
$计数器=0

${commands.join("\n\n")}
PRINT "已全部完成"

FUNC 前往位置
    IF $目标位置>$当前位置
        $步数=$目标位置-$当前位置
        FOR $步数
            DOWN
            500
        NEXT
    ELIF $目标位置<$当前位置
        $步数=$当前位置-$目标位置
        FOR $步数
            UP
            500
        NEXT
    ENDIF
    $当前位置=$目标位置
    PRINT "已到达目标位置" $目标位置
ENDFUNC

FUNC ${action}
    A
    500${skills ? "" : `
    IF $模式==2
        DOWN
        500
    ENDIF
    A
    500`}
    FOR $次数
        UP
        300
        UP
        300
        L
        300
        DOWN
        300
        A
        400
        A
        ${skills ? 3500 : 4000}
        DOWN
        300
        A
        400
        $计数器 += 1
        PRINT "已洗" $计数器 "次"
    NEXT
    $计数器 = 0
    B
    1000
ENDFUNC
`;
}
