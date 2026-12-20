// SinaTok private messaging — independent from public rooms/live.
(async function bootPrivateMessages() {
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  // اجعل دالة فتح الرسائل متاحة فور تحميل الملف، حتى لا تضيع ضغطة المستخدم
  // إذا ضغط زر البروفايل قبل انتهاء تهيئة Supabase.
  let openPrivateMessagesImpl = null;
  window.SinaTokOpenPrivateMessages = async function(profile = null) {
    if (typeof openPrivateMessagesImpl === "function") {
      return openPrivateMessagesImpl(profile);
    }
    alert("الرسائل ما زالت تُجهّز. انتظر لحظة ثم اضغط مرة أخرى.");
  };
  for (let i = 0; i < 80 && !window.SINATOK_SUPABASE_URL; i++) await wait(100);
  if (!window.SINATOK_SUPABASE_URL || !window.SINATOK_SUPABASE_PUBLISHABLE_KEY) return;
  let createClient;
  try {
    ({ createClient } = await import("https://esm.sh/@supabase/supabase-js@2"));
  } catch (error) {
    console.error("SinaTok private messages SDK unavailable", error);
    return;
  }
  const client = createClient(window.SINATOK_SUPABASE_URL, window.SINATOK_SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  // انتظر استعادة جلسة Supabase؛ قد يبدأ هذا الملف قبل أن ينتهي التطبيق
  // من استعادة تسجيل الدخول من التخزين المحلي.
  let session = null;
  let sessionError = null;
  for (let attempt = 0; attempt < 100 && !session?.user; attempt++) {
    const result = await client.auth.getSession();
    session = result.data?.session || null;
    sessionError = result.error || null;
    if (!session?.user) await wait(150);
  }
  if (!session?.user) {
    console.error("SinaTok private messages could not restore an authenticated session", sessionError);
    return;
  }
  const me = session.user.id;

  const style = document.createElement("style");
  style.textContent = `
    #sinatok-dm-overlay{position:fixed;inset:0;z-index:10060;display:none;direction:rtl;background:#070d14;color:#fff;font-family:Arial,Tahoma,sans-serif}
    #sinatok-dm-overlay.open{display:flex;flex-direction:column}
    #sinatok-dm-overlay #sinatok-dm-head{height:58px;min-height:58px;flex:0 0 58px;display:flex!important;visibility:visible!important;align-items:center;gap:10px;padding:8px 12px;background:#101d29;border-bottom:1px solid #20e5df55}
    #sinatok-dm-head strong{font-size:18px;color:#20e5df;flex:1}
    #sinatok-dm-close{display:inline-flex!important;align-items:center;justify-content:center;min-width:76px;height:38px;padding:0 12px;border:0;border-radius:10px;background:#243845;color:#fff;font-size:14px;font-weight:800}
    #sinatok-dm-main{display:flex;flex:1;min-height:0;overflow:hidden}
    #sinatok-dm-list{width:100%;overflow:auto;padding:10px}
    #sinatok-dm-thread{display:none;flex:1;min-width:0;flex-direction:column}
    #sinatok-dm-thread.active{display:flex}
    #sinatok-dm-list.hidden{display:none}
    .sinatok-dm-person{display:flex;align-items:center;gap:10px;width:100%;padding:12px 9px;margin-bottom:7px;border:1px solid #ffffff12;border-radius:12px;background:#13222e;color:#fff;text-align:right}
    .sinatok-dm-person img{width:42px;height:42px;border-radius:50%;object-fit:cover;background:#253744}
    .sinatok-dm-person span{display:flex;flex-direction:column;gap:4px;min-width:0}
    .sinatok-dm-person small{color:#9db1bf}
    #sinatok-dm-threadhead{display:flex;align-items:center;gap:10px;padding:9px 12px;background:#101d29}
    #sinatok-dm-back{border:0;background:#263b48;color:#fff;border-radius:9px;padding:8px 12px}
    #sinatok-dm-threadname{font-weight:800;color:#20e5df}
    #sinatok-dm-messages{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px}
    .sinatok-dm-bubble{max-width:84%;padding:10px 12px;border-radius:14px;background:#1b3441;align-self:flex-start;overflow-wrap:anywhere;line-height:1.6}
    .sinatok-dm-bubble.mine{align-self:flex-end;background:#075e62}
    .sinatok-dm-bubble small{display:block;color:#c3d4da;font-size:10px;margin-top:4px}
    #sinatok-dm-form{display:flex;gap:7px;padding:9px 10px calc(10px + env(safe-area-inset-bottom));background:#101d29}
    #sinatok-dm-input{flex:1;min-width:0;border:1px solid #20e5df55;border-radius:12px;background:#07131d;color:#fff;padding:12px;font-size:16px}
    #sinatok-dm-send{border:0;border-radius:12px;padding:0 17px;background:#20e5df;color:#061519;font-weight:900}
    #sinatok-dm-status{padding:6px 12px;color:#b9cbd2;font-size:12px;min-height:28px}
    #sinatok-dm-rules{padding:10px;border:1px solid #20e5df33;border-radius:12px;background:#0e1a24;color:#c2d0d7;font-size:12px;line-height:1.8;margin-bottom:10px}
    @media(min-width:600px){#sinatok-dm-overlay{inset:3vh max(calc((100vw - 520px)/2),0px);border:1px solid #20e5df55;border-radius:18px;overflow:hidden}}
  `;
  document.head.append(style);

  const overlay = document.createElement("section");
  overlay.id = "sinatok-dm-overlay";
  overlay.setAttribute("aria-label", "الرسائل الخاصة");
  overlay.innerHTML = `
    <header id="sinatok-dm-head"><strong>✉ رسائل سيناتوك</strong><button id="sinatok-dm-close" type="button" aria-label="رجوع للتطبيق">رجوع للتطبيق</button></header>
    <div id="sinatok-dm-status" role="status">الرسائل الخاصة</div>
    <div id="sinatok-dm-main">
      <div id="sinatok-dm-list">
        <div id="sinatok-dm-rules">المتابعة المتبادلة: رسائل مجانية بلا حدود. بدون متابعة متبادلة: 3 رسائل مجانية يوميًا، ثم 5 كوينز لكل 3 رسائل إضافية.</div>
        <h3>محادثاتك</h3><div id="sinatok-dm-conversations"></div>
        <h3>ابدأ محادثة</h3><div id="sinatok-dm-users">جارٍ تحميل المستخدمين...</div>
      </div>
      <div id="sinatok-dm-thread">
        <div id="sinatok-dm-threadhead"><button id="sinatok-dm-back" type="button">رجوع</button><span id="sinatok-dm-threadname"></span></div>
        <div id="sinatok-dm-messages"></div>
        <form id="sinatok-dm-form"><input id="sinatok-dm-input" maxlength="2000" autocomplete="off" placeholder="اكتب رسالتك..." aria-label="نص الرسالة"><button id="sinatok-dm-send" type="submit">إرسال</button></form>
      </div>
    </div>`;
  document.body.append(overlay);
  const $ = selector => overlay.querySelector(selector);
  let recipient = null;
  let recipientName = "";
  let pendingRequestId = null;
  const status = message => { $("#sinatok-dm-status").textContent = message || ""; };
  const safeText = value => String(value ?? "");

  function personButton(profile, click) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "sinatok-dm-person";
    const avatar = document.createElement("img");
    avatar.alt = "";
    avatar.src = profile.avatar_url || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Ccircle cx='20' cy='20' r='20' fill='%23313f49'/%3E%3Ccircle cx='20' cy='15' r='7' fill='%23aab8c2'/%3E%3Cpath d='M7 37c1-8 6-12 13-12s12 4 13 12' fill='%23aab8c2'/%3E%3C/svg%3E";
    const labels = document.createElement("span");
    const name = document.createElement("b");
    name.textContent = profile.display_name || profile.username || "مستخدم سيناتوك";
    const handle = document.createElement("small");
    handle.textContent = profile.username ? "@" + profile.username : "اضغط لفتح المحادثة";
    labels.append(name, handle);
    button.append(avatar, labels);
    button.addEventListener("click", click);
    return button;
  }

  async function openThread(profile, conversationId = null) {
    recipient = profile.user_id;
    recipientName = profile.display_name || profile.username || "مستخدم سيناتوك";
    $("#sinatok-dm-threadname").textContent = recipientName;
    $("#sinatok-dm-list").classList.add("hidden");
    $("#sinatok-dm-thread").classList.add("active");
    status("جارٍ تحميل المحادثة...");
    await loadMessages(conversationId);
    $("#sinatok-dm-input").focus();
  }

  async function loadMessages(conversationId = null) {
    const list = $("#sinatok-dm-messages");
    list.replaceChildren();
    try {
      let id = conversationId;
      if (!id) {
        const low = me < recipient ? me : recipient;
        const high = me < recipient ? recipient : me;
        const { data, error } = await client.from("private_conversations").select("id").eq("user_low", low).eq("user_high", high).maybeSingle();
        if (error) throw error;
        id = data?.id;
      }
      if (!id) { status("ابدأ بإرسال أول رسالة."); return; }
      const { data, error } = await client.from("private_messages").select("id,sender_id,content,created_at").eq("conversation_id", id).order("created_at", { ascending: true }).limit(150);
      if (error) throw error;
      (data || []).forEach(message => {
        const bubble = document.createElement("div");
        bubble.className = "sinatok-dm-bubble" + (message.sender_id === me ? " mine" : "");
        const body = document.createElement("div");
        body.textContent = message.content;
        const time = document.createElement("small");
        time.textContent = new Date(message.created_at).toLocaleString("ar-EG", { hour:"2-digit", minute:"2-digit", day:"numeric", month:"short" });
        bubble.append(body, time);
        list.append(bubble);
      });
      list.scrollTop = list.scrollHeight;
      status("المحادثة مع " + recipientName);
    } catch (error) { status("تعذر تحميل الرسائل: " + error.message); }
  }

  async function loadInbox() {
    const conversationsBox = $("#sinatok-dm-conversations");
    const usersBox = $("#sinatok-dm-users");
    conversationsBox.replaceChildren();
    usersBox.textContent = "جارٍ تحميل المستخدمين...";
    try {
      const [{ data: conversations, error: convError }, { data: profiles, error: profilesError }] = await Promise.all([
        client.from("private_conversations").select("id,user_low,user_high,updated_at").order("updated_at", { ascending:false }).limit(100),
        client.from("user_profiles").select("user_id,username,display_name,avatar_url").neq("user_id", me).order("created_at", { ascending:false }).limit(100)
      ]);
      if (convError) throw convError;
      if (profilesError) throw profilesError;
      const profileMap = new Map((profiles || []).map(profile => [profile.user_id, profile]));
      (conversations || []).forEach(conversation => {
        const otherId = conversation.user_low === me ? conversation.user_high : conversation.user_low;
        const profile = profileMap.get(otherId);
        if (profile) conversationsBox.append(personButton(profile, () => openThread(profile, conversation.id)));
      });
      if (!conversations?.length) conversationsBox.textContent = "لا توجد محادثات سابقة.";
      usersBox.replaceChildren();
      (profiles || []).forEach(profile => usersBox.append(personButton(profile, () => openThread(profile))));
      if (!profiles?.length) usersBox.textContent = "لا يوجد مستخدمون آخرون حاليًا.";
    } catch (error) {
      usersBox.textContent = "تعذر تحميل قائمة المستخدمين: " + error.message;
    }
  }

  let returnToAccountAfterMessages = false;
  let accountScreenPreviousDisplay = "";
  let appBackButtonPreviousDisplay = "";
  openPrivateMessagesImpl = async function(profile = null) {
    const accountScreen = document.getElementById("sinatok-screen-account");
    const appBackButton = document.getElementById("sinatok-back-button");
    const publicProfile = document.getElementById("sinatok-public-profile");
    // أغلق طبقة البروفايل العام فور الضغط على «مراسلة».
    if (publicProfile) publicProfile.remove();
    returnToAccountAfterMessages = !!accountScreen && getComputedStyle(accountScreen).display !== "none";
    if (returnToAccountAfterMessages) accountScreenPreviousDisplay = accountScreen.style.display;
    // انتقل من شاشة البروفايل إلى الشاشة الرئيسية أولاً، ثم اعرض صفحة الرسائل.
    if (typeof window.__sinatokShowScreen === "function") window.__sinatokShowScreen("home");
    if (accountScreen) accountScreen.style.display = "none";
    if (appBackButton) {
      appBackButtonPreviousDisplay = appBackButton.style.display;
      appBackButton.style.display = "none";
    }
    overlay.classList.add("open");
    await loadInbox();
    if (profile?.user_id && profile.user_id !== me) await openThread(profile);
  };

  function attachAccountMessagesButton() {
    const summary = document.querySelector("#profile-summary");
    if (!summary || summary.querySelector("[data-sinatok-account-messages]")) return;
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.sinatokAccountMessages = "true";
    button.textContent = "✉ الرسائل الخاصة";
    button.style.cssText = "display:block;width:100%;min-height:48px;margin:10px 0 4px;padding:12px;border:1px solid #20e5df;border-radius:12px;background:#102b36;color:#20e5df;font-size:16px;font-weight:900;";
    button.addEventListener("click", () => window.SinaTokOpenPrivateMessages());
    summary.append(button);
  }
  const accountObserver = new MutationObserver(attachAccountMessagesButton);
  accountObserver.observe(document.body, { childList:true, subtree:true });
  attachAccountMessagesButton();
  $("#sinatok-dm-close").addEventListener("click", () => {
    overlay.classList.remove("open");
    const accountScreen = document.getElementById("sinatok-screen-account");
    const appBackButton = document.getElementById("sinatok-back-button");
    if (returnToAccountAfterMessages && accountScreen) {
      if (typeof window.__sinatokShowScreen === "function") window.__sinatokShowScreen("account");
      accountScreen.style.display = accountScreenPreviousDisplay || "block";
    }
    if (appBackButton) appBackButton.style.display = appBackButtonPreviousDisplay || "none";
    returnToAccountAfterMessages = false;
  });
  $("#sinatok-dm-back").addEventListener("click", async () => {
    $("#sinatok-dm-thread").classList.remove("active");
    $("#sinatok-dm-list").classList.remove("hidden");
    recipient = null;
    await loadInbox();
  });
  $("#sinatok-dm-form").addEventListener("submit", async event => {
    event.preventDefault();
    const input = $("#sinatok-dm-input");
    const content = input.value.trim();
    if (!recipient || !content) return;
    const send = $("#sinatok-dm-send");
    send.disabled = true;
    status("جارٍ إرسال الرسالة...");
    if (!pendingRequestId) pendingRequestId = crypto.randomUUID();
    try {
      const { data, error } = await client.rpc("send_private_message", {
        p_recipient_id: recipient, p_content: content, p_request_id: pendingRequestId
      });
      if (error) throw error;
      if (!data?.success) throw new Error("لم يؤكد الخادم إرسال الرسالة.");
      pendingRequestId = null;
      input.value = "";
      if (data.paid_bundle_cost) status("تم خصم 5 كوينز وإضافة باقة 3 رسائل.");
      else if (data.mutual_follow) status("تم الإرسال مجانًا بسبب المتابعة المتبادلة.");
      else status("تم الإرسال. المتبقي من المجاني اليوم: " + Number(data.free_messages_remaining || 0) + ".");
      await loadMessages(data.conversation_id);
    } catch (error) {
      status("تعذر الإرسال: " + error.message + " — يمكنك إعادة المحاولة.");
    } finally { send.disabled = false; }
  });
})();
