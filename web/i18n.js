export const LANGUAGE_STORAGE_KEY = "gogma-seed-finder-language-v1";

export const SUPPORTED_LANGUAGES = ["ja", "en", "zh-Hant", "zh-Hans"];

const OFFICIAL_TERMS = {
  "大剣": ["Great Sword", "大劍", "大剑"],
  "片手剣": ["Sword & Shield", "單手劍", "单手剑"],
  "双剣": ["Dual Blades", "雙劍", "双剑"],
  "太刀": ["Long Sword", "太刀", "太刀"],
  "ハンマー": ["Hammer", "大錘", "大锤"],
  "狩猟笛": ["Hunting Horn", "狩獵笛", "狩猎笛"],
  "ランス": ["Lance", "長槍", "长枪"],
  "ガンランス": ["Gunlance", "銃槍", "铳枪"],
  "スラッシュアックス": ["Switch Axe", "斬擊斧", "斩击斧"],
  "チャージアックス": ["Charge Blade", "充能斧", "充能斧"],
  "操虫棍": ["Insect Glaive", "操蟲棍", "操虫棍"],
  "弓": ["Bow", "弓", "弓"],
  "ヘビィボウガン": ["Heavy Bowgun", "重弩槍", "重弩炮"],
  "ライトボウガン": ["Light Bowgun", "輕弩槍", "轻弩炮"],
  "無属性": ["No Element", "無屬性", "无属性"],
  "火属性": ["Fire", "火屬性", "火属性"],
  "水属性": ["Water", "水屬性", "水属性"],
  "雷属性": ["Thunder", "雷屬性", "雷属性"],
  "氷属性": ["Ice", "冰屬性", "冰属性"],
  "龍属性": ["Dragon", "龍屬性", "龙属性"],
  "毒属性": ["Poison", "毒屬性", "毒属性"],
  "麻痺属性": ["Paralysis", "麻痺屬性", "麻痺属性"],
  "睡眠属性": ["Sleep", "睡眠屬性", "睡眠属性"],
  "爆破属性": ["Blast", "爆破屬性", "爆破属性"],
  "基礎攻撃力強化Ⅱ": ["Attack Boost II", "基礎攻擊力強化Ⅱ", "基础攻击力强化Ⅱ"],
  "基礎攻撃力強化Ⅲ": ["Attack Boost III", "基礎攻擊力強化Ⅲ", "基础攻击力强化Ⅲ"],
  "基礎攻撃力強化ＥＸ": ["Attack Boost EX", "基礎攻擊力強化EX", "基础攻击力强化EX"],
  "会心率強化Ⅱ": ["Affinity Boost II", "會心率強化Ⅱ", "会心率强化Ⅱ"],
  "会心率強化Ⅲ": ["Affinity Boost III", "會心率強化Ⅲ", "会心率强化Ⅲ"],
  "会心率強化ＥＸ": ["Affinity Boost EX", "會心率強化EX", "会心率强化EX"],
  "属性強化Ⅱ": ["Element Boost II", "屬性強化Ⅱ", "属性强化Ⅱ"],
  "属性強化ＥＸ": ["Element Boost EX", "屬性強化EX", "属性强化EX"],
  "斬れ味強化": ["Sharpness Boost", "銳利度強化", "锋利度强化"],
  "装填数強化": ["Ammo Capacity Boost", "裝填數強化", "装填数强化"],
  "斬れ味強化ＥＸ": ["Sharpness Boost EX", "銳利度強化EX", "锋利度强化EX"],
  "装填強化": ["Ammo Boost", "裝填強化", "装填强化"],
  "装填強化ＥＸ": ["Ammo Boost EX", "裝填強化EX", "装填强化EX"],
  "基礎攻撃力強化": ["Attack Boost", "基礎攻擊力強化", "基础攻击力强化"],
  "会心率強化": ["Affinity Boost", "會心率強化", "会心率强化"],
  "属性強化": ["Element Boost", "屬性強化", "属性强化"],
  "攻撃": ["Attack", "攻擊", "攻击"],
  "会心": ["Affinity", "會心", "会心"],
  "属性": ["Element", "屬性", "属性"],
  "斬れ味・装填数": ["Sharpness / Ammo", "銳利度／裝填數", "锋利度／装填数"],
  "斬れ味": ["Sharpness", "銳利度", "锋利度"],
  "闢獣の力": ["Doshaguma's Might", "闢獸之力", "辟兽之力"],
  "火竜の力": ["Rathalos's Flare", "火龍之力", "火龙之力"],
  "暗器蛸の力": ["Xu Wu's Vigor", "暗器鱆之力", "暗器𫠒之力"],
  "鎧竜の守護": ["Gravios's Protection", "鎧龍之守護", "铠龙之守护"],
  "雪獅子の闘志": ["Blangonga's Spirit", "雪獅子王之鬥志", "雪狮子王之斗志"],
  "兇爪竜の力": ["Ebony Odogaron's Power", "兇爪龍之力", "凶爪龙之力"],
  "雷顎竜の闘志": ["Fulgur Anjanath's Will", "雷顎龍之鬥志", "雷颚龙之斗志"],
  "波衣竜の守護": ["Uth Duna's Cover", "波衣龍之守護", "波衣龙之守护"],
  "煌雷竜の力": ["Rey Dau's Voltage", "煌雷龍之力", "煌雷龙之力"],
  "獄焔蛸の反逆": ["Nu Udra's Mutiny", "獄焰鱆之叛逆", "狱焰𫠒之叛逆"],
  "凍峰竜の反逆": ["Jin Dahaad's Revolt", "凍峰龍之叛逆", "冻峰龙之叛逆"],
  "黒蝕竜の力": ["Gore Magala's Tyranny", "黑蝕龍之力", "黑蚀龙之力"],
  "鎖刃竜の飢餓": ["Arkveld's Hunger", "鎖刃龍之飢餓", "锁刃龙之饥饿"],
  "護鎖刃竜の命脈": ["Guardian Arkveld's Vitality", "護鎖刃龍之命脈", "护锁刃龙之命脉"],
  "泡狐竜の力": ["Mizutsune's Prowess", "泡狐龍之力", "泡狐龙之力"],
  "白熾龍の脈動": ["Zoh Shia's Pulse", "白熾龍的脈動", "白炽龙的脉动"],
  "海竜の渦雷": ["Leviathan's Fury", "海龍的渦雷", "海龙的涡雷"],
  "千刃竜の闘志": ["Seregios's Tenacity", "千刃龍之鬥志", "千刃龙之斗志"],
  "巨戟龍の黙示録": ["Gogmapocalypse", "巨戟龍的啟示錄", "巨戟龙的启示录"],
  "暗黒騎士の証": ["Soul of the Dark Knight", "暗黑騎士之證", "暗黑骑士之证"],
  "オメガレゾナンス": ["Omega Resonance", "歐米茄共鳴", "欧米茄共鸣"],
  "甲虫の知らせ": ["Neopteron Alert", "甲蟲的直覺", "甲虫的直觉"],
  "甲虫の擬態": ["Neopteron Camouflage", "甲蟲的擬態", "甲虫的拟态"],
  "革細工の柔性": ["Flexible Leathercraft", "皮革製品的柔韌性", "皮革制品的柔韧性"],
  "革細工の滑性": ["Buttery Leathercraft", "皮革製品的滑順質感", "皮革制品的滑顺质感"],
  "鱗張りの技法": ["Scaling Prowess", "鋪排鱗片的技巧", "铺排鳞片的技巧"],
  "鱗重ねの工夫": ["Scale Layering", "堆疊鱗片的手藝", "堆叠鳞片的手艺"],
  "毛皮の昂揚": ["Fortifying Pelt", "毛皮的昂揚", "毛皮的昂扬"],
  "毛皮の誘惑": ["Alluring Pelt", "毛皮的誘惑", "毛皮的诱惑"],
  "ヌシの誇り": ["Lord's Favor", "霸主的自尊", "霸主的自尊"],
  "ヌシの憤激": ["Lord's Fury", "霸主的盛怒", "霸主的盛怒"],
  "護竜の脈動": ["Guardian's Pulse", "護龍的脈動", "护龙的脉动"],
  "護竜の守り": ["Guardian's Protection", "護龍的守護", "护龙的守护"],
  "先達の導き": ["Imparted Wisdom", "前輩的指引", "前辈的指引"],
  "ヌシの魂": ["Lord's Soul", "霸主之魂", "霸主之魂"],
  "巨戟復元強化": ["Gogma Reinforce", "巨戟復原強化", "巨戟复原强化"],
  "復元ボーナス": ["Reinforcement Bonuses", "復原加成", "复原加成"],
  "ボーナスを同じ構成で再復元": ["Amend (Keep Bonuses)", "保留加成組合並再次復原強化", "保留加成组合并再次复原强化"],
  "ボーナスをリセットして再復元": ["Amend (Reset Bonuses)", "重置加成並再次復原強化", "重置加成并再次复原强化"],
};

