import { setupPsc } from "./fastest-tab.js";

export function normalizeSkillTargets(raw, seriesCount, groupCount) {
  if (!Array.isArray(raw)) return [];
  const valid = (n, limit) => Number.isInteger(n) && n >= -1 && n < limit;
  return raw.filter(x => x && typeof x.id === "string" && x.id && typeof x.label === "string"
    && x.label.length <= 24 && valid(x.weaponType, 14) && x.weaponType >= 0
    && valid(x.attributeForce, 10) && x.attributeForce >= 0
    && valid(x.seriesIndex, seriesCount) && valid(x.groupIndex, groupCount)
    && (x.seriesIndex !== -1 || x.groupIndex !== -1)
    && (x.boxPosition === null || (Number.isInteger(x.boxPosition) && x.boxPosition > 0 && x.boxPosition <= 0xffffffff)))
    .map(({ id, label, weaponType, attributeForce, seriesIndex, groupIndex, boxPosition }) =>
      ({ id, label, weaponType, attributeForce, seriesIndex, groupIndex, boxPosition }));
}

// Grow a maximum matching one roll at a time. Reassign earlier rolls along
// alternating paths, so the first complete prefix is necessarily shortest.
export function planSkills(targets, streams, groupCount) {
  const assigned = new Array(targets.length).fill(-1);
  const candidates = [];
  const seen = new Int32Array(targets.length);
  let matched = 0;
  function assign(slot, stamp) {
    for (const index of candidates[slot]) {
      if (assigned[index] === -1) {
        assigned[index] = slot;
        return true;
      }
    }
    for (const index of candidates[slot]) {
      if (seen[index] === stamp) continue;
      seen[index] = stamp;
      if (assign(assigned[index], stamp)) {
        assigned[index] = slot;
        return true;
      }
    }
    return false;
  }
  for (let slot = 0; slot < streams[0]?.length; slot++) {
    const choices = [];
    for (let i = 0; i < targets.length; i++) {
      const { seriesIndex, groupIndex } = targets[i];
      const value = streams[i][slot];
      if ((seriesIndex < 0 || Math.floor(value / groupCount) === seriesIndex)
          && (groupIndex < 0 || value % groupCount === groupIndex)) choices.push(i);
    }
    candidates.push(choices);
    if (choices.length && assign(slot, slot + 1) && ++matched === targets.length) break;
  }
  return assigned;
}

