export function setupLivePKBattle({ client, panel, roomId, role, room, participantName }) {
  const active = panel.querySelector("[data-live-active]");
  if (!active || !roomId || !room) return;
  let section = active.querySelector("[data-live-pk]");
  if (section?.__cleanup) section.__cleanup();
  if (!section) {
    section = document.createElement("section");
    section.dataset.livePk = "true";
    section.className = "st-live-pk";
    section.innerHTML = `
      <button type="button" class="st-pk-toggle" data-pk-toggle>⚔️ تحدي PK</button>
      <div data-pk-content hidden>
        <h4>⚔️ تحدي PK — ٣ دقائق</h4>
        <p class="st-pk-status" data-pk-status>تحدي مباشر بين شخصين داخل البث.</p>
        <div class="st-pk-host-controls" data-pk-host-controls>
          <select data-pk-opponent aria-label="اختيار المتحدي الآخر"><option value="">اختار الضيف المنافس</option></select>
          <button type="button" data-pk-start>ابدأ التحدي ٣ دقائق</button>
        </div>
        <div class="st-pk-score" data-pk-score hidden></div>
        <div class="st-pk-timer" data-pk-timer hidden>03:00</div>
        <div class="st-pk-actions" data-pk-actions hidden></div>
        <div class="st-pk-footer"><button type="button" data-pk-share>مشاركة البث</button></div>
      </div>
    `;
    const giftPanel = active.querySelector("[data-live-gift-panel]");
    if (giftPanel) giftPanel.insertAdjacentElement("afterend", section);
    else active.querySelector("[data-live-guest-grid]")?.insertAdjacentElement("afterend", section);
    const style = document.createElement("style");
    style.dataset.livePkStyle = "true";
    style.textContent = `
      .st-live-pk{margin:12px 0;padding:12px;border:1px solid rgba(255,190,65,.4);border-radius:14px;background:linear-gradient(145deg,#211a12,#101821);color:#fff;text-align:right}
      .st-pk-toggle{width:100%;padding:10px 12px;border:1px solid rgba(255,211,106,.55);border-radius:10px;background:#172532;color:#ffd36a;font-weight:900;text-align:center}
      .st-live-pk h4{margin:0 0 8px;color:#ffd36a;font-size:15px}.st-live-pk p{font-size:12px;color:#b9c4cc}
      .st-pk-host-controls{display:flex;gap:7px}.st-pk-host-controls select{flex:1;min-width:0;background:#08131b;color:#fff;border:1px solid #725a2d;border-radius:8px;padding:8px}
      .st-pk-host-controls button,.st-pk-actions button,.st-pk-footer button{border:0;border-radius:9px;padding:9px 11px;background:#e5b84d;color:#201600;font-weight:900}
      .st-pk-score{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}.st-pk-side{padding:10px;border:1px solid rgba(255,211,106,.25);border-radius:10px;background:#101d25;text-align:center}
      .st-pk-side b{display:block;font-size:13px}.st-pk-side strong{display:block;margin:5px 0;color:#ffd36a;font-size:22px}.st-pk-side small{color:#9fb0bb}
      .st-pk-timer{text-align:center;color:#ffd36a;font-size:30px;font-weight:900;direction:ltr;font-variant-numeric:tabular-nums}
      .st-pk-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px}.st-pk-actions button{background:#20d9d2;color:#061416}.st-pk-actions button small{display:block;font-size:10px;margin-top:3px}
      .st-pk-footer{margin-top:9px;text-align:left}.st-pk-status{min-height:18px}
      @media(max-width:390px){.st-pk-host-controls{flex-direction:column}.st-pk-host-controls button{width:100%}}
    `;
    if (!document.querySelector("[data-live-pk-style]")) document.head.append(style);
  }
  const toggleButton = section.querySelector("[data-pk-toggle]");
  const content = section.querySelector("[data-pk-content]");
  const status = section.querySelector("[data-pk-status]");
  const select = section.querySelector("[data-pk-opponent]");
  const startButton = section.querySelector("[data-pk-start]");
  const hostControls = section.querySelector("[data-pk-host-controls]");
  const scoreBox = section.querySelector("[data-pk-score]");
  const timerBox = section.querySelector("[data-pk-timer]");
  const actions = section.querySelector("[data-pk-actions]");
  const startAt = Date.now();
  let currentBattleId = null;
  let lastState = null;
  let busy = false;
  let stopped = false;

  hostControls.hidden = role !== "host";
  toggleButton.hidden = role !== "host";
  content.hidden = true;
  toggleButton.addEventListener("click", () => {
    content.hidden = !content.hidden;
    toggleButton.textContent = content.hidden ? "⚔️ تحدي PK" : "إخفاء إعدادات التحدي";
  });
  function updateOpponentOptions() {
    if (role !== "host") return;
    const selected = select.value;
    select.replaceChildren(new Option("اختار الضيف المنافس", ""));
    for (const participant of room.remoteParticipants.values()) {
      const id = String(participant.identity || "");
      if (!id) continue;
      select.add(new Option(participantName(participant), id));
    }
    if ([...select.options].some(option => option.value === selected)) select.value = selected;
  }
  updateOpponentOptions();

  function render(state) {
    lastState = state;
    if (!state?.active) {
      currentBattleId = null;
      content.hidden = true;
      toggleButton.hidden = role !== "host";
      toggleButton.textContent = "⚔️ تحدي PK";
      scoreBox.hidden = true;
      timerBox.hidden = true;
      actions.hidden = true;
      if (role === "host") hostControls.hidden = false;
      status.textContent = "تحدي مباشر بين شخصين داخل البث.";
      return;
    }
    currentBattleId = state.battle_id;
    toggleButton.hidden = true;
    content.hidden = false;
    hostControls.hidden = true;
    scoreBox.hidden = false;
    timerBox.hidden = false;
    actions.hidden = false;
    const players = state.participants || [];
    scoreBox.replaceChildren();
    actions.replaceChildren();
    players.forEach(player => {
      const side = document.createElement("div");
      side.className = "st-pk-side";
      const name = document.createElement("b");
      name.textContent = player.name || "مشارك";
      const points = document.createElement("strong");
      points.textContent = Number(player.total_points || 0).toLocaleString("ar-EG");
      const detail = document.createElement("small");
      detail.textContent = "هدايا " + Number(player.total_coins || 0).toLocaleString("ar-EG") + " + تكبيس " + Number(player.tap_points || 0).toLocaleString("ar-EG");
      side.append(name, points, detail);
      scoreBox.append(side);
      const tap = document.createElement("button");
      tap.type = "button";
      tap.disabled = players.length !== 2 || busy;
      tap.innerHTML = "👏 كبّس لـ " + (player.name || "المشارك") + "<small>أول ٣ تكبيسات نقاط — الباقي تفاعل</small>";
      tap.addEventListener("click", async () => {
        if (busy || !currentBattleId) return;
        busy = true;
        try {
          const { data, error } = await client.rpc("register_live_battle_tap", { p_battle_id: currentBattleId, p_target_user_id: player.user_id });
          if (error) throw error;
          status.textContent = data?.point_added ? "اتحسبت لك نقطة في التحدي 👏" : "التكبيس اتسجل كتفاعل، واستنفدت نقاط التكبيس الثلاثة لهذا المنافس.";
          await refresh();
        } catch (error) {
          status.textContent = error.message || "تعذر تسجيل التكبيس.";
        } finally { busy = false; }
      });
      actions.append(tap);
    });
    const remaining = Math.max(0, new Date(state.ends_at).getTime() - Date.now());
    const seconds = Math.ceil(remaining / 1000);
    timerBox.textContent = String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
    status.textContent = seconds ? "التحدي شغال — الهدايا والتكبيس يرفعوا نقاط المنافسين." : "انتهى الوقت، جارٍ تثبيت النتيجة...";
    if (!seconds) finish();
  }

  async function refresh() {
    if (stopped || !roomId) return;
    try {
      const { data, error } = await client.rpc("get_live_battle_state", { p_room_id: roomId });
      if (error) throw error;
      render(data || { active: false });
    } catch (error) {
      status.textContent = error.message || "تعذر تحديث التحدي.";
    }
  }

  async function finish() {
    if (!currentBattleId || busy) return;
    busy = true;
    try {
      const { data, error } = await client.rpc("finish_live_battle", { p_battle_id: currentBattleId });
      if (error) throw error;
      status.textContent = "انتهى التحدي! " + (data?.winner_id ? "تم تحديد الفائز." : "انتهى بالتعادل.");
      await refresh();
    } catch (error) {
      status.textContent = error.message || "تعذر إنهاء التحدي.";
    } finally { busy = false; }
  }

  startButton.addEventListener("click", async () => {
    if (!select.value || busy) { status.textContent = "اختار ضيف موجود في البث أولاً."; return; }
    busy = true;
    startButton.disabled = true;
    try {
      const { data, error } = await client.rpc("start_live_battle", { p_room_id: roomId, p_opponent_id: select.value });
      if (error) throw error;
      status.textContent = "بدأ التحدي لمدة ٣ دقائق!";
      await refresh();
    } catch (error) {
      status.textContent = error.message || "تعذر بدء التحدي.";
    } finally { busy = false; startButton.disabled = false; }
  });
  section.querySelector("[data-pk-share]").addEventListener("click", async () => {
    const shareData = { title: "بث مباشر على SinaTok", text: "تعال شاركنا البث وتحدي PK على SinaTok", url: location.href };
    try {
      if (navigator.share) await navigator.share(shareData);
      else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(shareData.url); status.textContent = "تم نسخ رابط الصفحة للمشاركة."; }
      else status.textContent = "استخدم زر مشاركة المتصفح لمشاركة البث.";
    } catch (error) {
      if (error?.name !== "AbortError") status.textContent = "تعذرت المشاركة من الجهاز.";
    }
  });

  refresh();
  const poll = setInterval(() => {
    if (stopped || !panel.contains(section) || !roomId) { clearInterval(poll); return; }
    updateOpponentOptions();
    refresh();
  }, 2000);
  section.__cleanup = () => { stopped = true; clearInterval(poll); };
  return section.__cleanup;
}