const UI_TEXT = {
  "スキル最速手順": ["Fastest Skill Plan", "技能最快步驟", "技能最快步骤"],
  "シリーズかグループを選びます。両方指定すると同時に一致する結果だけが対象です。1回の抽選は1本にのみ使えます。": ["Choose a series skill, a group skill, or both. When both are set they must match together. Each roll can finish only one weapon.", "可指定系列技能、群組技能或兩者。兩者都選時必須同時命中。每次抽選只能完成一把武器。", "可指定系列技能、群组技能或两者。两者都选时必须同时命中。每次抽选只能完成一把武器。"],
  "現在のスキルカウンターから最大10,000回先まで調べます。各武器で「差」の回数だけ連続してスキルを再付与してください。": ["Searches up to 10,000 rolls from the current skill counter. Use Reset Skills on each weapon Δ times in a row.", "從目前技能計數器往後搜尋最多 10,000 次。請按步驟對每把武器連續重新附加技能，次數看「差」。", "从当前技能计数器往后搜索最多 10,000 次。请按步骤对每把武器连续重新附加技能，次数看「差」。"],
  "スキルを1つ以上選んでください。": ["Select at least one skill.", "請至少選擇一個技能。", "请至少选择一个技能。"],
  "スキル目標をすべて削除しますか？": ["Delete all skill targets?", "確定刪除全部技能目標嗎？", "确定删除全部技能目标吗？"],
  "範囲内で全目標を達成できません。未割当：": ["Not all targets fit in range. Unassigned:", "搜尋範圍內無法完成全部目標。未分配：", "搜索范围内无法完成全部目标。未分配："],
  "削除": ["Delete", "刪除", "删除"],
  "PSCソースを生成": ["Generate PSC source", "生成單片機原始碼", "生成单片机源码"],
  "PSCをコピー": ["Copy PSC", "複製原始碼", "复制源码"],
  "TXTをダウンロード": ["Download TXT", "下載 TXT", "下载 TXT"],
  "アイテムBOXの位置を確認してください。": ["Check item box positions:", "請補填或修正道具箱位置：", "请补填或修正道具箱位置："],
  "手動でコピーしてください。": ["Please copy manually.", "請手動複製。", "请手动复制。"],
  "全データをエクスポート": ["Export all data", "匯出全部資料", "导出全部数据"],
  "全データをインポート": ["Import all data", "匯入全部資料", "导入全部数据"],
  "この端末の保存データと言語設定を上書きし、再読み込みしますか？": ["Replace saved data and language on this device and reload?", "覆蓋此裝置的已儲存資料和語言設定並重新載入嗎？", "要覆盖本设备上已保存的数据和语言设置并刷新页面吗？"],
  "バックアップが無効か、対応していない形式です。": ["Invalid or unsupported backup file.", "備份檔案無效或版本不相容。", "备份文件无效或版本不兼容。"],
  "保存できません。ブラウザの空き容量と設定を確認してください。": ["Cannot save. Check browser storage and permissions.", "無法儲存，請檢查瀏覽器空間和權限。", "无法保存，请检查浏览器存储空间和权限。"],
  "エクスポートに失敗しました。": ["Export failed.", "匯出失敗。", "导出失败。"],
  "指定回数だけリセットしたら、この並びを保持してください。": ["After the indicated resets, keep this slot order.", "重置指定次數後，保留此排列。", "重置指定次数后，保留这个排列。"],
  "リセットで完成": ["Reset to finish", "重置並完成", "重置并完成"],
  "現在の5枠を順番に入力してください。この並びで等級を洗う手順と、新しくリセットする手順を比較します。": ["Enter the five current categories in slot order. The solver considers keeping this order and starting with a new reset.", "依序輸入目前五格。會同時考慮沿用此排列與重新洗詞條的方案。", "按顺序输入当前五格。会同时考虑沿用这个排列和重新洗词条的方案。"],
  "現在のカウンターから探索範囲を自動で広げます。": ["The search expands from the current counter.", "從目前計數器自動擴大搜尋範圍。", "从当前计数器自动扩大搜索范围。"],
  "通常は約8秒で結果を表示します。厳密モードは最短手順を証明するまで探索を続けます。途中で中止しても、見つかった手順は残ります。": ["Quick mode searches for about 8 seconds. Exact mode continues until it proves the shortest plan. Stopping keeps the best plan found.", "一般模式約 8 秒結束。嚴謹模式會持續搜尋直到證明最佳，中途停止仍會保留已找到的方案。", "普通模式约 8 秒结束。严谨模式会持续搜索直到证明最优，中途停止仍会保留已找到的方案。"],
  "現在の最短手順（最適性は未証明）": ["Best plan found so far · optimality unproven", "目前最佳方案（尚未證明最佳）", "当前最好方案（尚未证明最优）"],
  "各行の武器で指定の操作を「差」の回数だけ繰り返してください。右端の数値は最後の操作後のカウンターです。": ["On each row, repeat the indicated action on that weapon Δ times. The right-hand number is the counter after the final action.", "每一步對該列武器重複指定操作，次數為「差」。右側數字是最後一次操作後的計數器。", "每一步对该行武器重复指定操作，次数为「差」。右侧数字是最后一次操作后的计数器。"],
  "操作手順": ["Plan", "操作步驟", "操作步骤"],
  "実行可能な手順が見つかりました": ["Feasible plan found", "已找到可執行的方案", "已找到可执行的方案"],
  "時間内に全武器を完成する手順が見つかりませんでした。": ["No complete plan was found within the time limit.", "在時間限制內尚未找到能完成全部武器的方案。", "在时间限制内尚未找到能完成全部武器的方案。"],
  "指定した範囲では到達できませんでした。目標を見直すか、武器を減らして試してください。": ["No schedule was found within the search range. Reconsider the goal, or try fewer weapons.", "在指定範圍內無法達成。請重新檢視目標，或減少武器數量再試。", "在指定范围内无法达成。请重新检查目标，或减少武器数量再试。"],
  "中止しました。": ["Cancelled.", "已中止。", "已中止。"],
  "厳密モードでは候補を削らずに全探索します。武器が少ないうちは最適性を証明できますが、多いと時間内に終わらず「未証明」になります。": ["Exact mode uses the full candidate set. With few weapons the optimum can be proven; with many it will not finish in time and stays unproven.", "嚴謹模式使用完整候選集合。武器少時能證明最佳；武器多時會跑不完而標為未證明。", "严谨模式使用完整候选集合。武器少时能证明最优；武器多时会跑不完而标为未证明。"],
  "厳密モード（最適であることを証明する）": ["Exact mode (prove optimality)", "嚴謹模式（證明最佳）", "严谨模式（证明最优）"],
  "各カウンター位置を1本ずつ割り当てて全探索します。武器が少ないうちは最適解を証明できますが、多いと時間内に終わらず「未証明」になります。オフのときは高速な近似で、最適の保証はありません。": ["Searches every counter position assigned to one weapon at a time. With few weapons the optimum is proven; with many it may not finish and stays unproven. Off uses a fast approximation with no optimality guarantee.", "每個計數器位置只分配給一把武器並全搜尋。武器少時能證明最佳；武器多時可能跑不完而標為未證明。關閉時使用快速近似，不保證最佳。", "每个计数器位置只分配给一把武器并全搜索。武器少时能证明最优；武器多时可能跑不完而标为未证明。关闭时使用快速近似，不保证最优。"],
  "厳密モードで最適性を確認しています": ["Checking optimality in exact mode", "正在嚴謹模式中確認最佳性", "正在严谨模式中确认最优性"],
  "最適であることを証明済み": ["Proven optimal", "已證明最佳", "已证明最优"],
  "時間切れ：最適の証明なし": ["Timed out: not proven optimal", "逾時：未證明最佳", "超时：未证明最优"],
  "すでに目標の構成を持っている（リセット不要）": ["Already has the target layout (no reset needed)", "已經有目標構成（不需重置）", "已经有目标构成（不需重置）"],
  "ゲーム内で既にこの5系統が出ている武器は、いまの位置から「同じ構成で再復元」だけで済みます。系統の並び順を指定してください。": ["If the weapon already shows these five categories, you only need Keep Bonuses from the current position. Specify the slot order.", "遊戲中已經出現這 5 個系統的武器，只要從目前位置「保留構成再復原」即可。請指定系統的排列順序。", "游戏中已经出现这 5 个系统的武器，只要从当前位置「保留构成再复原」即可。请指定系统的排列顺序。"],
  "系統を選択": ["Select category", "選擇系統", "选择系统"],
  "系統の並びを5枠すべて選んでください。": ["Select all five categories.", "請選滿 5 格的系統排列。", "请选满 5 格的系统排列。"],
  "系統の並びが目標の構成と一致しません。": ["The slot order does not match the goal composition.", "系統排列與目標構成不一致。", "系统排列与目标构成不一致。"],
  "構成あり": ["Has layout", "已有構成", "已有构成"],
  "登録した組み合わせをすべて削除しますか？この操作は元に戻せません。": ["Delete all registered combinations in Fastest to Max? This cannot be undone.", "確定要刪除「最快到極限」中所有已登錄的組合嗎？此操作無法復原。", "确定要删除「最快到极限」中所有已登录的组合吗？此操作无法撤销。"],
  "アイテムBOXの位置（任意）": ["Item box position (optional)", "道具箱位置（選填）", "道具箱位置（选填）"],
  "アイテムBOXの位置": ["Item box position", "道具箱位置", "道具箱位置"],
  "アイテムBOXの位置は1以上の整数で入力してください。": ["Enter a whole number starting at 1 for the item box position.", "道具箱位置請填寫從 1 開始的整數。", "道具箱位置请填写从 1 开始的整数。"],
  "編集": ["Edit", "編輯", "编辑"],
  "変更を保存": ["Save changes", "儲存變更", "保存修改"],
  "編集をキャンセル": ["Cancel edit", "取消編輯", "取消编辑"],
  "すでにこの構成を持っているので、リセットは不要です。": ["This weapon already has the layout, so no reset is needed.", "此武器已有此構成，不需重置。", "此武器已有此构成，不需重置。"],
  "構成を探しています": ["Searching for a layout", "正在寻找构成", "正在寻找构成"],
  "洗い切りを計算しています": ["Calculating reroll", "正在计算洗完等级", "正在计算洗完等级"],
  "手順を比較しています": ["Comparing plans", "正在比较步骤", "正在比较步骤"],
  "この武器種・属性では出ないボーナスが含まれています。": ["This bonus cannot appear for the selected weapon type and element.", "此武器種類・屬性不會出現該加成。", "此武器种类・属性不会出现该加成。"],
  "先に武器を登録してください。": ["Register a weapon first.", "請先登錄武器。", "请先登记武器。"],
  "差": ["Δ", "差", "差"],
  "同じ構成で再復元": ["Keep bonuses", "保留構成再復原", "保留构成再复原"],
  "ボーナスをリセットして再復元": ["Reset bonuses", "重置加成再復原", "重置加成再复原"],
  "その場で完成": ["Done right away", "當場完成", "当场完成"],
  "構成は変わりません。等級だけを振り直します。": ["The layout stays; only tiers are rerolled.", "構成不變，只重抽等級。", "构成不变，只重抽等级。"],
  "5枠すべて抽選し直します。": ["All five slots are rerolled.", "5格全部重抽。", "5格全部重抽。"],
  "構成はそのまま。等級だけを振り直します。": ["Layout unchanged; only tiers reroll.", "構成不變，只重抽等級。", "构成不变，只重抽等级。"],
  "この構成が出た時点でリセットを止めてください。": ["Stop resetting as soon as this layout appears.", "出現此構成時就停止重置。", "出现此构成时就停止重置。"],
  "この5枠が出れば完成です。": ["These five slots complete it.", "出現這5格就完成。", "出现这5格就完成。"],
  "この構成が出たら止めてください。": ["Stop when this layout appears.", "出現此構成時停下。", "出现此构成时停下。"],
  "同じ構成のまま再復元を続けます。": ["Keep the same layout and continue rerolling.", "維持相同構成繼續再復原。", "维持相同构成继续再复原。"],
  "構成を確保": ["Secure layout", "確保構成", "确保构成"],
  "洗い切って完成": ["Finish by rerolling tiers", "洗完等級完成", "洗完等级完成"],
  "この位置で完成": ["Complete here", "此位置完成", "此位置完成"],
  "範囲は自動です。目標が実機で成立する組み合わせであれば必ず見つかります。計算には少し時間がかかります。": ["The range is automatic. Any combination that can actually occur will be found; the calculation takes a little time.", "範圍為自動。只要目標是實際能出現的組合，就一定會找到。計算需要一點時間。", "范围为自动。只要目标是实际能出现的组合，就一定会找到。计算需要一点时间。"],
  "系統": ["Categories", "系統", "系统"],
  "攻撃": ["Attack", "攻擊", "攻击"],
  "会心": ["Affinity", "會心", "会心"],
  "登録した武器それぞれについて、いまの地点から「復元（洗い直し）」と「同じ構成で再復元（等級の振り直し）」をどう使えば最短で目標の5枠に届くかを計算します。1回の抽選は1つの武器にしか使えないため、複数武器は共有カウンター上の1本の手順として並べます。": ["For each registered weapon, work out the shortest route from the current position to its goal five slots, choosing between rerolling the bonus types and keeping the layout while rerolling tiers. Because each draw serves only one weapon, several weapons are laid out as one sequence on the shared counter.", "為每把已登錄武器計算：從目前位置出發，如何搭配「復原（重洗詞條）」與「保留構成再復原（重抽等級）」最快達到目標5格。由於每次抽選只能給一把武器，多把武器會排成共用計數器上的一條步驟。", "为每把已登记武器计算：从当前位置出发，如何搭配「复原（重洗词条）」与「保留构成再复原（重抽等级）」最快达到目标5格。由于每次抽选只能给一把武器，多把武器会排成共用计数器上的一条步骤。"],
  "最速で極限まで": ["Fastest to Max", "最快達到極限", "最快达到极限"],
  "武器を登録してください": ["Register a weapon to begin", "請先登錄武器", "请先登记武器"],
  "対象の武器と目標": ["Weapons and goals", "目標武器與目標", "目标武器与目标"],
  "例：火太刀A": ["e.g. Fire Long Sword A", "例：火屬性太刀A", "例：火属性太刀A"],
  "目標 1": ["Goal 1", "目標 1", "目标 1"],
  "目標の5枠（順序は問いません。この構成が出れば達成）": ["Goal slots (order does not matter; matching these five completes it)", "目標5格（順序不限，出現這組即達成）", "目标5格（顺序不限，出现这组即达成）"],
  "探索范围": ["Search range", "搜尋範圍", "搜索范围"],
  "当前计数器往后看多少次。范围越大越慢，但更可能找到更快的手顺。": ["How far ahead to look from the current counter. A wider range is slower but may find a faster plan.", "從目前計數器往後看多少次。範圍越大越慢，但更可能找到更快的步驟。", "从当前计数器往后看多少次。范围越大越慢，但更可能找到更快的步骤。"],
  "復元を探索する回数": ["Rerolls to search", "搜尋復原次數", "搜索复原次数"],
  "構成を保って再復元を試す回数": ["Keep-rerolls to try", "嘗試保留構成再復原次數", "尝试保留构成再复原次数"],
  "最速手順を計算": ["Find fastest plan", "計算最速步驟", "计算最快步骤"],
  "最速手順": ["Fastest plan", "最速步驟", "最快步骤"],
  "最速手順を算出しました": ["Fastest plan calculated", "已算出最速步驟", "已算出最快步骤"],
  "見つかりません": ["Not found", "找不到", "找不到"],
  "合計": ["Total", "合計", "合计"],
  "最速手順を計算できます": ["plans can be calculated", "可計算最速步驟", "可计算最快步骤"],
  "目標の5枠をすべて選んでください。": ["Select all five goal slots.", "請選滿目標的5格。", "请选满目标的5格。"],
  "同じ武器・同じ目標がすでに登録されています。": ["The same weapon and goal is already registered.", "相同武器與相同目標已登錄。", "相同武器与相同目标已登记。"],
  "基準seedと復元ボーナスカウンターを先に設定してください。": ["Set the base seed and Bonus Counter first.", "請先設定基準seed與復原加成計數器。", "请先设置基准seed与复原加成计数器。"],
  "指定した範囲では最速手順が見つかりませんでした。探索範囲を広げるか、目標を見直してください。": ["No plan was found within the range. Widen the search range or revise the goal.", "指定範圍內找不到最速步驟。請擴大搜尋範圍或重新檢視目標。", "指定范围内找不到最快步骤。请扩大搜索范围或重新审视目标。"],
  "いまの地点から「復元（洗い直し）」と「同じ構成で再復元（等級の振り直し）」をどう使えば最短で目標の5枠に届くかを計算します。1回の抽選は1つの武器にしか使えないため、複数武器は共有カウンター上の1本の手順として並べます。": ["Works out the shortest route from the current position to each weapon's goal five slots, choosing between rerolling the bonus types and keeping the layout while rerolling tiers. Since each draw serves only one weapon, several weapons are laid out as one sequence on the shared counter.", "從目前位置開始，計算如何搭配「復元（重洗詞條）」與「保留構成再復原（重抽等級）」最快達到目標5格。由於每次抽選只能給一把武器，多把武器會排成共用計數器上的一條步驟。", "从当前位置开始，计算如何搭配「复原（重洗词条）」与「保留构成再复原（重抽等级）」最快达到目标5格。由于每次抽选只能给一把武器，多把武器会排成共用计数器上的一条步骤。"],
  "回目で達成": ["reached at", "次達成", "次达成"],
  "復元（洗い直し）を": ["Reroll (redo bonus types)", "復原（重洗詞條）", "复原（重洗词条）"],
  "回。そのまま目標の5枠が出ます。": ["rolls. The goal five slots appear directly.", "次。直接出現目標5格。", "次。直接出现目标5格。"],
  "次の構成が出たら「同じ構成で再復元」に切り替えます。": ["When this layout appears, switch to keeping the layout.", "出現以下構成時，切換為「保留構成再復原」。", "出现以下构成时，切换为「保留构成再复原」。"],
  "同じ構成で再復元を": ["Keep the layout and reroll", "保留構成再復原", "保留构成再复原"],
  "回目で目標の5枠になります。": ["rolls, reaching the goal at", "次達成目標5格。", "次达到目标5格。"],
  "表示される「復元」「同じ構成で再復元」の回数は、いまの地点からの累計です。ゲーム内でその通りに進めてください。": ["The roll counts are cumulative from the current position. Follow them in game in that order.", "顯示的「復原」「保留構成再復原」次數，都是從目前位置的累計值。請照此在遊戲中操作。", "显示的「复原」「保留构成再复原」次数，都是从当前位置的累计值。请照此在游戏中操作。"],
  "一致結果だけ表示": ["Show matches only", "僅顯示符合結果", "仅显示符合结果"],
  "指定なし": ["Any", "不指定", "不指定"],
  "中止": ["Cancel", "取消", "取消"],
  "計算中": ["Calculating", "計算中", "计算中"],
  "中止しました。": ["Cancelled.", "已中止。", "已中止。"],
  "計算に失敗しました": ["Calculation failed", "計算失敗", "计算失败"],
  "範囲内で見つかりませんでした": ["not found within range", "範圍內找不到", "范围内找不到"],
  "件の最速手順を計算できます": ["plans can be calculated", "件的步驟可計算", "件的步骤可计算"],
  "極限": ["Max", "極限", "极限"],
  "極限（5枠すべてEX／同一系統は最大2枠）の結果は表示範囲内にありません。表示回数を増やしてください。": ["No Max result (all five slots EX, at most two EX per category) in the displayed range. Increase the number of rolls.", "顯示範圍內沒有極限（5格全部EX／同一系統最多2格）的結果。請增加顯示次數。", "显示范围内没有极限（5格全部EX／同一系统最多2格）的结果。请增加显示次数。"],
  "並び順": ["Sort order", "排列順序", "排列顺序"],
  "登録順": ["Registration order", "登錄順序", "登记顺序"],
  "復元が近い順": ["Nearest bonus count", "復原次數由近到遠", "复原次数由近到远"],
  "復元が遠い順": ["Farthest bonus count", "復原次數由遠到近", "复原次数由远到近"],
  "名前順": ["Name", "名稱", "名称"],
  "採用": ["Set", "採用", "采用"],
  "現在との差": ["Δ vs. current", "與目前的差", "与当前差"],
  "次に到達する目標": ["Next target", "下一個目標", "下一个目标"],
  "復元ボーナス5枠": ["5 Reinforcement Bonus slots", "復原加成5格", "复原加成5格"],
  "この条件を登録した全武器に共通で適用します。": ["This condition applies to every registered weapon.", "此條件會套用至所有已登錄武器。", "此条件会应用到所有已登记武器。"],
  "登録した全武器に共通の希望系統構成を順不同で探します。例：攻撃×4＋斬れ味×1": ["Find a shared desired bonus composition for all registered weapons, in any order. Example: Attack ×4 + Sharpness ×1", "為所有已登錄武器，以順序不限的方式尋找共通的目標系統組合。例：攻擊×4＋銳利度×1", "为所有已登记武器，以顺序不限的方式寻找共用的目标系统组合。例：攻击×4＋锋利度×1"],
  "Ⅱ・Ⅲ・EXまで含めて、登録した全武器に共通の欲しいボーナスを順不同で指定します。": ["Specify desired bonuses shared by all registered weapons, including II, III, and EX, in any order.", "指定所有已登錄武器共通的目標加成（含Ⅱ・Ⅲ・EX），順序不限。", "指定所有已登记武器共用的目标加成（含Ⅱ・Ⅲ・EX），顺序不限。"],
  "詳細フィルターの対象武器": ["Weapons in the Detail Filter", "詳細篩選的目標武器", "详细筛选的目标武器"],
  "予測する回数": ["Num. of rolls", "顯示次數", "显示次数"],
  "この組み合わせを登録": ["Register combo", "登錄此組合", "登记此组合"],
  "登録をすべて削除": ["Clear all", "全部刪除", "全部删除"],
  "登録した武器ごとに、下の詳細フィルターで個別の希望ボーナス条件を指定できます。登録が0件のときは、上の武器種・属性だけで単体予測します。": ["Set a separate desired-bonus condition for each registered weapon below. With no weapons registered, a single prediction uses the weapon type and element above.", "可為每把已登錄的武器，在下方詳細篩選中分別指定目標加成條件。未登錄任何武器時，僅以上方的武器種類與屬性做單體預測。", "可为每把已登记的武器，在下方详细筛选中分别指定目标加成条件。未登记任何武器时，仅以上方的武器种类与属性做单次预测。"],
  "計算できませんでした": ["Could not calculate", "無法計算", "无法计算"],
  "この武器種・属性は登録済みです。": ["This weapon type and element is already registered.", "此武器種類・屬性已登錄。", "此武器种类・属性已登记。"],
  "登録した武器ごとに、欲しい系統構成を順不同で指定します。例：攻撃×4＋斬れ味×1": ["For each registered weapon, specify the desired bonus types in any order. Example: Attack ×4 + Sharpness ×1", "為每把已登錄武器，以順序不限的方式指定目標系統組合。例：攻擊×4＋銳利度×1", "为每把已登记武器，以顺序不限的方式指定目标系统组合。例：攻击×4＋锋利度×1"],
  "登録した武器ごとに、Ⅱ・Ⅲ・EXまで含めた欲しいボーナスを指定します。": ["For each registered weapon, specify the desired bonuses including II, III, and EX.", "為每把已登錄武器，指定包含Ⅱ・Ⅲ・EX在內的目標加成。", "为每把已登记武器，指定包含Ⅱ・Ⅲ・EX在内的目标加成。"],
  "武器の属性": ["Weapon element", "武器屬性", "武器属性"],
  "内部位置の開始": ["Starting internal position", "內部位置開始值", "内部位置开始值"],
  "内部位置の終了": ["Ending internal position", "內部位置結束值", "内部位置结束值"],
  "seed開始": ["Starting seed", "seed開始值", "seed开始值"],
  "seed終了": ["Ending seed", "seed結束值", "seed结束值"],
  "セーブ状態": ["Save State", "存檔狀態", "存档状态"],
  "スキル内部位置の開始": ["Starting Skill Counter candidate", "技能內部位置開始值", "技能内部位置开始值"],
  "スキル内部位置の終了": ["Ending Skill Counter candidate", "技能內部位置結束值", "技能内部位置结束值"],
  "基準seedとスキルカウンターを入力してください": ["Enter the base seed and Skill Counter", "請輸入基準seed與技能計數器", "请输入基准seed与技能计数器"],
  "巨戟アーティア武器の抽選結果を予測します。": ["Predict Gogma Artian weapon lottery results.", "預測巨戟機械武器的抽選結果。", "预测巨戟机械武器的抽选结果。"],
  "現在のセーブ状態": ["Current Save State", "目前的存檔狀態", "当前的存档状态"],
  "未特定": ["Unknown", "尚未確定", "尚未确定"],
  "基準seed": ["Base Seed", "基準seed", "基准seed"],
  "復元ボーナスカウンター": ["Reinforcement Bonus Counter", "復原加成計數器", "复原加成计数器"],
  "スキルカウンター": ["Skill Counter", "技能計數器", "技能计数器"],
  "検索または手入力が必要": ["Search or enter manually", "需要搜尋或手動輸入", "需要搜索或手动输入"],
  "スキル結果から特定": ["Identify from skill results", "從技能結果中確定", "从技能结果中确定"],
  "メモ推奨": ["Write this down", "建議另行記錄", "建议另行记录"],
  "基準seedと2つのカウンターはこのブラウザに自動保存されます。ブラウザのデータ削除や端末変更に備え、セーブ状態コードも別途控えてください。": ["The base seed and both counters are saved automatically in this browser. Also keep a copy of the save-state code in case browser data is cleared or you change devices.", "基準seed與兩個計數器會自動儲存在此瀏覽器中。為防止瀏覽器資料遭刪除或更換裝置，也請另外保存存檔狀態代碼。", "基准seed与两个计数器会自动保存在此浏览器中。为防止浏览器资料遭删除或更换设备，也请另外保存存档状态代码。"],
  "基準seed・各カウンターを手入力で設定": ["Set the base seed and counters manually", "手動設定基準seed與各計數器", "手动设定基准seed与各计数器"],
  "すでに値が分かっている場合は、検索せずに現在のセーブ状態へ設定できます。 分からないカウンターは空欄のままにできます。": ["If you already know the values, set the current save state without searching. Leave unknown counters blank.", "若已知數值，可不經搜尋直接設定目前的存檔狀態。不知道的計數器可留白。", "若已知数值，可不经搜索直接设定当前的存档状态。不知道的计数器可留白。"],
  "未特定なら空欄": ["Leave blank if unknown", "未知時請留白", "未知时请留白"],
  "現在の状態に設定": ["Set Current State", "設為目前狀態", "设为当前状态"],
  "セーブ状態コードで引き継ぐ": ["Transfer with a save-state code", "使用存檔狀態代碼轉移", "使用存档状态代码转移"],
  "状態コードは基準seedと特定済みカウンターをまとめた、このツール専用の引き継ぎコードです。": ["A save-state code bundles the base seed and identified counters for transfer within this tool.", "存檔狀態代碼會整合基準seed與已確定的計數器，供本工具轉移狀態使用。", "存档状态代码会整合基准seed与已确定的计数器，供本工具转移状态使用。"],
  "セーブ状態コード": ["Save-State Code", "存檔狀態代碼", "存档状态代码"],
  "状態を読み込む": ["Load State", "讀取狀態", "读取状态"],
  "機能を選択": ["Choose a feature", "選擇功能", "选择功能"],
  "使い方": ["Guide", "使用方法", "使用方法"],
  "seed・復元カウンター検索": ["Seed & Bonus Counter Search", "seed與復原計數器搜尋", "seed与复原计数器搜索"],
  "スキルカウンター特定": ["Find Skill Counter", "確定技能計數器", "确定技能计数器"],
  "復元ボーナス未来予測": ["Bonus Forecast", "復原加成未來預測", "复原加成未来预测"],
  "スキル未来予測": ["Skill Forecast", "技能未來預測", "技能未来预测"],
  "基準seedと2つのカウンター": ["Base Seed and Two Counters", "基準seed與兩個計數器", "基准seed与两个计数器"],
  "セーブ固有seed＋2つの保存位置": ["One save-specific seed + two saved positions", "存檔專屬seed＋兩個保存位置", "存档专属seed＋两个保存位置"],
  "基準seedはセーブデータ固有の値です。復元ボーナスとスキルの抽選は同じ基準seedを使い、 それぞれの現在位置は「復元ボーナスカウンター」と「スキルカウンター」として別々に保存されます。": ["The base seed is unique to your save data. Reinforcement bonuses and skills use the same base seed, but their current positions are saved separately as the Reinforcement Bonus Counter and Skill Counter.", "基準seed是存檔資料的專屬數值。復原加成與技能抽選使用相同的基準seed，但目前位置會分別保存為「復原加成計數器」與「技能計數器」。", "基准seed是存档资料的专属数值。复原加成与技能抽选使用相同的基准seed，但当前位置会分别保存为「复原加成计数器」与「技能计数器」。"],
  "このセーブデータに固有・保存される共通キー": ["Shared key unique to this save data", "此存檔資料專屬且會保存的共用鍵值", "此存档资料专属且会保存的共用键值"],
  "基準seed 86,315,169（例）": ["Base Seed 86,315,169 (example)", "基準seed 86,315,169（範例）", "基准seed 86,315,169（范例）"],
  "武器種・属性を組み合わせて、その組み合わせ専用の抽選列を作ります（結果例：火属性スラッシュアックス）": ["Each weapon type and element combination produces its own result stream (example: Fire Switch Axe).", "武器種類與屬性的組合會產生專用的抽選序列（結果範例：火屬性斬擊斧）。", "武器种类与属性的组合会产生专用的抽选序列（结果范例：火属性斩击斧）。"],
  "復元ボーナス抽選列": ["Reinforcement Bonus Stream", "復原加成抽選序列", "复原加成抽选序列"],
  "シリーズ・グループスキル抽選列": ["Series / Group Skill Stream", "系列／群組技能抽選序列", "系列／群组技能抽选序列"],
  "セーブデータに保存": ["Saved in save data", "保存在存檔資料中", "保存在存档资料中"],
  "復元専用の現在位置": ["Current bonus position", "復原專用的目前位置", "复原专用的当前位置"],
  "スキル専用の現在位置": ["Current skill position", "技能專用的目前位置", "技能专用的当前位置"],
  "復元ボーナスを1回抽選すると、このカウンターだけが1つ進みます。": ["Each bonus roll advances only this counter by one.", "每抽選一次復原加成，只有此計數器會前進1。", "每抽选一次复原加成，只有此计数器会前进1。"],
  "スキルを1回再付与すると、このカウンターだけが1つ進みます。": ["Each skill reset advances only this counter by one.", "每重新附加一次技能，只有此計數器會前進1。", "每重新附加一次技能，只有此计数器会前进1。"],
  "復元ボーナスカウンターが進む例": ["Example of the bonus counter advancing", "復原加成計數器前進的範例", "复原加成计数器前进的范例"],
  "スキルカウンターが進む例": ["Example of the skill counter advancing", "技能計數器前進的範例", "技能计数器前进的范例"],
  "抽選前": ["Before rolling", "抽選前", "抽选前"],
  "再付与前": ["Before reset", "重新附加前", "重新附加前"],
  "カウンター 480": ["Counter 480", "計數器 480", "计数器 480"],
  "カウンター 481": ["Counter 481", "計數器 481", "计数器 481"],
  "カウンター 482": ["Counter 482", "計數器 482", "计数器 482"],
  "カウンター 33": ["Counter 33", "計數器 33", "计数器 33"],
  "カウンター 34": ["Counter 34", "計數器 34", "计数器 34"],
  "カウンター 35": ["Counter 35", "計數器 35", "计数器 35"],
  "1回抽選": ["Roll once", "抽選1次", "抽选1次"],
  "さらに1回抽選": ["Roll once more", "再抽選1次", "再抽选1次"],
  "1回抽選した後": ["After 1 roll", "抽選1次後", "抽选1次后"],
  "2回抽選した後": ["After 2 rolls", "抽選2次後", "抽选2次后"],
  "1回再付与": ["Reset once", "重新附加1次", "重新附加1次"],
  "さらに1回再付与": ["Reset once more", "再重新附加1次", "再重新附加1次"],
  "1回再付与した後": ["After 1 reset", "重新附加1次後", "重新附加1次后"],
  "2回再付与した後": ["After 2 resets", "重新附加2次後", "重新附加2次后"],
  "武器種・属性を変えると結果は変わりますが、カウンターは全武器で共有されます。 表示した結果は仕組みを説明する例です。「ボーナスをリセットして再復元」と「スキル再付与」は、同じ武器種・属性なら武器個体が違っても同じ結果です。「ボーナスを同じ構成で再復元」は各武器の現在5枠構成も使います。": ["Results change with weapon type and element, while counters are shared by all weapons. The displayed results are examples. Amend (Reset Bonuses) and Reset Skills produce the same result for the same weapon type and element, even on different weapons. Amend (Keep Bonuses) also uses each weapon's current five-slot composition.", "結果會隨武器種類與屬性改變，但計數器由所有武器共用。畫面結果僅為說明機制的範例。相同武器種類與屬性下，即使是不同武器，「重置加成並再次復原強化」與「重新附加技能」的結果也相同。「保留加成組合並再次復原強化」還會使用各武器目前的5格組合。", "结果会随武器种类与属性改变，但计数器由所有武器共用。画面结果仅为说明机制的范例。相同武器种类与属性下，即使是不同武器，「重置加成并再次复原强化」与「重新附加技能」的结果也相同。「保留加成组合并再次复原强化」还会使用各武器当前的5格组合。"],
  "使用手順": ["Usage steps", "使用步驟", "使用步骤"],
  "検索で基準seed・復元カウンターを特定": ["Find the Base Seed and Bonus Counter", "搜尋基準seed與復原計數器", "搜索基准seed与复原计数器"],
  "結果からスキルカウンターを特定": ["Find the Skill Counter", "從結果確定技能計數器", "从结果确定技能计数器"],
  "未来予測から欲しい結果を採用": ["Use a Desired Forecast Result", "採用未來預測中的目標結果", "采用未来预测中的目标结果"],
  "「ボーナスをリセットして再復元」の直前でセーブします。": ["Save immediately before Amend (Reset Bonuses).", "在「重置加成並再次復原強化」前立即存檔。", "在「重置加成并再次复原强化」前立即存档。"],
  "同じ武器で「ボーナスをリセットして再復元」を連続6回行い、各回の5枠を記録します。": ["Use Amend (Reset Bonuses) six consecutive times on the same weapon and record all five slots each time.", "使用同一把武器連續進行6次「重置加成並再次復原強化」，並記錄每次的5格結果。", "使用同一把武器连续进行6次「重置加成并再次复原强化」，并记录每次的5格结果。"],
  "セーブせずにゲームを終了し、「seed・復元カウンター検索」タブへ入力します。": ["Quit without saving, then enter the results in the Seed & Bonus Counter Search tab.", "不存檔並結束遊戲，再將結果輸入「seed與復原計數器搜尋」分頁。", "不存档并结束游戏，再将结果输入「seed与复原计数器搜索」分页。"],
  "同じ元セーブをロードします。": ["Load the same original save.", "載入相同的原始存檔。", "载入相同的原始存档。"],
  "同じ武器で「スキル再付与」を連続2回以上行い、シリーズ・グループスキルを記録します。": ["Use Reset Skills at least twice consecutively on the same weapon and record the Series and Group Skills.", "使用同一把武器連續進行至少2次「重新附加技能」，並記錄系列與群組技能。", "使用同一把武器连续进行至少2次「重新附加技能」，并记录系列与群组技能。"],
  "セーブせずにゲームを終了し、「スキルカウンター特定」タブへ入力します。": ["Quit without saving, then enter the results in the Find Skill Counter tab.", "不存檔並結束遊戲，再將結果輸入「確定技能計數器」分頁。", "不存档并结束游戏，再将结果输入「确定技能计数器」分页。"],
  "「復元ボーナス未来予測」または「スキル未来予測」タブで、狙う武器種・属性を登録します。": ["Register the desired weapon types and elements in the Bonus Forecast or Skill Forecast tab.", "在「復原加成未來預測」或「技能未來預測」分頁中登錄目標武器種類與屬性。", "在「复原加成未来预测」或「技能未来预测」分页中登录目标武器种类与属性。"],
  "ゲーム内で再復元またはスキル再付与を行い、欲しい結果が出る「○回先」まで進めます。": ["In the game, repeat the relevant amendment or skill reset until the desired result's “rolls ahead” position.", "在遊戲中進行再次復原強化或重新附加技能，前進至出現目標結果的「○次後」。", "在游戏中进行再次复原强化或重新附加技能，前进至出现目标结果的「○次后」。"],
  "欲しい結果を確認して採用し、セーブします。": ["Confirm and accept the desired result, then save.", "確認並採用目標結果後存檔。", "确认并采用目标结果后存档。"],
  "その行の「ここを0にする」を押すと、セーブした位置から続きを予測できます。": ["Click “Set as 0” on that row to continue forecasting from the saved position.", "按下該列的「設為0」，即可從已存檔的位置繼續預測。", "按下该列的「设为0」，即可从已存档的位置继续预测。"],
  "保存しました": ["Saved", "已儲存", "已保存"],
  "EX厳選用に保存しました": ["Saved for EX Farming", "已儲存供EX嚴選使用", "已保存供EX精选使用"],
  "通知を閉じる": ["Close notification", "關閉通知", "关闭通知"],
  "複数武器を比較して、効率よく厳選する": ["Compare Multiple Weapons and Farm Efficiently", "比較多把武器，高效率嚴選", "比较多把武器，高效率精选"],
  "スキルカウンターは全武器で共有されます。先に複数の武器種・属性を登録し、欲しい結果が出る位置をまとめて確認すると、素材と時間を節約できます。": ["The Skill Counter is shared by all weapons. Register multiple weapon type and element combinations to compare where desired results appear and save materials and time.", "技能計數器由所有武器共用。先登錄多組武器種類與屬性，一次確認目標結果的位置，即可節省素材與時間。", "技能计数器由所有武器共用。先登录多组武器种类与属性，一次确认目标结果的位置，即可节省素材与时间。"],
  "スキル未来予測の出力例": ["Skill Forecast example", "技能未來預測輸出範例", "技能未来预测输出范例"],
  "最初の0から": ["From initial 0", "從最初的0開始", "从最初的0开始"],
  "龍太刀": ["Dragon Long Sword", "龍屬性太刀", "龙属性太刀"],
  "火太刀": ["Fire Long Sword", "火屬性太刀", "火属性太刀"],
  "20回先": ["20 rolls ahead", "20次後", "20次后"],
  "44回先": ["44 rolls ahead", "44次後", "44次后"],
  "ここで採用・セーブ": ["Accept and save here", "在此採用並存檔", "在此采用并存档"],
  "次に採用・セーブ": ["Accept and save next", "接著採用並存檔", "接著采用并存档"],
  "別の結果": ["Different result", "其他結果", "其他结果"],
  "素材を節約する厳選手順": ["Efficient farming flow", "節省素材的嚴選流程", "节省素材的精选流程"],
  "開始": ["Start", "開始", "开始"],
  "2武器を登録": ["Register 2 weapons", "登錄2把武器", "登录2把武器"],
  "龍太刀・火太刀を同じ0地点から比較": ["Compare Dragon and Fire Long Swords from the same origin", "從相同0點比較龍屬性與火屬性太刀", "从相同0点比较龙属性与火属性太刀"],
  "20回進める": ["Advance 20 rolls", "前進20次", "前进20次"],
  "龍太刀を採用": ["Accept Dragon Long Sword", "採用龍屬性太刀", "采用龙属性太刀"],
  "黒蝕竜の力＋ヌシの魂でセーブ": ["Save with Gore Magala's Tyranny + Lord's Soul", "以黑蝕龍之力＋霸主之魂存檔", "以黑蚀龙之力＋霸主之魂存档"],
  "新しい0地点": ["New origin", "新的0點", "新的0点"],
  "「ここを0にする」": ["“Set as 0”", "「設為0」", "「设为0」"],
  "最初の44回先は、ここから24回先": ["The original roll 44 is now 24 rolls ahead", "原本的第44次現在是24次後", "原本的第44次现在是24次后"],
  "24回進める": ["Advance 24 rolls", "前進24次", "前进24次"],
  "火太刀を採用": ["Accept Fire Long Sword", "採用火屬性太刀", "采用火属性太刀"],
  "雷顎竜の闘志＋ヌシの魂でセーブ": ["Save with Fulgur Anjanath's Will + Lord's Soul", "以雷顎龍之鬥志＋霸主之魂存檔", "以雷颚龙之斗志＋霸主之魂存档"],
  "抽選するたびにカウンターは進みます。観測後にセーブすると進んだ位置が保存されるため、元の状態に戻す場合はセーブせずにゲームを終了してください。": ["The counter advances with every roll. Saving after observation stores the advanced position, so quit without saving if you need to return to the original state.", "每次抽選都會推進計數器。觀測後若存檔，推進後的位置也會被保存；若要回到原本狀態，請不存檔並結束遊戲。", "每次抽选都会推进计数器。观测后若存档，推进后的位置也会被保存；若要回到原本状态，请不存档并结束游戏。"],
  "基準seed＋復元ボーナスカウンター検索": ["Base Seed + Bonus Counter Search", "基準seed＋復原加成計數器搜尋", "基准seed＋复原加成计数器搜索"],
  "スラアク入力例": ["Switch Axe Example", "斬擊斧輸入範例", "斩击斧输入范例"],
  "弓入力例": ["Bow Example", "弓輸入範例", "弓输入范例"],
  "ヘビィ入力例": ["Heavy Bowgun Example", "重弩槍輸入範例", "重弩炮输入范例"],
  "セーブ地点から連続して確認した復元ボーナスを入力し、基準seedとその時点の復元ボーナスカウンターを同時に検索します。": ["Enter consecutive reinforcement bonus results observed from the save point to search for the base seed and the Bonus Counter at that point.", "輸入從存檔點連續觀測到的復原加成結果，同時搜尋基準seed與當時的復原加成計數器。", "输入从存档点连续观测到的复原加成结果，同时搜索基准seed与当时的复原加成计数器。"],
  "観測した武器種": ["Observed Weapon Type", "觀測的武器種類", "观测的武器种类"],
  "観測した武器の属性": ["Observed Weapon Element", "觀測武器的屬性", "观测武器的属性"],
  "観測した属性": ["Observed Element", "觀測的屬性", "观测的属性"],
  "復元ボーナスカウンターはセーブごとに異なります": ["The Bonus Counter Differs for Every Save", "每個存檔的復原加成計數器都不同", "每个存档的复原加成计数器都不同"],
  "実測サンプルの": ["The measured sample", "實測範例中的", "实测范例中的"],
  "は全ユーザー共通ではありません。これまでこのセーブデータで復元ボーナスを抽選した、おおよその累計回数が含まれるように探索範囲を設定してください。": ["is not shared by all users. Set a search range that includes the approximate total number of bonus rolls made on this save.", "並非所有使用者共通。請設定搜尋範圍，使其包含此存檔至今抽選復原加成的大約累計次數。", "并非所有用户共通。请设定搜索范围，使其包含此存档至今抽选复原加成的大约累计次数。"],
  "推定した現在値": ["Estimated Current Value", "推測的目前值", "推测的当前值"],
  "前後に探す幅": ["Search Radius", "前後搜尋範圍", "前后搜索范围"],
  "探索範囲に反映": ["Apply to Search Range", "套用至搜尋範圍", "套用至搜索范围"],
  "±5（11候補）": ["±5 (11 candidates)", "±5（11個候選）", "±5（11个候选）"],
  "±25（51候補）": ["±25 (51 candidates)", "±25（51個候選）", "±25（51个候选）"],
  "±50（101候補）": ["±50 (101 candidates)", "±50（101個候選）", "±50（101个候选）"],
  "±250（501候補・長時間）": ["±250 (501 candidates; slower)", "±250（501個候選・耗時較長）", "±250（501个候选・耗时较长）"],
  "±500（1,001候補・非常に長時間）": ["±500 (1,001 candidates; very slow)", "±500（1,001個候選・非常耗時）", "±500（1,001个候选・非常耗时）"],
  "±1000（2,001候補・非常に長時間）": ["±1000 (2,001 candidates; very slow)", "±1000（2,001個候選・非常耗時）", "±1000（2,001个候选・非常耗时）"],
  "復元ボーナスカウンターの探索範囲・実行設定": ["Bonus Counter Search Range & Execution", "復原加成計數器搜尋範圍與執行設定", "复原加成计数器搜索范围与执行设定"],
  "開始・終了は手動でも変更できます。正確な現在値は検索結果から決まります。範囲幅を広げると探索時間もほぼ比例して増えます。": ["You can edit the start and end manually. The exact current value is determined by the search result. Search time grows roughly in proportion to the range.", "可手動修改開始與結束值。正確的目前值由搜尋結果決定。範圍越大，搜尋時間也會近乎等比例增加。", "可手动修改开始与结束值。正确的当前值由搜索结果决定。范围越大，搜索时间也会近乎等比例增加。"],
  "復元カウンター（開始）": ["Bonus Counter (Start)", "復原計數器（開始）", "复原计数器（开始）"],
  "復元カウンター（終了）": ["Bonus Counter (End)", "復原計數器（結束）", "复原计数器（结束）"],
  "基準seed候補（開始）": ["Base Seed Candidate (Start)", "基準seed候選（開始）", "基准seed候选（开始）"],
  "基準seed候補（終了）": ["Base Seed Candidate (End)", "基準seed候選（結束）", "基准seed候选（结束）"],
  "並列Worker数": ["Parallel Workers", "平行Worker數", "并行Worker数"],
  "連続した復元ボーナス結果": ["Consecutive Reinforcement Bonus Results", "連續的復原加成結果", "连续的复原加成结果"],
  "1回につき5枠（狭い画面では上から1〜5枠）": ["5 slots per roll (slots 1–5 from top on narrow screens)", "每次5格（窄畫面中由上至下為第1～5格）", "每次5格（窄画面中由上至下为第1～5格）"],
  "抽選結果を1回追加": ["Add One Roll", "新增1次抽選結果", "新增1次抽选结果"],
  "最後の1回を削除": ["Remove Last Roll", "刪除最後1次", "删除最后1次"],
  "基準seedとカウンターを検索": ["Search Base Seed and Counter", "搜尋基準seed與計數器", "搜索基准seed与计数器"],
  "中止": ["Cancel", "取消", "取消"],
  "検索結果": ["Search Results", "搜尋結果", "搜索结果"],
  "待機中": ["Waiting", "等待中", "等待中"],
  "進捗": ["Progress", "進度", "进度"],
  "確認seed": ["Seeds Checked", "已確認seed", "已确认seed"],
  "経過時間": ["Elapsed", "經過時間", "经过时间"],
  "候補": ["Candidates", "候選", "候选"],
  "入力を確認して検索を開始してください。": ["Check your input and start the search.", "請確認輸入內容並開始搜尋。", "请确认输入内容并开始搜索。"],
  "観測結果を入力してください": ["Enter observed results", "請輸入觀測結果", "请输入观测结果"],
  "現在の基準seedを使い、セーブ地点から連続して確認したシリーズ・グループスキルからスキルカウンターを特定します。復元ボーナスカウンターは変化しません。": ["Use the current base seed and consecutive Series / Group Skill results observed from the save point to identify the Skill Counter. The Bonus Counter does not change.", "使用目前的基準seed與從存檔點連續觀測到的系列／群組技能，確定技能計數器。復原加成計數器不會改變。", "使用当前的基准seed与从存档点连续观测到的系列／群组技能，确定技能计数器。复原加成计数器不会改变。"],
  "使用する基準seed": ["Base Seed to Use", "使用的基準seed", "使用的基准seed"],
  "連続したスキル再付与結果": ["Consecutive Reset Skills Results", "連續的技能重新附加結果", "连续的技能重新附加结果"],
  "左がシリーズ、右がグループです。": ["Series is on the left; Group is on the right.", "左側為系列，右側為群組。", "左侧为系列，右侧为群组。"],
  "スキル結果を1回追加": ["Add One Skill Result", "新增1次技能結果", "新增1次技能结果"],
  "スキルカウンターの探索範囲": ["Skill Counter Search Range", "技能計數器搜尋範圍", "技能计数器搜索范围"],
  "通常は変更不要です。候補0件の場合に範囲を広げます。": ["Normally no change is needed. Increase the range if there are no candidates.", "通常不需修改。候選為0時再擴大範圍。", "通常不需修改。候选为0时再扩大范围。"],
  "カウンター候補（開始）": ["Counter Candidate (Start)", "計數器候選（開始）", "计数器候选（开始）"],
  "カウンター候補（終了）": ["Counter Candidate (End)", "計數器候選（結束）", "计数器候选（结束）"],
  "スキルカウンターを特定": ["Find Skill Counter", "確定技能計數器", "确定技能计数器"],
  "状態と予測対象を設定してください": ["Set the state and forecast targets", "請設定狀態與預測目標", "请设定状态与预测目标"],
  "予測の基準状態": ["Forecast Origin", "預測的基準狀態", "预测的基准状态"],
  "復元抽選では変化しません": ["Unaffected by bonus rolls", "復原抽選不會改變", "复原抽选不会改变"],
  "スキル抽選では変化しません": ["Unaffected by skill rolls", "技能抽選不會改變", "技能抽选不会改变"],
  "この状態で予測": ["Forecast from This State", "從此狀態預測", "从此状态预测"],
  "ゲーム内で行う再復元": ["Amendment Method Used In Game", "遊戲內進行的再次復原強化", "游戏内进行的再次复原强化"],
  "まずリセットで希望の構成を探し、その構成を引き継いでEX厳選へ進めます。": ["First find the desired composition by resetting bonuses, then keep that composition while farming EX tiers.", "先重置加成以尋找目標組合，再保留該組合進行EX嚴選。", "先重置加成以寻找目标组合，再保留该组合进行EX精选。"],
  "再復元の方法": ["Amendment method", "再次復原強化方式", "再次复原强化方式"],
  "全候補から5枠の構成を抽選": ["Roll a five-slot composition from all candidates", "從所有候選中抽選5格組合", "从所有候选中抽选5格组合"],
  "5枠の系統を維持してII・III・EX等を抽選": ["Keep all five bonus types and reroll II / III / EX tiers", "保留5格系統並抽選II／III／EX等階級", "保留5格系统并抽选II／III／EX等阶级"],
  "EX未厳選武器ごとの現在構成": ["Current Composition of Each Weapon Awaiting EX Farming", "各把尚未嚴選EX武器的目前組合", "各把尚未精选EX武器的当前组合"],
  "登録した各武器について、ゲーム画面の左から順に5枠の系統を選びます。II・III・EXの入力は不要です。": ["For each registered weapon, select the five bonus types from left to right as shown in game. You do not need to enter II, III, or EX.", "請為每把已登錄武器依遊戲畫面由左至右選擇5格系統。不需輸入II、III或EX。", "请为每把已登录武器依游戏画面由左至右选择5格系统。不需输入II、III或EX。"],
  "武器ごとに構成を入力": ["Enter each weapon's composition", "輸入各武器組合", "输入各武器组合"],
  "同じ武器種・属性でも、別の武器プロファイルとして複数登録できます。無属性武器とボウガンには属性系、弓には斬れ味・装填系の構成を使用できません。": ["You may register multiple profiles with the same weapon type and element. Element bonuses cannot be used for non-element weapons or bowguns; Sharpness / Ammo bonuses cannot be used for bows.", "即使武器種類與屬性相同，也可登錄多個不同武器設定。無屬性武器與弩槍不可使用屬性系，弓不可使用銳利度／裝填系組合。", "即使武器种类与属性相同，也可登录多个不同武器设定。无属性武器与弩炮不可使用属性系，弓不可使用锋利度／装填系组合。"],
  "登録した武器種・属性を一覧比較": ["Compare Registered Weapon / Element Targets", "比較已登錄的武器種類／屬性", "比较已登录的武器种类／属性"],
  "リセット抽選は武器種・属性が同じなら同じ結果です。「ボーナスを同じ構成で再復元」でEXを厳選する場合は、同じ武器種・属性の別武器も表示名を付けて複数登録できます。": ["Reset rolls are identical for the same weapon type and element. When farming EX with Amend (Keep Bonuses), give separate weapons with the same type and element different display names and register them individually.", "相同武器種類與屬性的重置抽選結果相同。使用「保留加成組合並再次復原強化」嚴選EX時，可為相同武器種類與屬性的不同武器設定顯示名稱並分別登錄。", "相同武器种类与属性的重置抽选结果相同。使用「保留加成组合并再次复原强化」精选EX时，可为相同武器种类与属性的不同武器设定显示名称并分别登录。"],
  "表示名（任意）": ["Display Name (Optional)", "顯示名稱（選填）", "显示名称（选填）"],
  "例：火太刀": ["Example: Fire Long Sword", "例：火屬性太刀", "例：火属性太刀"],
  "武器種": ["Weapon Type", "武器種類", "武器种类"],
  "表示する回数": ["Number of Rolls", "顯示次數", "显示次数"],
  "1〜10,000": ["1–10,000", "1～10,000", "1～10,000"],
  "前の100件": ["Previous 100", "前100筆", "前100笔"],
  "次の100件": ["Next 100", "後100筆", "后100笔"],
  "復元ボーナス結果のページ": ["Reinforcement Bonus result page", "復原加成結果頁面", "复原加成结果页面"],
  "詳細予測結果のページ": ["Detailed forecast result page", "詳細預測結果頁面", "详细预测结果页面"],
  "スキル結果のページ": ["Skill result page", "技能結果頁面", "技能结果页面"],
  "通常アーティア結果のページ": ["Base Artian result page", "一般機械武器結果頁面", "一般机械武器结果页面"],
  "作成カウンターが分からない場合": ["If you do not know the forge counter", "若不知道製作計數器", "若不知道制作计数器"],
  "実際の作成結果から現在位置を検索できます。": ["You can find the current position from actual forge results.", "可根據實際製作結果搜尋目前位置。", "可根据实际制作结果搜索当前位置。"],
  "カウンター特定へ": ["Find Counter", "前往確定計數器", "前往确定计数器"],
  "この組み合わせを登録": ["Register This Combination", "登錄此組合", "登录此组合"],
  "登録をすべて削除": ["Remove All", "全部刪除", "全部删除"],
  "最大140件まで登録できます。登録数や表示回数が多いほど、計算と表示に時間がかかります。": ["You can register up to 140 targets. More targets and rolls take longer to calculate and display.", "最多可登錄140個目標。登錄數量與顯示次數越多，計算與顯示所需時間越長。", "最多可登录140个目标。登录数量与显示次数越多，计算与显示所需时间越长。"],
  "登録済みのタグまたは結果表の見出しをドラッグすると、表示順を変更できます。": ["Drag a registered tag or a result-table header to change the display order.", "拖曳已登錄的標籤或結果表標題即可變更顯示順序。", "拖曳已登录的标签或结果表标题即可变更显示顺序。"],
  "ドラッグして並び替え": ["Drag to reorder", "拖曳以重新排序", "拖曳以重新排序"],
  "EX数で絞り込む": ["Filter by EX Count", "依EX數量篩選", "依EX数量筛选"],
  "いずれかの登録武器が最低EX数を満たす行だけ表示します。": ["Show only rows where at least one registered weapon meets the minimum EX count.", "僅顯示至少一把已登錄武器達到最低EX數量的列。", "仅显示至少一把已登录武器达到最低EX数量的列。"],
  "最低EX数": ["Minimum EX Count", "最低EX數量", "最低EX数量"],
  "1個以上": ["1 or more", "1個以上", "1个以上"],
  "2個以上": ["2 or more", "2個以上", "2个以上"],
  "3個以上": ["3 or more", "3個以上", "3个以上"],
  "4個以上": ["4 or more", "4個以上", "4个以上"],
  "5個": ["5", "5個", "5个"],
  "条件に合う行だけ表示": ["Show Matching Rows Only", "僅顯示符合條件的列", "仅显示符合条件的列"],
  "検索結果をCSV出力": ["Export Search Results to CSV", "將搜尋結果匯出為CSV", "将搜索结果导出为CSV"],
  "1カウンターを1行にし、登録武器ごとに5枠分の列を追加します。EX絞り込みがONの場合は、条件に合う行をすべて出力します。": ["Exports one counter per row with five columns per registered weapon. If EX filtering is on, all matching rows are exported.", "每個計數器輸出一列，並為每把已登錄武器增加5格欄位。開啟EX篩選時，會輸出所有符合條件的列。", "每个计数器输出一列，并为每把已登录武器增加5格栏位。打开EX筛选时，会输出所有符合条件的列。"],
  "「この位置を新しい0にする」は、ゲーム内でその結果まで進めてセーブした場合に使用してください。リセット結果の「この構成でEX厳選へ」は、保存後カウンターと5枠構成をまとめて引き継ぎます。": ["Use “Set This Position as New 0” only after reaching and saving that result in game. “Farm EX with This Composition” carries over both the post-save counter and all five bonus types.", "只有在遊戲中推進至該結果並存檔後，才使用「將此位置設為新的0」。重置結果中的「以此組合嚴選EX」會一併繼承存檔後計數器與5格組合。", "只有在游戏中推进至该结果并存档后，才使用「将此位置设为新的0」。重置结果中的「以此组合精选EX」会一并继承存档后计数器与5格组合。"],
  "1条件を詳しく絞り込む": ["Detailed Filter for One Target", "詳細篩選單一條件", "详细筛选单一条件"],
  "状態待ち": ["Waiting for state", "等待狀態", "等待状态"],
  "予測の起点": ["Forecast origin", "預測起點", "预测起点"],
  "現在地点": ["Current Position", "目前位置", "当前位置"],
  "予測する武器種": ["Weapon Type to Forecast", "預測的武器種類", "预测的武器种类"],
  "予測する属性": ["Element to Forecast", "預測的屬性", "预测的属性"],
  "希望ボーナス": ["Desired Bonuses", "目標加成", "目标加成"],
  "「ボーナスをリセットして再復元」で欲しい系統構成を順不同で探します。例：攻撃×4＋斬れ味×1": ["Find the desired bonus-type composition in any order for Amend (Reset Bonuses). Example: Attack ×4 + Sharpness ×1", "以順序不限的方式搜尋「重置加成並再次復原強化」的目標系統組合。例：攻擊×4＋銳利度×1", "以顺序不限的方式搜索「重置加成并再次复原强化」的目标系统组合。例：攻击×4＋锋利度×1"],
  "。系統構成だけを狙う場合は、ほとんどの構成で通常アーティアの方が効率的です。詳しくは": [". When targeting only a bonus-type composition, Base Artian is more efficient in most cases. See ", "。若只鎖定強化類型組合，大多數情況下一般機械武器會更有效率。詳情請見", "。若只锁定强化类型组合，大多数情况下一般机械武器会更有效率。详情请见"],
  "使い方のTIPS": ["the guide tip", "使用方法的TIP", "使用方法的TIP"],
  "をご覧ください。": [".", "。", "。"],
  "強化段階を区別しない（系統構成を順不同で検索）": ["Ignore Tiers (Match Bonus Types in Any Order)", "忽略強化階級（以順序不限搜尋系統組合）", "忽略强化阶级（以顺序不限搜索系统组合）"],
  "一致結果だけ表示": ["Show Matches Only", "僅顯示符合結果", "仅显示符合结果"],
  "何回先": ["Rolls Ahead", "幾次後", "几次后"],
  "保存後の状態": ["State After Saving", "存檔後狀態", "存档后状态"],
  "1枠目": ["Slot 1", "第1格", "第1格"],
  "2枠目": ["Slot 2", "第2格", "第2格"],
  "3枠目": ["Slot 3", "第3格", "第3格"],
  "4枠目": ["Slot 4", "第4格", "第4格"],
  "5枠目": ["Slot 5", "第5格", "第5格"],
  "当たり強調・条件一致だけ表示": ["Highlight Hits / Show Matches Only", "強調目標／僅顯示符合結果", "强调目标／仅显示符合结果"],
  "シリーズの複数選択はORで判定します。同じ条件を強調表示と行の絞り込みに使用します。": ["Multiple Series Skills are combined with OR. The same condition is used for highlighting and row filtering.", "選擇多個系列技能時以OR判定。同一條件用於強調顯示與列篩選。", "选择多个系列技能时以OR判定。同一条件用于强调显示与列筛选。"],
  "グループスキル": ["Group Skill", "群組技能", "群组技能"],
  "シリーズスキル": ["Series Skill", "系列技能", "系列技能"],
  "カウンター位置": ["Counter Position", "計數器位置", "计数器位置"],
  "シリーズ群との条件": ["Combine with Series", "與系列技能的條件", "与系列技能的条件"],
  "AND（両方一致）": ["AND (Both Match)", "AND（兩者皆符合）", "AND（两者皆符合）"],
  "OR（どちらか一致）": ["OR (Either Matches)", "OR（任一符合）", "OR（任一符合）"],
  "シリーズスキル（複数選択はOR）": ["Series Skills (Multiple Selections Use OR)", "系列技能（多選時為OR）", "系列技能（多选时为OR）"],
  "条件に合う要素だけ強調表示": ["Highlight Matching Skills", "僅強調符合條件的技能", "仅强调符合条件的技能"],
  "1カウンターを1行にし、登録武器ごとにシリーズ・グループの列を追加します。フィルターがONの場合は、条件に合う行をすべて出力します。": ["Exports one counter per row with Series and Group columns for each registered weapon. If filtering is on, all matching rows are exported.", "每個計數器輸出一列，並為每把已登錄武器增加系列與群組欄位。開啟篩選時，會輸出所有符合條件的列。", "每个计数器输出一列，并为每把已登录武器增加系列与群组栏位。打开筛选时，会输出所有符合条件的列。"],
  "スキル結果を採用してセーブした場合は、その行を新しい0地点にできます。復元ボーナスカウンターは維持されます。": ["After accepting and saving a skill result, you can set that row as the new origin. The Bonus Counter is preserved.", "採用技能結果並存檔後，可將該列設為新的0點。復原加成計數器會維持不變。", "采用技能结果并存档后，可将该列设为新的0点。复原加成计数器会维持不变。"],
  "不具合や分かりにくい点があれば、": ["If you find a bug or anything unclear, let us know through ", "若發現錯誤或難以理解之處，請透過", "若发现错误或难以理解之处，请通过"],
  "でお知らせください。": [".", "告知我們。", "告知我们。"],
  "選択してください": ["Select an option", "請選擇", "请选择"],
  "指定なし": ["Any", "不指定", "不指定"],
  "シリーズを選択": ["Select a Series Skill", "選擇系列技能", "选择系列技能"],
  "グループを選択": ["Select a Group Skill", "選擇群組技能", "选择群组技能"],
  "系統を選択": ["Select a Bonus Type", "選擇加成系統", "选择加成系统"],
  "現在構成を入力": ["Enter current composition", "輸入目前組合", "输入当前组合"],
  "コード": ["Code", "代碼", "代码"],
  "ここを0にする": ["Set as 0", "設為0", "设为0"],
  "この位置を新しい0にする": ["Set This Position as New 0", "將此位置設為新的0", "将此位置设为新的0"],
  "この構成でEX厳選へ": ["Farm EX with This Composition", "以此組合嚴選EX", "以此组合精选EX"],
  "実測一致": ["Observed Match", "實測一致", "实测一致"],
  "探索中": ["Searching", "搜尋中", "搜索中"],
  "有効な開始・終了を入力してください。": ["Enter a valid start and end value.", "請輸入有效的開始與結束值。", "请输入有效的开始与结束值。"],
  "完了": ["Complete", "完成", "完成"],
  "エラー": ["Error", "錯誤", "错误"],
  "未来を計算中": ["Calculating forecast", "正在計算未來結果", "正在计算未来结果"],
  "予測エラー": ["Forecast error", "預測錯誤", "预测错误"],
  "比較表を計算中": ["Calculating comparison", "正在計算比較表", "正在计算比较表"],
  "予測対象を登録してください": ["Register a forecast target", "請登錄預測目標", "请登录预测目标"],
  "スキルカウンターを探索中": ["Searching for Skill Counter", "正在搜尋技能計數器", "正在搜索技能计数器"],
  "位置未特定": ["Position unknown", "位置尚未確定", "位置尚未确定"],
  "スキル未来を計算中": ["Calculating skill forecast", "正在計算技能未來結果", "正在计算技能未来结果"],
  "検索結果から設定": ["Set from search results", "由搜尋結果設定", "由搜索结果设定"],
  "手入力から設定": ["Set manually", "由手動輸入設定", "由手动输入设定"],
  "状態コードから設定": ["Set from save-state code", "由存檔狀態代碼設定", "由存档状态代码设定"],
  "予測結果から設定": ["Set from forecast result", "由預測結果設定", "由预测结果设定"],
  "指定しない": ["Any", "不指定", "不指定"],
  "保存後の復元ボーナスカウンター": ["Bonus Counter After Saving", "存檔後的復原加成計數器", "存档后的复原加成计数器"],
  "保存後のスキルカウンター": ["Skill Counter After Saving", "存檔後的技能計數器", "存档后的技能计数器"],
  "復元": ["Bonus", "復原", "复原"],
  "スキル": ["Skill", "技能", "技能"],
  "攻II": ["Atk II", "攻II", "攻II"],
  "攻III": ["Atk III", "攻III", "攻III"],
  "攻EX": ["Atk EX", "攻EX", "攻EX"],
  "会II": ["Aff II", "會II", "会II"],
  "会III": ["Aff III", "會III", "会III"],
  "会EX": ["Aff EX", "會EX", "会EX"],
  "属II": ["Ele II", "屬II", "属II"],
  "属EX": ["Ele EX", "屬EX", "属EX"],
  "斬I": ["Shp I", "銳I", "锐I"],
  "斬EX": ["Shp EX", "銳EX", "锐EX"],
  "装I": ["Ammo I", "裝I", "装I"],
  "装EX": ["Ammo EX", "裝EX", "装EX"],
  "予測結果を表示するとCSVへ出力できます。": ["Display forecast results to enable CSV export.", "顯示預測結果後即可匯出CSV。", "显示预测结果后即可导出CSV。"],
  "近接武器は攻撃・会心・属性・斬れ味の10候補です。": ["Melee weapons use 10 Attack, Affinity, Element, and Sharpness candidates.", "近戰武器使用攻擊、會心、屬性與銳利度共10個候選。", "近战武器使用攻击、会心、属性与锋利度共10个候选。"],
  "無属性の近接武器は攻撃・会心・斬れ味の8候補です。属性強化は抽選されません。": ["Non-element melee weapons use 8 Attack, Affinity, and Sharpness candidates. Element Boost is not rolled.", "無屬性近戰武器使用攻擊、會心與銳利度共8個候選，不會抽到屬性強化。", "无属性近战武器使用攻击、会心与锋利度共8个候选，不会抽到属性强化。"],
  "弓は攻撃・会心・属性の8候補です。斬れ味・装填系は抽選されません。": ["Bows use 8 Attack, Affinity, and Element candidates. Sharpness / Ammo bonuses are not rolled.", "弓使用攻擊、會心與屬性共8個候選，不會抽到銳利度／裝填系。", "弓使用攻击、会心与属性共8个候选，不会抽到锋利度／装填系。"],
  "無属性の弓は攻撃・会心の6候補です。属性強化と斬れ味・装填系は抽選されません。": ["Non-element bows use 6 Attack and Affinity candidates. Element and Sharpness / Ammo bonuses are not rolled.", "無屬性弓使用攻擊與會心共6個候選，不會抽到屬性強化與銳利度／裝填系。", "无属性弓使用攻击与会心共6个候选，不会抽到属性强化与锋利度／装填系。"],
  "ボウガンは攻撃・会心・装填の8候補です。属性強化は抽選されず、装填系は合計2枠までです。": ["Bowguns use 8 Attack, Affinity, and Ammo candidates. Element Boost is not rolled, and Ammo bonuses are limited to two slots total.", "弩槍使用攻擊、會心與裝填共8個候選，不會抽到屬性強化，且裝填系合計最多2格。", "弩炮使用攻击、会心与装填共8个候选，不会抽到属性强化，且装填系合计最多2格。"],
  "近接武器の未来は攻撃・会心・属性・斬れ味の10候補で計算します。": ["Melee forecasts use 10 Attack, Affinity, Element, and Sharpness candidates.", "近戰武器的未來結果以攻擊、會心、屬性與銳利度共10個候選計算。", "近战武器的未来结果以攻击、会心、属性与锋利度共10个候选计算。"],
  "無属性の近接武器は攻撃・会心・斬れ味の8候補で計算します。属性強化は出ません。": ["Non-element melee forecasts use 8 Attack, Affinity, and Sharpness candidates. Element Boost will not appear.", "無屬性近戰武器的未來結果以攻擊、會心與銳利度共8個候選計算，不會出現屬性強化。", "无属性近战武器的未来结果以攻击、会心与锋利度共8个候选计算，不会出现属性强化。"],
  "弓の未来は攻撃・会心・属性の8候補で計算します。斬れ味・装填系は出ません。": ["Bow forecasts use 8 Attack, Affinity, and Element candidates. Sharpness / Ammo bonuses will not appear.", "弓的未來結果以攻擊、會心與屬性共8個候選計算，不會出現銳利度／裝填系。", "弓的未来结果以攻击、会心与属性共8个候选计算，不会出现锋利度／装填系。"],
  "無属性の弓は攻撃・会心の6候補で計算します。属性強化と斬れ味・装填系は出ません。": ["Non-element bow forecasts use 6 Attack and Affinity candidates. Element and Sharpness / Ammo bonuses will not appear.", "無屬性弓的未來結果以攻擊與會心共6個候選計算，不會出現屬性強化與銳利度／裝填系。", "无属性弓的未来结果以攻击与会心共6个候选计算，不会出现属性强化与锋利度／装填系。"],
  "ボウガンの未来は攻撃・会心・装填の8候補で計算します。属性強化は出ません。": ["Bowgun forecasts use 8 Attack, Affinity, and Ammo candidates. Element Boost will not appear.", "弩槍的未來結果以攻擊、會心與裝填共8個候選計算，不會出現屬性強化。", "弩炮的未来结果以攻击、会心与装填共8个候选计算，不会出现属性强化。"],
  "「ボーナスを同じ構成で再復元」は、登録武器ごとの5枠系統を維持したままII・III・EX等だけを再抽選します。": ["Amend (Keep Bonuses) preserves each registered weapon's five bonus types and rerolls only II, III, EX, and similar tiers.", "「保留加成組合並再次復原強化」會維持各把已登錄武器的5格系統，只重新抽選II、III、EX等階級。", "「保留加成组合并再次复原强化」会维持各把已登录武器的5格系统，只重新抽选II、III、EX等阶级。"],
  "「ボーナスを同じ構成で再復元」の未来は武器一覧で比較します": ["Compare Amend (Keep Bonuses) forecasts in the registered weapons table.", "請在已登錄武器一覽表中比較「保留加成組合並再次復原強化」的未來結果。", "请在已登录武器一览表中比较「保留加成组合并再次复原强化」的未来结果。"],
  "Ⅱ・Ⅲ・EXまで含めて、欲しいボーナスを順不同で指定します。": ["Specify desired bonuses, including II, III, and EX tiers, in any order.", "以順序不限指定包含Ⅱ、Ⅲ與EX階級的目標加成。", "以顺序不限指定包含Ⅱ、Ⅲ与EX阶级的目标加成。"],
  "5枠すべて選択してください": ["Select all five slots", "請選擇全部5格", "请选择全部5格"],
  "5枠の現在構成を入力してください。": ["Enter the current five-slot composition.", "請輸入目前的5格組合。", "请输入当前的5格组合。"],
  "先にEX厳選する武器を登録してください。": ["Register a weapon for EX farming first.", "請先登錄要嚴選EX的武器。", "请先登录要精选EX的武器。"],
  "武器登録待ち": ["Waiting for weapon registration", "等待登錄武器", "等待登录武器"],
  "ボウガンには属性系を設定できません。": ["Element bonuses cannot be assigned to bowguns.", "弩槍不可設定屬性系。", "弩炮不可设定属性系。"],
  "弓には斬れ味・装填系を設定できません。": ["Sharpness / Ammo bonuses cannot be assigned to bows.", "弓不可設定銳利度／裝填系。", "弓不可设定锋利度／装填系。"],
  "無属性武器には属性系を設定できません。": ["Element bonuses cannot be assigned to non-element weapons.", "無屬性武器不可設定屬性系。", "无属性武器不可设定属性系。"],
  "属性系は合計4枠までです。": ["Element bonuses are limited to four slots total.", "屬性系合計最多4格。", "属性系合计最多4格。"],
  "斬れ味・装填系は合計2枠までです。": ["Sharpness / Ammo bonuses are limited to two slots total.", "銳利度／裝填系合計最多2格。", "锋利度／装填系合计最多2格。"],
  "装填": ["Ammo", "裝填", "装填"],
  "装填数": ["Ammo Capacity", "裝填數", "装填数"],
  "装填数強化 +1": ["Ammo Capacity Boost +1", "裝填數強化 +1", "装填数强化 +1"],
  "装填系": ["Ammo", "裝填系", "装填系"],
  "斬れ味系": ["Sharpness", "銳利度系", "锋利度系"],
  "候補を探索しています…": ["Searching for candidates…", "正在搜尋候選…", "正在搜索候选…"],
  "状態コード読込": ["State Code Loaded", "已讀取狀態代碼", "已读取状态代码"],
  "現在の状態": ["Current State", "目前狀態", "当前状态"],
  "この状態を使用": ["Use This State", "使用此狀態", "使用此状态"],
  "入力した値を現在のセーブ状態に設定しました。空欄のカウンターは未特定として扱います。": ["The entered values are now the current save state. Blank counters remain unknown.", "已將輸入值設為目前的存檔狀態。留白的計數器視為尚未確定。", "已将输入值设为当前的存档状态。留白的计数器视为尚未确定。"],
  "入力した基準seedと復元ボーナスカウンターを0地点として予測しました。": ["Forecasting with the entered base seed and Bonus Counter as origin 0.", "已將輸入的基準seed與復原加成計數器設為0點進行預測。", "已将输入的基准seed与复原加成计数器设为0点进行预测。"],
  "入力した基準seedとスキルカウンターを0地点として予測しました。": ["Forecasting with the entered base seed and Skill Counter as origin 0.", "已將輸入的基準seed與技能計數器設為0點進行預測。", "已将输入的基准seed与技能计数器设为0点进行预测。"],
  "状態を読み込みました。基準seedと2つのカウンターを引き継いでいます。": ["State loaded. The base seed and both counters were restored.", "已讀取狀態，並繼承基準seed與兩個計數器。", "已读取状态，并继承基准seed与两个计数器。"],
  "状態を読み込みました。基準seedと復元ボーナスカウンターを引き継いでいます。": ["State loaded. The base seed and Bonus Counter were restored.", "已讀取狀態，並繼承基準seed與復原加成計數器。", "已读取状态，并继承基准seed与复原加成计数器。"],
  "セーブ状態コードは GSF2-B基準seed-G復元カウンター-Sスキルカウンター、またはGSF1形式で入力してください。": ["Enter a save-state code in GSF2-B<base seed>-G<bonus counter>-S<skill counter> or GSF1 format.", "請輸入GSF2-B<基準seed>-G<復原計數器>-S<技能計數器>或GSF1格式的存檔狀態代碼。", "请输入GSF2-B<基准seed>-G<复原计数器>-S<技能计数器>或GSF1格式的存档状态代码。"],
  "状態コード内の基準seedが範囲外です。": ["The base seed in the state code is out of range.", "狀態代碼中的基準seed超出範圍。", "状态代码中的基准seed超出范围。"],
  "状態コード内の復元ボーナスカウンターが範囲外です。": ["The Bonus Counter in the state code is out of range.", "狀態代碼中的復原加成計數器超出範圍。", "状态代码中的复原加成计数器超出范围。"],
  "状態コード内のスキルカウンターが範囲外です。": ["The Skill Counter in the state code is out of range.", "狀態代碼中的技能計數器超出範圍。", "状态代码中的技能计数器超出范围。"],
  "保存後の内部位置が対応範囲を超えました。": ["The post-save internal position exceeds the supported range.", "存檔後的內部位置超出支援範圍。", "存档后的内部位置超出支持范围。"],
  "保存後のスキルカウンターが対応範囲を超えました。": ["The post-save Skill Counter exceeds the supported range.", "存檔後的技能計數器超出支援範圍。", "存档后的技能计数器超出支持范围。"],
  "基準seedまたはスキルカウンターが特定されていません。": ["The base seed or Skill Counter has not been identified.", "基準seed或技能計數器尚未確定。", "基准seed或技能计数器尚未确定。"],
  "抽選結果を1回以上入力してください。": ["Enter at least one roll result.", "請輸入至少1次抽選結果。", "请输入至少1次抽选结果。"],
  "スキル再付与結果を1回以上入力してください。": ["Enter at least one Reset Skills result.", "請輸入至少1次技能重新附加結果。", "请输入至少1次技能重新附加结果。"],
  "内部位置の開始は終了以下にしてください。": ["The starting internal position must not exceed the ending position.", "內部位置的開始值不得大於結束值。", "内部位置的开始值不得大于结束值。"],
  "seed開始は終了以下にしてください。": ["The starting seed must not exceed the ending seed.", "seed開始值不得大於結束值。", "seed开始值不得大于结束值。"],
  "スキル内部位置の開始は終了以下にしてください。": ["The starting Skill Counter candidate must not exceed the ending candidate.", "技能內部位置的開始值不得大於結束值。", "技能内部位置的开始值不得大于结束值。"],
  "表示する回数は1〜10,000の整数で入力してください。": ["Enter the number of rolls as an integer from 1 to 10,000.", "顯示次數請輸入1～10,000的整數。", "显示次数请输入1～10,000的整数。"],
  "比較表の表示回数は1〜10,000の整数で入力してください。": ["Enter the comparison row count as an integer from 1 to 10,000.", "比較表顯示次數請輸入1～10,000的整數。", "比较表显示次数请输入1～10,000的整数。"],
  "スキルの表示回数は1〜10,000の整数で入力してください。": ["Enter the number of skill rolls as an integer from 1 to 10,000.", "技能顯示次數請輸入1～10,000的整數。", "技能显示次数请输入1～10,000的整数。"],
  "先に基準seedを検索するか、未来予測タブで基準seedを入力してください。": ["Search for the base seed first, or enter it in a Forecast tab.", "請先搜尋基準seed，或在未來預測分頁中輸入基準seed。", "请先搜索基准seed，或在未来预测分页中输入基准seed。"],
  "一致するスキルカウンターがありません。武器種・属性・入力順を確認し、必要なら探索範囲を広げてください。": ["No matching Skill Counter was found. Check the weapon type, element, and input order, then increase the range if needed.", "找不到符合的技能計數器。請確認武器種類、屬性與輸入順序，必要時擴大搜尋範圍。", "找不到符合的技能计数器。请确认武器种类、属性与输入顺序，必要时扩大搜索范围。"],
  "観測したスキル結果と特定位置の先頭が一致しません。": ["The observed skill results do not match the start of the identified position.", "觀測到的技能結果與已確定位置的開頭不一致。", "观测到的技能结果与已确定位置的开头不一致。"],
  "観測結果と予測の先頭が一致しません。武器種・属性・候補を確認してください。": ["The observed results do not match the start of the forecast. Check the weapon type, element, and candidate.", "觀測結果與預測開頭不一致。請確認武器種類、屬性與候選。", "观测结果与预测开头不一致。请确认武器种类、属性与候选。"],
  "EX厳選する武器の現在5枠構成を入力してください。": ["Enter the current five-slot composition of the weapon being farmed for EX.", "請輸入要嚴選EX武器目前的5格組合。", "请输入要精选EX武器当前的5格组合。"],
  "指定した構成は表示範囲内にありません。表示回数を増やしてください。": ["The specified composition is not in the displayed range. Increase the number of rolls.", "指定組合不在顯示範圍內，請增加顯示次數。", "指定组合不在显示范围内，请增加显示次数。"],
  "指定したグループ・シリーズ条件に合う結果は表示範囲内にありません。表示回数を増やすか条件を変更してください。": ["No result in the displayed range matches the selected Group / Series conditions. Increase the number of rolls or change the conditions.", "顯示範圍內沒有符合指定群組／系列條件的結果。請增加顯示次數或更改條件。", "显示范围内没有符合指定群组／系列条件的结果。请增加显示次数或更改条件。"],
  "CSVへ出力できる復元ボーナス未来予測の結果がありません。": ["There are no Bonus Forecast results available for CSV export.", "沒有可匯出CSV的復原加成未來預測結果。", "没有可导出CSV的复原加成未来预测结果。"],
  "CSVへ出力できるスキル未来予測の結果がありません。": ["There are no Skill Forecast results available for CSV export.", "沒有可匯出CSV的技能未來預測結果。", "没有可导出CSV的技能未来预测结果。"],
  "この武器種・属性は登録済みです。EX未厳選の別武器は「ボーナスを同じ構成で再復元」を選んでから登録してください。": ["This weapon type and element are already registered. To add another weapon awaiting EX farming, select Amend (Keep Bonuses) first.", "此武器種類與屬性已登錄。若要加入另一把尚未嚴選EX的武器，請先選擇「保留加成組合並再次復原強化」。", "此武器种类与属性已登录。若要加入另一把尚未精选EX的武器，请先选择「保留加成组合并再次复原强化」。"],
  "同じ表示名が登録済みです。別の名前を入力してください。": ["That display name is already registered. Enter a different name.", "此顯示名稱已登錄，請輸入其他名稱。", "此显示名称已登录，请输入其他名称。"],
  "同じ武器種・属性の別武器には、区別できる表示名を入力してください。": ["Give separate weapons with the same type and element distinct display names.", "相同武器種類與屬性的不同武器，請輸入可區分的顯示名稱。", "相同武器种类与属性的不同武器，请输入可区分的显示名称。"],
  "通常アーティア未来予測": ["Base Artian Forecast", "一般機械武器未來預測", "一般机械武器未来预测"],
  "通常アーティアカウンター特定": ["Find Base Artian Counter", "確定一般機械武器計數器", "确定一般机械武器计数器"],
  "系統構成は、通常アーティアから": ["Start category layouts with base Artian", "加成種類組合請先從一般機械武器開始", "加成种类组合请先从一般机械武器开始"],
  "攻撃×5、攻撃×4＋斬れ味×1、属性×4＋斬れ味×1は、「ボーナスをリセットして再復元」より通常アーティアの方が効率よく狙えます。まず通常アーティア未来予測を確認してください。": ["For 5× Attack, 4× Attack + 1× Sharpness, or 4× Element + 1× Sharpness, Base Artian is more efficient than Reset Bonuses and Restore Again. Check Base Artian Forecast first.", "攻擊×5、攻擊×4＋銳利度×1、屬性×4＋銳利度×1，用一般機械武器會比「重置加成並再次復原強化」更有效率。請先查看一般機械武器未來預測。", "攻击×5、攻击×4＋锋利度×1、属性×4＋锋利度×1，用一般机械武器会比「重置加成并再次复原强化」更有效率。请先查看一般机械武器未来预测。"],
  "具体的な確率差は、": ["For the exact probability difference, ", "若要查看具體機率差異，", "若要查看具体机率差异，"],
  "使い方のTIPで確認できます": ["see the guide tip", "請查看使用方法中的TIP", "请查看使用方法中的TIP"],
  "通常アーティア向きの構成例": ["Example builds suited to base Artian", "適合一般機械武器的組合範例", "适合一般机械武器的组合范例"],
  "通常アーティア向き": ["Best for base Artian", "一般機械武器優先", "一般机械武器优先"],
  "攻撃×5": ["Attack ×5", "攻擊×5", "攻击×5"],
  "攻撃×4＋斬れ味×1": ["Attack ×4 + Sharpness ×1", "攻擊×4＋銳利度×1", "攻击×4＋锋利度×1"],
  "属性×4＋斬れ味×1": ["Element ×4 + Sharpness ×1", "屬性×4＋銳利度×1", "属性×4＋锋利度×1"],
  "通常アーティア未来予測を開く": ["Open Base Artian Forecast", "開啟一般機械武器未來預測", "打开一般机械武器未来预测"],
  "このカウンターで未来予測へ": ["Forecast from This Counter", "使用此計數器進行未來預測", "使用此计数器进行未来预测"],
  "カウンターを特定する": ["Find the Counter", "確定計數器", "确定计数器"],
  "系統構成だけを狙うなら、通常アーティアが近道": ["For bonus-type layouts alone, base Artian is the shortcut", "只鎖定加成種類組合時，一般機械武器是捷徑", "只锁定加成种类组合时，一般机械武器是捷径"],
  "EXボーナスやスキルが目的でなければ、攻撃×5、攻撃×4＋斬れ味×1、属性×4＋斬れ味×1は、まず通常アーティアで探すのがおすすめです。": ["If EX bonuses and skills are not your goal, start by searching base Artian for Attack ×5, Attack ×4 + Sharpness ×1, or Element ×4 + Sharpness ×1.", "若目標不是EX加成或技能，建議先用一般機械武器搜尋攻擊×5、攻擊×4＋銳利度×1或屬性×4＋銳利度×1。", "若目标不是EX加成或技能，建议先用一般机械武器搜索攻击×5、攻击×4＋锋利度×1或属性×4＋锋利度×1。"],
  "属性・状態異常の近接武器／5枠の順序は不問": ["Elemental or status melee weapons / five slots in any order", "屬性或異常狀態近戰武器／5格順序不限", "属性或异常状态近战武器／5格顺序不限"],
  "通常アーティアとゴグマの構成別確率比較": ["Build probability comparison between base Artian and Gogma", "一般機械武器與巨戟武器的組合機率比較", "一般机械武器与巨戟武器的组合机率比较"],
  "狙う構成": ["Target layout", "目標組合", "目标组合"],
  "通常アーティア": ["Base Artian", "一般機械武器", "一般机械武器"],
  "ゴグマ「ボーナスをリセットして再復元」": ["Gogma: Amend (Reset Bonuses)", "巨戟武器「重置加成並再次復原強化」", "巨戟武器「重置加成并再次复原强化」"],
  "属性×4＋斬れ味×1": ["Element ×4 + Sharpness ×1", "屬性×4＋銳利度×1", "属性×4＋锋利度×1"],
  "約0.5208%": ["About 0.5208%", "約0.5208%", "约0.5208%"],
  "約0.01151%": ["About 0.01151%", "約0.01151%", "约0.01151%"],
  "約0.4883%": ["About 0.4883%", "約0.4883%", "约0.4883%"],
  "約0.3265%": ["About 0.3265%", "約0.3265%", "约0.3265%"],
  "約0.09766%": ["About 0.09766%", "約0.09766%", "约0.09766%"],
  "約0.02496%": ["About 0.02496%", "約0.02496%", "约0.02496%"],
  "平均 約192本に1本": ["Average: 1 in about 192 weapons", "平均約每192把出現1把", "平均约每192把出现1把"],
  "平均 約8,691回に1回": ["Average: 1 in about 8,691 rolls", "平均約每8,691次出現1次", "平均约每8,691次出现1次"],
  "平均 約205本に1本": ["Average: 1 in about 205 weapons", "平均約每205把出現1把", "平均约每205把出现1把"],
  "平均 約306回に1回": ["Average: 1 in about 306 rolls", "平均約每306次出現1次", "平均约每306次出现1次"],
  "平均 約1,024本に1本": ["Average: 1 in about 1,024 weapons", "平均約每1,024把出現1把", "平均约每1,024把出现1把"],
  "平均 約4,007回に1回": ["Average: 1 in about 4,007 rolls", "平均約每4,007次出現1次", "平均约每4,007次出现1次"],
  "約45倍出やすい": ["About 45× more likely", "約容易出現45倍", "约容易出现45倍"],
  "約1.5倍出やすい": ["About 1.5× more likely", "約容易出現1.5倍", "约容易出现1.5倍"],
  "約3.9倍出やすい": ["About 3.9× more likely", "約容易出現3.9倍", "约容易出现3.9倍"],
  "系統だけが一致する理論上の確率です。": ["These are theoretical probabilities for matching bonus types only.", "以上是僅要求加成種類一致的理論機率。", "以上是仅要求加成种类一致的理论机率。"],
  "基準seedと作成カウンターを設定してください": ["Set the base seed and forge counter", "請設定基準seed與生產計數器", "请设定基准seed与生产计数器"],
  "レア8専用": ["Rarity 8 only", "僅限稀有度8", "仅限稀有度8"],
  "武器種ごとに特定": ["Find for each weapon type", "依武器種類分別確定", "依武器种类分别确定"],
  "通常アーティアの作成カウンターは武器種ごとに別管理です。同じ武器種であれば、無属性・属性・状態異常で共通のカウンターを使用します。": ["Base Artian forge counters are tracked separately for each weapon type. Non-elemental, elemental, and status weapons of the same type share one counter.", "一般機械武器的生產計數器會依武器種類分別管理。同一武器種類的無屬性、屬性與異常狀態武器共用同一個計數器。", "一般机械武器的生产计数器会依武器种类分别管理。同一武器种类的无属性、属性与异常状态武器共用同一个计数器。"],
  "通常アーティアの作成カウンター": ["Base Artian forge counters", "一般機械武器生產計數器", "一般机械武器生产计数器"],
  "武器種ごとに別のカウンターを使用します。同じ武器種の無属性・属性・状態異常では共通です。": ["Each weapon type uses a separate counter. Non-elemental, elemental, and status weapons of the same type share that counter.", "每種武器各自使用不同的計數器；同一武器種類的無屬性、屬性與異常狀態武器共用該計數器。", "每种武器各自使用不同的计数器；同一武器种类的无属性、属性与异常状态武器共用该计数器。"],
  "通常アーティア武器の作成カウンターは、武器種ごとに別管理です。同じ武器種であれば、無属性・属性・状態異常で共通のカウンターを使用します。レア8武器を1本生産すると、その武器種のカウンターだけが1つ進みます。": ["Base Artian forge counters are tracked separately for each weapon type. Non-elemental, elemental, and status weapons of the same type share one counter. Forging one rarity 8 weapon advances only that weapon type's counter.", "一般機械武器的生產計數器會依武器種類分別管理。同一武器種類的無屬性、屬性與異常狀態武器共用同一個計數器。生產1把稀有度8武器時，只有該武器種類的計數器會前進1。", "一般机械武器的生产计数器会依武器种类分别管理。同一武器种类的无属性、属性与异常状态武器共用同一个计数器。生产1把稀有度8武器时，只有该武器种类的计数器会前进1。"],
  "共通の基準seed": ["Shared base seed", "共用基準seed", "共用基准seed"],
  "上部の現在のセーブ状態と共通": ["Shared with Current Save State above", "與上方目前存檔狀態共用", "与上方当前存档状态共用"],
  "選択中の作成カウンター": ["Selected forge counter", "目前選擇的生產計數器", "当前选择的生产计数器"],
  "武器種別の作成カウンター": ["Forge counters by weapon type", "各武器種類的生產計數器", "各武器种类的生产计数器"],
  "属性・無属性で共通（レア8）": ["Shared by elemental and non-elemental weapons (Rarity 8)", "屬性與無屬性共用（稀有度8）", "属性与无属性共用（稀有度8）"],
  "武器種ごとに設定（レア8）": ["Set for each weapon type (Rarity 8)", "依武器種類設定（稀有度8）", "依武器种类设定（稀有度8）"],
  "予測する通常アーティア武器": ["Base Artian weapon to forecast", "要預測的一般機械武器", "要预测的一般机械武器"],
  "観測した通常アーティア武器": ["Observed Base Artian weapon", "觀測的一般機械武器", "观测的一般机械武器"],
  "属性の有無": ["Element", "是否有屬性", "是否有属性"],
  "属性・状態異常": ["Element / Status", "屬性／異常狀態", "属性／异常状态"],
  "対象レア度": ["Target rarity", "目標稀有度", "目标稀有度"],
  "レア8（固定）": ["Rarity 8 (Fixed)", "稀有度8（固定）", "稀有度8（固定）"],
  "現在の作成カウンター": ["Current forge counter", "目前生產計數器", "当前生产计数器"],
  "作成カウンター": ["Forge Counter", "生產計數器", "生产计数器"],
  "表示する本数": ["Weapons to display", "顯示武器數", "显示武器数"],
  "このカウンターで予測": ["Forecast from this counter", "從此計數器預測", "从此计数器预测"],
  "作成結果からカウンターを特定": ["Find the counter from forge results", "從生產結果確定計數器", "从生产结果确定计数器"],
  "上で選んだ武器種・属性の有無をそろえてレア8武器を連続生産し、毎回の復元強化5枠を入力します。確認後に元の状態へ戻す場合は、セーブせずにゲームを終了してください。": ["Forge consecutive rarity 8 weapons using the weapon type and element setting selected above, then enter all five reinforcement slots for each result. To return to the original state, quit without saving.", "依照上方選擇的武器種類與屬性設定，連續生產稀有度8武器，並輸入每次復原強化的5格結果。若要回到原本狀態，請不要存檔並結束遊戲。", "依照上方选择的武器种类与属性设定，连续生产稀有度8武器，并输入每次复原强化的5格结果。若要回到原本状态，请不要存档并结束游戏。"],
  "作成結果を1回追加": ["Add one forge result", "新增1次生產結果", "新增1次生产结果"],
  "作成カウンターを検索": ["Search forge counter", "搜尋生產計數器", "搜索生产计数器"],
  "復元ボーナス予測結果": ["Reinforcement Bonus Forecast", "復原加成預測結果", "复原加成预测结果"],
  "現在の作成カウンターを入力するか、下の作成結果から検索すると、ここに各武器の復元ボーナス5枠を表示します。": ["Enter the current forge counter or find it from the forge results below. The five reinforcement bonus slots for each weapon will appear here.", "請輸入目前生產計數器，或從下方生產結果搜尋。每把武器的5格復原加成會顯示在這裡。", "请输入当前生产计数器，或从下方生产结果搜索。每把武器的5格复原加成会显示在这里。"],
  "希望する復元ボーナス": ["Desired reinforcement bonuses", "希望的復原加成", "希望的复原加成"],
  "5枠を順不同で指定します。指定なしを残した枠は条件に含めません。": ["Choose up to five slots in any order. Slots left as Any are not included in the filter.", "可不分順序指定最多5格；保留為「不指定」的格子不列入條件。", "可不分顺序指定最多5格；保留为「不指定」的格子不列入条件。"],
  "指定した復元ボーナス構成は表示範囲内にありません。表示する本数を増やすか条件を変更してください。": ["The specified reinforcement bonus composition is not in the displayed range. Display more weapons or change the filter.", "顯示範圍內沒有指定的復原加成組合。請增加顯示武器數或變更條件。", "显示范围内没有指定的复原加成组合。请增加显示武器数或变更条件。"],
  "「ここを0にする」は、ゲーム内でその本数まで生産してセーブした場合に使用してください。": ["Use “Set as 0” only after forging through that weapon and saving in game.", "只有在遊戲中生產到該把武器並存檔後，才使用「設為0」。", "只有在游戏中生产到该把武器并存档后，才使用「设为0」。"],
  "何本先": ["Weapons ahead", "幾把之後", "几把之后"],
  "作成前カウンター": ["Counter before forging", "生產前計數器", "生产前计数器"],
  "保存後の作成カウンター": ["Forge counter after saving", "存檔後的生產計數器", "存档后的生产计数器"],
  "基準seedを先に特定してください": ["Identify the base seed first", "請先確定基準seed", "请先确定基准seed"],
  "作成カウンターを入力または検索してください": ["Enter or search for the forge counter", "請輸入或搜尋生產計數器", "请输入或搜索生产计数器"],
  "属性・状態異常近接は、攻撃・属性・斬れ味・会心から抽選されます。": ["Elemental and status melee weapons roll Attack, Element, Sharpness, and Affinity.", "屬性與異常狀態近戰武器會從攻擊、屬性、銳利度與會心中抽選。", "属性与异常状态近战武器会从攻击、属性、锋利度与会心中抽选。"],
  "無属性近接は、攻撃・斬れ味・会心から抽選されます。": ["Non-element melee weapons roll Attack, Sharpness, and Affinity.", "無屬性近戰武器會從攻擊、銳利度與會心中抽選。", "无属性近战武器会从攻击、锋利度与会心中抽选。"],
  "属性・状態異常弓は、攻撃・属性・会心から抽選されます。": ["Elemental and status Bows roll Attack, Element, and Affinity.", "屬性與異常狀態弓會從攻擊、屬性與會心中抽選。", "属性与异常状态弓会从攻击、属性与会心中抽选。"],
  "無属性弓は、攻撃・会心から抽選されます。": ["Non-element Bows roll Attack and Affinity.", "無屬性弓會從攻擊與會心中抽選。", "无属性弓会从攻击与会心中抽选。"],
  "ボウガンは、攻撃・装填数・会心から抽選されます。": ["Bowguns roll Attack, Ammo Capacity, and Affinity.", "弩槍會從攻擊、裝填數與會心中抽選。", "弩炮会从攻击、装填数与会心中抽选。"],
  "この武器種はレア8の実機結果と一致を確認済みです。": ["This weapon type has been verified against in-game rarity 8 results.", "此武器種類已確認與稀有度8的遊戲實測結果一致。", "此武器种类已确认与稀有度8的游戏实测结果一致。"],
  "この武器種は実機一致を確認した共通式から予測します。個別の確認は未完了です。": ["This weapon type uses the formula verified in game; this specific type has not yet been checked individually.", "此武器種類使用已在遊戲中確認一致的共通公式；尚未逐一確認此特定武器種類。", "此武器种类使用已在游戏中确认一致的共通公式；尚未逐一确认此特定武器种类。"],
  "基準seedを先に特定するか、上部の現在のセーブ状態から手入力してください。": ["Identify the base seed first or enter it manually in Current Save State above.", "請先確定基準seed，或在上方目前存檔狀態中手動輸入。", "请先确定基准seed，或在上方当前存档状态中手动输入。"],
  "現在の作成カウンターは0〜1,000,000の整数で入力してください。": ["Enter the current forge counter as an integer from 0 to 1,000,000.", "目前生產計數器請輸入0～1,000,000的整數。", "当前生产计数器请输入0～1,000,000的整数。"],
  "表示する本数は1〜10,000の整数で入力してください。": ["Enter the number of weapons to display as an integer from 1 to 10,000.", "顯示武器數請輸入1～10,000的整數。", "显示武器数请输入1～10,000的整数。"],
  "保存値": ["saved value", "已保存數值", "已保存数值"],
  "作成結果を1回以上入力してください。": ["Enter at least one forge result.", "請輸入至少1次生產結果。", "请输入至少1次生产结果。"],
  "入力した5枠はゲーム内の上限を超えています。入力内容を確認してください。": ["The five entered slots exceed an in-game limit. Check the input.", "輸入的5格超出遊戲內上限，請確認輸入內容。", "输入的5格超出游戏内上限，请确认输入内容。"],
  "選択した武器種・属性では出ない強化が含まれています。入力内容を確認してください。": ["The input includes a bonus that cannot appear for the selected weapon type and element. Check the input.", "輸入內容包含所選武器種類與屬性不會出現的強化，請確認輸入。", "输入内容包含所选武器种类与属性不会出现的强化，请确认输入。"],
  "カウンター候補は0〜1,000,000の範囲で、開始を終了以下にしてください。": ["Use a counter range from 0 to 1,000,000 with the start no greater than the end.", "計數器候選範圍請設為0～1,000,000，且開始值不得大於結束值。", "计数器候选范围请设为0～1,000,000，且开始值不得大于结束值。"],
  "候補を特定できませんでした。入力内容と探索範囲を確認してください。": ["No candidate was found. Check the input and search range.", "找不到候選。請確認輸入內容與搜尋範圍。", "找不到候选。请确认输入内容与搜索范围。"],
  "候補が100件以上あります。作成結果を追加して絞り込んでください。": ["There are at least 100 candidates. Add more forge results to narrow them down.", "候選至少有100件。請新增生產結果以縮小範圍。", "候选至少有100件。请新增生产结果以缩小范围。"],
};