export function setupSkillPlan(ctx) {
  const { t, populateSelect, weapons, attributes, series, groups, initial: targets } = ctx;
  const $ = id => document.getElementById(`sp-${id}`);
  const form = $("form");
  const setPscSteps = setupPsc(t, $("steps"));
  const fields = form.elements;
  const any = [-1, t("指定しない")];
  populateSelect(fields.weaponType, weapons, 3);
  populateSelect(fields.attributeForce, attributes, 1);
  populateSelect(fields.seriesIndex, [any, ...series], -1);
  populateSelect(fields.groupIndex, [any, ...groups], -1);
  let editing = null;
  let draft = null;
  let generation = 0;

  function readForm() {
    return {
      label: fields.label.value,
      weaponType: Number(fields.weaponType.value), attributeForce: Number(fields.attributeForce.value),
      seriesIndex: Number(fields.seriesIndex.value), groupIndex: Number(fields.groupIndex.value),
      boxPosition: fields.boxPosition.value === "" ? null : fields.boxPosition.valueAsNumber,
    };
  }

  function fill(values) {
    for (const key of Object.keys(readForm())) fields[key].value = values[key] ?? "";
    $("error").hidden = true;
  }

  function finish() {
    if (draft) fill(draft);
    editing = draft = null;
  }

  function invalidate() {
    generation++;
    setPscSteps([]);
    $("result").hidden = true;
    $("status").textContent = "";
    $("run").disabled = !targets.length;
  }

  function changed() {
    invalidate();
    render();
    ctx.persist();
  }

  function reorder(list, source, destination, _group, after) {
    const from = list.indexOf(source);
    const to = list.indexOf(destination) + Number(after);
    if (from === to || from + 1 === to) return;
    const index = from < to ? to - 1 : to;
    const keyboard = $("list").contains(document.activeElement);
    list.splice(from, 1);
    list.splice(index, 0, source);
    changed();
    if (keyboard) $("list").children[index].querySelector(".target-drag-handle").focus();
  }

  function node(tag, className, text) {
    const el = document.createElement(tag);
    el.className = className;
    el.textContent = text;
    return el;
  }

  function title(index) {
    const target = targets[index];
    const position = target.boxPosition ? ` · ${t("アイテムBOXの位置")} ${target.boxPosition}` : "";
    return `#${index + 1} ${ctx.comparisonTargetName(target)}${position}`;
  }

  function skillNames(seriesIndex, groupIndex) {
    const name = (choices, id) => id < 0 ? t("指定しない") : t(choices.find(([value]) => value === id)[1]);
    return `${name(series, seriesIndex)} / ${name(groups, groupIndex)}`;
  }

  function render() {
    $("count").textContent = t(`${targets.length}件`);
    $("add").textContent = t(editing ? "変更を保存" : "この組み合わせを登録");
    $("cancel").hidden = !editing;
    $("clear").disabled = !targets.length;
    $("list").replaceChildren(...targets.map((target, i) => {
      const chip = node("span", "comparison-target", "");
      const handle = document.createElement("span");
      ctx.makeTargetReorderable(chip, handle, target, targets, false, reorder);
      const edit = node("button", "fastest-edit", t("編集"));
      edit.disabled = editing === target;
      chip.classList.toggle("is-editing", edit.disabled);
      edit.onclick = () => {
        draft ??= readForm();
        editing = target;
        fill(target);
        render();
        fields.label.focus();
      };
      const remove = node("button", "target-remove", "×");
      remove.setAttribute("aria-label", `${t("削除")} ${title(i)}`);
      remove.onclick = () => {
        if (editing === target) finish();
        targets.splice(i, 1);
        changed();
      };
      chip.append(handle, node("strong", "", title(i)),
        node("small", "fastest-chip-goal", skillNames(target.seriesIndex, target.groupIndex)), edit, remove);
      return chip;
    }));
  }

  form.onsubmit = event => {
    event.preventDefault();
    const values = readForm();
    if (values.seriesIndex === -1 && values.groupIndex === -1) {
      $("error").textContent = t("スキルを1つ以上選んでください。");
      $("error").hidden = false;
      return;
    }
    $("error").hidden = true;
    values.label = values.label.trim();
    if (editing) {
      Object.assign(editing, values);
      finish();
    } else {
      targets.push({ id: ctx.createTargetId(), ...values });
      fields.label.value = fields.boxPosition.value = "";
    }
    changed();
  };
  $("cancel").onclick = () => { finish(); render(); };
  $("clear").onclick = () => {
    if (!window.confirm(t("スキル目標をすべて削除しますか？") + "\n" + t(`${targets.length}件`))) return;
    finish();
    targets.length = 0;
    changed();
  };

  function showPlan(assigned, streams, base) {
    const order = assigned.map((_, i) => i).sort((a, b) => assigned[a] - assigned[b]);
    const missing = order.filter(i => assigned[i] < 0);
    if (missing.length) {
      $("status").textContent = t("範囲内で全目標を達成できません。未割当：") + missing.map(title).join(" / ");
      return;
    }
    let from = base;
    const scriptSteps = [];
    $("steps").replaceChildren(...order.map((i, rank) => {
      const to = base + assigned[i] + 1;
      scriptSteps.push({ position: targets[i].boxPosition, count: to - from, name: title(i) });
      const value = streams[i][assigned[i]];
      const row = node("li", "fastest-step fastest-step-keep", "");
      const header = node("div", "fastest-step-header", "");
      header.append(node("span", "fastest-step-order", rank + 1), node("strong", "fastest-step-name", title(i)));
      const position = node("div", "fastest-step-position", "");
      const delta = node("span", "fastest-step-delta", "");
      delta.append(node("span", "fastest-step-delta-label", t("差")), node("b", "fastest-step-delta-value", to - from));
      position.append(node("span", "fastest-step-range", `${from} → ${to}`), delta);
      row.append(header, position, node("p", "fastest-step-goal", skillNames(Math.floor(value / groups.length), value % groups.length)));
      from = to;
      return row;
    }));
    setPscSteps(scriptSteps);
    $("total").textContent = t(`合計 ${from - base} 回`);
    $("result").hidden = false;
  }

  $("run").onclick = async () => {
    invalidate();
    const token = generation;
    const { baseSeed, skillCounter } = ctx.state();
    if (baseSeed === null || skillCounter === null) {
      $("status").textContent = t("基準seedとスキルカウンターを入力してください");
      return;
    }
    const limit = Math.min(10000, 0xffffffff - skillCounter);
    if (!limit) {
      $("status").textContent = t("保存後のスキルカウンターが対応範囲を超えました。");
      return;
    }
    $("run").disabled = true;
    $("status").textContent = t("計算中");
    try {
      await ctx.ensurePredictionWasm();
      if (generation !== token) return;
      const cache = new Map();
      const streams = [];
      for (const target of targets) {
        const key = `${target.weaponType}:${target.attributeForce}`;
        if (!cache.has(key)) {
          cache.set(key, ctx.predict(baseSeed, target, skillCounter, limit));
          if (cache.size % 8 === 0) await ctx.yieldToMainThread();
          if (generation !== token) return;
        }
        streams.push(cache.get(key));
      }
      $("status").textContent = "";
      showPlan(planSkills(targets, streams, groups.length), streams, skillCounter);
    } catch (error) {
      if (generation === token) $("status").textContent = `${t("計算に失敗しました")}: ${error}`;
    } finally {
      if (generation === token) $("run").disabled = false;
    }
  };
  invalidate();
  render();
  return { getTargets: () => targets, invalidate };
}
