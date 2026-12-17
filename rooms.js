export function setupRoomsUI(client) {
  const app = document.querySelector(".app");
  const nav = document.querySelector(".nav");
  if (!app || !nav || document.getElementById("sinatok-rooms-panel")) return;

  const panel = document.createElement("section");
  panel.id = "sinatok-rooms-panel";
  panel.innerHTML = `
    <div class="st-rooms-head">
      <div>
        <div class="st-rooms-kicker">SINATOK COMMUNITY</div>
        <h2>مجتمع سيناتوك</h2>
        <p>اتكلم مع الناس وادخل أجواء البث المباشر</p>
      </div>
      <span class="st-rooms-mark">S</span>
    </div>
    <div class="st-rooms-tabs">
      <button type="button" class="active" data-room-tab="chat">💬 غرف الدردشة</button>
      <button type="button" data-room-tab="live">🔴 البث المباشر</button>
    </div>
    <div data-room-view="chat">
      <form class="st-create-room">
        <h3>أنشئ غرفة دردشة</h3>
        <input name="room_name" maxlength="60" minlength="2" placeholder="اسم الغرفة" required>
        <input name="room_description" maxlength="240" placeholder="وصف بسيط للغرفة (اختياري)">
        <button type="submit">＋ إنشاء غرفة</button>
        <p class="st-room-status" role="status" data-room-create-status></p>
      </form>
      <div class="st-room-list-head">
        <h3>الغرف المتاحة</h3>
        <button type="button" class="st-refresh" data-room-refresh>تحديث ↻</button>
      </div>
      <div class="st-room-list" data-room-list><p class="st-muted">جارٍ تحميل الغرف...</p></div>
      <section class="st-chat-view" data-chat-view hidden>
        <button type="button" class="st-back" data-chat-back>→ رجوع للغرف</button>
        <h3 data-chat-title>غرفة الدردشة</h3>
        <p class="st-muted" data-chat-description></p>
        <div class="st-chat-messages" data-chat-messages aria-live="polite"></div>
        <form class="st-chat-form" data-chat-form>
          <input name="message" maxlength="1000" placeholder="اكتب رسالتك..." autocomplete="off" required>
          <button type="submit">إرسال</button>
        </form>
        <p class="st-room-status" role="status" data-chat-status></p>
      </section>
    </div>
    <div data-room-view="live" hidden>
      <div class="st-live-card">
        <div class="st-live-orb">▶</div>
        <h3>البث المباشر في سيناتوك</h3>
        <p>غرف البث والمشاركين والهدايا موجودة في قاعدة بيانات سيناتوك، وهنربط الصوت والصورة المباشرة بنفس تصميم التطبيق.</p>
        <div class="st-live-note">الخطوة المتبقية: تفعيل اتصال LiveKit وإصدار رموز دخول آمنة من الخادم. لن نعرض بثًا وهميًا أو نفتح الكاميرا من غير اتصال حقيقي.</div>
        <button type="button" class="st-live-disabled" disabled>تفعيل البث المرئي — قيد الربط</button>
      </div>
    </div>
  `;
  app.insertBefore(panel, nav);

  const style = document.createElement("style");
  style.id = "sinatok-rooms-style";
  style.textContent = `
    #sinatok-screen-rooms { direction:rtl; }
    #sinatok-rooms-panel { color:#fff; }
    .st-rooms-head { display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px;margin:0 0 14px;border:1px solid rgba(32,229,223,.22);border-radius:18px;background:radial-gradient(circle at 15% 10%,rgba(32,229,223,.17),transparent 55%),linear-gradient(145deg,#142633,#0e151e); }
    .st-rooms-head h2 { margin:5px 0;color:#fff;font-size:21px; }
    .st-rooms-head p,.st-muted { color:#9ba8b5;font-size:13px;line-height:1.7;margin:4px 0; }
    .st-rooms-kicker { color:#20e5df;font-size:10px;letter-spacing:1.5px;font-weight:900; }
    .st-rooms-mark { width:52px;height:52px;flex:0 0 52px;display:grid;place-items:center;border-radius:16px;background:linear-gradient(145deg,#20e5df,#087e91);color:#061015;font-size:27px;font-weight:900;box-shadow:0 0 20px rgba(32,229,223,.2); }
    .st-rooms-tabs { display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px; }
    .st-rooms-tabs button { background:#111e29!important;color:#9ba8b5!important;border:1px solid rgba(32,229,223,.18)!important;border-radius:13px!important;min-height:46px;font-weight:800; }
    .st-rooms-tabs button.active { background:linear-gradient(135deg,#20e5df,#0c9e9d)!important;color:#061416!important;border-color:#20e5df!important; }
    .st-create-room,.st-live-card { padding:15px;margin:0 0 16px;border:1px solid rgba(32,229,223,.18);border-radius:16px;background:linear-gradient(145deg,#14212d,#0e151e); }
    .st-create-room h3,.st-room-list-head h3,.st-chat-view h3,.st-live-card h3 { margin:0 0 10px;color:#20e5df;font-size:16px; }
    .st-create-room input,.st-chat-form input { width:100%;min-height:44px;padding:11px 12px;margin:7px 0;border:1px solid rgba(32,229,223,.22);border-radius:11px;background:#080f17;color:#fff;outline:none; }
    .st-create-room button,.st-chat-form button { width:100%;margin-top:6px;background:linear-gradient(135deg,#20e5df,#0c9e9d)!important;color:#061416!important;border:0!important;border-radius:11px!important;font-weight:900; }
    .st-room-status { min-height:18px;color:#9ba8b5;font-size:12px;margin:6px 0 0; }
    .st-room-list-head { display:flex;align-items:center;justify-content:space-between;margin:16px 0 8px; }
    .st-room-list-head h3 { margin:0; }
    .st-refresh,.st-back { background:#172532!important;color:#20e5df!important;border:1px solid rgba(32,229,223,.2)!important;border-radius:10px!important;min-height:34px!important;padding:6px 11px!important; }
    .st-room-card { display:flex;align-items:center;gap:11px;width:100%;padding:13px!important;margin:7px 0!important;text-align:right;background:linear-gradient(145deg,#14212d,#0e151e)!important;color:#fff!important;border:1px solid rgba(32,229,223,.17)!important;border-radius:14px!important; }
    .st-room-icon { width:42px;height:42px;flex:0 0 42px;display:grid;place-items:center;border-radius:13px;background:rgba(32,229,223,.12);color:#20e5df;font-size:20px; }
    .st-room-card strong { display:block;font-size:14px; }
    .st-room-card small { display:block;margin-top:4px;color:#9ba8b5;font-size:11px;font-weight:400; }
    .st-chat-view { margin-top:14px;padding:13px;border:1px solid rgba(32,229,223,.22);border-radius:16px;background:#0d1721; }
    .st-chat-messages { height:min(43dvh,390px);min-height:210px;overflow:auto;display:flex;flex-direction:column;gap:8px;padding:10px 2px;margin:10px 0;background:rgba(0,0,0,.13);border-radius:10px; }
    .st-message { max-width:88%;align-self:flex-start;padding:9px 11px;border-radius:12px 12px 3px 12px;background:#1a2a36;border:1px solid rgba(32,229,223,.1);overflow-wrap:anywhere; }
    .st-message.mine { align-self:flex-end;background:rgba(32,229,223,.12);border-color:rgba(32,229,223,.25); }
    .st-message b { display:block;color:#20e5df;font-size:11px;margin-bottom:4px; }
    .st-message p { margin:0;color:#fff;font-size:13px;line-height:1.6;white-space:pre-wrap; }
    .st-message time { display:block;color:#9ba8b5;font-size:9px;margin-top:4px; }
    .st-chat-form { display:flex;gap:7px;align-items:center; }
    .st-chat-form input { flex:1;min-width:0;margin:0; }
    .st-chat-form button { width:auto;min-width:70px;margin:0; }
    .st-live-card { text-align:center;padding:25px 16px; }
    .st-live-orb { width:72px;height:72px;margin:0 auto 14px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(145deg,#20e5df,#087e91);color:#061416;font-size:28px;box-shadow:0 0 28px rgba(32,229,223,.18); }
    .st-live-card h3 { color:#fff;font-size:18px; }
    .st-live-card p { color:#b4c1ca;font-size:13px;line-height:1.8; }
    .st-live-note { padding:12px;margin:14px 0;border:1px solid rgba(232,189,101,.25);border-radius:12px;background:rgba(232,189,101,.07);color:#e8d3a2;font-size:12px;line-height:1.8; }
    .st-live-card .st-live-disabled { width:100%;background:#26333c!important;color:#9ba8b5!important;border:1px solid #34434e!important;box-shadow:none!important; }
    @media(max-width:380px){ .st-rooms-head h2{font-size:18px}.st-rooms-mark{width:44px;height:44px;flex-basis:44px} }
  `;
  document.head.append(style);

  const el = selector => panel.querySelector(selector);
  let activeRoom = null;
  let activeChannel = null;
  let currentUser = null;

  const setStatus = (selector, message, error = false) => {
    const node = el(selector);
    if (!node) return;
    node.textContent = message || "";
    node.style.color = error ? "#ff9292" : "#9ba8b5";
  };

  async function getUser() {
    const { data, error } = await client.auth.getUser();
    if (error) throw error;
    if (!data.user || data.user.is_anonymous) throw new Error("سجّل الدخول الأول علشان تستخدم غرف الدردشة.");
    currentUser = data.user;
    return currentUser;
  }

  function showTab(tab) {
    panel.querySelectorAll("[data-room-tab]").forEach(button => {
      button.classList.toggle("active", button.dataset.roomTab === tab);
    });
    panel.querySelectorAll("[data-room-view]").forEach(view => {
      view.hidden = view.dataset.roomView !== tab;
    });
    if (tab === "chat") loadRooms();
    if (tab === "live" && activeRoom) closeRoom();
  }

  panel.querySelectorAll("[data-room-tab]").forEach(button => {
    button.addEventListener("click", () => showTab(button.dataset.roomTab));
  });

  async function loadRooms() {
    const list = el("[data-room-list]");
    list.innerHTML = '<p class="st-muted">جارٍ تحميل الغرف...</p>';
    try {
      await getUser();
      const { data, error } = await client.from("chat_rooms")
        .select("id,name,description,created_by,created_at")
        .eq("is_public", true).order("created_at", { ascending: false }).limit(80);
      if (error) throw error;
      list.replaceChildren();
      if (!data?.length) {
        const empty = document.createElement("p");
        empty.className = "st-muted";
        empty.textContent = "لسه مفيش غرف. أنشئ أول غرفة وابدأ الدردشة!";
        list.append(empty);
        return;
      }
      data.forEach(room => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "st-room-card";
        const icon = document.createElement("span");
        icon.className = "st-room-icon";
        icon.textContent = "💬";
        const info = document.createElement("span");
        const name = document.createElement("strong");
        name.textContent = room.name;
        const description = document.createElement("small");
        description.textContent = room.description || "غرفة دردشة عامة";
        info.append(name, description);
        button.append(icon, info);
        button.addEventListener("click", () => openRoom(room));
        list.append(button);
      });
    } catch (error) {
      list.innerHTML = "";
      const message = document.createElement("p");
      message.className = "st-muted";
      message.textContent = error.message || "تعذر تحميل الغرف.";
      list.append(message);
    }
  }

  async function openRoom(room) {
    try {
      const user = await getUser();
      setStatus("[data-chat-status]", "جارٍ دخول الغرفة...");
      const membership = await client.from("chat_room_members")
        .select("id").eq("room_id", room.id).eq("user_id", user.id).maybeSingle();
      if (membership.error) throw membership.error;
      if (!membership.data) {
        const joined = await client.from("chat_room_members")
          .insert({ room_id: room.id, user_id: user.id });
        if (joined.error) throw joined.error;
      }
      activeRoom = room;
      el("[data-chat-title]").textContent = room.name;
      el("[data-chat-description]").textContent = room.description || "غرفة دردشة عامة";
      el("[data-room-list]").hidden = true;
      el(".st-room-list-head").hidden = true;
      el(".st-create-room").hidden = true;
      el("[data-chat-view]").hidden = false;
      await loadMessages();
      if (activeChannel) await client.removeChannel(activeChannel);
      activeChannel = client.channel("chat-room-" + room.id)
        .on("postgres_changes", {
          event: "INSERT", schema: "public", table: "chat_room_messages",
          filter: "room_id=eq." + room.id
        }, () => loadMessages())
        .subscribe();
      setStatus("[data-chat-status]", "");
      el('[data-chat-form] input[name="message"]').focus();
    } catch (error) {
      setStatus("[data-chat-status]", error.message || "تعذر دخول الغرفة.", true);
    }
  }

  async function loadMessages() {
    if (!activeRoom) return;
    const box = el("[data-chat-messages]");
    const { data, error } = await client.from("chat_room_messages")
      .select("id,user_id,content,created_at")
      .eq("room_id", activeRoom.id).order("created_at", { ascending: true }).limit(120);
    if (error) {
      setStatus("[data-chat-status]", "تعذر تحميل الرسائل: " + error.message, true);
      return;
    }
    const userIds = [...new Set((data || []).map(row => row.user_id))];
    let profiles = [];
    if (userIds.length) {
      const profileResult = await client.from("user_profiles")
        .select("user_id,username,display_name").in("user_id", userIds);
      if (!profileResult.error) profiles = profileResult.data || [];
    }
    const names = new Map(profiles.map(profile => [
      profile.user_id, profile.display_name || profile.username || "مستخدم سيناتوك"
    ]));
    box.replaceChildren();
    (data || []).forEach(row => {
      const message = document.createElement("article");
      message.className = "st-message" + (row.user_id === currentUser?.id ? " mine" : "");
      const author = document.createElement("b");
      author.textContent = names.get(row.user_id) || "مستخدم سيناتوك";
      const body = document.createElement("p");
      body.textContent = row.content;
      const time = document.createElement("time");
      time.textContent = new Date(row.created_at).toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
      message.append(author, body, time);
      box.append(message);
    });
    box.scrollTop = box.scrollHeight;
  }

  async function closeRoom() {
    activeRoom = null;
    if (activeChannel) {
      await client.removeChannel(activeChannel);
      activeChannel = null;
    }
    el("[data-chat-view]").hidden = true;
    el("[data-room-list]").hidden = false;
    el(".st-room-list-head").hidden = false;
    el(".st-create-room").hidden = false;
  }

  el("[data-chat-back]").addEventListener("click", async () => {
    await closeRoom();
    loadRooms();
  });

  el("[data-room-refresh]").addEventListener("click", loadRooms);

  el(".st-create-room").addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const submit = form.querySelector('button[type="submit"]');
    const name = form.elements.room_name.value.trim();
    const description = form.elements.room_description.value.trim();
    if (name.length < 2) return;
    submit.disabled = true;
    setStatus("[data-room-create-status]", "جارٍ إنشاء الغرفة...");
    try {
      const user = await getUser();
      const { data, error } = await client.from("chat_rooms")
        .insert({ name, description, created_by: user.id, is_public: true })
        .select("id,name,description,created_by,created_at").single();
      if (error) throw error;
      form.reset();
      setStatus("[data-room-create-status]", "تم إنشاء الغرفة بنجاح.");
      await openRoom(data);
    } catch (error) {
      setStatus("[data-room-create-status]", error.message || "تعذر إنشاء الغرفة.", true);
    } finally {
      submit.disabled = false;
    }
  });

  el("[data-chat-form]").addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const input = form.elements.message;
    const content = input.value.trim();
    if (!content || !activeRoom) return;
    const button = form.querySelector("button");
    button.disabled = true;
    try {
      const user = await getUser();
      const { error } = await client.from("chat_room_messages").insert({
        room_id: activeRoom.id, user_id: user.id, content
      });
      if (error) throw error;
      input.value = "";
      await loadMessages();
      setStatus("[data-chat-status]", "");
    } catch (error) {
      setStatus("[data-chat-status]", error.message || "تعذر إرسال الرسالة.", true);
    } finally {
      button.disabled = false;
      input.focus();
    }
  });

  client.auth.onAuthStateChange((_event, session) => {
    if (!session?.user) {
      closeRoom();
      el("[data-room-list]").innerHTML = '<p class="st-muted">سجّل الدخول لعرض غرف الدردشة.</p>';
    } else {
      loadRooms();
    }
  });

  loadRooms();
}