const ALL_TEXT = { ...OFFICIAL_TERMS, ...UI_TEXT };

const localeIndex = (locale) => ({ en: 0, "zh-Hant": 1, "zh-Hans": 2 })[locale] ?? 1;

// 首次访问的默认语言：简体中文。用户手动选择过就以选择为准。
const DEFAULT_LOCALE = "zh-Hans";

// 浏览器语言与界面语言明显不同时，跟随浏览器，避免日语/英语用户被强制切换。
function preferredLocaleFromBrowser() {
  let languages = [];
  try {
    languages = navigator.languages?.length ? [...navigator.languages] : [navigator.language];
  } catch {
    return DEFAULT_LOCALE;
  }
  for (const tag of languages) {
    if (typeof tag !== "string") continue;
    const lower = tag.toLowerCase();
    if (lower === "ja" || lower.startsWith("ja-")) return "ja";
    if (lower === "en" || lower.startsWith("en-")) return "en";
    if (lower.startsWith("zh")) {
      // 台湾/香港用户使用繁体，其余中文用户使用简体。
      return /-(hant|tw|hk|mo)\b/.test(lower) ? "zh-Hant" : "zh-Hans";
    }
  }
  return DEFAULT_LOCALE;
}

export function getLocale() {
  try {
    const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (SUPPORTED_LANGUAGES.includes(stored)) return stored;
  } catch {
    // Keep the site usable when storage is unavailable.
  }
  try {
    return preferredLocaleFromBrowser();
  } catch {
    return DEFAULT_LOCALE;
  }
}

export function t(source) {
  const locale = getLocale();
  if (locale === "ja" || typeof source !== "string") return source;
  const normalized = source.trim().replace(/\s+/g, " ");
  return ALL_TEXT[normalized]?.[localeIndex(locale)] ?? translateTemplate(normalized, locale, source);
}

export function formatNumber(value) {
  const locale = getLocale();
  const numberLocale = locale === "zh-Hant" ? "zh-TW"
    : locale === "zh-Hans" ? "zh-CN"
    : locale === "en" ? "en-US"
    : "ja-JP";
  return Number(value).toLocaleString(numberLocale);
}

export function localizedTargetName(weaponName, attributeName) {
  const locale = getLocale();
  if (locale === "ja") {
    const attribute = attributeName === "無属性" ? attributeName : attributeName.replace("属性", "");
    return `${attribute}${weaponName}`;
  }
  if (locale === "en") return `${t(attributeName)} ${t(weaponName)}`;
  return `${t(attributeName)}${t(weaponName)}`;
}

function translateTemplate(source, locale, fallback = source) {
  const en = locale === "en";
  let match;
  if ((match = source.match(/^(\d+)枠目$/))) return en ? `Slot ${match[1]}` : `第${match[1]}格`;
  if ((match = source.match(/^抽選 (\d+)$/))) return en ? `Roll ${match[1]}` : `抽选 ${match[1]}`;
  if ((match = source.match(/^再付与 (\d+)$/))) return en ? `Reset ${match[1]}` : `重新附加 ${match[1]}`;
  if ((match = source.match(/^作成 (\d+)$/))) return en ? `Forge ${match[1]}` : `生产 ${match[1]}`;
  if ((match = source.match(/^再付与(\d+)のシリーズスキル$/))) return en ? `Reset ${match[1]} Series Skill` : `第${match[1]}次重新附加的系列技能`;
  if ((match = source.match(/^再付与(\d+)のグループスキル$/))) return en ? `Reset ${match[1]} Group Skill` : `第${match[1]}次重新附加的群组技能`;
  if ((match = source.match(/^希望 (\d+)$/))) return en ? `Desired ${match[1]}` : `目标 ${match[1]}`;
  if ((match = source.match(/^(\d+)回先$/))) return en ? `${match[1]} rolls ahead` : `${match[1]}次后`;
  if ((match = source.match(/^(\d+)本先$/))) return en ? `${match[1]} weapons ahead` : `${match[1]}把之后`;
  if ((match = source.match(/^([\d,]+)〜([\d,]+) \/ ([\d,]+)件$/))) return en ? `${match[1]}–${match[2]} of ${match[3]}` : `${match[1]}～${match[2]} / 共${match[3]}笔`;
  if ((match = source.match(/^([\d,]+)候補$/))) return en ? `${match[1]} candidates` : `${match[1]}个候选`;
  if ((match = source.match(/^候補 ([\d,]+)$/))) return en ? `Candidate ${match[1]}` : `候选 ${match[1]}`;
  if ((match = source.match(/^抽選(\d+)の(\d+)枠目$/))) return en ? `Roll ${match[1]}, slot ${match[2]}` : `抽选${match[1]}的第${match[2]}格`;
  if ((match = source.match(/^作成(\d+)の(\d+)枠目$/))) return en ? `Forge ${match[1]}, slot ${match[2]}` : `生产${match[1]}的第${match[2]}格`;
  if ((match = source.match(/^作成カウンター ([\d,]+)から予測$/))) return en ? `Forecasting from Forge Counter ${match[1]}` : `从生产计数器 ${match[1]}开始预测`;
  if ((match = source.match(/^([\d,]+)回を表示$/))) return en ? `Showing ${match[1]} rolls` : `显示${match[1]}次`;
  if ((match = source.match(/^([\d,]+)回中 ([\d,]+)回一致$/))) return en ? `${match[2]} of ${match[1]} rolls match` : locale === "zh-Hans" ? `${match[1]}次中有${match[2]}次符合` : `${match[1]}次中有${match[2]}次符合`;
  if ((match = source.match(/^([\d,]+)行・([\d,]+)列をCSVへ出力しました。$/))) return en ? `Exported ${match[1]} rows and ${match[2]} columns to CSV.` : `已将${match[1]}列、${match[2]}栏导出为CSV。`;
  if ((match = source.match(/^([\d.]+)秒$/))) return en ? `${match[1]} sec` : `${match[1]}秒`;
  if ((match = source.match(/^復元([\d,]+)$/))) return en ? `Bonus ${match[1]}` : `复原 ${match[1]}`;
  if ((match = source.match(/^スキル([\d,]+)$/))) return en ? `Skill ${match[1]}` : `技能 ${match[1]}`;
  if ((match = source.match(/^検索範囲内の([\d,]+)行をCSVへ出力します。$/))) return en ? `Export all ${match[1]} rows in the search range to CSV.` : `将搜索范围内的${match[1]}列全部导出为CSV。`;
  if ((match = source.match(/^EX条件に合う([\d,]+)行をCSVへ出力します。$/))) return en ? `Export all ${match[1]} EX-matching rows to CSV.` : `将符合EX条件的${match[1]}列全部导出为CSV。`;
  if ((match = source.match(/^条件に合う([\d,]+)行をCSVへ出力します。$/))) return en ? `Export all ${match[1]} matching rows to CSV.` : `将符合条件的${match[1]}列全部导出为CSV。`;
  if ((match = source.match(/^(EX厳選・)?([\d,]+)(条件|武器) × ([\d,]+)回(?:・EX(\d+)個以上 ([\d,]+)行)?$/))) {
    const hs = locale === "zh-Hans";
    const prefix = !match[1] ? "" : en ? "EX farming · " : hs ? "EX精选・" : "EX嚴選・";
    const unit = match[3] === "武器"
      ? en ? "weapons" : "把武器"
      : en ? "targets" : hs ? "个目标" : "個條件";
    const filter = match[5] === undefined
      ? ""
      : en
        ? ` · ${match[6]} rows with at least ${match[5]} EX bonuses`
        : hs ? `・${match[6]}列达到至少${match[5]}个EX` : `・${match[6]}列達到至少${match[5]}個EX`;
    return en
      ? `${prefix}${match[2]} ${unit} × ${match[4]} rolls${filter}`
      : hs ? `${prefix}${match[2]}${unit} × ${match[4]}次${filter}` : `${prefix}${match[2]}${unit} × ${match[4]}次${filter}`;
  }
  if ((match = source.match(/^EXが(\d+)個以上の結果は表示範囲内にありません。表示回数を増やすか最低EX数を下げてください。$/))) return en ? `No results in the displayed range have at least ${match[1]} EX bonuses. Increase the number of rolls or lower the minimum EX count.` : locale === "zh-Hans" ? `显示范围内没有至少${match[1]}个EX的结果。请增加显示次数或降低最低EX数量。` : `顯示範圍內沒有至少${match[1]}個EX的結果。請增加顯示次數或降低最低EX數量。`;
  if ((match = source.match(/^この復元回数 ([\d,]+) を現在のカウンターに設定$/))) {
    return en
      ? `Set Reinforcement ${match[1]} as the current counter`
      : locale === "zh-Hans" ? `将复原次数 ${match[1]} 设为当前计数器` : `將復原次數 ${match[1]} 設為目前計數器`;
  }
  if ((match = source.match(/^・極限 ([\d,]+)行$/))) {
    return en ? ` · Max ${match[1]} rows` : locale === "zh-Hans" ? `・极限 ${match[1]}行` : `・極限 ${match[1]}行`;
  }
  if ((match = source.match(/^復元カウンター([\d,]+)まで進めると、そのまま目標の5枠が出ます。$/))) {
    return en
      ? `Advance the Reinforcement Bonus Counter to ${match[1]} and the goal five slots appear directly.`
      : locale === "zh-Hans" ? `把复原加成计数器推进到 ${match[1]}，就会直接出现目标 5 格。` : `把復原加成計數器推進到 ${match[1]}，就會直接出現目標 5 格。`;
  }
  if ((match = source.match(/^①復元カウンター([\d,]+)から([\d,]+)まで進めます。次の構成が出たら「同じ構成で再復元」に切り替えます。$/))) {
    return en
      ? `(1) Advance the counter from ${match[1]} to ${match[2]}. When the layout below appears, switch to keeping it.`
      : locale === "zh-Hans" ? `① 把复原加成计数器从 ${match[1]} 推进到 ${match[2]}。出现下列构成时，切换为「保留构成再复原」。` : `① 把復原加成計數器從 ${match[1]} 推進到 ${match[2]}。出現下列構成時，切換為「保留構成再復原」。`;
  }
  if ((match = source.match(/^②そのまま([\d,]+)まで進めると、目標の5枠になります。$/))) {
    return en
      ? `(2) Keep going to ${match[1]} and the goal five slots appear.`
      : locale === "zh-Hans" ? `② 继续推进到 ${match[1]}，就得到目标 5 格。` : `② 繼續推進到 ${match[1]}，就得到目標 5 格。`;
  }
  if ((match = source.match(/^「(.+)」のEXは最大2枠です。3枠以上は絶対に出ません。$/))) {
    return en
      ? `Only two EX slots per category. Three or more never occurs.`
      : locale === "zh-Hans" ? `「${t(match[1])}」的 EX 最多 2 格，3 格以上绝对不会出现。` : `「${t(match[1])}」的 EX 最多 2 格，3 格以上絕對不會出現。`;
  }
  if ((match = source.match(/^カウンター ([\d,]+)$/))) {
    return en ? `Counter ${match[1]}` : locale === "zh-Hans" ? `计数器 ${match[1]}` : `計數器 ${match[1]}`;
  }
  if ((match = source.match(/^復元カウンターを ([\d,]+) まで進めると、そのまま目標の5枠が出ます。$/))) {
    return en
      ? `Advance the counter to ${match[1]} and the goal five slots appear directly.`
      : locale === "zh-Hans" ? `把复原加成计数器推进到 ${match[1]}，就会直接出现目标 5 格。` : `把復原加成計數器推進到 ${match[1]}，就會直接出現目標 5 格。`;
  }
  if ((match = source.match(/^復元カウンターを ([\d,]+) から ([\d,]+) まで進めます。この5枠で完成です。$/))) {
    return en
      ? `Advance the counter from ${match[1]} to ${match[2]}; these five slots complete it.`
      : locale === "zh-Hans" ? `把复原加成计数器从 ${match[1]} 推进到 ${match[2]}，这 5 格就完成。` : `把復原加成計數器從 ${match[1]} 推進到 ${match[2]}，這 5 格就完成。`;
  }
  if ((match = source.match(/^復元カウンターを ([\d,]+) から ([\d,]+) まで進めます。この構成になったら「同じ構成で再復元」へ切り替えます。$/))) {
    return en
      ? `Advance the counter from ${match[1]} to ${match[2]}. When this layout appears, switch to keeping it.`
      : locale === "zh-Hans" ? `把复原加成计数器从 ${match[1]} 推进到 ${match[2]}。出现此构成时，切换为「保留构成再复原」。` : `把復原加成計數器從 ${match[1]} 推進到 ${match[2]}。出現此構成時，切換為「保留構成再復原」。`;
  }
  if ((match = source.match(/^同じ構成で再復元を ([\d,]+) 回。カウンター ([\d,]+) で目標の5枠になります。$/))) {
    return en
      ? `Keep the layout and reroll ${match[1]} times; counter ${match[2]} reaches the goal five slots.`
      : locale === "zh-Hans" ? `保留构成再复原 ${match[1]} 次，计数器 ${match[2]} 时得到目标 5 格。` : `保留構成再復原 ${match[1]} 次，計數器 ${match[2]} 時得到目標 5 格。`;
  }
  if ((match = source.match(/^復元を ([\d,]+) から ([\d,]+) まで進めます。この5枠で完成です。$/))) {
    return en
      ? `Reroll from ${match[1]} to ${match[2]}; these five slots complete it.`
      : locale === "zh-Hans" ? `复原 ${match[1]} → ${match[2]}，这 5 格就完成。` : `復原 ${match[1]} → ${match[2]}，這 5 格就完成。`;
  }
  if ((match = source.match(/^復元を ([\d,]+) から ([\d,]+) まで進めます。この構成で止め、「同じ構成で再復元」に切り替えます。$/))) {
    return en
      ? `Reroll from ${match[1]} to ${match[2]}. Stop on this layout and switch to keeping it.`
      : locale === "zh-Hans" ? `复原 ${match[1]} → ${match[2]}。停在这个构成上，切换为「保留构成再复原」。` : `復原 ${match[1]} → ${match[2]}。停在這個構成上，切換為「保留構成再復原」。`;
  }
  if ((match = source.match(/^同じ構成で再復元を ([\d,]+) 回（([\d,]+) から ([\d,]+)）。ここで目標の5枠が揃います。$/))) {
    return en
      ? `Keep the layout and reroll ${match[1]} times (${match[2]} to ${match[3]}), reaching the goal.`
      : locale === "zh-Hans" ? `保留构成再复原 ${match[1]} 次（${match[2]} → ${match[3]}），目标 5 格到齐。` : `保留構成再復原 ${match[1]} 次（${match[2]} → ${match[3]}），目標 5 格到齊。`;
  }
  if ((match = source.match(/^差 ([\d,]+)$/))) {
    return en ? `+${match[1]}` : `差 ${match[1]}`;
  }
  if ((match = source.match(/^復元ボーナスカウンターが大きすぎます（([\d,]+) 以下で入力してください）。$/))) {
    return en
      ? `The Bonus Counter is too large. Enter ${match[1]} or less.`
      : locale === "zh-Hans" ? `复原加成计数器过大。请输入 ${match[1]} 以下的值。` : `復原加成計數器過大。請輸入 ${match[1]} 以下的值。`;
  }
  if ((match = source.match(/^この武器では出ない目標があります（(.+)）。$/))) {
    return en
      ? `These goals cannot appear for their weapon: ${match[1]}`
      : locale === "zh-Hans" ? `有目标无法从对应武器出现：${match[1]}` : `有目標無法從對應武器出現：${match[1]}`;
  }
  if ((match = source.match(/^合計 ([\d,]+) 回$/))) {
    return en ? `Total ${match[1]} rolls` : locale === "zh-Hans" ? `合计 ${match[1]} 次` : `合計 ${match[1]} 次`;
  }
  if ((match = source.match(/^(\d+)回目で達成$/))) {
    return en ? `reached at ${match[1]}` : locale === "zh-Hans" ? `第 ${match[1]} 次达成` : `第 ${match[1]} 次達成`;
  }
  if ((match = source.match(/^目標 (\d+)$/))) return en ? `Goal ${match[1]}` : `目標 ${match[1]}`;
  if ((match = source.match(/^([\d,]+)件$/))) return en ? `${match[1]} targets` : locale === "zh-Hans" ? `${match[1]} 个` : `${match[1]}個`;
  if ((match = source.match(/^([\d,]+)\/([\d,]+)件$/))) return en ? `${match[1]}/${match[2]} targets` : `${match[1]}/${match[2]}个目标`;
  if ((match = source.match(/^([\d,]+)件・基準seedと復元カウンター待ち$/))) return en ? `${match[1]} targets · waiting for base seed and Bonus Counter` : `${match[1]}个目标・等待基准seed与复原计数器`;
  if ((match = source.match(/^(\d+)\/(\d+) 武器の構成入力済み$/))) return en ? `${match[1]}/${match[2]} weapon compositions entered` : `已输入 ${match[1]}/${match[2]} 把武器的组合`;
  if ((match = source.match(/^([\d,]+)条件$/))) return en ? `${match[1]} targets` : `${match[1]}个条件`;
  if ((match = source.match(/^([\d,]+)件 × ([\d,]+)回・条件一致([\d,]+)セル(?:・条件一致([\d,]+)行)?$/))) {
    const filteredRows = match[4] === undefined
      ? ""
      : en ? ` · ${match[4]} matching rows` : locale === "zh-Hans" ? `・${match[4]}列符合条件` : `・${match[4]}列符合條件`;
    return en
      ? `${match[1]} targets × ${match[2]} rolls · ${match[3]} matching cells${filteredRows}`
      : `${match[1]}個目標 × ${match[2]}次・${match[3]}格符合條件${filteredRows}`;
  }
  if ((match = source.match(/^候補を特定できませんでした。入力内容が正しい場合、現在の復元ボーナスカウンターが探索範囲（([\d,]+〜[\d,]+|指定範囲)）の外にある可能性があります。これまでこのセーブデータで復元ボーナスを抽選した、おおよその累計回数が含まれるように範囲を変更して、もう一度お試しください。$/))) {
    const range = match[1] === "指定範囲"
      ? en ? "specified range" : "指定范围"
      : match[1].replace("〜", en ? "–" : "～");
    return en
      ? `No candidates were found. If your input is correct, the current Bonus Counter may be outside the search range (${range}). Adjust the range to include the approximate total number of Reinforcement Bonus rolls made on this save, then try again.`
      : locale === "zh-Hans"
        ? `找不到候选。若输入内容正确，当前的复原加成计数器可能在搜索范围（${range}）之外。请调整范围，覆盖此存档至今抽取复原加成的大约累计次数，然后再试一次。`
        : `找不到候選。若輸入內容正確，目前的復原加成計數器可能在搜尋範圍（${range}）之外。請調整範圍，涵蓋此存檔至今抽選復原加成的大約累計次數，然後再試一次。`;
  }
  if ((match = source.match(/^抽選(\d+)の(\d+)枠目を選択してください。$/))) return en ? `Select slot ${match[2]} for roll ${match[1]}.` : `请选择抽选${match[1]}的第${match[2]}格。`;
  if ((match = source.match(/^作成(\d+)の(\d+)枠目を選択してください。$/))) return en ? `Select slot ${match[2]} for forge ${match[1]}.` : `请选择生产${match[1]}的第${match[2]}格。`;
  if ((match = source.match(/^抽選(\d+)の(\d+)枠目「(.+)」は、選択した武器種・属性では抽選されません。武器種・属性と入力内容を確認してください。$/))) return en ? `Slot ${match[2]} of roll ${match[1]} (${t(match[3])}) cannot occur for the selected weapon type and element. Check the weapon type, element, and input.` : `抽选${match[1]}的第${match[2]}格「${t(match[3])}」不会在所选武器种类与属性中出现。请确认武器种类、属性与输入内容。`;
  if ((match = source.match(/^抽選(\d+)の「(.+)」が(\d+)枠あります。同一ボーナスは最大2枠です。入力内容を確認してください。$/))) return en ? `Roll ${match[1]} has ${match[3]} slots of ${t(match[2])}. The same bonus is limited to two slots. Check your input.` : `抽选${match[1]}有${match[3]}格「${t(match[2])}」。相同加成最多2格，请确认输入内容。`;
  if ((match = source.match(/^抽選(\d+)の(装填系|斬れ味系)ボーナスが(\d+)枠あります。\2は合計2枠までです。入力内容を確認してください。$/))) return en ? `Roll ${match[1]} has ${match[3]} ${t(match[2])} bonus slots. This category is limited to two slots total. Check your input.` : `抽选${match[1]}有${match[3]}格${t(match[2])}加成。此系统合计最多2格，请确认输入内容。`;
  if ((match = source.match(/^抽選(\d+)の5枠がゲーム内の復元ボーナス上限に合いません。入力内容を確認してください。$/))) return en ? `The five slots of roll ${match[1]} violate the game's Reinforcement Bonus limits. Check your input.` : `抽选${match[1]}的5格不符合游戏内的复原加成上限，请确认输入内容。`;
  if ((match = source.match(/^探索を開始できませんでした: (.+)$/))) return en ? `Could not start the search: ${t(match[1])}` : `无法开始搜索：${t(match[1])}`;
  if ((match = source.match(/^未対応の復元ボーナスIDです: (\d+)$/))) return en ? `Unsupported Reinforcement Bonus ID: ${match[1]}` : `不支持的复原加成ID：${match[1]}`;
  if ((match = source.match(/^再付与(\d+)のシリーズとグループを選択してください。$/))) return en ? `Select the Series and Group Skills for reset ${match[1]}.` : `请选择第${match[1]}次重新附加的系列与群组技能。`;
  if ((match = source.match(/^(.+)は([\d,]+)〜([\d,]+)の整数で入力してください。$/))) return en ? `Enter ${t(match[1])} as an integer from ${match[2]} to ${match[3]}.` : `${t(match[1])}请输入${match[2]}～${match[3]}的整数。`;
  if ((match = source.match(/^(\d+)件の武器に未選択の枠があります。各武器の5枠をすべて選択してください。$/))) return en ? `${match[1]} weapon(s) have unselected slots. Select all five slots for every weapon.` : `有${match[1]}把武器尚有未选择的格位。请为每把武器选择全部5格。`;
  if ((match = source.match(/^(\d+)\/(\d+) 構成入力済み$/))) return en ? `${match[1]}/${match[2]} compositions entered` : `已输入 ${match[1]}/${match[2]} 组合`;
  if ((match = source.match(/^スキルカウンター ([\d,]+) を特定$/))) return en ? `Skill Counter ${match[1]} identified` : `已确定技能计数器 ${match[1]}`;
  if ((match = source.match(/^現在のスキルカウンター ([\d,]+)$/))) return en ? `Current Skill Counter: ${match[1]}` : `当前的技能计数器：${match[1]}`;
  if ((match = source.match(/^候補が([\d,]+)件あります。続きの再付与結果を追加してください。$/))) return en ? `${match[1]} candidates remain. Add subsequent Reset Skills results.` : `还有${match[1]}个候选，请新增后续的技能重新附加结果。`;
  if ((match = source.match(/^セーブ状態コードを(入力欄|クリップボード)へコピーしました: (.+)$/))) {
    const destination = match[1] === "入力欄" ? en ? "input field" : "输入栏" : en ? "clipboard" : "剪贴板";
    return en ? `Copied save-state code to the ${destination}: ${match[2]}` : `已将存档状态代码复制至${destination}：${match[2]}`;
  }
  if ((match = source.match(/^(復元ボーナスカウンター|スキルカウンター)([\d,]+)を新しい0地点にしました。$/))) return en ? `Set ${t(match[1])} ${match[2]} as the new origin (0).` : `已将${t(match[1])} ${match[2]}设为新的0点。`;
  if ((match = source.match(/^復元ボーナスカウンター ([\d,]+) を保存しました。$/))) return en ? `Saved Bonus Counter ${match[1]}.` : `已保存复原加成计数器 ${match[1]}。`;
  if ((match = source.match(/^スキルカウンター ([\d,]+) を保存しました。$/))) return en ? `Saved Skill Counter ${match[1]}.` : `已保存技能计数器 ${match[1]}。`;
  if ((match = source.match(/^(.+)の作成カウンター ([\d,]+) を保存しました。$/))) return en ? `Saved the ${t(match[1])} Forge Counter ${match[2]}.` : `已保存${t(match[1])}的生产计数器 ${match[2]}。`;
  if ((match = source.match(/^(.+)の武器構成「(.+)」をEX厳選用に保存しました。$/))) {
    const separator = en ? ", " : "、";
    const composition = match[2].split("・").map((category) => t(category)).join(separator);
    return en ? `Saved the ${match[1]} weapon composition for EX farming: ${composition}.` : `已保存${match[1]}的武器组合供EX精选使用：${composition}。`;
  }
  if ((match = source.match(/^作成カウンター([\d,]+)を新しい0地点にしました。$/))) return en ? `Set Forge Counter ${match[1]} as the new origin (0).` : `已将生产计数器${match[1]}设为新的0点。`;
  if ((match = source.match(/^作成カウンター([\d,]+)〜([\d,]+)を検索中…$/))) return en ? `Searching Forge Counters ${match[1]}–${match[2]}…` : `正在搜索生产计数器${match[1]}～${match[2]}…`;
  if ((match = source.match(/^([\d,]+)件の候補が見つかりました。使用するカウンターを選んでください。$/))) return en ? `${match[1]} candidates found. Select the counter to use.` : `找到${match[1]}个候选，请选择要使用的计数器。`;
  if ((match = source.match(/^カウンター ([\d,]+)を使用$/))) return en ? `Use Counter ${match[1]}` : `使用计数器 ${match[1]}`;
  if ((match = source.match(/^作成カウンター([\d,]+)を現在位置に設定しました。$/))) return en ? `Set Forge Counter ${match[1]} as the current position.` : `已将生产计数器${match[1]}设为当前位置。`;
  if ((match = source.match(/^(\d+)回先のリセット結果(?:から設定)?$/))) return en ? `Set from the Reset Bonuses result ${match[1]} rolls ahead` : `由${match[1]}次后的重置加成结果设定`;
  if ((match = source.match(/^EX厳選へ引き継ぐには、登録武器を(\d+)件未満にしてください。$/))) return en ? `To transfer to EX farming, keep fewer than ${match[1]} registered weapons.` : `若要转移至EX精选，已登录武器必须少于${match[1]}把。`;
  if ((match = source.match(/^予測対象は最大(\d+)件です。不要な武器を削除してください。$/))) return en ? `You can register up to ${match[1]} targets. Remove unneeded weapons.` : `最多可登录${match[1]}个预测目标，请删除不需要的武器。`;
  if ((match = source.match(/^(シリーズ|グループ) ([\d,]+)$/))) return en ? `${match[1] === "シリーズ" ? "Series" : "Group"} ${match[2]}` : `${match[1] === "シリーズ" ? "系列" : "群组"} ${match[2]}`;
  if ((match = source.match(/^セーブ状態コードをコピー: (.+)$/))) return en ? `Copy save-state code: ${match[1]}` : `复制存档状态代码：${match[1]}`;
  if ((match = source.match(/^(.+)を比較対象から削除$/))) return en ? `Remove ${match[1]} from comparison` : `从比较目标中移除${match[1]}`;
  if ((match = source.match(/^現在の探索範囲: ([\d,]+)〜([\d,]+)（([\d,]+)候補）。(.+)$/))) {
    const suffixMap = {
      "狭い探索範囲です。推定値に自信がある場合に使用してください。": { en: "This is a narrow range; use it when your estimate is reliable.", "zh-Hant": "搜尋範圍較窄，請在推測值可靠時使用。", "zh-Hans": "搜索范围较窄，请在推测值可靠时使用。" },
      "端末によっては数分かかります。": { en: "This may take several minutes on some devices.", "zh-Hant": "視裝置而定，可能需要數分鐘。", "zh-Hans": "视设备而定，可能需要数分钟。" },
      "候補数が多いため長時間かかります。": { en: "The large candidate count may take a long time.", "zh-Hant": "候選數量較多，可能需要較長時間。", "zh-Hans": "候选数量较多，可能需要较长时间。" },
      "非常に長時間かかります。可能なら推定値を見直して範囲を分割してください。": { en: "This will take a very long time. If possible, revise the estimate and split the range.", "zh-Hant": "這會耗費非常長的時間。若可行，請重新估算並分割範圍。", "zh-Hans": "这会耗费非常长的时间。若可行，请重新估算并分割范围。" },
      "非常に長時間かかります。端末やブラウザによっては完了が難しい場合があります。": { en: "This will take a very long time and may not finish on some devices or browsers.", "zh-Hant": "這會耗費非常長的時間，部分裝置或瀏覽器可能無法完成。", "zh-Hans": "这会耗费非常长的时间，部分设备或浏览器可能无法完成。" },
    };
    const suffix = suffixMap[match[4]]?.[locale] ?? match[4];
    return en
      ? `Current range: ${match[1]}–${match[2]} (${match[3]} candidates). ${suffix}`
      : locale === "zh-Hans"
        ? `当前搜索范围：${match[1]}～${match[2]}（${match[3]}个候选）。${suffix}`
        : `目前搜尋範圍：${match[1]}～${match[2]}（${match[3]}個候選）。${suffix}`;
  }
  if ((match = source.match(/^(\d+)\/3 特定済み$/))) return en ? `${match[1]}/3 identified` : `已确定 ${match[1]}/3`;
  if (source === "3値を特定済み") return en ? "All 3 values identified" : "3个数值皆已确定";
  return fallback;
}

function translatedNodeValue(rawValue) {
  const trimmed = rawValue.trim();
  if (!trimmed) return rawValue;
  const translated = t(trimmed);
  if (translated === trimmed) return rawValue;
  const start = rawValue.indexOf(trimmed);
  return `${rawValue.slice(0, start)}${translated}${rawValue.slice(start + trimmed.length)}`;
}

function translateNode(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    const parent = node.parentElement;
    if (!parent || parent.closest("script, style")) return;
    node.nodeValue = translatedNodeValue(node.nodeValue);
    return;
  }
  if (!(node instanceof Element)) return;
  for (const attribute of ["placeholder", "aria-label", "title"]) {
    if (node.hasAttribute(attribute)) node.setAttribute(attribute, t(node.getAttribute(attribute)));
  }
  for (const child of node.childNodes) translateNode(child);
}

// 部署新语言后，浏览器可能仍持有旧版 i18n.js（模块 URL 未带版本号）。
// 旧版不认识 zh-Hans，会静默回退到日文。检测到这种状态时强制重新加载一次。
const STALE_RELOAD_FLAG = "gogma-seed-finder-stale-reload";

function recoverFromStaleBundle(locale) {
  if (!SUPPORTED_LANGUAGES.includes("zh-Hans")) {
    // 当前这份 i18n.js 本身就不含简体，说明是旧缓存。
    try {
      if (sessionStorage.getItem(STALE_RELOAD_FLAG)) return;
      sessionStorage.setItem(STALE_RELOAD_FLAG, "1");
    } catch {
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.set("v", Date.now().toString(36));
    window.location.replace(url.toString());
    return;
  }
  // 当前这份 i18n.js 已包含简体，说明缓存是新的，清掉标记避免误触发。
  try {
    sessionStorage.removeItem(STALE_RELOAD_FLAG);
  } catch {
    // Ignore storage failures; the guard is only an optimization.
  }
}

function initializeLanguageSelector() {
  const selector = document.querySelector("#language-select");
  if (!selector) return;
  selector.value = getLocale();
  selector.addEventListener("change", () => {
    if (!SUPPORTED_LANGUAGES.includes(selector.value)) return;
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, selector.value);
    } catch {
      // Reload still applies Japanese when storage is unavailable.
    }
    window.location.reload();
  });
}

function initializeI18n() {
  const locale = getLocale();
  document.documentElement.lang = locale;
  recoverFromStaleBundle(locale);
  initializeLanguageSelector();
  if (locale === "ja") return;
  translateNode(document.body);
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) translateNode(node);
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

initializeI18n();
