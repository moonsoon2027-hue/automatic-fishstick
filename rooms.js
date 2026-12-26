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
        <p>ابدأ بثك أو انضم لمشاهدة البثوث المباشرة.</p>
        <form class="st-live-start" data-live-start-form>
          <input name="title" maxlength="120" placeholder="عنوان البث (اختياري)">
          <button type="submit" data-live-start>🔴 ابدأ البث المباشر</button>
        </form>
        <p class="st-room-status" role="status" data-live-status></p>
        <section class="st-live-active" data-live-active hidden>
          <div class="st-live-topbar"><strong>🔴 SinaTok LIVE</strong><div class="st-live-quick-actions"><button type="button" class="st-live-share" data-live-share aria-label="مشاركة البث">↗</button><button type="button" class="st-live-tools-toggle" data-live-tools-toggle aria-expanded="false">⋯</button><button type="button" class="st-live-end st-live-end-top" data-live-end hidden>إنهاء البث</button></div></div>
          <div class="st-live-stage st-live-dual-stage" data-live-stage><div class="st-live-main-slot" data-live-host-stage><span class="st-live-slot-label">المضيف</span></div><div class="st-live-main-slot st-live-featured-slot" data-live-featured-guest><span class="st-live-slot-label">الضيف الرئيسي</span></div></div>
          <div class="st-guest-grid" data-live-guest-grid aria-label="مقاعد الضيوف الستة"></div>
          <section class="st-live-comments" data-live-comments-panel aria-label="تعليقات البث المباشر" hidden>
            <div class="st-live-comments-head"><strong>💬 رسائل البث</strong></div>
            <div class="st-live-comments-list" data-live-comments aria-live="polite"><p class="st-live-comments-empty">ابدأ أول رسالة في البث.</p></div>
            <form class="st-live-comment-form st-live-comment-form-inline" data-live-comment-form hidden><input name="comment" maxlength="240" autocomplete="off" placeholder="اكتب رسالتك في اللايف..." aria-label="اكتب رسالتك في اللايف" required><button type="submit">إرسال</button></form>
          </section>
          <div class="st-live-bottom-actions" aria-label="أدوات البث"><div class="st-live-self-controls st-live-self-controls-bottom" data-live-self-controls hidden><button type="button" data-self-camera aria-label="تشغيل الكاميرا" title="تشغيل الكاميرا">📷</button><button type="button" data-self-mic aria-label="فتح الميكروفون" title="فتح الميكروفون">🎙️</button></div><button type="button" class="st-live-request-toggle" data-live-requests-toggle hidden aria-label="طلبات الضيوف" title="طلبات الضيوف">👥 <span data-live-request-count>0</span></button><button type="button" class="st-live-admin-toggle" data-live-admin-toggle hidden aria-label="إدارة الضيوف" title="إدارة الضيوف">🛡️</button><button type="button" class="st-live-gift-toggle" data-live-gift-toggle aria-label="الهدايا" title="الهدايا">🎁</button><button type="button" class="st-live-message-toggle" data-live-message-toggle aria-label="الرسائل" title="الرسائل">💬</button>
          </div>
          <div class="st-live-tools" data-live-tools hidden>
            <section class="st-live-admin-panel" data-live-admin-panel hidden><h4>🛡️ إدارة الضيوف</h4><select data-live-admin-target aria-label="اختار الضيف"><option value="">اختار ضيفًا للإدارة</option></select><div class="st-live-admin-actions" data-live-admin-actions></div></section>

            <section class="st-live-moderator-panel" data-live-moderator-panel hidden><h4>إدارة المشرفين</h4><div data-live-moderator-list></div></section>
            <button type="button" class="st-live-seat-action" data-live-request-seat hidden>＋ اطلب الانضمام كضيف</button>
            <button type="button" class="st-live-seat-action" data-live-check-seat hidden>تحديث حالة المقعد</button>
            <button type="button" class="st-live-seat-action" data-live-refresh-requests hidden>تحديث الطلبات ↻</button>
            <div class="st-live-requests" data-live-requests hidden></div>
            <p class="st-live-role" data-live-role></p>
            
            <button type="button" class="st-live-leave" data-live-leave>مغادرة البث</button>
          </div>
        </section>
        <div class="st-live-list-head">
          <h3>البثوث المباشرة الآن</h3>
          <button type="button" class="st-refresh" data-live-refresh>تحديث ↻</button>
        </div>
        <div class="st-live-list" data-live-list><p class="st-muted">جارٍ تحميل البثوث...</p></div>
      </div>
    </div>
  `;
  app.insertBefore(panel, nav);
  // Mount the live action dock under body to escape Android WebView overflow clipping.
  const liveActionDock = panel.querySelector(".st-live-bottom-actions");
  if (liveActionDock) document.body.append(liveActionDock);
  document.getElementById("sinatok-rooms-loading")?.remove();

  const style = document.createElement("style");
  style.id = "sinatok-rooms-style";
  style.textContent = `
    body.st-sinatok-live-fullscreen .nav,
    body.st-sinatok-live-fullscreen nav.nav,
    body.st-sinatok-live-fullscreen .app > .nav {
      display:none!important;visibility:hidden!important;opacity:0!important;
      pointer-events:none!important;height:0!important;min-height:0!important;
      max-height:0!important;overflow:hidden!important;
    }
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
    .st-live-card { text-align:center;padding:18px 12px; }
    .st-live-start { display:flex;gap:8px;align-items:center;margin:14px 0; }
    .st-live-start input { flex:1;min-width:0;margin:0; }
    .st-live-start button,.st-live-end,.st-live-leave { min-height:42px;padding:10px 14px;border:0;border-radius:10px;background:#20d9d2;color:#061416;font-weight:800; }
    .st-live-end { background:#b9273d;color:#fff;margin:8px; }
    .st-live-leave { background:#344653;color:#fff;margin:8px; }
    .st-live-list-head { display:flex;align-items:center;justify-content:space-between;margin-top:20px;text-align:right; }
    .st-live-list { display:grid;gap:8px;margin-top:10px;text-align:right; }
    .st-live-room { display:flex;align-items:center;gap:10px;width:100%;padding:12px;border:1px solid rgba(32,229,223,.2);border-radius:12px;background:#14212d;color:#fff;text-align:right; }
    .st-live-room img { width:42px;height:42px;border-radius:50%;object-fit:cover;background:#263641; }
    .st-live-room span { min-width:0;flex:1; }
    .st-live-room small { display:block;color:#aebdc7;margin-top:3px; }
    .st-live-active { margin-top:16px;padding:10px;border:1px solid rgba(32,229,223,.25);border-radius:14px;background:#08131b; }
    .st-live-comments{margin:10px 0;padding:10px;border:1px solid rgba(32,229,223,.24);border-radius:13px;background:#0d1923;text-align:right}
    .st-live-comments[hidden]{display:none!important}
    .st-live-comments-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;color:#20e5df;font-size:13px}
    .st-live-comments-head span{padding:3px 7px;border-radius:20px;background:#173b35;color:#8fffc0;font-size:10px}
    .st-live-comments-list{height:170px;min-height:120px;overflow:auto;display:flex;flex-direction:column;gap:7px;padding:5px 2px}
    .st-live-comment{max-width:94%;padding:7px 9px;border-radius:10px;background:#192b37;color:#fff;overflow-wrap:anywhere}
    .st-live-comment.mine{align-self:flex-end;background:#075e62}
    .st-live-comment b{display:block;margin-bottom:3px;color:#20e5df;font-size:10px}
    .st-live-comment p{margin:0;font-size:12px;line-height:1.55;white-space:pre-wrap}
    .st-live-comment time{display:block;margin-top:3px;color:#aab9c3;font-size:9px}
    .st-live-comments-empty{margin:4px;color:#91a2ad;font-size:11px}
    .st-live-comment-form{display:flex;gap:7px;margin-top:8px}
    .st-live-comment-form input{flex:1;min-width:0;height:40px;padding:8px 10px;border:1px solid rgba(32,229,223,.25);border-radius:9px;background:#07131d;color:#fff;font-size:13px}
    .st-live-comment-form button{min-width:64px;padding:7px 10px;border:0;border-radius:9px;background:#20e5df;color:#061416;font-weight:900}
    .st-live-comment-form button:disabled{opacity:.55}
    .st-live-stage { display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;min-height:0; }
    .st-live-stage>video { grid-column:1/-1;width:100%;height:min(56vw,240px)!important;min-height:150px;aspect-ratio:16/9;object-fit:cover!important;background:#05090d;border-radius:10px; }
    .st-live-tile { position:relative;min-height:105px;height:105px;overflow:hidden;border-radius:10px;background:#172532; }
    .st-live-tile[data-local-track="true"] { grid-column:1/-1;order:-1;height:145px;min-height:145px; }
    .st-live-tile video { width:100%;height:100%;min-height:0;object-fit:cover; }
    .st-live-tile audio { display:none; }
    .st-live-tile small { position:absolute;right:6px;bottom:6px;padding:3px 7px;border-radius:6px;background:rgba(0,0,0,.65);color:#fff; }
    .st-live-tile .st-live-gift-score { right:auto;left:6px;top:6px;bottom:auto;background:rgba(9,25,18,.82);border:1px solid rgba(76,230,151,.45);color:#8fffc0;font-size:10px;font-weight:900;direction:ltr; }
    .st-live-gift-panel { margin:10px 0;padding:12px;border:1px solid rgba(76,230,151,.3);border-radius:14px;background:linear-gradient(145deg,#10251b,#0a1711);text-align:right; }
    .st-live-gift-effect { position:absolute;z-index:50;inset:0;display:grid;place-items:center;overflow:hidden;pointer-events:none;background:radial-gradient(circle,rgba(10,10,20,.12),transparent 70%);animation:stGiftFlash 2.8s ease-out forwards; }
    .st-live-gift-effect .st-gift-main { position:relative;z-index:2;font-size:clamp(72px,22vw,150px);filter:drop-shadow(0 8px 20px rgba(255,220,90,.6));animation:stGiftPop 2.6s cubic-bezier(.16,.8,.25,1) forwards; }
    .st-live-gift-effect .st-gift-caption { position:absolute;z-index:3;top:12%;left:8%;right:8%;text-align:center;color:#fff;font-size:15px;font-weight:900;text-shadow:0 2px 8px #000;animation:stGiftCaption 2.8s ease-out forwards; }
    .st-live-gift-effect .st-gift-particle { position:absolute;left:var(--x);top:var(--y);font-size:clamp(22px,7vw,42px);animation:stGiftParticle var(--duration) ease-out forwards;animation-delay:var(--delay); }
    .st-live-gift-effect.st-gift-fireworks { background:radial-gradient(circle,rgba(255,180,30,.24),rgba(30,10,60,.18),transparent 75%); }
    .st-live-gift-effect.st-gift-royal .st-gift-main { filter:drop-shadow(0 0 28px gold); }
    @keyframes stGiftPop { 0%{transform:scale(.05) rotate(-25deg);opacity:0} 18%{transform:scale(1.25) rotate(8deg);opacity:1} 35%{transform:scale(1) rotate(0)} 78%{transform:scale(1.05) translateY(-8px);opacity:1} 100%{transform:scale(.7) translateY(-70px);opacity:0} }
    @keyframes stGiftParticle { 0%{transform:translate(0,25px) scale(.2) rotate(0);opacity:0} 20%{opacity:1} 100%{transform:translate(var(--dx),-180px) scale(1.2) rotate(220deg);opacity:0} }
    @keyframes stGiftCaption { 0%,12%{opacity:0;transform:translateY(12px)} 25%,75%{opacity:1;transform:translateY(0)} 100%{opacity:0;transform:translateY(-10px)} }
    @keyframes stGiftFlash { 0%,100%{opacity:0} 12%,70%{opacity:1} }
    .st-live-gift-panel h4 { margin:0 0 7px;color:#8fffc0;font-size:14px; }
    .st-test-coin-control[hidden]{display:none!important}.st-test-coin-control {display:flex;align-items:center;justify-content:space-between;gap:8px;margin:7px 0;padding:8px;border:1px dashed rgba(255,210,90,.45);border-radius:9px;background:rgba(110,75,10,.12);color:#ffe19a;font-size:11px}.st-test-coin-control button{padding:7px 10px;border:0;border-radius:8px;background:#f4c95d;color:#241800;font-weight:900}
    .st-live-gift-target { margin:0 0 9px;color:#d7f5e2;font-size:12px; }
    .st-live-gift-catalog { display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px; }
    .st-live-gift-card { min-width:0;min-height:66px;padding:7px 3px;border:1px solid rgba(76,230,151,.22);border-radius:10px;background:#0a1711;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:11px; }
    .st-live-gift-card strong { font-size:23px;line-height:1.2; }
    .st-live-gift-card small { color:#a9cbb8;font-size:9px; }
    .st-live-gift-card.selected { border:2px solid #20c978;background:#173b28; }
    .st-live-gift-form { display:grid;grid-template-columns:75px 1fr;gap:7px;margin-top:9px; }
    .st-live-gift-form input { min-width:0;width:100%;height:40px;padding:6px;border:1px solid rgba(76,230,151,.25);border-radius:8px;background:#08130e;color:#fff;font-size:12px; }
    .st-live-gift-form button { grid-column:1/-1;height:42px;padding:7px 10px;border:0;border-radius:9px;background:#20c978;color:#06160d;font-size:13px;font-weight:900; }
    .st-live-gift-form button:disabled { opacity:.55; }
    .st-live-gift-message { min-height:16px;margin:6px 0 0;color:#a9cbb8;font-size:11px; }
    .st-guest-seat[data-gift-recipient] { cursor:pointer; }
    .st-guest-seat.gift-target-selected { outline:2px solid #20c978;outline-offset:1px;background:#173b28; }
    .st-live-tile[data-participant-id] { cursor:pointer; }
    .st-live-tile.gift-target-selected { outline:2px solid #20c978;outline-offset:-2px; }
    .st-guest-grid { display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:8px 0; }
    .st-guest-seat { min-height:112px;padding:5px 3px;border:1px dashed rgba(32,229,223,.4);border-radius:11px;background:linear-gradient(145deg,#142633,#0b141d);color:#9ba8b5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;font-size:11px; }
    /* Guest camera stays fully inside its assigned seat; labels remain visible above the video. */
    .st-guest-seat{position:relative;overflow:hidden;isolation:isolate}
    .st-guest-seat:has(.st-seat-controls){min-height:116px;padding-top:31px;box-sizing:border-box}
    .st-guest-seat video{position:absolute!important;inset:31px 0 0!important;width:100%!important;height:calc(100% - 31px)!important;min-height:0!important;object-fit:contain!important;border-radius:8px;background:#05090d;z-index:1}
    .st-guest-seat:has(video):after{content:"";position:absolute;inset:65% 0 0;z-index:2;pointer-events:none;background:linear-gradient(transparent,rgba(0,0,0,.78))}
    .st-guest-seat b{position:absolute;right:5px;bottom:5px;z-index:3;min-width:18px;padding:2px 5px;border-radius:6px;background:rgba(0,0,0,.72);font-size:12px}
    .st-guest-seat>span:not(.st-seat-status){position:absolute;left:5px;right:28px;bottom:5px;z-index:3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left;color:#fff;font-size:10px;text-shadow:0 1px 3px #000}
    .st-guest-seat .st-seat-avatar{position:relative;z-index:2}
    .st-guest-seat .st-seat-controls{position:absolute;left:3px;right:3px;top:3px;z-index:4;display:flex;flex-wrap:nowrap;justify-content:center;gap:3px;margin:0;padding:2px;border-radius:7px;background:rgba(4,12,19,.94)}
    .st-guest-seat .st-seat-controls .st-live-track-control{min-height:24px;padding:3px 5px;font-size:9px;line-height:1.1;white-space:nowrap}

    .st-guest-seat b { color:#20e5df;font-size:17px; }
    .st-guest-seat .st-seat-avatar { width:34px;height:34px;border-radius:50%;object-fit:cover;background:#263641;border:1px solid rgba(32,229,223,.45); }
    .st-seat-request { width:30px;height:30px;border:1px solid #20e5df;border-radius:50%;background:linear-gradient(135deg,#20e5df,#0c9e9d);color:#061416;font-size:23px;font-weight:900;line-height:1;display:grid;place-items:center;box-shadow:0 0 12px rgba(32,229,223,.25); }
    .st-seat-request:disabled { opacity:.5; }
    .st-live-admin-panel[hidden] { display:none!important; }
    .st-live-admin-panel { margin:10px 0;padding:12px;border:1px solid rgba(32,229,223,.3);border-radius:14px;background:#101d28; }
    .st-live-admin-panel h4 { margin:0 0 10px;color:#20e5df;font-size:14px; }
    .st-live-admin-panel select { width:100%;min-height:42px;margin-bottom:9px;padding:8px;border-radius:9px;background:#09131c;color:#fff;border:1px solid rgba(32,229,223,.35); }
    .st-live-admin-actions { display:flex;flex-wrap:wrap;gap:7px; }
    .st-live-admin-actions button { flex:1 1 42%;min-height:38px;padding:8px;border:0;border-radius:9px;background:#183747;color:#fff;font-weight:800; }
    .st-live-admin-actions button[data-admin-danger] { background:#812d3b; }
    .st-live-self-controls[hidden] { display:none!important; }
    .st-live-self-controls { display:flex;flex-wrap:wrap;align-items:center;gap:7px;margin:10px 0;padding:10px;border:1px solid rgba(32,229,223,.25);border-radius:10px;background:#10212b;color:#20e5df;font-size:12px; }
    .st-live-self-controls strong { width:100%; }
    .st-live-self-controls button,.st-live-track-control { min-height:32px;padding:6px 9px;border:1px solid rgba(32,229,223,.28);border-radius:8px;background:#17313b;color:#20e5df;font-size:11px;font-weight:800; }
    .st-guest-seat .st-seat-status { color:#c5d0d7;font-size:10px;line-height:1.5;text-align:center; }
    .st-guest-seat .st-seat-controls { display:flex;flex-wrap:wrap;justify-content:center;gap:4px;margin-top:3px; }
    .st-live-seat-action { width:100%;min-height:40px;margin:5px 0;padding:9px;border:1px solid rgba(32,229,223,.3);border-radius:10px;background:#17313b;color:#20e5df;font-weight:800; }
    .st-live-requests { display:grid;gap:7px;margin:8px 0; }
    .st-live-request { display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px;border:1px solid rgba(32,229,223,.2);border-radius:9px;background:#14212d;color:#fff;font-size:12px; }
    .st-live-request button { padding:7px 10px;border:0;border-radius:8px;background:#20e5df;color:#061416;font-weight:800; }
    .st-live-role { color:#9ba8b5;font-size:12px; }
    .st-live-orb { width:72px;height:72px;margin:0 auto 14px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(145deg,#20e5df,#087e91);color:#061416;font-size:28px;box-shadow:0 0 28px rgba(32,229,223,.18); }
    .st-live-card h3 { color:#fff;font-size:18px; }
    .st-live-card p { color:#b4c1ca;font-size:13px;line-height:1.8; }
    .st-live-note { padding:12px;margin:14px 0;border:1px solid rgba(232,189,101,.25);border-radius:12px;background:rgba(232,189,101,.07);color:#e8d3a2;font-size:12px;line-height:1.8; }
    .st-live-card .st-live-disabled { width:100%;background:#26333c!important;color:#9ba8b5!important;border:1px solid #34434e!important;box-shadow:none!important; }
    @media(max-width:380px){ .st-rooms-head h2{font-size:18px}.st-rooms-mark{width:44px;height:44px;flex-basis:44px} }
    /* One complete live screen: pre-live lobby and active broadcast share the same viewport */
    #sinatok-screen-rooms.st-live-screen-mode{position:fixed;inset:0;z-index:25;min-height:0;height:100dvh;overflow:hidden;padding:0!important;background:#07111a!important}
    #sinatok-rooms-panel.st-live-screen-mode{height:100%;min-height:0;display:flex;flex-direction:column;margin:0;padding:0;overflow:hidden;direction:rtl}
    #sinatok-rooms-panel.st-live-screen-mode>.st-rooms-head,
    #sinatok-rooms-panel.st-live-screen-mode>.st-rooms-tabs{display:none!important}
    #sinatok-rooms-panel.st-live-screen-mode>[data-room-view="live"]:not([hidden]){display:block!important;flex:1 1 auto;min-height:0;height:100%;overflow:hidden}
    #sinatok-rooms-panel.st-live-screen-mode .st-live-card{height:100%;min-height:0;box-sizing:border-box;margin:0;padding:14px 12px calc(14px + env(safe-area-inset-bottom));border:0;border-radius:0;display:flex;flex-direction:column;gap:9px;overflow-y:auto;overscroll-behavior:contain;background:radial-gradient(circle at 50% 0%,#163342,#07111a 58%)}
    #sinatok-rooms-panel.st-live-screen-mode .st-live-orb{width:58px;height:58px;flex:0 0 58px;margin:2px auto 4px}
    #sinatok-rooms-panel.st-live-screen-mode .st-live-card>h3{text-align:center;margin:0;color:#fff}
    #sinatok-rooms-panel.st-live-screen-mode .st-live-card>p{text-align:center;margin:0}
    #sinatok-rooms-panel.st-live-screen-mode .st-live-start{display:grid;gap:8px;margin:4px 0}
    #sinatok-rooms-panel.st-live-screen-mode .st-live-start input{width:100%;min-height:44px;box-sizing:border-box;padding:10px 12px;border:1px solid rgba(32,229,223,.3);border-radius:12px;background:#080f17;color:#fff}
    #sinatok-rooms-panel.st-live-screen-mode .st-live-start button{min-height:46px;border:0;border-radius:12px;background:linear-gradient(135deg,#20e5df,#0c9e9d);color:#061416;font-weight:900}
    #sinatok-rooms-panel.st-live-screen-mode .st-live-list-head{display:flex;align-items:center;justify-content:space-between;margin:8px 0 0}
    #sinatok-rooms-panel.st-live-screen-mode .st-live-list{display:grid;gap:8px;padding-bottom:12px}
    #sinatok-rooms-panel.st-live-screen-mode .st-live-active[data-live-active]:not([hidden]){position:relative;inset:auto;z-index:auto;width:100%;height:auto;min-height:100%;max-height:none;box-sizing:border-box;margin:0;padding:8px 0 calc(10px + env(safe-area-inset-bottom));border:0;border-radius:0;display:flex;flex-direction:column;overflow:visible;background:transparent}
    #sinatok-rooms-panel.st-live-screen-mode .st-live-stage{flex-basis:34dvh}
    @media(max-height:650px){#sinatok-rooms-panel.st-live-screen-mode .st-live-stage{flex-basis:29dvh}}
    /* Full-screen, single-view live room */
    .st-live-active[data-live-active]:not([hidden]){position:fixed;inset:0;z-index:99990;width:100vw;height:100dvh;max-height:100dvh;box-sizing:border-box;margin:0;padding:8px 10px calc(8px + env(safe-area-inset-bottom));border:0;border-radius:0;background:radial-gradient(circle at 50% 0%,#163342,#07111a 58%);display:flex;flex-direction:column;gap:7px;overflow:hidden;text-align:right}
    .st-live-topbar{flex:0 0 40px;display:flex;align-items:center;gap:8px;justify-content:space-between}
    .st-live-topbar strong{color:#fff;font-size:14px}
    .st-live-topbar button{min-height:34px;padding:5px 11px;border:1px solid rgba(32,229,223,.35);border-radius:10px;background:#142b37;color:#fff;font-weight:900}
    .st-live-request-toggle{position:relative}
    .st-live-request-toggle span{display:inline-grid;place-items:center;min-width:19px;height:19px;margin-right:3px;border-radius:20px;background:#e23c54;color:#fff;font-size:11px}
    .st-live-stage{flex:0 0 34dvh;min-height:150px;max-height:38dvh;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin:0;overflow:hidden}
    .st-live-tile{height:100%;min-height:0;border-radius:12px}
    .st-live-tile[data-local-track="true"]{grid-column:1/-1;height:100%;min-height:0}
    .st-guest-grid{flex:1 1 auto;min-height:112px;max-height:25dvh;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));gap:5px;margin:0;overflow:hidden}
    .st-guest-seat{min-height:0;height:100%;padding:3px 2px;gap:2px;font-size:10px}
    .st-guest-seat .st-seat-avatar{width:27px;height:27px}
    .st-guest-seat b{font-size:13px}
    .st-live-self-controls{flex:0 0 auto;margin:0;padding:6px;gap:5px}
    .st-live-self-controls strong{display:none}
    .st-live-self-controls button{min-height:30px;padding:5px 8px}
    .st-live-self-controls-bottom{display:flex;flex:0 0 auto;justify-content:center;align-items:center;gap:6px;width:100%;margin:2px 0 4px;padding:2px 6px;border:0;background:transparent;}
    .st-live-self-controls-bottom button{flex:0 0 auto;width:auto;min-width:0;min-height:24px;padding:3px 8px;border-radius:16px;font-size:10px;line-height:1.1;white-space:nowrap;}

    .st-live-role,.st-live-active>[data-live-request-seat],.st-live-active>[data-live-check-seat],.st-live-active>[data-live-refresh-requests],.st-live-moderator-panel{display:none!important}
    .st-live-requests{display:none}
    .st-live-requests:not(:empty){position:fixed;z-index:100002;inset:50% auto auto 50%;transform:translate(-50%,-50%);width:min(92vw,420px);max-height:65dvh;overflow:auto;padding:12px;border:1px solid rgba(32,229,223,.45);border-radius:15px;background:#0b1721;box-shadow:0 12px 50px #000}
    .st-live-requests.st-requests-open{display:grid}
    .st-live-gift-panel{position:fixed;z-index:100003;inset:50% auto auto 50%;transform:translate(-50%,-50%);width:min(92vw,430px);max-height:78dvh;overflow:auto;margin:0;padding:12px;box-shadow:0 12px 50px #000}
    .st-live-gift-panel[hidden]{display:none!important}
    .st-live-end,.st-live-leave{flex:0 0 auto;min-height:38px;margin:0;width:100%}
    .st-live-active>[data-live-end],.st-live-active>[data-live-leave]{margin-top:auto}
    .st-live-status-spacer{display:none}
    @media(max-height:650px){.st-live-stage{flex-basis:30dvh}.st-guest-grid{max-height:23dvh}.st-live-self-controls{padding:4px}}
    @media(min-width:700px){.st-live-active[data-live-active]:not([hidden]){width:min(100vw,560px);left:50%;right:auto;transform:translateX(-50%);border-inline:1px solid rgba(32,229,223,.2)}}

    /* SinaTok live room visual finish: keep all existing live actions intact */
    .st-live-topbar{padding:2px 3px 7px;border-bottom:1px solid rgba(32,229,223,.16)}
    .st-live-topbar strong{display:flex;align-items:center;gap:7px;font-size:15px;letter-spacing:.2px}
    .st-live-topbar strong:before{content:"👑 S";display:inline-grid;place-items:center;min-width:36px;height:32px;padding:0 5px;border-radius:10px;background:linear-gradient(145deg,#ffe28a,#b98118);color:#171006;font-weight:1000;text-shadow:none;box-shadow:0 0 13px rgba(255,198,61,.24)}
    .st-live-request-toggle{border-color:#20e5df!important;border-radius:22px!important;min-width:48px;box-shadow:0 0 12px rgba(32,229,223,.12)}
    .st-live-gift-toggle{border-color:#f5ce62!important;background:linear-gradient(145deg,#382b12,#171b20)!important;color:#ffe28a!important;box-shadow:0 0 12px rgba(245,206,98,.12)}
    .st-live-stage{border-radius:14px}
    .st-live-tile{border:1px solid rgba(32,229,223,.45);box-shadow:0 0 10px rgba(32,229,223,.08)}
    .st-guest-seat{border-style:solid;border-color:rgba(32,229,223,.32);background:linear-gradient(145deg,#172b39,#0b141d);color:#e7f4f7}
    .st-guest-seat:has(.st-seat-request){border-style:dashed}
    .st-live-gift-panel{border:1px solid rgba(255,211,91,.8);border-radius:18px;background:linear-gradient(145deg,#17232b,#080f15);box-shadow:0 0 0 1px rgba(255,211,91,.12),0 18px 60px #000}
    .st-live-gift-panel h4{color:#ffdf83}
    .st-live-gift-card{border-color:rgba(255,211,91,.2);background:linear-gradient(145deg,#17232b,#0b141b)}
    .st-live-gift-card.selected{border-color:#ffd65f;background:#3a2b0d;box-shadow:0 0 12px rgba(255,214,95,.2)}
    .st-live-gift-form button{background:linear-gradient(135deg,#ffe17b,#e9a928);color:#211600}
    .st-live-share{background:linear-gradient(135deg,#20e5df,#087e91);color:#061416;border:0;border-radius:9px;padding:7px 10px;font-weight:900;font-size:12px}\n    .st-live-end{background:linear-gradient(135deg,#ff4159,#b80e35);box-shadow:0 5px 18px rgba(225,25,62,.22);font-weight:900}
    .st-live-self-controls{justify-content:center;border-color:rgba(32,229,223,.2);background:rgba(14,34,44,.92)}
    .st-live-self-controls button{border-radius:20px}
    .st-live-requests:not(:empty){border-color:rgba(32,229,223,.6);box-shadow:0 16px 55px rgba(0,0,0,.8),0 0 24px rgba(32,229,223,.12)}
    @media(max-width:380px){.st-live-topbar strong{font-size:13px}.st-live-topbar button{padding-inline:8px}.st-live-gift-toggle{font-size:11px}}


    /* Compact one-screen live controls and chat drawer */
    #sinatok-rooms-panel [data-room-view="live"]:not([hidden]){overflow:hidden!important;overscroll-behavior:none!important;padding:calc(5px + env(safe-area-inset-top)) 7px calc(5px + env(safe-area-inset-bottom))!important}
    #sinatok-rooms-panel [data-room-view="live"] .st-live-card{height:100%;min-height:0!important;max-height:100%;padding:6px!important;gap:5px!important;overflow:hidden!important}
    #sinatok-rooms-panel .st-live-active[data-live-active]:not([hidden]){min-height:0!important;max-height:100%!important;overflow:hidden!important;gap:5px!important;padding:3px 1px!important}
    #sinatok-rooms-panel .st-live-topbar{display:flex;align-items:center;justify-content:space-between;gap:5px;padding:3px!important;min-height:38px}
    #sinatok-rooms-panel .st-live-topbar strong{font-size:12px!important}
    #sinatok-rooms-panel .st-live-quick-actions{display:flex;align-items:center;gap:5px}
    #sinatok-rooms-panel .st-live-quick-actions button{min-width:34px;height:32px;padding:4px 8px;border-radius:9px;font-weight:900}
    #sinatok-rooms-panel .st-live-comment-toggle,#sinatok-rooms-panel .st-live-tools-toggle{background:#172b39;color:#fff;border:1px solid rgba(32,229,223,.45)}
    #sinatok-rooms-panel .st-live-stage{flex:0 0 23dvh!important;max-height:23dvh!important;min-height:90px!important}
    #sinatok-rooms-panel .st-live-stage>video{height:23dvh!important;max-height:23dvh!important;min-height:90px!important}
    #sinatok-rooms-panel .st-live-tile[data-local-track="true"]{height:23dvh!important;min-height:90px!important}
    #sinatok-rooms-panel .st-guest-grid{flex:0 0 auto!important;max-height:24dvh!important;overflow:hidden!important}
    #sinatok-rooms-panel .st-live-comments{position:relative!important;z-index:1;inset:auto!important;left:auto!important;right:auto!important;bottom:auto!important;transform:none!important;flex:0 0 auto;width:100%;max-height:112px;margin:2px 0 0!important;padding:6px!important;border:1px solid rgba(32,229,223,.2);border-radius:12px;box-shadow:none;background:rgba(11,24,34,.92);overflow:hidden}
    #sinatok-rooms-panel .st-live-comments-list{height:54px;min-height:42px;max-height:54px;padding:3px!important;overflow-y:auto}
    #sinatok-rooms-panel .st-live-comments-head{margin:0 0 4px}
    #sinatok-rooms-panel .st-live-comments-head button{background:transparent;color:#fff;border:0;padding:3px 8px}
    #sinatok-rooms-panel .st-live-comment-form{margin-top:5px}
    #sinatok-rooms-panel .st-live-comment-form input{height:34px}
    #sinatok-rooms-panel .st-live-comment-form button{min-height:34px}
    #sinatok-rooms-panel .st-live-tools{position:absolute;z-index:110;left:8px;right:8px;bottom:52px;max-height:48dvh;overflow:auto;padding:9px;border:1px solid rgba(32,229,223,.35);border-radius:13px;background:#091722;box-shadow:0 14px 40px #000;text-align:right}
    #sinatok-rooms-panel .st-live-tools[hidden]{display:none!important}
    #sinatok-rooms-panel .st-live-requests:not([hidden]){display:block;max-height:24dvh;overflow:auto}
    #sinatok-rooms-panel .st-live-requests[hidden]{display:none!important}
    #sinatok-rooms-panel .st-live-tools>*{margin:5px 0!important}
    /* Keep the live directory visible to viewers; hide it only while a room is active. */
    @media(max-height:650px){#sinatok-rooms-panel .st-live-stage,#sinatok-rooms-panel .st-live-stage>video,#sinatok-rooms-panel .st-live-tile[data-local-track="true"]{height:20dvh!important;max-height:20dvh!important}#sinatok-rooms-panel .st-guest-grid{max-height:21dvh!important}}

    /* Unified live screen: same full-screen canvas before and during a broadcast */
    #sinatok-rooms-panel [data-room-view="live"]:not([hidden]){
      position:fixed;inset:0;z-index:99980;width:100vw;height:100dvh;max-height:100dvh;
      box-sizing:border-box;overflow:auto;overscroll-behavior:contain;
      padding:calc(12px + env(safe-area-inset-top)) 12px calc(12px + env(safe-area-inset-bottom));
      background:radial-gradient(circle at 50% 0%,#163342 0%,#08131c 54%,#050b11 100%);
      color:#fff;direction:rtl;
    }
    #sinatok-rooms-panel [data-room-view="live"] .st-live-card{
      box-sizing:border-box;min-height:100%;width:100%;max-width:760px;margin:0 auto;
      padding:14px 12px calc(14px + env(safe-area-inset-bottom));
      display:flex;flex-direction:column;justify-content:flex-start;gap:10px;
      border:1px solid rgba(32,229,223,.22);border-radius:18px;
      background:linear-gradient(160deg,rgba(18,38,51,.96),rgba(7,15,23,.98));
      text-align:center;
    }
    #sinatok-rooms-panel [data-room-view="live"] .st-live-orb{
      width:58px;height:58px;margin:2px auto 0;font-size:23px;
    }
    #sinatok-rooms-panel [data-room-view="live"] .st-live-start{
      width:100%;margin:4px 0;flex-wrap:wrap;
    }
    #sinatok-rooms-panel [data-room-view="live"] .st-live-start input{
      min-width:100%;box-sizing:border-box;min-height:44px;
    }
    #sinatok-rooms-panel [data-room-view="live"] .st-live-start button{
      width:100%;min-height:46px;border-radius:12px;font-weight:900;
    }
    #sinatok-rooms-panel [data-room-view="live"] .st-live-list-head{margin-top:8px}
    #sinatok-rooms-panel [data-room-view="live"] .st-live-list{max-height:30dvh;overflow:auto}
    #sinatok-rooms-panel [data-room-view="live"]:has([data-live-active]:not([hidden])) .st-live-orb,
    #sinatok-rooms-panel [data-room-view="live"]:has([data-live-active]:not([hidden])) > .st-live-card > h3,
    #sinatok-rooms-panel [data-room-view="live"]:has([data-live-active]:not([hidden])) > .st-live-card > p,
    #sinatok-rooms-panel [data-room-view="live"]:has([data-live-active]:not([hidden])) .st-live-start,
    #sinatok-rooms-panel [data-room-view="live"]:has([data-live-active]:not([hidden])) [data-live-status],
    #sinatok-rooms-panel [data-room-view="live"]:has([data-live-active]:not([hidden])) .st-live-list-head,
    #sinatok-rooms-panel [data-room-view="live"]:has([data-live-active]:not([hidden])) [data-live-list]{display:none!important}
    #sinatok-rooms-panel .st-live-active[data-live-active]:not([hidden]){
      position:relative!important;inset:auto!important;left:auto!important;right:auto!important;top:auto!important;bottom:auto!important;
      transform:none!important;width:100%!important;height:auto!important;max-height:none!important;min-height:0;
      flex:1 1 auto;margin:0!important;padding:8px 2px calc(8px + env(safe-area-inset-bottom))!important;
      border:0!important;border-radius:12px!important;background:transparent!important;
      overflow:visible!important;display:flex;flex-direction:column;gap:8px;
    }
    #sinatok-rooms-panel .st-live-active .st-live-stage{flex:0 0 34dvh;max-height:38dvh}
    /* Keep the Android dock above the live canvas; reserve its full height. */
    .nav{z-index:100050!important;visibility:visible!important;display:flex!important}
    #sinatok-screen-rooms.st-live-screen-mode ~ .nav{display:none!important;visibility:hidden!important}
    #sinatok-rooms-panel .st-live-active[data-live-active]:not([hidden]){bottom:82px!important;height:calc(100dvh - 82px)!important;max-height:calc(100dvh - 82px)!important}
    #sinatok-rooms-panel .st-live-active .st-guest-grid{flex:1 1 auto;max-height:26dvh}
    @media(min-width:700px){
      #sinatok-rooms-panel [data-room-view="live"]:not([hidden]){display:flex;justify-content:center}
      #sinatok-rooms-panel [data-room-view="live"] .st-live-card{width:min(100%,560px)}
    }


    /* Final overrides: keep live broadcast fully inside one viewport on mobile */
    #sinatok-rooms-panel [data-room-view="live"]:not([hidden]){overflow:hidden!important;height:100dvh!important;max-height:100dvh!important}
    #sinatok-rooms-panel [data-room-view="live"] .st-live-card{height:100%!important;min-height:0!important;max-height:100%!important;overflow:hidden!important}
    #sinatok-rooms-panel .st-live-active[data-live-active]:not([hidden]){height:auto!important;min-height:0!important;max-height:calc(100dvh - 55px)!important;overflow:hidden!important}
    /* Live directory stays visible for viewers when no room is active. */
    #sinatok-rooms-panel .st-live-comments:not([hidden]){display:flex!important;flex-direction:column}
    #sinatok-rooms-panel .st-live-tools{z-index:100100!important}
    /* Larger host video with six guest seats in two clear rows (3 + 3). */
    #sinatok-rooms-panel .st-live-active .st-live-stage{
      flex:0 0 40dvh!important;max-height:42dvh!important;min-height:190px!important;
      grid-template-columns:repeat(3,minmax(0,1fr))!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-stage>video,
    #sinatok-rooms-panel .st-live-active .st-live-tile[data-local-track="true"]{
      height:40dvh!important;max-height:42dvh!important;min-height:190px!important;
    }
    #sinatok-rooms-panel .st-live-active .st-guest-grid{
      flex:0 0 30dvh!important;max-height:30dvh!important;min-height:180px!important;
      grid-template-columns:repeat(3,minmax(0,1fr))!important;
      grid-template-rows:repeat(2,minmax(0,1fr))!important;
      margin-top:6px!important;
    }
    @media(max-height:650px){
      #sinatok-rooms-panel .st-live-active .st-live-stage{flex-basis:35dvh!important;max-height:36dvh!important;min-height:145px!important}
      #sinatok-rooms-panel .st-live-active .st-live-stage>video,
      #sinatok-rooms-panel .st-live-active .st-live-tile[data-local-track="true"]{height:35dvh!important;max-height:36dvh!important;min-height:145px!important}
      #sinatok-rooms-panel .st-live-active .st-guest-grid{flex-basis:26dvh!important;max-height:26dvh!important;min-height:145px!important}
    }

    /* Inline live chat: video and seats above, comments and composer below. */
    #sinatok-rooms-panel .st-live-active .st-live-stage{flex-basis:29dvh!important;max-height:30dvh!important;min-height:135px!important}
    #sinatok-rooms-panel .st-live-active .st-live-stage>video,#sinatok-rooms-panel .st-live-active .st-live-tile[data-local-track="true"]{height:29dvh!important;max-height:30dvh!important;min-height:135px!important}
    #sinatok-rooms-panel .st-live-active .st-guest-grid{flex-basis:20dvh!important;max-height:20dvh!important;min-height:105px!important}
    #sinatok-rooms-panel .st-live-comments{position:relative!important;inset:auto!important;left:auto!important;right:auto!important;bottom:auto!important;transform:none!important;flex:0 0 auto!important;width:100%;max-height:112px;margin:2px 0 0!important;padding:6px!important;border:1px solid rgba(32,229,223,.22);border-radius:12px;background:rgba(11,24,34,.94);overflow:hidden}
    #sinatok-rooms-panel .st-live-comments-head{display:flex;justify-content:flex-start;align-items:center;margin:0 0 3px;color:#20e5df;font-size:11px}
    #sinatok-rooms-panel .st-live-comments-list{height:48px;min-height:38px;max-height:48px;padding:3px!important;overflow-y:auto}
    #sinatok-rooms-panel .st-live-comment{display:flex;align-items:baseline;gap:5px;margin:2px 0;font-size:11px;text-align:right}
    #sinatok-rooms-panel .st-live-comment p{margin:0;overflow-wrap:anywhere}
    #sinatok-rooms-panel .st-live-comment time{font-size:9px;opacity:.55}
    #sinatok-rooms-panel .st-live-comment-form{display:flex;gap:5px;margin-top:4px!important}
    #sinatok-rooms-panel .st-live-comment-form input{flex:1;min-width:0;height:30px;min-height:30px;padding:4px 9px;border-radius:18px}
    #sinatok-rooms-panel .st-live-comment-form button{min-height:30px;padding:4px 12px;border-radius:18px}


    /* TikTok-inspired live layout: two large featured windows above six guest seats. */
    #sinatok-rooms-panel .st-live-active .st-live-stage.st-live-dual-stage{
      display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important;
      flex:0 0 28dvh!important;height:28dvh!important;max-height:28dvh!important;min-height:145px!important;
    }
    #sinatok-rooms-panel .st-live-main-slot{
      position:relative!important;display:block!important;min-width:0!important;min-height:0!important;
      height:100%!important;overflow:hidden!important;border:1px solid rgba(32,229,223,.65)!important;
      border-radius:12px!important;background:linear-gradient(145deg,#182a35,#080e14)!important;
    }
    #sinatok-rooms-panel .st-live-main-slot video{
      position:absolute!important;inset:0!important;width:100%!important;height:100%!important;
      min-height:0!important;object-fit:cover!important;border-radius:11px!important;background:#05090d!important;
    }
    #sinatok-rooms-panel .st-live-slot-label{
      position:absolute;z-index:2;right:7px;top:7px;padding:4px 8px;border-radius:8px;
      background:rgba(0,0,0,.62);color:#fff;font-size:11px;font-weight:800;pointer-events:none;
    }
    #sinatok-rooms-panel .st-live-main-slot video~.st-live-slot-label{display:none}
    #sinatok-rooms-panel .st-live-active .st-guest-grid{
      display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;
      grid-template-rows:repeat(2,minmax(0,1fr))!important;flex:0 0 24dvh!important;
      height:24dvh!important;max-height:24dvh!important;min-height:132px!important;margin:6px 0!important;
    }
    #sinatok-rooms-panel .st-live-active .st-guest-seat{min-height:0!important;height:100%!important}
    @media(max-height:650px){
      #sinatok-rooms-panel .st-live-active .st-live-stage.st-live-dual-stage{flex-basis:24dvh!important;height:24dvh!important;max-height:24dvh!important;min-height:120px!important}
      #sinatok-rooms-panel .st-live-active .st-guest-grid{flex-basis:20dvh!important;height:20dvh!important;max-height:20dvh!important;min-height:110px!important}
    }



    /* Final mobile composition: fully visible seats, chat anchored at the bottom. */
    #sinatok-rooms-panel .st-live-active[data-live-active]:not([hidden]){
      padding-top:calc(env(safe-area-inset-top) + 42px)!important;
      padding-bottom:calc(env(safe-area-inset-bottom) + 8px)!important;
      gap:5px!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-stage.st-live-dual-stage{
      flex:0 0 25dvh!important;height:25dvh!important;max-height:25dvh!important;min-height:132px!important;
      margin:0!important;overflow:hidden!important;
    }
    #sinatok-rooms-panel .st-live-main-slot{height:100%!important;min-height:0!important;overflow:hidden!important}
    #sinatok-rooms-panel .st-live-slot-label{top:8px!important;right:8px!important;display:block!important}
    #sinatok-rooms-panel .st-live-active .st-guest-grid{
      flex:0 0 23dvh!important;height:23dvh!important;max-height:23dvh!important;min-height:120px!important;
      margin:0!important;
    }
    #sinatok-rooms-panel .st-live-comments{
      flex:1 1 0!important;min-height:115px!important;max-height:none!important;
      margin:auto 0 0!important;padding:4px 2px 0!important;
      display:flex!important;flex-direction:column!important;justify-content:flex-end!important;
      border:0!important;border-radius:0!important;background:transparent!important;
    }
    #sinatok-rooms-panel .st-live-comments-list{
      flex:1 1 auto!important;min-height:0!important;max-height:none!important;height:auto!important;
      overflow-y:auto!important;justify-content:flex-end!important;
    }
    #sinatok-rooms-panel .st-live-comment-form{flex:0 0 42px!important;margin-top:5px!important}
    #sinatok-rooms-panel .st-live-end-top{
      min-height:32px!important;padding:4px 9px!important;border-radius:18px!important;
      background:#c92f43!important;border:1px solid #ff7885!important;color:#fff!important;
      font-size:11px!important;white-space:nowrap!important;
    }
    #sinatok-rooms-panel .st-live-end-top[hidden]{display:none!important}
    @media(max-height:700px){
      #sinatok-rooms-panel .st-live-active[data-live-active]:not([hidden]){padding-top:calc(env(safe-area-inset-top) + 34px)!important}
      #sinatok-rooms-panel .st-live-active .st-live-stage.st-live-dual-stage{flex-basis:23dvh!important;height:23dvh!important;max-height:23dvh!important;min-height:118px!important}
      #sinatok-rooms-panel .st-live-active .st-guest-grid{flex-basis:21dvh!important;height:21dvh!important;max-height:21dvh!important;min-height:108px!important}
    }

    /* Refine the live viewport: keep the top of both featured seats fully visible. */
    #sinatok-rooms-panel .st-live-active[data-live-active]:not([hidden]){
      padding-top:calc(env(safe-area-inset-top) + 28px)!important;
      gap:6px!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-stage.st-live-dual-stage{
      flex-basis:25dvh!important;height:25dvh!important;max-height:25dvh!important;min-height:132px!important;
      margin-top:2px!important;overflow:visible!important;
    }
    #sinatok-rooms-panel .st-live-main-slot{overflow:hidden!important}
    #sinatok-rooms-panel .st-live-slot-label{
      top:8px!important;right:8px!important;display:block!important;
      padding:5px 9px!important;font-size:11px!important;
    }
    #sinatok-rooms-panel .st-live-active .st-guest-grid{
      flex-basis:22dvh!important;height:22dvh!important;max-height:22dvh!important;min-height:120px!important;
      margin:4px 0 0!important;
    }
    /* TikTok-like floating chat: no large framed panel, messages sit directly on the live canvas. */
    #sinatok-rooms-panel .st-live-comments{
      flex:1 1 auto!important;min-height:90px!important;max-height:25dvh!important;
      display:flex!important;flex-direction:column!important;justify-content:flex-end!important;
      margin:2px 0 0!important;padding:4px 2px!important;border:0!important;border-radius:0!important;
      background:transparent!important;box-shadow:none!important;overflow:hidden!important;
    }
    #sinatok-rooms-panel .st-live-comments-head{display:none!important}
    #sinatok-rooms-panel .st-live-comments-list{
      flex:1 1 auto!important;width:min(82%,420px)!important;height:auto!important;
      min-height:0!important;max-height:none!important;overflow-y:auto!important;
      display:flex!important;flex-direction:column!important;justify-content:flex-end!important;
      gap:5px!important;padding:4px 2px!important;
      mask-image:linear-gradient(to bottom,transparent 0%,#000 12%)!important;
    }
    #sinatok-rooms-panel .st-live-comment{
      align-self:flex-start!important;max-width:100%!important;width:fit-content!important;
      display:block!important;margin:2px 0!important;padding:6px 10px!important;
      border:0!important;border-radius:15px!important;background:rgba(20,25,30,.68)!important;
      color:#fff!important;text-shadow:0 1px 2px #000!important;
    }
    #sinatok-rooms-panel .st-live-comment.mine{align-self:flex-end!important;background:rgba(0,135,130,.72)!important}
    #sinatok-rooms-panel .st-live-comment b{display:inline!important;margin:0 0 0 5px!important;color:#55eee5!important;font-size:11px!important}
    #sinatok-rooms-panel .st-live-comment p{display:inline!important;font-size:12px!important;line-height:1.4!important}
    #sinatok-rooms-panel .st-live-comment time{display:none!important}
    #sinatok-rooms-panel .st-live-comments-empty{display:none!important}
    #sinatok-rooms-panel .st-live-comment-form{
      flex:0 0 42px!important;display:flex!important;gap:7px!important;
      margin:5px 0 0!important;padding:0!important;align-items:center!important;
    }
    #sinatok-rooms-panel .st-live-comment-form input{
      height:40px!important;min-height:40px!important;border:1px solid rgba(255,255,255,.22)!important;
      border-radius:22px!important;background:rgba(35,39,45,.82)!important;color:#fff!important;
      padding:7px 14px!important;
    }
    #sinatok-rooms-panel .st-live-comment-form button{
      min-height:40px!important;border-radius:22px!important;padding:6px 16px!important;
    }
    @media(max-height:650px){
      #sinatok-rooms-panel .st-live-active[data-live-active]:not([hidden]){padding-top:calc(env(safe-area-inset-top) + 22px)!important}
      #sinatok-rooms-panel .st-live-active .st-live-stage.st-live-dual-stage{flex-basis:23dvh!important;height:23dvh!important;max-height:23dvh!important;min-height:118px!important}
      #sinatok-rooms-panel .st-live-active .st-guest-grid{flex-basis:20dvh!important;height:20dvh!important;max-height:20dvh!important;min-height:106px!important}
    }


    /* Keep the broadcast header visible and place requests, gifts and chat controls at the bottom. */
    #sinatok-rooms-panel.st-live-screen-mode .st-live-active[data-live-active]:not([hidden]),
    #sinatok-rooms-panel .st-live-active[data-live-active]:not([hidden]){
      position:fixed!important;inset:0!important;z-index:99990!important;
      width:100vw!important;height:100dvh!important;max-height:100dvh!important;
      min-height:0!important;box-sizing:border-box!important;overflow:hidden!important;
      display:flex!important;flex-direction:column!important;
      padding:calc(env(safe-area-inset-top) + 6px) 10px calc(env(safe-area-inset-bottom) + 8px)!important;
      gap:6px!important;background:radial-gradient(circle at 50% 0%,#163342,#07111a 58%)!important;
    }
    #sinatok-rooms-panel .st-live-topbar{
      display:flex!important;visibility:visible!important;opacity:1!important;
      flex:0 0 42px!important;min-height:42px!important;position:relative!important;
      z-index:4!important;padding:2px 5px 6px!important;
    }
    #sinatok-rooms-panel .st-live-stage.st-live-dual-stage{
      flex:0 0 24dvh!important;height:24dvh!important;max-height:24dvh!important;min-height:118px!important;
    }
    #sinatok-rooms-panel .st-live-active .st-guest-grid{
      flex:0 0 22dvh!important;height:22dvh!important;max-height:22dvh!important;min-height:108px!important;
    }
    #sinatok-rooms-panel .st-live-bottom-actions{
      flex:0 0 42px!important;min-height:42px!important;display:flex!important;
      align-items:center!important;justify-content:space-around!important;gap:8px!important;
      width:100%!important;margin:2px 0 0!important;padding:3px!important;
      border-top:1px solid rgba(32,229,223,.16)!important;
    }
    #sinatok-rooms-panel .st-live-bottom-actions .st-live-self-controls-bottom{
      display:flex!important;visibility:visible!important;opacity:1!important;
      flex:0 0 auto!important;align-items:center!important;justify-content:center!important;
      gap:4px!important;width:auto!important;height:36px!important;min-height:36px!important;
      margin:0!important;padding:0!important;border:0!important;background:transparent!important;
    }
    #sinatok-rooms-panel .st-live-bottom-actions .st-live-self-controls-bottom[hidden]{display:none!important}
    #sinatok-rooms-panel .st-live-bottom-actions .st-live-self-controls-bottom button{
      flex:0 0 32px!important;width:32px!important;min-width:32px!important;height:32px!important;
      min-height:32px!important;padding:0!important;border-radius:50%!important;font-size:16px!important;
      line-height:1!important;
    }
    #sinatok-rooms-panel .st-live-bottom-actions button{
      flex:1 1 0!important;min-width:0!important;height:38px!important;min-height:38px!important;
      border:1px solid rgba(32,229,223,.45)!important;border-radius:22px!important;
      background:#142b37!important;color:#fff!important;font-size:12px!important;font-weight:800!important;
      white-space:nowrap!important;
    }
    #sinatok-rooms-panel .st-live-bottom-actions .st-live-gift-toggle{
      border-color:#f5ce62!important;background:linear-gradient(145deg,#382b12,#171b20)!important;color:#ffe28a!important;
    }
    #sinatok-rooms-panel .st-live-bottom-actions .st-live-request-toggle{position:relative!important}
    #sinatok-rooms-panel .st-live-comments{
      flex:1 1 0!important;min-height:70px!important;max-height:none!important;
      display:flex!important;flex-direction:column!important;justify-content:flex-end!important;
      margin:0!important;padding:3px 2px 0!important;overflow:hidden!important;
    }
    #sinatok-rooms-panel .st-live-comments-list{
      flex:1 1 auto!important;min-height:0!important;height:auto!important;max-height:none!important;
      overflow-y:auto!important;justify-content:flex-end!important;
    }
    #sinatok-rooms-panel .st-live-comment-form{
      flex:0 0 44px!important;min-height:44px!important;margin:4px 0 0!important;
      padding-bottom:env(safe-area-inset-bottom)!important;
    }
    #sinatok-rooms-panel .st-live-comment-form input{height:42px!important;border-radius:24px!important}
    #sinatok-rooms-panel .st-live-comment-form button{height:42px!important;border-radius:24px!important}
    #sinatok-rooms-panel .st-live-comment-form button[type="submit"]{
      display:inline-flex!important;visibility:visible!important;opacity:1!important;
      min-width:76px!important;align-items:center!important;justify-content:center!important;
      background:#20e5df!important;color:#061416!important;font-size:15px!important;
      font-weight:900!important;z-index:5!important;
    }
    #sinatok-rooms-panel .st-live-end-top{background:#c92f43!important;color:#fff!important;border-color:#ff7885!important}
    @media(max-height:700px){
      #sinatok-rooms-panel .st-live-stage.st-live-dual-stage{flex-basis:22dvh!important;height:22dvh!important;max-height:22dvh!important;min-height:108px!important}
      #sinatok-rooms-panel .st-live-active .st-guest-grid{flex-basis:20dvh!important;height:20dvh!important;max-height:20dvh!important;min-height:98px!important}
      #sinatok-rooms-panel .st-live-bottom-actions{flex-basis:38px!important;min-height:38px!important}
      #sinatok-rooms-panel .st-live-bottom-actions button{height:34px!important;min-height:34px!important}
    }


    /* Keep the two permanent featured seats visible even after clearing old media. */
    #sinatok-rooms-panel .st-live-active .st-live-stage.st-live-dual-stage{
      display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;
      flex:0 0 24dvh!important;height:24dvh!important;min-height:128px!important;
      max-height:24dvh!important;visibility:visible!important;opacity:1!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-main-slot{
      display:block!important;visibility:visible!important;opacity:1!important;
      width:100%!important;height:100%!important;min-height:0!important;
      border:1px solid rgba(32,229,223,.65)!important;border-radius:14px!important;
      background:linear-gradient(145deg,#182a35,#080e14)!important;overflow:hidden!important;
    }



    /* The composer is hidden until the viewer taps Messages; keep it below the comment stream. */
    #sinatok-rooms-panel .st-live-comments[hidden],
    #sinatok-rooms-panel .st-live-comment-form[hidden]{display:none!important}
    #sinatok-rooms-panel .st-live-comments:not([hidden]){
      display:flex!important;flex-direction:column!important;gap:8px!important;
      width:100%!important;box-sizing:border-box!important;margin:8px 0!important;
    }
    #sinatok-rooms-panel .st-live-comments-list{height:auto!important;min-height:0!important;max-height:145px!important}
    #sinatok-rooms-panel .st-live-comment-form-inline:not([hidden]){
      display:flex!important;visibility:visible!important;opacity:1!important;
      position:relative!important;inset:auto!important;transform:none!important;
      width:100%!important;min-width:0!important;height:44px!important;min-height:44px!important;
      margin:0!important;padding:0!important;gap:7px!important;overflow:visible!important;
      box-sizing:border-box!important;
    }
    #sinatok-rooms-panel .st-live-comment-form-inline input{
      display:block!important;flex:1 1 auto!important;width:1px!important;min-width:0!important;
      height:42px!important;min-height:42px!important;box-sizing:border-box!important;
    }
    #sinatok-rooms-panel .st-live-comment-form-inline button[type="submit"]{
      flex:0 0 68px!important;width:68px!important;min-width:68px!important;
      height:42px!important;min-height:42px!important;margin:0!important;
    }
    /* Legacy side-by-side composer overrides are intentionally superseded. */
    
    #sinatok-rooms-panel .st-live-active .st-live-bottom-actions{
      display:flex!important;flex-wrap:wrap!important;align-items:center!important;
      height:auto!important;min-height:0!important;overflow:visible!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-comment-form-inline{
      display:flex!important;visibility:visible!important;opacity:1!important;
      position:relative!important;inset:auto!important;transform:none!important;
      order:10!important;flex:0 0 100%!important;width:100%!important;
      min-width:0!important;height:44px!important;min-height:44px!important;
      margin:5px 0 0!important;padding:0!important;gap:7px!important;
      overflow:visible!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-comment-form-inline input{
      display:block!important;visibility:visible!important;opacity:1!important;
      flex:1 1 auto!important;width:1px!important;min-width:0!important;
      height:42px!important;min-height:42px!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-comment-form-inline button[type="submit"]{
      display:inline-flex!important;visibility:visible!important;opacity:1!important;
      flex:0 0 76px!important;width:76px!important;min-width:76px!important;
      height:42px!important;min-height:42px!important;align-items:center!important;
      justify-content:center!important;z-index:30!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-comments{
      display:flex!important;visibility:visible!important;opacity:1!important;
      min-height:42px!important;max-height:76px!important;overflow:hidden!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-comments-list{
      height:52px!important;min-height:36px!important;max-height:52px!important;
      overflow-y:auto!important;
    }
    /* Recovery override: keep both featured video windows and the live composer visible. */
    #sinatok-rooms-panel .st-live-active .st-live-stage.st-live-dual-stage{
      display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;
      flex:0 0 31dvh!important;height:31dvh!important;min-height:190px!important;
      max-height:31dvh!important;visibility:visible!important;opacity:1!important;
      overflow:hidden!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-main-slot{
      display:block!important;visibility:visible!important;opacity:1!important;
      width:100%!important;height:100%!important;min-height:0!important;
      border:2px solid rgba(32,229,223,.7)!important;border-radius:14px!important;
      background:linear-gradient(145deg,#173442,#09141d)!important;overflow:hidden!important;
      position:relative!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-main-slot:empty{
      background:linear-gradient(145deg,#173442,#09141d)!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-main-slot video{
      position:absolute!important;inset:0!important;width:100%!important;height:100%!important;
      min-height:0!important;object-fit:cover!important;
    }
    #sinatok-rooms-panel .st-live-active .st-guest-grid{
      flex:0 0 22dvh!important;height:22dvh!important;max-height:22dvh!important;
      min-height:120px!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;
      grid-template-rows:repeat(2,minmax(0,1fr))!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-comments[hidden]{display:flex!important}
    #sinatok-rooms-panel .st-live-active .st-live-comments{
      display:flex!important;visibility:visible!important;opacity:1!important;
      flex:1 1 auto!important;min-height:100px!important;max-height:none!important;
      flex-direction:column!important;justify-content:flex-end!important;overflow:hidden!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-comment-form{
      display:flex!important;visibility:visible!important;opacity:1!important;
      flex:0 0 44px!important;min-height:44px!important;width:100%!important;
      gap:7px!important;align-items:center!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-comment-form input{
      display:block!important;visibility:visible!important;opacity:1!important;
      flex:1 1 auto!important;min-width:0!important;height:42px!important;min-height:42px!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-comment-form button[type="submit"]{
      display:inline-flex!important;visibility:visible!important;opacity:1!important;
      flex:0 0 76px!important;width:76px!important;min-width:76px!important;height:42px!important;
      align-items:center!important;justify-content:center!important;z-index:20!important;
      background:#20e5df!important;color:#061416!important;border-radius:22px!important;
    }
    @media(max-height:700px){
      #sinatok-rooms-panel .st-live-active .st-live-stage.st-live-dual-stage{
        flex-basis:28dvh!important;height:28dvh!important;max-height:28dvh!important;min-height:160px!important;
      }
      #sinatok-rooms-panel .st-live-active .st-guest-grid{
        flex-basis:20dvh!important;height:20dvh!important;max-height:20dvh!important;min-height:105px!important;
      }
    }


    /* Android keyboard fallback: float the entire live action dock above the visual keyboard. */
    #sinatok-rooms-panel .st-live-active.st-live-keyboard-open .st-live-bottom-actions{
      position:fixed!important;left:8px!important;right:8px!important;
      bottom:calc(var(--sinatok-keyboard-inset,0px) + 5px)!important;
      width:auto!important;z-index:100200!important;flex-wrap:nowrap!important;
      min-height:44px!important;padding:5px!important;
      background:rgba(5,15,23,.98)!important;border:1px solid rgba(32,229,223,.45)!important;
      border-radius:14px!important;box-shadow:0 5px 24px rgba(0,0,0,.65)!important;
    }
    #sinatok-rooms-panel .st-live-active.st-live-keyboard-open .st-live-bottom-actions .st-live-self-controls-bottom{
      display:flex!important;visibility:visible!important;opacity:1!important;
      flex:0 0 auto!important;width:auto!important;height:32px!important;min-height:32px!important;
    }
    #sinatok-rooms-panel .st-live-active.st-live-keyboard-open .st-live-bottom-actions button{
      flex:0 1 auto!important;min-width:30px!important;padding:4px 7px!important;
    }

    /* When the chat input owns focus, pin controls to the resized Android viewport. */
    #sinatok-rooms-panel .st-live-active.st-live-keyboard-open .st-live-bottom-actions{
      position:fixed!important;left:8px!important;right:8px!important;
      bottom:5px!important;top:auto!important;z-index:100200!important;
      display:flex!important;flex-wrap:nowrap!important;align-items:center!important;
      justify-content:space-around!important;width:auto!important;height:46px!important;
      min-height:46px!important;margin:0!important;padding:5px!important;
      overflow:visible!important;visibility:visible!important;opacity:1!important;
      background:rgba(5,15,23,.99)!important;border:1px solid rgba(32,229,223,.55)!important;
      border-radius:14px!important;box-shadow:0 5px 24px rgba(0,0,0,.75)!important;
    }
    #sinatok-rooms-panel .st-live-active.st-live-keyboard-open .st-live-bottom-actions>*{
      visibility:visible!important;opacity:1!important;
    }
    #sinatok-rooms-panel .st-live-active.st-live-keyboard-open .st-live-bottom-actions .st-live-self-controls-bottom:not([hidden]){
      display:flex!important;flex:0 0 auto!important;width:auto!important;height:32px!important;min-height:32px!important;
    }
    #sinatok-rooms-panel .st-live-active.st-live-keyboard-open .st-live-bottom-actions button{
      display:inline-flex!important;visibility:visible!important;opacity:1!important;
      flex:0 1 auto!important;min-width:30px!important;height:34px!important;min-height:34px!important;
      align-items:center!important;justify-content:center!important;padding:4px 7px!important;
    }

    /* Keep live controls docked while the Android keyboard is open. */
    #sinatok-rooms-panel .st-live-active .st-live-bottom-actions{
      position:sticky!important;bottom:0!important;z-index:100!important;
      flex:0 0 auto!important;min-height:42px!important;
      background:rgba(7,18,27,.98)!important;
      padding-bottom:env(safe-area-inset-bottom,0px)!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-bottom-actions .st-live-self-controls-bottom{
      width:auto!important;flex:0 0 auto!important;min-height:32px!important;height:32px!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-bottom-actions .st-live-admin-toggle{
      flex:0 0 32px!important;width:32px!important;min-width:32px!important;
      height:32px!important;min-height:32px!important;padding:0!important;
      border-radius:50%!important;font-size:15px!important;
      border:1px solid rgba(32,229,223,.45)!important;background:#142b37!important;
    }
    #sinatok-rooms-panel .st-live-active [data-live-admin-panel]:not([hidden]){
      position:fixed!important;z-index:100005!important;
      left:5vw!important;right:5vw!important;bottom:calc(58px + env(safe-area-inset-bottom,0px))!important;
      max-height:45dvh!important;overflow:auto!important;
      padding:10px!important;border:1px solid rgba(32,229,223,.45)!important;
      border-radius:13px!important;background:#0b1721!important;
      box-shadow:0 12px 38px rgba(0,0,0,.75)!important;
    }
    /* Camera and microphone controls sit directly between chat composer and gift row. */
    #sinatok-rooms-panel .st-live-self-controls-bottom{
      order:0!important;display:flex!important;flex:0 0 28px!important;
      width:100%!important;min-height:28px!important;height:28px!important;
      margin:1px 0!important;padding:0!important;gap:6px!important;
      align-items:center!important;justify-content:center!important;
      border:0!important;background:transparent!important;
    }
    #sinatok-rooms-panel .st-live-self-controls-bottom[hidden]{display:none!important}
    #sinatok-rooms-panel .st-live-self-controls-bottom button{
      flex:0 0 auto!important;min-width:0!important;width:auto!important;height:25px!important;
      min-height:25px!important;padding:3px 8px!important;border-radius:14px!important;
      font-size:10px!important;line-height:1!important;white-space:nowrap!important;
    }
    /* Message composer: strictly hidden until the live Messages button is tapped. */
    #sinatok-rooms-panel .st-live-active [data-live-comments-panel][hidden],
    #sinatok-rooms-panel .st-live-active [data-live-comment-form][hidden]{
      display:none!important;
      visibility:hidden!important;
    }
    #sinatok-rooms-panel .st-live-active [data-live-comments-panel]:not([hidden]){
      display:flex!important;visibility:visible!important;opacity:1!important;
      flex-direction:column!important;gap:7px!important;
      width:100%!important;min-width:0!important;
      height:auto!important;min-height:0!important;max-height:180px!important;
      margin:8px 0 0!important;padding:8px!important;
      overflow:hidden!important;box-sizing:border-box!important;
    }
    #sinatok-rooms-panel .st-live-active [data-live-comments]{
      display:flex!important;flex-direction:column!important;
      flex:0 1 auto!important;width:100%!important;
      height:auto!important;min-height:0!important;max-height:90px!important;
      overflow-y:auto!important;
    }
    #sinatok-rooms-panel .st-live-active [data-live-comment-form]:not([hidden]){
      display:flex!important;visibility:visible!important;opacity:1!important;
      position:relative!important;inset:auto!important;transform:none!important;
      flex:0 0 44px!important;flex-direction:row!important;align-items:center!important;
      width:100%!important;min-width:0!important;height:44px!important;min-height:44px!important;
      margin:0!important;padding:0!important;gap:7px!important;overflow:visible!important;
      box-sizing:border-box!important;
    }
    #sinatok-rooms-panel .st-live-active [data-live-comment-form] input{
      display:block!important;flex:1 1 0!important;width:1px!important;min-width:0!important;
      height:42px!important;min-height:42px!important;margin:0!important;
      box-sizing:border-box!important;
    }
    #sinatok-rooms-panel .st-live-active [data-live-comment-form] button[type="submit"]{
      display:inline-flex!important;flex:0 0 68px!important;width:68px!important;min-width:68px!important;
      height:42px!important;min-height:42px!important;margin:0!important;
      align-items:center!important;justify-content:center!important;
    }

    /* SINATOK: compact TikTok-style live controls dock at the bottom. */
    #sinatok-rooms-panel .st-live-active{
      padding-bottom:54px!important;
      box-sizing:border-box!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-bottom-actions{
      position:fixed!important;
      left:8px!important;right:8px!important;
      bottom:calc(var(--sinatok-keyboard-inset,0px) + env(safe-area-inset-bottom,0px) + 4px)!important;
      top:auto!important;
      z-index:100250!important;
      display:flex!important;flex-flow:row nowrap!important;
      align-items:center!important;justify-content:space-around!important;
      gap:5px!important;
      width:auto!important;height:44px!important;min-height:44px!important;
      margin:0!important;padding:4px 6px!important;
      overflow:visible!important;
      visibility:visible!important;opacity:1!important;
      background:rgba(5,15,23,.98)!important;
      border:1px solid rgba(32,229,223,.48)!important;
      border-radius:15px!important;
      box-shadow:0 5px 22px rgba(0,0,0,.62)!important;
      flex-wrap:nowrap!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-bottom-actions>*{
      display:inline-flex!important;visibility:visible!important;opacity:1!important;
      flex:0 1 auto!important;min-width:0!important;
      align-items:center!important;justify-content:center!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-bottom-actions .st-live-self-controls-bottom:not([hidden]){
      display:flex!important;flex:0 0 auto!important;
      width:auto!important;height:34px!important;min-height:34px!important;
      gap:4px!important;margin:0!important;padding:0!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-bottom-actions .st-live-self-controls-bottom button,
    #sinatok-rooms-panel .st-live-active .st-live-bottom-actions>button{
      display:inline-flex!important;flex:0 1 auto!important;
      width:auto!important;min-width:32px!important;
      height:34px!important;min-height:34px!important;
      margin:0!important;padding:0 8px!important;
      align-items:center!important;justify-content:center!important;
      white-space:nowrap!important;font-size:13px!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-bottom-actions .st-live-self-controls-bottom button{
      flex:0 0 32px!important;width:32px!important;min-width:32px!important;
      padding:0!important;border-radius:50%!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-bottom-actions .st-live-admin-toggle{
      flex:0 0 32px!important;width:32px!important;min-width:32px!important;
      padding:0!important;border-radius:50%!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-bottom-actions .st-live-gift-toggle,
    #sinatok-rooms-panel .st-live-active .st-live-bottom-actions .st-live-message-toggle{
      flex:0 0 38px!important;width:38px!important;min-width:38px!important;
      padding:0!important;border-radius:50%!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-comments:not([hidden]){
      flex:0 0 auto!important;min-height:0!important;max-height:155px!important;
      margin-bottom:5px!important;
    }
    @media(max-width:380px){
      #sinatok-rooms-panel .st-live-active .st-live-bottom-actions{left:4px!important;right:4px!important;gap:2px!important;padding:3px!important}
      #sinatok-rooms-panel .st-live-active .st-live-bottom-actions>button{padding:0 5px!important;min-width:28px!important}
    }

    /* Final Android fix: when chat has focus, place the fixed dock ABOVE the keyboard.
       This must come after older keyboard rules that incorrectly reset bottom to 5px. */
    #sinatok-rooms-panel .st-live-active.st-live-keyboard-open .st-live-bottom-actions{
      position:fixed!important;
      left:8px!important;right:8px!important;
      top:auto!important;
      bottom:calc(var(--sinatok-keyboard-inset,0px) + var(--sinatok-main-nav-offset,0px) + env(safe-area-inset-bottom,0px) + 8px)!important;
      z-index:100300!important;
      display:flex!important;visibility:visible!important;opacity:1!important;
      pointer-events:auto!important;
    }
    #sinatok-rooms-panel .st-live-active.st-live-keyboard-open .st-live-bottom-actions .st-live-self-controls-bottom:not([hidden]){
      display:flex!important;visibility:visible!important;opacity:1!important;
    }

    /* Messages float above the dock instead of resizing/pushing the live stage. */
    #sinatok-rooms-panel .st-live-active{
      position:fixed!important;
      isolation:isolate!important;
    }
    #sinatok-rooms-panel .st-live-active [data-live-comments-panel]:not([hidden]){
      position:absolute!important;
      left:8px!important;right:8px!important;bottom:calc(58px + var(--sinatok-keyboard-inset,0px) + env(safe-area-inset-bottom,0px))!important;top:auto!important;
      z-index:100240!important;
      width:auto!important;max-width:none!important;
      max-height: min(180px, 27dvh)!important;
      flex:0 0 auto!important;
      margin:0!important;padding:7px!important;
      background:rgba(5,15,23,.97)!important;
      border:1px solid rgba(32,229,223,.45)!important;
      border-radius:13px!important;
      box-shadow:0 5px 20px rgba(0,0,0,.55)!important;
      overflow:hidden!important;
    }
    #sinatok-rooms-panel .st-live-active [data-live-comments-panel]:not([hidden]) [data-live-comments]{
      max-height:70px!important;overflow-y:auto!important;min-height:0!important;
    }
    #sinatok-rooms-panel .st-live-active [data-live-comment-form]:not([hidden]){
      order:-1!important;position:relative!important;left:auto!important;right:auto!important;bottom:auto!important;
      flex:0 0 40px!important;height:40px!important;min-height:40px!important;
      margin:0!important;
    }
    #sinatok-rooms-panel .st-live-active [data-live-comment-form]:not([hidden]) input{
      min-width:0!important;height:38px!important;min-height:38px!important;
    }

    /* Final dock rule: anchor controls to the live screen, not the keyboard's
       fixed-position layer. This keeps every action button visible while typing. */
    #sinatok-rooms-panel .st-live-active .st-live-bottom-actions{
      position:absolute!important;
      left:8px!important;right:8px!important;
      top:auto!important;
      bottom:calc(var(--sinatok-keyboard-inset,0px) + env(safe-area-inset-bottom,0px) + 8px)!important;
      z-index:100300!important;
      display:flex!important;flex-flow:row nowrap!important;
      align-items:center!important;justify-content:space-around!important;
      width:auto!important;height:46px!important;min-height:46px!important;
      margin:0!important;padding:5px!important;gap:5px!important;
      overflow:visible!important;visibility:visible!important;opacity:1!important;
      pointer-events:auto!important;
      background:rgba(5,15,23,.99)!important;
      border:1px solid rgba(32,229,223,.55)!important;
      border-radius:14px!important;
      box-shadow:0 5px 24px rgba(0,0,0,.75)!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-bottom-actions>*{
      display:inline-flex!important;visibility:visible!important;opacity:1!important;
      pointer-events:auto!important;flex:0 1 auto!important;min-width:0!important;
      align-items:center!important;justify-content:center!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-bottom-actions .st-live-self-controls-bottom:not([hidden]){
      display:flex!important;flex:0 0 auto!important;width:auto!important;
      height:34px!important;min-height:34px!important;margin:0!important;padding:0!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-bottom-actions .st-live-self-controls-bottom[hidden]{
      display:none!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-bottom-actions>button{
      display:inline-flex!important;flex:0 0 38px!important;
      width:38px!important;min-width:38px!important;height:36px!important;min-height:36px!important;
      padding:0!important;border-radius:50%!important;
    }
    #sinatok-rooms-panel .st-live-active .st-live-bottom-actions .st-live-self-controls-bottom button{
      display:inline-flex!important;flex:0 0 32px!important;
      width:32px!important;min-width:32px!important;height:32px!important;min-height:32px!important;
      padding:0!important;border-radius:50%!important;
    }
    #sinatok-rooms-panel .st-live-active [data-live-comments-panel]:not([hidden]){
      bottom:calc(58px + var(--sinatok-keyboard-inset,0px))!important;
    }

    /* Body-level dock: escape the rooms panel and screen overflow clipping, outside
       the live video/card overflow clipping layers. */
    body>.st-live-bottom-actions{display:none!important}
    body.st-live-dock-active>.st-live-bottom-actions{
      position:fixed!important;left:8px!important;right:8px!important;
      top:auto!important;
      bottom:calc(var(--sinatok-keyboard-inset,0px) + var(--sinatok-main-nav-offset,0px) + env(safe-area-inset-bottom,0px) + 8px)!important;
      z-index:100300!important;display:flex!important;flex-flow:row nowrap!important;
      align-items:center!important;justify-content:space-around!important;
      width:auto!important;height:46px!important;min-height:46px!important;
      margin:0!important;padding:5px!important;gap:5px!important;
      overflow:visible!important;visibility:visible!important;opacity:1!important;
      pointer-events:auto!important;background:rgba(5,15,23,.99)!important;
      border:1px solid rgba(32,229,223,.55)!important;border-radius:14px!important;
      box-shadow:0 5px 24px rgba(0,0,0,.75)!important;
    }
    body.st-live-dock-active>.st-live-bottom-actions>*{
      display:inline-flex!important;visibility:visible!important;opacity:1!important;
      pointer-events:auto!important;flex:0 1 auto!important;min-width:0!important;
      align-items:center!important;justify-content:center!important;
    }
    body>.st-live-bottom-actions .st-live-self-controls-bottom:not([hidden]){
      display:flex!important;flex:0 0 auto!important;width:auto!important;
      height:34px!important;min-height:34px!important;margin:0!important;padding:0!important;
    }
    body>.st-live-bottom-actions .st-live-self-controls-bottom[hidden]{
      display:none!important;
    }
    body>.st-live-bottom-actions>button{
      display:inline-flex!important;flex:0 0 38px!important;width:38px!important;
      min-width:38px!important;height:36px!important;min-height:36px!important;
      padding:0!important;border-radius:50%!important;
    }
    body>.st-live-bottom-actions .st-live-self-controls-bottom button{
      display:inline-flex!important;flex:0 0 32px!important;width:32px!important;
      min-width:32px!important;height:32px!important;min-height:32px!important;
      padding:0!important;border-radius:50%!important;
    }
    @media(max-width:380px){
      body.st-live-dock-active>.st-live-bottom-actions{
        left:4px!important;right:4px!important;gap:2px!important;padding:3px!important
      }
      body>.st-live-bottom-actions>button{min-width:28px!important}
    }

  `;
  document.head.append(style);

  const el = selector => panel.querySelector(selector) || document.querySelector(selector);

  // Explicitly control the body-mounted dock; do not rely on CSS class timing
  // alone in Android WebView.
  const setLiveActionDockVisible = visible => {
    document.body.classList.toggle("st-live-dock-active", !!visible);
    if (!liveActionDock) return;
    liveActionDock.hidden = false;
    liveActionDock.style.setProperty("display", visible ? "flex" : "none", "important");
    liveActionDock.style.setProperty("visibility", visible ? "visible" : "hidden", "important");
    liveActionDock.style.setProperty("pointer-events", visible ? "auto" : "none", "important");
    // Recalculate after the body-mounted dock becomes visible. Android WebView
    // may not emit a resize event when the live screen first opens.
    if (visible) requestAnimationFrame(() => requestAnimationFrame(syncLiveKeyboardDock));
  };

  // Android WebView may leave sticky children behind the on-screen keyboard.
  // Track the visual viewport and pin the live action dock above the keyboard.
  const syncLiveKeyboardDock = () => {
    const active = el("[data-live-active]");
    if (!active) return;
    // Re-assert self controls while the live composer receives focus. Some Android
    // WebViews re-render/restore hidden state when the keyboard opens; keep the
    // camera and microphone dock available to the host and accepted guests.
    const selfControls = el("[data-live-self-controls]");
    if (selfControls && (liveRoomRole === "host" || liveRoomRole === "guest")) {
      selfControls.hidden = false;
    }
    const viewport = window.visualViewport;
    const composerFocused = !!document.activeElement?.matches?.('input[name="comment"]') && !!document.activeElement?.closest?.('[data-live-comment-form]');
    // Measure keyboard overlap against the live screen itself. Android WebView may
    // resize innerHeight and visualViewport together, so innerHeight - viewport.height
    // can incorrectly become zero while the keyboard still covers the bottom dock.
    const activeBottom = active.getBoundingClientRect().bottom;
    const visibleBottom = viewport ? viewport.offsetTop + viewport.height : window.innerHeight;
    const keyboardInset = composerFocused ? Math.max(0, activeBottom - visibleBottom) : 0;
    active.style.setProperty("--sinatok-keyboard-inset", `${Math.round(keyboardInset)}px`);
    panel.style.setProperty("--sinatok-keyboard-inset", `${Math.round(keyboardInset)}px`);
    document.body.style.setProperty("--sinatok-keyboard-inset", `${Math.round(keyboardInset)}px`);
    // Keep the dock immediately above the app's main navigation when the keyboard is closed.
    const navOffset = !composerFocused && nav && !nav.hidden
      ? Math.max(0, window.innerHeight - nav.getBoundingClientRect().top)
      : 0;
    document.body.style.setProperty("--sinatok-main-nav-offset", `${Math.round(navOffset)}px`);
    active.classList.toggle("st-live-keyboard-open", !!composerFocused);
    panel.classList.toggle("st-live-keyboard-open", !!composerFocused);
  };
  window.addEventListener("resize", syncLiveKeyboardDock, { passive: true });
  window.visualViewport?.addEventListener("resize", syncLiveKeyboardDock, { passive: true });
  window.visualViewport?.addEventListener("scroll", syncLiveKeyboardDock, { passive: true });
  document.addEventListener("focusin", syncLiveKeyboardDock, true);
  document.addEventListener("focusout", () => requestAnimationFrame(syncLiveKeyboardDock), true);

  let activeRoom = null;
  let activeChannel = null;
  let currentUser = null;
  let liveTestCoinModeEnabled = false;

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

  function restoreLiveNavigation() {
    const screen = document.getElementById("sinatok-screen-rooms") || panel.closest("#sinatok-screen-rooms");
    panel.classList.remove("st-live-screen-mode");
    document.body.classList.remove("st-sinatok-live-fullscreen");
    screen?.classList.remove("st-live-screen-mode");
    if (screen) {
      Object.assign(screen.style, {
        position: "", inset: "", width: "", height: "calc(100dvh - 82px)",
        minHeight: "0", maxHeight: "", padding: "", paddingBottom: "100px",
        margin: "", overflow: "auto", zIndex: "", boxSizing: "border-box",
        background: ""
      });
    }
    if (nav) {
      nav.hidden = false;
      nav.removeAttribute("aria-hidden");
      // Clear every inline live-mode override. Leaving opacity/height at zero
      // keeps the main navigation invisible after the live room is closed.
      ["display","visibility","opacity","pointer-events","height","min-height","max-height"].forEach(property => {
        nav.style.removeProperty(property);
      });
    }
    const back = document.getElementById("sinatok-back-button");
    if (back) back.hidden = false;
  }

  function showTab(tab) {
    const liveMode = tab === "live";
    // Keep the body-mounted controls visible only while an active live room is open.
    const activeLive = !!liveRoom && !el("[data-live-active]")?.hidden;
    setLiveActionDockVisible(liveMode && activeLive);
    panel.classList.toggle("st-live-screen-mode", liveMode);
    document.body.classList.toggle("st-sinatok-live-fullscreen", liveMode);
    const screen = document.getElementById("sinatok-screen-rooms") || panel.closest("#sinatok-screen-rooms");
    screen?.classList.toggle("st-live-screen-mode", liveMode);

    if (screen) {
      Object.assign(screen.style, liveMode ? {
        position: "fixed", inset: "0", width: "100vw", height: "100dvh",
        minHeight: "0", maxHeight: "100dvh", padding: "0", paddingBottom: "0",
        margin: "0", overflow: "hidden", zIndex: "25",
        boxSizing: "border-box", background: "#07111a"
      } : {
        position: "", inset: "", width: "", height: "calc(100dvh - 82px)",
        minHeight: "0", maxHeight: "", padding: "", paddingBottom: "100px",
        margin: "", overflow: "auto", zIndex: "", boxSizing: "border-box",
        background: ""
      });
    }

    // The main navigation is a sibling of the screen in the app shell.
    // Hide it regardless of whether the live screen wrapper was found.
    if (nav) {
      nav.hidden = liveMode;
      if (liveMode) {
        nav.setAttribute("aria-hidden", "true");
        ["display","visibility","opacity","pointer-events","height","min-height","max-height"].forEach(p => nav.style.setProperty(p, p === "opacity" ? "0" : p === "pointer-events" ? "none" : p === "visibility" ? "hidden" : p === "display" ? "none" : "0", "important"));
      } else {
        nav.removeAttribute("aria-hidden");
        ["display","visibility","opacity","pointer-events","height","min-height","max-height"].forEach(p => nav.style.removeProperty(p));
      }
    }
    const back = document.getElementById("sinatok-back-button");
    if (back) {
      back.hidden = false;
      if (liveMode) {
        back.style.display = "block";
        back.style.zIndex = "100010";
        back.style.top = "calc(env(safe-area-inset-top) + 12px)";
      } else {
        back.style.removeProperty("z-index");
        back.style.removeProperty("top");
      }
    }
    panel.querySelectorAll("[data-room-tab]").forEach(button => {
      button.classList.toggle("active", button.dataset.roomTab === tab);
    });
    panel.querySelectorAll("[data-room-view]").forEach(view => {
      view.hidden = view.dataset.roomView !== tab;
    });
    if (tab === "chat") loadRooms();
    if (tab === "live") {
      // Measure the visible main navigation after live-screen layout is applied.
      requestAnimationFrame(() => requestAnimationFrame(syncLiveKeyboardDock));
      loadLiveRooms();
    }
    if (tab === "live" && liveRoom && localCameraOn) window.setTimeout(() => resumeLiveCameraIfNeeded(), 350);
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

  let liveRoom = null;
  let liveRoomId = null;
  let liveRoomRole = null;
  let liveIsModerator = false;
  let localCameraOn = false;
  let localMicrophoneOn = false;
  let liveMediaResumePromise = null;
  let liveKitClient = null;
  let liveGiftScoreTimer = null;
  let liveGiftScoreRoomId = null;
  let guestRequestsPollTimer = null;
  let guestApprovalPollTimer = null;
  let guestApprovalCheckBusy = false;

  function stopLiveGiftScoreUpdates() {
    if (liveGiftScoreTimer) clearInterval(liveGiftScoreTimer);
    liveGiftScoreTimer = null;
    liveGiftScoreRoomId = null;
  }

  function applyLiveGiftScores(rows = []) {
    const totals = new Map((rows || []).map(row => [String(row.user_id), Number(row.total_coins || 0)]));
    el("[data-live-stage]")?.querySelectorAll(".st-live-tile[data-participant-id]").forEach(tile => {
      const badge = tile.querySelector(".st-live-gift-score");
      if (!badge) return;
      const total = totals.get(tile.dataset.participantId) || 0;
      badge.textContent = "🪙 " + total.toLocaleString("en-US");
      badge.hidden = total <= 0;
    });
  }

  async function refreshLiveGiftScores(roomId) {
    if (!roomId || roomId !== liveRoomId) return;
    const { data, error } = await client.rpc("get_live_gift_scores", { p_room_id: roomId });
    if (error) {
      console.warn("تعذر تحديث نقاط هدايا البث:", error.message);
      return;
    }
    applyLiveGiftScores(data || []);
  }

  function startLiveGiftScoreUpdates(roomId) {
    stopLiveGiftScoreUpdates();
    liveGiftScoreRoomId = roomId;
    refreshLiveGiftScores(roomId);
    liveGiftScoreTimer = setInterval(() => {
      if (liveGiftScoreRoomId !== liveRoomId || !liveRoom) {
        stopLiveGiftScoreUpdates();
        return;
      }
      refreshLiveGiftScores(roomId);
    }, 3000);
  }

  let liveGiftCatalog = [];
  let selectedLiveGiftRecipient = null;
  let selectedLiveGiftId = null;

  function selectLiveGiftRecipient(participantId, participantName) {
    if (!participantId || !liveRoom || String(participantId) === String(liveRoom.localParticipant?.identity || "")) return;
    selectedLiveGiftRecipient = { id: String(participantId), name: participantName || "مشارك" };
    el("[data-live-gift-target]") && (el("[data-live-gift-target]").textContent = "الهدية إلى: " + selectedLiveGiftRecipient.name);
    el("[data-live-gift-message]") && (el("[data-live-gift-message]").textContent = "تم اختيار المستلم. اختار الهدية من الصندوق.");
    const sendButton = el("[data-live-gift-send]");
    if (sendButton) {
      sendButton.disabled = !selectedLiveGiftId;
      sendButton.textContent = selectedLiveGiftId ? "إرسال الهدية" : "اختار الهدية";
    }
    panel.querySelectorAll(".gift-target-selected").forEach(node => node.classList.remove("gift-target-selected"));
    panel.querySelectorAll("[data-participant-id],[data-gift-recipient]").forEach(node => {
      if (node.dataset.participantId === selectedLiveGiftRecipient.id || node.dataset.giftRecipient === selectedLiveGiftRecipient.id) node.classList.add("gift-target-selected");
    });
  }

  function refreshLiveGiftRecipients() {
    if (!liveRoom) return;
    const participants = [...liveRoom.remoteParticipants.values()].filter(p => p?.identity);
    if (selectedLiveGiftRecipient && !participants.some(p => String(p.identity) === selectedLiveGiftRecipient.id)) {
      selectedLiveGiftRecipient = null;
    }
    const target = el("[data-live-gift-target]");
    if (target) target.textContent = selectedLiveGiftRecipient
      ? "الهدية إلى: " + selectedLiveGiftRecipient.name
      : "اضغط على مربع الضيف أو صورته لاختيار المستلم";
    panel.querySelectorAll("[data-participant-id],[data-gift-recipient]").forEach(node => {
      const id = node.dataset.participantId || node.dataset.giftRecipient;
      node.classList.toggle("gift-target-selected", !!selectedLiveGiftRecipient && id === selectedLiveGiftRecipient.id);
    });
  }

  function showLiveGiftEffect(payload) {
    const stage = el("[data-live-stage]");
    if (!stage || !payload || payload.type !== "sinatok-live-gift") return;
    const emoji = String(payload.emoji || "🎁").slice(0, 8);
    const name = String(payload.name || "هدية").slice(0, 40);
    const sender = String(payload.senderName || "أحد المتابعين").slice(0, 50);
    const recipient = String(payload.recipientName || "ضيف").slice(0, 50);
    const effect = document.createElement("div");
    effect.className = "st-live-gift-effect";
    if (["🎆","🎇","🚀"].includes(emoji)) effect.classList.add("st-gift-fireworks");
    if (["👑","🦁","🏰","💎","🏎️"].includes(emoji)) effect.classList.add("st-gift-royal");
    const main = document.createElement("div");
    main.className = "st-gift-main";
    main.textContent = emoji;
    const caption = document.createElement("div");
    caption.className = "st-gift-caption";
    caption.textContent = sender + " أرسل " + name + " إلى " + recipient;
    effect.append(main, caption);
    const particles = ["💖","✨","⭐","💫",emoji,"🌟"];
    for (let i = 0; i < 12; i++) {
      const particle = document.createElement("span");
      particle.className = "st-gift-particle";
      particle.textContent = particles[i % particles.length];
      particle.style.setProperty("--x", (5 + Math.random() * 90) + "%");
      particle.style.setProperty("--y", (35 + Math.random() * 55) + "%");
      particle.style.setProperty("--dx", ((Math.random() - .5) * 150) + "px");
      particle.style.setProperty("--duration", (1.2 + Math.random() * 1.2) + "s");
      particle.style.setProperty("--delay", (Math.random() * .35) + "s");
      effect.append(particle);
    }
    stage.append(effect);
    window.setTimeout(() => effect.remove(), 3000);
  }

  async function loadLiveGiftCatalog() {
    const giftPanel = el("[data-live-gift-panel]");
    const catalog = el("[data-live-gift-catalog]");
    const message = el("[data-live-gift-message]");
    if (!giftPanel || !catalog) return;
    const { data, error } = await client.from("gift_catalog")
      .select("id,name,emoji,price_coins")
      .eq("active", true)
      .order("price_coins", { ascending: true });
    if (error) {
      if (message) message.textContent = "تعذر تحميل الهدايا: " + error.message;
      return;
    }
    liveGiftCatalog = data || [];
    catalog.replaceChildren();
    selectedLiveGiftId = null;
    liveGiftCatalog.forEach(gift => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "st-live-gift-card";
      const emoji = document.createElement("strong");
      emoji.textContent = gift.emoji || "🎁";
      const name = document.createElement("span");
      name.textContent = gift.name;
      const price = document.createElement("small");
      price.textContent = Number(gift.price_coins || 0).toLocaleString("ar-EG") + " كوين";
      card.append(emoji,name,price);
      card.addEventListener("click", () => {
        selectedLiveGiftId = String(gift.id);
        catalog.querySelectorAll(".st-live-gift-card").forEach(item => item.classList.toggle("selected", item === card));
        const send = el("[data-live-gift-send]");
        if (send) {
          send.disabled = !selectedLiveGiftRecipient;
          send.textContent = "إرسال الهدية";
        }
        if (message) message.textContent = selectedLiveGiftRecipient ? "تم اختيار " + gift.name + "." : "اختار الضيف أولاً بالضغط على مربعه.";
      });
      catalog.append(card);
    });
    if (!liveGiftCatalog.length) catalog.textContent = "لا توجد هدايا مفعّلة حاليًا.";
  }

  async function ensureLiveGiftPanel() {
    let giftPanel = el("[data-live-gift-panel]");
    if (!giftPanel) {
      giftPanel = document.createElement("section");
      giftPanel.className = "st-live-gift-panel";
      giftPanel.dataset.liveGiftPanel = "true";
      giftPanel.hidden = true;
      giftPanel.innerHTML = '<h4>🎁 صندوق الهدايا <button type="button" data-live-gift-close style="float:left;background:#253b43;color:#fff;border:0;border-radius:8px;padding:5px 9px">إغلاق ✕</button></h4><div class="st-test-coin-control" data-test-coin-control hidden><span data-test-coin-label>كوينز تجربة مفتوحة</span><button type="button" data-test-coin-toggle>إيقاف التجربة</button></div><p class="st-live-gift-target" data-live-gift-target>اضغط على مربع الضيف أو صورته لاختيار المستلم</p><div class="st-live-gift-catalog" data-live-gift-catalog><p class="st-live-gift-message">جارٍ تحميل الهدايا...</p></div><form class="st-live-gift-form" data-live-gift-form><input data-live-gift-quantity type="number" min="1" max="1000" step="1" value="1" aria-label="الكمية" required><button type="submit" data-live-gift-send disabled>اختار المستلم والهدية</button></form><p class="st-live-gift-message" data-live-gift-message role="status"></p>';
      const guestGrid = el("[data-live-guest-grid]");
      if (guestGrid) guestGrid.insertAdjacentElement("afterend", giftPanel);
    }
    const testControl = giftPanel.querySelector("[data-test-coin-control]");
    const testToggle = giftPanel.querySelector("[data-test-coin-toggle]");
    const testLabel = giftPanel.querySelector("[data-test-coin-label]");
    const isTestOwner = currentUser?.id === "493ca6a4-5856-49de-9d33-c2a4ff53524c";
    testControl.hidden = !isTestOwner;
    liveTestCoinModeEnabled = false;
    if (isTestOwner) {
      const { data: modeData, error: modeError } = await client.rpc("get_test_coin_mode");
      liveTestCoinModeEnabled = !modeError && modeData?.enabled === true && modeData?.unlimited === true;
      testLabel.textContent = modeError
        ? "تعذر قراءة وضع التجربة — اضغط تشغيل للمحاولة"
        : liveTestCoinModeEnabled ? "👑 رصيد تجربة مفتوح — لا خصم ولا أرباح حقيقية" : "وضع التجربة متوقف";
      testToggle.textContent = liveTestCoinModeEnabled ? "إيقاف التجربة" : "تشغيل التجربة";
      testToggle.onclick = async () => {
        testToggle.disabled = true;
        try {
          const { data, error } = await client.rpc("set_test_coin_mode", { p_enabled: !liveTestCoinModeEnabled });
          if (error) throw error;
          liveTestCoinModeEnabled = data?.enabled === true;
          testLabel.textContent = liveTestCoinModeEnabled ? "👑 رصيد تجربة مفتوح — لا خصم ولا أرباح حقيقية" : "وضع التجربة متوقف";
          testToggle.textContent = liveTestCoinModeEnabled ? "إيقاف التجربة" : "تشغيل التجربة";
        } catch (error) {
          testLabel.textContent = error.message || "تعذر تغيير وضع التجربة";
        } finally {
          testToggle.disabled = false;
        }
      };
    }
    if (giftPanel.dataset.handlersBound === "true") {
      refreshLiveGiftRecipients();
      loadLiveGiftCatalog();
      return giftPanel;
    }
    giftPanel.dataset.handlersBound = "true";
    const form = giftPanel.querySelector("[data-live-gift-form]");
    form.addEventListener("submit", async event => {
      event.preventDefault();
      const recipientId = selectedLiveGiftRecipient?.id;
      const giftId = selectedLiveGiftId;
      const quantity = Number(giftPanel.querySelector("[data-live-gift-quantity]").value);
      const button = giftPanel.querySelector("[data-live-gift-send]");
      const message = giftPanel.querySelector("[data-live-gift-message]");
      const gift = liveGiftCatalog.find(item => String(item.id) === String(giftId));
      if (!liveRoomId || !liveRoom || !recipientId || !gift) {
        message.textContent = "اضغط على مربع الضيف ثم اختار هدية.";
        return;
      }
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 1000) {
        message.textContent = "الكمية لازم تكون من 1 إلى 1000.";
        return;
      }
      const total = Number(gift.price_coins || 0) * quantity;
      if (!window.confirm("إرسال " + quantity + " من " + gift.name + " إلى " + selectedLiveGiftRecipient.name + " مقابل " + total + " كوين؟")) return;
      button.disabled = true;
      message.textContent = "جارٍ إرسال الهدية...";
      try {
        const roomId = liveRoomId;
        const isTestOwner = currentUser?.id === "493ca6a4-5856-49de-9d33-c2a4ff53524c";
        if (isTestOwner && !liveTestCoinModeEnabled) throw new Error("وضع التجربة متوقف أو لم يتم تحميله. شغّله من زر التجربة أولاً.");
        const { data, error } = await client.rpc(isTestOwner ? "send_test_gift" : "send_gift", {
          p_receiver_id: recipientId,
          p_gift_id: giftId,
          p_quantity: quantity,
          p_room_id: roomId
        });
        if (error) throw error;
        if (!data?.success) throw new Error("لم يؤكد الخادم إرسال الهدية.");
        message.textContent = data?.test_mode
          ? "🎁 تم إرسال هدية تجريبية بقيمة " + Number(data.total_coins || total).toLocaleString("ar-EG") + " كوين — بدون خصم أو أرباح حقيقية."
          : "تم إرسال الهدية وخصم " + Number(data.total_coins || total).toLocaleString("ar-EG") + " كوين.";
        const effectMessage = {
          type: "sinatok-live-gift",
          giftId: String(gift.id),
          name: gift.name,
          emoji: gift.emoji || "🎁",
          senderName: currentUser?.user_metadata?.full_name || currentUser?.user_metadata?.name || "أحد المتابعين",
          recipientName: selectedLiveGiftRecipient?.name || "ضيف"
        };
        showLiveGiftEffect(effectMessage);
        try {
          if (liveRoom?.localParticipant) {
            const packet = new TextEncoder().encode(JSON.stringify(effectMessage));
            await liveRoom.localParticipant.publishData(packet, { reliable: true });
          }
        } catch (broadcastError) {
          console.warn("تعذر بث حركة الهدية لباقي المشاهدين:", broadcastError);
        }
        await refreshLiveGiftScores(roomId);
        giftPanel.hidden = true;
      } catch (error) {
        message.textContent = "تعذر إرسال الهدية: " + (error.message || "خطأ غير معروف");
      } finally {
        button.disabled = !(selectedLiveGiftRecipient && selectedLiveGiftId);
      }
    });
    refreshLiveGiftRecipients();
    loadLiveGiftCatalog();
    return giftPanel;
  }
  function clearLiveGiftPanel() {
    el("[data-live-gift-panel]")?.remove();
    liveGiftCatalog = [];
  }

  async function liveRequest(payload) {
    const { data, error } = await client.functions.invoke("livekit-token", { body: payload });
    if (error) {
      // Preserve the useful JSON message returned by the Edge Function.
      if (error.context && typeof error.context.json === "function") {
        try {
          const responseBody = await error.context.json();
          if (responseBody?.error) throw new Error(responseBody.error);
        } catch (bodyError) {
          if (bodyError instanceof Error && bodyError.message !== "Unexpected end of JSON input") {
            if (bodyError.message && bodyError.message !== error.message) throw bodyError;
          }
        }
      }
      throw error;
    }
    if (data?.error) throw new Error(data.error);
    return data;
  }

  function liveStatus(message, error = false) {
    setStatus("[data-live-status]", message, error);
  }

  function clearLiveStage() {
    const stage = el("[data-live-stage]");
    if (stage) {
      // Remove only old media tiles; preserve the two permanent featured seats.
      stage.querySelectorAll(".st-live-tile").forEach(tile => {
        tile.querySelectorAll("video").forEach(video => { video.pause?.(); video.srcObject = null; });
        tile.remove();
      });
      if (!el("[data-live-host-stage]")) {
        stage.innerHTML = '<div class="st-live-main-slot" data-live-host-stage><span class="st-live-slot-label">المضيف</span></div><div class="st-live-main-slot st-live-featured-slot" data-live-featured-guest><span class="st-live-slot-label">الضيف الرئيسي</span></div>';
      }
    }
    el("[data-live-comments]")?.replaceChildren();
    if (el("[data-live-comments-panel]")) el("[data-live-comments-panel]").hidden = true;
    clearLiveGiftPanel();
  }

  const liveParticipantNames = new Map();
  const liveParticipantProfiles = new Map();

  function liveParticipantName(participant) {
    if (!participant) return "ضيف";
    let metadata = {};
    try { metadata = JSON.parse(participant.metadata || "{}"); } catch { /* ignore invalid metadata */ }
    const isUuid = value => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(value || "").trim());
    const profile = liveParticipantProfiles.get(String(participant.identity || "")) || {};
    const candidates = [metadata.display_name, metadata.displayName, metadata.username, metadata.name, profile.display_name, profile.username, liveParticipantNames.get(String(participant.identity)), participant.name];
    return candidates.find(value => value && String(value).trim() !== String(participant.identity || "").trim() && !isUuid(value)) || "ضيف";
  }

  function liveParticipantAvatar(participant) {
    let metadata = {};
    try { metadata = JSON.parse(participant?.metadata || "{}"); } catch { /* ignore invalid metadata */ }
    const profile = liveParticipantProfiles.get(String(participant?.identity || "")) || {};
    const value = profile.avatar_url || metadata.avatar_url || metadata.avatarUrl || "";
    return /^https?:\/\//i.test(String(value)) ? String(value) : "";
  }

  async function loadLiveParticipantNames(room = liveRoom) {
    if (!room || !client?.from) return;
    const userIds = [...new Set([...room.remoteParticipants.values()].map(participant => String(participant.identity || "")).filter(Boolean))];
    if (!userIds.length) return;
    const { data, error } = await client.from("user_profiles").select("user_id,username,display_name,avatar_url").in("user_id", userIds);
    if (error || !data) return;
    data.forEach(profile => {
      liveParticipantProfiles.set(String(profile.user_id), profile);
      const name = profile.display_name || profile.username;
      if (name) liveParticipantNames.set(String(profile.user_id), name);
    });
    el("[data-live-stage]")?.querySelectorAll(".st-live-tile").forEach(tile => {
      const userId = tile.dataset.participantId;
      const participant = room.remoteParticipants.get(userId);
      const label = tile.querySelector("small");
      if (userId && label && participant) label.textContent = liveParticipantName(participant);
    });
    renderGuestSeats(room);
    refreshLiveGiftRecipients();
  }

  function attachLiveTrack(track, participant, local = false) {
    if (!track) return;
    // لا نعرض إلا فيديو المضيف على المسرح؛ فيديو الضيف يذهب إلى مقعده المحدد فقط.
    if (track.kind && String(track.kind).toLowerCase() !== "video") return;
    const isSameLocalParticipant = Boolean(liveRoom?.localParticipant && participant?.identity &&
      participant.identity === liveRoom.localParticipant.identity);
    const isLocalPublisher = liveRoomRole === "host" && Boolean(local || isSameLocalParticipant);
    let target = null;
    if (isLocalPublisher) {
      target = el("[data-live-host-stage]");
    } else {
      let seatNumber = null;
      try { seatNumber = Number(JSON.parse(participant?.metadata || "{}").seatNumber); } catch { /* invalid metadata */ }
      if (Number.isInteger(seatNumber) && seatNumber >= 1 && seatNumber <= 6) {
        if (seatNumber === 1) {
          target = el("[data-live-featured-guest]");
        } else {
          target = el("[data-live-guest-grid]")?.querySelector('[data-seat-number="' + seatNumber + '"]');
        }
        if (!target) return;
        if (seatNumber !== 1 && target.dataset.participantId !== String(participant.identity)) return;
      } else if (liveRoomRole !== "host") {
        // المضيف لا يحمل رقم مقعد؛ اعرض كاميرته في الشاشة الكبيرة الأولى.
        target = el("[data-live-host-stage]");
      } else return;
    }
    if (!target) return;
    const trackSid = track.sid || "";
    [...target.querySelectorAll("video")].forEach(existing => {
      if (existing.dataset.trackSid === trackSid || existing.dataset.participantId === String(participant?.identity || "")) {
        existing.remove();
      }
    });
    const media = track.attach();
    media.autoplay = true;
    media.playsInline = true;
    media.setAttribute("playsinline", "");
    media.setAttribute("webkit-playsinline", "");
    media.muted = true;
    media.defaultMuted = true;
    media.controls = false;
    media.style.cssText = isLocalPublisher ? "display:block;grid-column:1/-1;width:100%;height:auto;min-height:0;aspect-ratio:16/9;object-fit:cover;background:#05090d;border-radius:10px;" : "display:block;width:100%;height:100%;min-height:70px;object-fit:contain;background:#080f17;border-radius:8px;";
    if (trackSid) media.dataset.trackSid = trackSid;
    if (participant?.identity) media.dataset.participantId = String(participant.identity);
    const existingVideo = target.querySelector("video");
    if (existingVideo) existingVideo.remove();
    target.prepend(media);
    const tryPlay = () => {
      const result = media.play?.();
      if (result && typeof result.catch === "function") result.catch(() => {});
    };
    media.addEventListener("loadedmetadata", tryPlay, { once: true });
    media.addEventListener("canplay", tryPlay, { once: true });
    tryPlay();
  }

  async function resumeLiveCameraIfNeeded() {
    if (!liveRoom || !localCameraOn || liveMediaResumePromise) return;
    const room = liveRoom;
    const publication = [...room.localParticipant.videoTrackPublications.values()]
      .find(item => item.track && !item.isMuted);
    const track = publication?.track;
    if (!track) {
      liveStatus("الكاميرا تحتاج إعادة تشغيل من زر الكاميرا.", true);
      return;
    }
    liveMediaResumePromise = (async () => {
      try {
        if (track.mediaStreamTrack?.readyState === "ended" && typeof track.restartTrack === "function") {
          await track.restartTrack();
        }
        if (liveRoom !== room || !localCameraOn) return;
        attachLiveTrack(track, room.localParticipant, true);
        const video = [...(el("[data-live-active]")?.querySelectorAll("video[data-participant-id]") || [])].find(node => node.dataset.participantId === String(room.localParticipant.identity));
        if (video) {
          video.muted = true;
          video.playsInline = true;
          await video.play?.().catch(() => {});
        }
      } catch (error) {
        console.warn("تعذر استعادة كاميرا البث بعد الرجوع:", error);
        liveStatus("الصورة متوقفة؛ اضغط تشغيل الكاميرا مرة واحدة لاستعادتها.", true);
      } finally {
        liveMediaResumePromise = null;
      }
    })();
    return liveMediaResumePromise;
  }

  function attachLiveAudio(track, participant) {
    if (!track || String(track.kind).toLowerCase() !== "audio" || !participant) return;
    if (liveRoom?.localParticipant?.identity === participant.identity) return;
    const active = el("[data-live-active]");
    if (!active) return;
    const sid = track.sid || "";
    if (sid && [...active.querySelectorAll("audio")].some(node => node.dataset.trackSid === sid)) return;
    const audio = track.attach();
    audio.autoplay = true;
    audio.muted = false;
    audio.volume = 1;
    audio.playsInline = true;
    audio.style.cssText = "position:absolute;width:1px;height:1px;opacity:0;pointer-events:none";
    if (sid) audio.dataset.trackSid = sid;
    audio.dataset.participantId = String(participant.identity || "");
    active.append(audio);
    const play = () => { const result = audio.play?.(); if (result?.catch) result.catch(() => {}); };
    audio.addEventListener("canplay", play, { once:true });
    play();
  }

  // بعض متصفحات أندرويد تؤخر الصوت التلقائي حتى أول لمسة؛ أعد المحاولة تلقائيًا عندها.
  document.addEventListener("pointerdown", () => {
    el("[data-live-active]")?.querySelectorAll("audio").forEach(audio => {
      audio.muted = false;
      const result = audio.play?.();
      if (result?.catch) result.catch(() => {});
    });
  }, true);

  function renderGuestSeats(room = liveRoom) {
    const grid = el("[data-live-guest-grid]");
    if (!grid) return;
    grid.replaceChildren();
    const guests = room ? [...room.remoteParticipants.values()].filter(participant => { try { const seat = Number(JSON.parse(participant.metadata || "{}").seatNumber); return Number.isInteger(seat) && seat >= 1 && seat <= 6; } catch { return false; } }) : [];
    // A guest's own participant is local, so include it in the seat grid on that device too.
    if (room?.localParticipant && liveRoomRole === "guest") {
      try {
        const ownSeat = Number(JSON.parse(room.localParticipant.metadata || "{}").seatNumber);
        if (Number.isInteger(ownSeat) && ownSeat >= 1 && ownSeat <= 6 &&
            !guests.some(participant => participant.identity === room.localParticipant.identity)) {
          guests.push(room.localParticipant);
        }
      } catch { /* local participant may not have seat metadata */ }
    }
    const assignedGuests = new Map();
    guests.forEach(participant => {
      let seatNumber = null;
      try { seatNumber = Number(JSON.parse(participant.metadata || "{}").seatNumber); } catch { /* older guests may not have seat metadata */ }
      if (Number.isInteger(seatNumber) && seatNumber >= 1 && seatNumber <= 6 && !assignedGuests.has(seatNumber)) {
        assignedGuests.set(seatNumber, participant);
      }
    });
    for (let i = 1; i <= 6; i++) {
      const participant = assignedGuests.get(i) || null;
      const seat = document.createElement("div");
      seat.className = "st-guest-seat";
      seat.dataset.seatNumber = String(i);
      const number = document.createElement("b");
      number.textContent = String(i);
      const label = document.createElement("span");
      label.textContent = participant ? liveParticipantName(participant) : "مقعد شاغر";
      if (participant) {
        seat.dataset.participantId = String(participant.identity);
        const avatarUrl = liveParticipantAvatar(participant);
        if (avatarUrl) {
          const avatar = document.createElement("img");
          avatar.className = "st-seat-avatar";
          avatar.alt = "";
          avatar.loading = "lazy";
          avatar.src = avatarUrl;
          seat.append(avatar);
        }
      }
      seat.append(number, label);
      if (!participant && (liveRoomRole === "viewer" || liveRoomRole === "host")) {
        const request = document.createElement("button");
        request.type = "button";
        request.className = "st-seat-request";
        request.textContent = "+";
        request.setAttribute("aria-label", liveRoomRole === "host" ? "المقعد رقم " + i + " متاح لطلبات الضيوف" : "طلب الانضمام إلى المقعد رقم " + i);
        request.title = liveRoomRole === "host" ? "متاح لطلبات الضيوف" : "اطلب هذا المقعد";
        if (liveRoomRole === "host") request.disabled = true;
        request.addEventListener("click", event => {
          event.stopPropagation();
          request.disabled = true;
          requestGuestSeat(i).catch(() => { request.disabled = false; });
        });
        seat.append(request);
      }
      if (participant) {
        seat.dataset.giftRecipient = String(participant.identity);
        seat.addEventListener("click", event => {
          if (event.target.closest("button")) return;
          selectLiveGiftRecipient(participant.identity, liveParticipantName(participant));
        });
        seat.style.borderStyle = "solid";
        seat.style.borderColor = "rgba(32,229,223,.7)";
        seat.style.color = "#fff";
        const publications = [...participant.trackPublications.values()];
        const audio = publications.find(pub => String(pub.kind).toLowerCase() === "audio");
        const video = publications.find(pub => String(pub.kind).toLowerCase() === "video");
        const status = document.createElement("span");
        status.className = "st-seat-status";
        status.textContent = (audio ? (audio.isMuted ? "🎤 مكتوم" : "🎤 مفتوح") : "🎤 غير متاح") +
          "  ·  " + (video ? (video.isMuted ? "📷 مغلقة" : "📷 مفتوحة") : "📷 غير متاحة");
        seat.append(status);
      }
      grid.append(seat);
    }
    // إعادة إرفاق الفيديو بعد كل إعادة رسم حتى لا يختفي عند تحديث الأسماء أو حالة الصوت.
    guests.forEach(participant => {
      participant.trackPublications?.forEach(publication => {
        if (String(publication.kind).toLowerCase() === "video" && publication.isSubscribed && publication.track) {
          attachLiveTrack(publication.track, participant, participant === room?.localParticipant);
        }
      });
    });
  }

  function refreshSelfControlLabels() {
    const camera = el("[data-self-camera]");
    const mic = el("[data-self-mic]");
    if (camera) {
      camera.textContent = localCameraOn ? "📷" : "🚫";
      camera.setAttribute("aria-label", localCameraOn ? "إيقاف الكاميرا" : "تشغيل الكاميرا");
      camera.title = localCameraOn ? "إيقاف الكاميرا" : "تشغيل الكاميرا";
      camera.setAttribute("aria-pressed", String(localCameraOn));
    }
    if (mic) {
      mic.textContent = localMicrophoneOn ? "🎙️" : "🔇";
      mic.setAttribute("aria-label", localMicrophoneOn ? "كتم الميكروفون" : "فتح الميكروفون");
      mic.title = localMicrophoneOn ? "كتم الميكروفون" : "فتح الميكروفون";
      mic.setAttribute("aria-pressed", String(localMicrophoneOn));
    }
  }

  async function enableCameraWithFallback() {
    const participant = liveRoom.localParticipant;
    try {
      await participant.setCameraEnabled(true);
      return [...participant.videoTrackPublications.values()]
        .find(item => item.track && !item.isMuted)?.track || null;
    } catch (primaryError) {
      console.warn("LiveKit default camera start failed; trying available devices:", primaryError);
      const devices = await navigator.mediaDevices.enumerateDevices();
      const cameras = devices.filter(device => device.kind === "videoinput" && device.deviceId);
      const attempts = cameras.length ? cameras : [null];
      let lastError = primaryError;
      for (const device of attempts) {
        let track = null;
        try {
          const options = device
            ? { deviceId: { exact: device.deviceId }, resolution: { width: 640, height: 480 } }
            : { resolution: { width: 640, height: 480 } };
          track = await liveKitClient.createLocalVideoTrack(options);
          await participant.publishTrack(track);
          return track;
        } catch (error) {
          lastError = error;
          if (track) {
            try { track.stop(); } catch (_) {}
          }
        }
      }
      throw lastError;
    }
  }

  el("[data-self-camera]")?.addEventListener("click", async () => {
    if (!liveRoom) return;
    const next = !localCameraOn;
    try {
      let enabledTrack = null;
      if (next) enabledTrack = await enableCameraWithFallback();
      else await liveRoom.localParticipant.setCameraEnabled(false);
      localCameraOn = next;
      const stage = el("[data-live-stage]");
      if (stage) {
        stage.querySelectorAll('.st-live-tile[data-local-track="true"]').forEach(tile => {
          tile.querySelectorAll("video").forEach(video => { video.srcObject = null; });
          tile.remove();
        });
      }
      if (next) {
        const publication = [...liveRoom.localParticipant.videoTrackPublications.values()]
          .find(item => item.track && !item.isMuted);
        const track = enabledTrack || publication?.track;
        if (track) attachLiveTrack(track, liveRoom.localParticipant, true);
        else liveStatus("تم تشغيل الكاميرا لكن مسار الفيديو لم يظهر.", true);
      }
      refreshSelfControlLabels();
      liveStatus(next ? "الكاميرا تعمل الآن." : "تم إيقاف الكاميرا.");
    } catch (error) {
      liveStatus("تعذر تشغيل الكاميرا (" + (error.name || "Error") + "): " + (error.message || "راجع إذن الكاميرا من المتصفح."), true);
    }
  });

  el("[data-self-mic]")?.addEventListener("click", async () => {
    if (!liveRoom) return;
    const next = !localMicrophoneOn;
    try {
      await liveRoom.localParticipant.setMicrophoneEnabled(next);
      localMicrophoneOn = next;
      refreshSelfControlLabels();
      liveStatus(next ? "الميكروفون يعمل الآن." : "تم كتم الميكروفون.");
    } catch (error) {
      liveStatus(error.message || "تعذر تغيير حالة الميكروفون.", true);
    }
  });

  function refreshLiveAdminPanel() {
    const panel = el("[data-live-admin-panel]"), select = el("[data-live-admin-target]"), actions = el("[data-live-admin-actions]");
    if (!panel || !select || !actions) return;
    const canManage = liveRoomRole === "host" || liveIsModerator;
    panel.hidden = !canManage;
    if (!canManage || !liveRoom) return;
    const participants = [...liveRoom.remoteParticipants.values()].filter(participant => {
      try { const seat = Number(JSON.parse(participant.metadata || "{}").seatNumber); return Number.isInteger(seat) && seat >= 1 && seat <= 6; }
      catch { return false; }
    });
    const selected = select.value;
    select.replaceChildren(new Option("اختار ضيفًا للإدارة", ""));
    participants.forEach(participant => select.add(new Option(liveParticipantName(participant), participant.identity)));
    if (participants.some(participant => participant.identity === selected)) select.value = selected;
    const drawActions = () => {
      actions.replaceChildren();
      const participant = participants.find(item => item.identity === select.value);
      if (!participant) { const hint = document.createElement("small"); hint.textContent = "اختار ضيفًا لعرض أوامر الإدارة."; actions.append(hint); return; }
      const publications = [...participant.trackPublications.values()];
      const audio = publications.find(pub => String(pub.kind).toLowerCase() === "audio");
      const video = publications.find(pub => String(pub.kind).toLowerCase() === "video");
      const addAction = (label, danger, handler) => {
        const button = document.createElement("button"); button.type = "button"; button.textContent = label;
        if (danger) button.dataset.adminDanger = "true";
        button.addEventListener("click", async () => {
          button.disabled = true;
          try { await handler(); liveStatus("تم تنفيذ أمر الإدارة."); refreshLiveAdminPanel(); renderGuestSeats(); }
          catch (error) { liveStatus(error.message || "تعذر تنفيذ أمر الإدارة.", true); button.disabled = false; }
        });
        actions.append(button);
      };
      addAction("قطع الاتصال", true, async () => liveRequest({ action: "remove_guest", roomId: liveRoomId, targetUserId: participant.identity }));
      if (audio?.trackSid) addAction(audio.isMuted ? "فتح الميكروفون" : "كتم الميكروفون", false, async () =>
        liveRequest({ action: "control_participant_track", roomId: liveRoomId, targetUserId: participant.identity, trackSid: audio.trackSid, trackType: "audio", muted: !audio.isMuted }));
      if (video?.trackSid) addAction(video.isMuted ? "تشغيل الكاميرا" : "إغلاق الكاميرا", false, async () =>
        liveRequest({ action: "control_participant_track", roomId: liveRoomId, targetUserId: participant.identity, trackSid: video.trackSid, trackType: "video", muted: !video.isMuted }));
      addAction("حظر من بثوثي", true, async () => {
        if (!window.confirm("سيُمنع هذا المستخدم من دخول بثوثك الحالية والقادمة فقط. هل تريد المتابعة؟")) return;
        await liveRequest({ action: "ban_guest", roomId: liveRoomId, targetUserId: participant.identity });
        liveStatus("تم حظره من بثوثك.");
      });
    };
    select.onchange = drawActions; drawActions();
  }

  async function refreshModeratorPanel() {
    const panel = el("[data-live-moderator-panel]");
    const list = el("[data-live-moderator-list]");
    if (!panel || !list || liveRoomRole !== "host" || !liveRoomId) return;
    panel.hidden = false;
    list.replaceChildren();
    try {
      const result = await liveRequest({ action: "list_moderators", roomId: liveRoomId });
      const assigned = new Map((result.moderators || []).map(item => [item.userId, item]));
      const participants = liveRoom ? [...liveRoom.remoteParticipants.values()] : [];
      if (!participants.length && !assigned.size) {
        list.textContent = "ادخل مستخدمين للبث أولاً حتى تقدر تعيّن مشرف.";
        return;
      }
      participants.forEach(participant => {
        const userId = participant.identity;
        const row = document.createElement("div");
        row.className = "st-live-request";
        const label = document.createElement("span");
        label.textContent = participant.name || userId;
        const action = document.createElement("button");
        action.type = "button";
        const isModerator = assigned.has(userId);
        action.textContent = isModerator ? "إلغاء الإشراف" : "تعيين مشرف";
        action.addEventListener("click", async () => {
          action.disabled = true;
          try {
            await liveRequest({ action: isModerator ? "remove_moderator" : "assign_moderator", roomId: liveRoomId, moderatorUserId: userId });
            await sendLiveSignal({ type:"sinatok-live-moderator", targetUserId:userId, enabled:!isModerator }, userId).catch(() => {});
            await refreshModeratorPanel();
            liveStatus(isModerator ? "تم إلغاء صلاحية المشرف." : "تم تعيين مشرف البث.");
          } catch (error) {
            liveStatus(error.message || "تعذر تحديث المشرفين.", true);
            action.disabled = false;
          }
        });
        row.append(label, action);
        list.append(row);
      });
      for (const moderator of (result.moderators || [])) {
        if (participants.some(p => p.identity === moderator.userId)) continue;
        const row = document.createElement("div");
        row.className = "st-live-request";
        const label = document.createElement("span");
        label.textContent = moderator.name + " (غير متصل)";
        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "إلغاء الإشراف";
        remove.addEventListener("click", async () => {
          remove.disabled = true;
          try {
            await liveRequest({ action: "remove_moderator", roomId: liveRoomId, moderatorUserId: moderator.userId });
            await refreshModeratorPanel();
          } catch (error) {
            liveStatus(error.message || "تعذر إلغاء المشرف.", true);
            remove.disabled = false;
          }
        });
        row.append(label, remove);
        list.append(row);
      }
    } catch (error) {
      list.textContent = error.message || "تعذر تحميل المشرفين.";
    }
  }

  async function refreshGuestRequests() {
    if (!liveRoomId || liveRoomRole !== "host") return;
    const box = el("[data-live-requests]");
    // لا تعرض رسالة انتظار داخل لوحة الطلبات أثناء التحديث الدوري؛ اتركها هادئة.
    try {
      const data = await liveRequest({ action: "guest_requests", roomId: liveRoomId });
      box.replaceChildren();
      const requestToggle = el("[data-live-requests-toggle]");
      const requestCount = el("[data-live-request-count]");
      if (requestToggle) requestToggle.hidden = liveRoomRole !== "host";
      if (requestCount) requestCount.textContent = String(data.requests?.length || 0);
      if (box.hidden && data.requests?.length) {
        requestToggle?.classList.add("has-pending");
        requestToggle?.setAttribute("aria-label", "طلبات ضيوف جديدة: " + data.requests.length);
      } else {
        requestToggle?.classList.remove("has-pending");
        requestToggle?.setAttribute("aria-label", "طلبات الضيوف");
      }
      if (!data.requests?.length) return;
      data.requests.forEach(request => {
        const row = document.createElement("div");
        row.className = "st-live-request";
        const name = document.createElement("span");
        name.textContent = request.name + (request.seatNumber ? " — المقعد رقم " + request.seatNumber : "");
        const actions = document.createElement("div");
        actions.style.display = "flex";
        actions.style.gap = "6px";
        const approve = document.createElement("button");
        approve.type = "button";
        approve.textContent = "قبول";
        approve.addEventListener("click", async () => {
          approve.disabled = true;
          try {
            const approval = await liveRequest({ action: "approve_guest", roomId: liveRoomId, guestUserId: request.userId });
            await sendLiveSignal({ type:"sinatok-live-guest-approved", targetUserId:request.userId, seatNumber:approval.seatNumber || request.seatNumber }, request.userId).catch(() => {});
            row.remove();
            renderGuestSeats();
            liveStatus("تم قبول الطلب، وسيظهر الضيف تلقائيًا على مقعده.");
          } catch (error) {
            liveStatus(error.message || "تعذر قبول الضيف.", true);
            approve.disabled = false;
          }
        });
        const reject = document.createElement("button");
        reject.type = "button";
        reject.textContent = "رفض";
        reject.style.background = "#8f2938";
        reject.style.color = "#fff";
        reject.addEventListener("click", async () => {
          reject.disabled = true;
          try {
            await liveRequest({ action: "reject_guest", roomId: liveRoomId, guestUserId: request.userId });
            row.remove();
            liveStatus("تم رفض طلب الانضمام.");
          } catch (error) {
            liveStatus(error.message || "تعذر رفض الطلب.", true);
            reject.disabled = false;
          }
        });
        actions.append(approve, reject);
        row.append(name, actions);
        box.append(row);
      });
    } catch (error) {
      box.textContent = error.message || "تعذر تحميل الطلبات.";
    }
  }

  function stopGuestApprovalPolling() {
    if (guestApprovalPollTimer) clearInterval(guestApprovalPollTimer);
    guestApprovalPollTimer = null;
    guestApprovalCheckBusy = false;
  }

  async function requestGuestSeat(seatNumber) {
    if (!liveRoomId || liveRoomRole !== "viewer") return;
    const button = el("[data-live-request-seat]");
    if (button) button.disabled = true;
    try {
      await liveRequest({ action: "request_guest", roomId: liveRoomId, seatNumber });
      if (button) button.hidden = true;
      const checkButton = el("[data-live-check-seat]");
      if (checkButton) checkButton.hidden = false;
      panel.querySelectorAll(".st-seat-request").forEach(item => { item.disabled = true; item.textContent = "✓"; });
      liveStatus("تم إرسال طلبك للمقعد رقم " + seatNumber + ". ستنضم تلقائيًا بعد موافقة صاحب البث.");
      stopGuestApprovalPolling();
      guestApprovalPollTimer = setInterval(() => {
        if (!liveRoom || liveRoomRole !== "viewer" || !liveRoomId) {
          stopGuestApprovalPolling();
          return;
        }
        checkGuestSeat(true);
      }, 2500);
    } catch (error) {
      liveStatus(error.message || "تعذر إرسال الطلب.", true);
      if (button) button.disabled = false;
      throw error;
    }
  }

  async function checkGuestSeat(silent = false) {
    if (!liveRoomId || liveRoomRole !== "viewer" || guestApprovalCheckBusy) return;
    const button = el("[data-live-check-seat]");
    if (button && !silent) button.disabled = true;
    guestApprovalCheckBusy = true;
    const roomId = liveRoomId;
    try {
      const data = await liveRequest({ action: "join_guest", roomId });
      if (roomId !== liveRoomId || liveRoomRole !== "viewer") return;
      stopGuestApprovalPolling();
      const previous = liveRoom;
      liveRoom = null;
      if (previous) await previous.disconnect();
      await connectLiveRoom(data);
    } catch (error) {
      // A 403 here means the host has not approved the request yet.
      // Keep the viewer connected and retry automatically.
      if (!silent) liveStatus(error.message || "لم تتم الموافقة على المقعد بعد.", true);
    } finally {
      guestApprovalCheckBusy = false;
      if (button && !silent) button.disabled = false;
    }
  }

  function appendLiveComment(message, participant = null, own = false) {
    const box = el("[data-live-comments]");
    if (!box) return;
    const content = String(message?.content || "").trim().slice(0, 240);
    if (!content) return;
    box.querySelector(".st-live-comments-empty")?.remove();
    const item = document.createElement("article");
    item.className = "st-live-comment" + (own ? " mine" : "");
    const author = document.createElement("b");
    author.textContent = own ? "أنا" : liveParticipantName(participant);
    const body = document.createElement("p");
    body.textContent = content;
    const time = document.createElement("time");
    time.textContent = new Date(Number(message.sentAt) || Date.now()).toLocaleTimeString("ar-EG", { hour:"2-digit", minute:"2-digit" });
    item.append(author, body, time);
    box.append(item);
    while (box.children.length > 100) box.firstElementChild?.remove();
    box.scrollTop = box.scrollHeight;
  }

  async function sendLiveSignal(message, targetUserId = null) {
    if (!liveRoom?.localParticipant?.publishData) return false;
    const payload = new TextEncoder().encode(JSON.stringify(message));
    await liveRoom.localParticipant.publishData(payload, {
      reliable: true,
      ...(targetUserId ? { destinationIdentities: [targetUserId] } : {})
    });
    return true;
  }

  async function connectLiveRoom(data) {
    if (!liveKitClient) liveKitClient = await import("https://esm.sh/livekit-client@2.25.0");
    const { Room, RoomEvent } = liveKitClient;
    const room = new Room({ adaptiveStream: true, dynacast: true, autoSubscribe: true });
    room.on(RoomEvent.LocalTrackPublished, (publication, participant) => {
      if (publication.kind === "video" && publication.track) {
        attachLiveTrack(publication.track, participant, true);
      }
    });
    if (RoomEvent.DataReceived) {
      room.on(RoomEvent.DataReceived, (payload, participant) => {
        try {
          const message = JSON.parse(new TextDecoder().decode(payload));
          if (message?.type === "sinatok-live-gift") showLiveGiftEffect(message);
          if (message?.type === "sinatok-live-comment") appendLiveComment(message, participant, false);
          if (message?.type === "sinatok-live-guest-approved" &&
              message.targetUserId === room.localParticipant.identity && liveRoomRole === "viewer") {
            checkGuestSeat(true);
          }
          if (message?.type === "sinatok-live-moderator" &&
              message.targetUserId === room.localParticipant.identity) {
            liveIsModerator = !!message.enabled;
            const adminPanel = el("[data-live-admin-panel]");
            if (adminPanel) adminPanel.hidden = !(liveRoomRole === "host" || liveIsModerator);
            const adminToggle = el("[data-live-admin-toggle]");
            if (adminToggle) adminToggle.hidden = !(liveRoomRole === "host" || liveIsModerator);
            const roleLabel = el("[data-live-role]");
            if (roleLabel) roleLabel.textContent = liveIsModerator
              ? (liveRoomRole === "guest" ? "أنت ضيف ومشرف في البث" : "أنت مشرف البث")
              : (liveRoomRole === "guest" ? "أنت ضيف في البث" : "أنت تشاهد البث");
            refreshLiveAdminPanel();
          }
        } catch (error) {
          console.warn("تعذر عرض حركة الهدية:", error);
        }
      });
    }
    room.on(RoomEvent.TrackSubscribed, (track, _publication, participant) => {
      renderGuestSeats(room);
      if (String(track.kind).toLowerCase() === "audio") attachLiveAudio(track, participant);
      else attachLiveTrack(track, participant, false);
      refreshLiveGiftRecipients();
    });
    room.on(RoomEvent.ParticipantConnected, () => { renderGuestSeats(room); loadLiveParticipantNames(room); refreshLiveGiftRecipients(); refreshLiveAdminPanel(); if (liveRoomRole === "host") refreshModeratorPanel(); });
    room.on(RoomEvent.ParticipantDisconnected, participant => {
      // Remove any leftover media tile immediately when a guest leaves.
      if (participant?.identity) {
        el("[data-live-stage]")?.querySelectorAll(".st-live-tile").forEach(tile => {
          if (tile.dataset.participantId === String(participant.identity)) tile.remove();
        });
      }
      renderGuestSeats(room);
      refreshLiveGiftRecipients();
      refreshLiveAdminPanel();
      if (liveRoomRole === "host") refreshModeratorPanel();
    });
    room.on(RoomEvent.TrackMuted, () => { renderGuestSeats(room); refreshLiveAdminPanel(); });
    room.on(RoomEvent.TrackUnmuted, () => { renderGuestSeats(room); refreshLiveAdminPanel(); });
    if (RoomEvent.ParticipantPermissionsChanged) room.on(RoomEvent.ParticipantPermissionsChanged, () => renderGuestSeats(room));
    room.on(RoomEvent.TrackUnsubscribed, track => {
      track.detach().forEach(element => {
        if (element.tagName === "AUDIO") element.remove();
        else element.closest(".st-live-tile")?.remove();
      });
    });
    room.on(RoomEvent.Disconnected, () => {
      if (liveRoom === room) {
        stopLiveGiftScoreUpdates();
        liveRoom = null;
        liveRoomId = null;
        liveRoomRole = null;
        if (guestRequestsPollTimer) { clearInterval(guestRequestsPollTimer); guestRequestsPollTimer = null; }
        stopGuestApprovalPolling();
        liveIsModerator = false;
        localCameraOn = false;
        localMicrophoneOn = false;
        el("[data-live-active]").hidden = true;
        panel.classList.remove("st-live-dock-active");
        setLiveActionDockVisible(false);
        clearLiveStage();
      }
    });
    await room.connect(data.serverUrl, data.token);
    liveRoom = room;
    liveRoomId = data.roomId;
    liveRoomRole = data.role;
    liveIsModerator = !!data.isModerator || data.role === "moderator";
    startLiveGiftScoreUpdates(data.roomId);
    await getUser();
    await ensureLiveGiftPanel();
    refreshLiveGiftRecipients();
    localCameraOn = false;
    localMicrophoneOn = false;
    // Do not request the host camera automatically. On Android, opening the
    // camera before a direct user gesture can fail with NotReadableError or leave
    // the device busy. The host starts it explicitly from the camera control.
    if (data.role === "host") {
      localCameraOn = false;
      liveStatus("البث متصل. اضغط «تشغيل الكاميرا» لبدء ظهور صورتك للمشاهدين.");
    }
    renderGuestSeats(room);
    room.remoteParticipants.forEach(participant => {
      participant.trackPublications.forEach(publication => {
        if (publication.isSubscribed && publication.track) {
          if (String(publication.kind).toLowerCase() === "audio") attachLiveAudio(publication.track, participant);
          else attachLiveTrack(publication.track, participant, false);
        }
      });
    });
    el("[data-live-active]").hidden = false;
    panel.classList.add("st-live-dock-active");
        setLiveActionDockVisible(true);
    const liveCommentsPanel = el("[data-live-comments-panel]");
    const liveCommentForm = el("[data-live-comment-form]");
    if (liveCommentsPanel) liveCommentsPanel.hidden = true;
    if (liveCommentForm) liveCommentForm.hidden = true;
    el("[data-live-comments]").replaceChildren();
    el("[data-live-end]").hidden = data.role !== "host";
    el("[data-live-leave]").hidden = data.role === "host";
    el("[data-live-role]").textContent = data.role === "host" ? "أنت صاحب البث" : data.role === "guest" ? (liveIsModerator ? "أنت ضيف ومشرف في البث" : "أنت ضيف في البث") : data.role === "moderator" ? "أنت مشرف البث" : "أنت تشاهد البث";
    el("[data-live-request-seat]").hidden = true;
    el("[data-live-self-controls]").hidden = !(data.role === "host" || data.role === "guest");
    refreshSelfControlLabels();
    el("[data-live-request-seat]").disabled = false;
    el("[data-live-check-seat]").hidden = true;
    el("[data-live-refresh-requests]").hidden = true;
    el("[data-live-requests-toggle]").hidden = data.role !== "host";
    el("[data-live-requests]").classList.remove("st-requests-open");
    el("[data-live-moderator-panel]").hidden = data.role !== "host";
    el("[data-live-admin-panel]").hidden = !(data.role === "host" || liveIsModerator);
    el("[data-live-admin-toggle]").hidden = !(data.role === "host" || liveIsModerator);
    renderGuestSeats();
    refreshLiveAdminPanel();
    loadLiveParticipantNames(liveRoom);
    if (data.role === "host") await refreshModeratorPanel();
    if (data.role === "host") {
      await refreshGuestRequests();
      if (guestRequestsPollTimer) clearInterval(guestRequestsPollTimer);
      guestRequestsPollTimer = setInterval(() => { if (liveRoomId === data.roomId && liveRoomRole === "host") refreshGuestRequests(); }, 3000);
    }
    liveStatus(data.role === "host" ? "البث بدأ. لديك ٦ مقاعد للضيوف." : data.role === "guest" ? "انضممت كضيف. يمكنك التحكم في الكاميرا والميكروفون." : data.role === "moderator" ? "انضممت كمشرف. يمكنك إدارة صوت وكاميرا الضيوف." : "تم الاتصال بالبث المباشر.");
  }

  // Comments stay visible below the broadcast; they are public live chat, not private messages.
  el("[data-live-tools-toggle]").addEventListener("click", event => {
    const tools = el("[data-live-tools]");
    const opening = tools.hidden;
    tools.hidden = !opening;
    event.currentTarget.setAttribute("aria-expanded", String(opening));
  });
  el("[data-live-admin-toggle]").addEventListener("click", () => {
    const tools = el("[data-live-tools]");
    const admin = el("[data-live-admin-panel]");
    if (!tools || !admin) return;
    const opening = tools.hidden || admin.hidden;
    tools.hidden = !opening;
    admin.hidden = !opening;
    if (opening) admin.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
  });
  el("[data-live-requests-toggle]").addEventListener("click", async () => {
    const box = el("[data-live-requests]");
    const active = el("[data-live-active]");
    // Keep the request dialog outside the hidden secondary-tools drawer.
    if (box && active && box.parentElement !== active) active.append(box);
    if (box) {
      box.hidden = false;
      box.classList.add("st-requests-open");
      await refreshGuestRequests();
    }
  });
  el("[data-live-refresh-requests]").addEventListener("click", () => refreshGuestRequests());

  async function loadLiveRooms() {
    const list = el("[data-live-list]");
    list.replaceChildren();
    const loading = document.createElement("p");
    loading.className = "st-muted";
    loading.textContent = "جارٍ تحميل البثوث...";
    list.append(loading);
    try {
      const data = await liveRequest({ action: "list" });
      list.replaceChildren();
      if (!data.rooms?.length) {
        const empty = document.createElement("p");
        empty.className = "st-muted";
        empty.textContent = "لا توجد بثوث مباشرة الآن.";
        list.append(empty);
        return;
      }
      data.rooms.forEach(room => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "st-live-room";
        const avatar = document.createElement("img");
        avatar.alt = "";
        avatar.src = room.avatarUrl || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Ccircle cx='20' cy='20' r='20' fill='%23313f49'/%3E%3C/svg%3E";
        const details = document.createElement("span");
        const title = document.createElement("b");
        title.textContent = room.title;
        const host = document.createElement("small");
        host.textContent = "بث مباشر بواسطة " + room.hostName;
        details.append(title, host);
        const join = document.createElement("b");
        join.textContent = "مشاهدة";
        button.append(avatar, details, join);
        button.addEventListener("click", async () => {
          button.disabled = true;
          try {
            await getUser();
            const tokenData = await liveRequest({ action: "join", roomId: room.id });
            await connectLiveRoom(tokenData);
          } catch (error) {
            liveStatus(error.message || "تعذر دخول البث.", true);
          } finally {
            button.disabled = false;
          }
        });
        list.append(button);
      });
    } catch (error) {
      list.replaceChildren();
      const message = document.createElement("p");
      message.className = "st-muted";
      message.textContent = error.message || "تعذر تحميل البثوث.";
      list.append(message);
    }
  }

  el("[data-live-start-form]").addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const button = el("[data-live-start]");
    button.disabled = true;
    liveStatus("جارٍ التحقق من عدد المتابعين وتجهيز البث...");
    let startedRoomId = null;
    let startedSuccessfully = false;
    try {
      await getUser();
      const data = await liveRequest({ action: "start", title: form.elements.title.value.trim() });
      startedRoomId = data.roomId;
      liveRoomId = data.roomId;
      liveRoomRole = "host";
      el("[data-live-active]").hidden = false;
      el("[data-live-end]").hidden = false;
      el("[data-live-leave]").hidden = true;
      el("[data-live-role]").textContent = "أنت صاحب البث";
      liveStatus("تم إنشاء البث. جارٍ الاتصال بالكاميرا...");
      await connectLiveRoom(data);
      form.reset();
      startedSuccessfully = true;
    } catch (error) {
      // Keep the host controls visible if the room was created but media connection failed,
      // so the owner can still explicitly end the server-side broadcast.
      if (liveRoom) await liveRoom.disconnect();
      if (startedRoomId) {
        liveRoomId = startedRoomId;
        liveRoomRole = "host";
        el("[data-live-active]").hidden = false;
        panel.classList.add("st-live-dock-active");
        setLiveActionDockVisible(true);
        el("[data-live-end]").hidden = false;
        el("[data-live-leave]").hidden = true;
        el("[data-live-role]").textContent = "البث اتعمل لكن الاتصال لم يكتمل";
      }
      liveStatus(error.message || "تعذر بدء البث.", true);
    } finally {
      button.disabled = false;
    }
    if (startedSuccessfully) await loadLiveRooms();
  });

  el("[data-live-share]").addEventListener("click", async () => {
    if (!liveRoomId || !liveRoom) {
      liveStatus("ابدأ البث أو ادخل إليه أولاً حتى تتمكن من مشاركته.", true);
      return;
    }
    const title = el('[data-live-start-form] input[name="title"]')?.value.trim() || "بث مباشر على SinaTok";
    const shareUrl = "https://sinatok.com/";
    const shareData = {
      title: "🔴 " + title + " | SinaTok LIVE",
      text: "تعال شاهد البث المباشر الآن على سيناتوك: " + title + "\nافتح سيناتوك ثم ادخل إلى قسم البث المباشر.",
      url: shareUrl
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        liveStatus("تم فتح قائمة مشاركة البث.");
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareData.text + "\n" + shareUrl);
        liveStatus("تم نسخ رابط سيناتوك ورسالة دعوة البث. شاركها مع أصدقائك.");
      } else {
        window.prompt("انسخ رسالة دعوة البث:", shareData.text + "\n" + shareUrl);
      }
    } catch (error) {
      if (error?.name !== "AbortError") liveStatus("تعذرت المشاركة من الجهاز. حاول مرة أخرى.", true);
    }
  });

  el("[data-live-end]").addEventListener("click", async () => {
    if (!liveRoomId || liveRoomRole !== "host") return;
    const button = el("[data-live-end]");
    button.disabled = true;
    liveStatus("جارٍ إنهاء البث...");
    try {
      const roomId = liveRoomId;
      stopLiveGiftScoreUpdates();
      if (guestRequestsPollTimer) { clearInterval(guestRequestsPollTimer); guestRequestsPollTimer = null; }
      await liveRequest({ action: "end", roomId });
      if (liveRoom) {
        const room = liveRoom;
        liveRoom = null;
        await room.disconnect();
      }
      liveRoomId = null;
      liveRoomRole = null;
      el("[data-live-active]").hidden = true;
      panel.classList.remove("st-live-dock-active");
        setLiveActionDockVisible(false);
      el("[data-live-end]").hidden = true;
      el("[data-live-leave]").hidden = false;
      clearLiveStage();
      restoreLiveNavigation();
      liveStatus("تم إنهاء البث.");
      await loadLiveRooms();
    } catch (error) {
      liveStatus(error.message || "تعذر إنهاء البث.", true);
    } finally {
      button.disabled = false;
    }
  });

  el("[data-live-leave]").addEventListener("click", async () => {
    if (!liveRoom || !liveRoomId) return;
    const roomId = liveRoomId;
    try {
      await liveRequest({ action: "leave", roomId });
      stopLiveGiftScoreUpdates();
      const room = liveRoom;
      liveRoom = null;
      await room.disconnect();
      liveRoomId = null;
      liveRoomRole = null;
      el("[data-live-active]").hidden = true;
      panel.classList.remove("st-live-dock-active");
        setLiveActionDockVisible(false);
      el("[data-live-end]").hidden = true;
      el("[data-live-leave]").hidden = false;
      clearLiveStage();
      restoreLiveNavigation();
      liveStatus("غادرت البث.");
      await loadLiveRooms();
    } catch (error) {
      liveStatus(error.message || "تعذر مغادرة البث.", true);
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && liveRoom && localCameraOn) window.setTimeout(() => resumeLiveCameraIfNeeded(), 400);
  });
  window.addEventListener("pageshow", () => {
    if (liveRoom && localCameraOn) window.setTimeout(() => resumeLiveCameraIfNeeded(), 400);
  });

  el("[data-live-message-toggle]").addEventListener("click", () => {
    const comments = el("[data-live-comments-panel]");
    const form = el("[data-live-comment-form]");
    const opening = !!comments?.hidden;
    if (comments) comments.hidden = !opening;
    if (form) form.hidden = !opening;
    // Keep the live layout and bottom controls stable. The viewer taps the
    // composer explicitly when ready to type; never force the Android keyboard
    // or scroll the live stage when merely opening Messages.
  });
  el("[data-live-gift-toggle]").addEventListener("click", () => {
    const giftPanel = el("[data-live-gift-panel]");
    if (giftPanel) giftPanel.hidden = !giftPanel.hidden;
  });
  panel.addEventListener("click", event => {
    if (event.target.closest("[data-live-gift-close]")) {
      const giftPanel = el("[data-live-gift-panel]");
      if (giftPanel) giftPanel.hidden = true;
    }
  });
  el("[data-live-request-seat]").addEventListener("click", requestGuestSeat);
  el("[data-live-check-seat]").addEventListener("click", () => checkGuestSeat(false));
  el("[data-live-refresh-requests]").addEventListener("click", refreshGuestRequests);
  el("[data-live-refresh]").addEventListener("click", loadLiveRooms);
  el("[data-live-comment-form]").addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const input = form.elements.comment;
    const button = form.querySelector("button[type='submit']");
    const content = String(input.value || "").trim().slice(0, 240);
    if (!content || !liveRoom?.localParticipant) return;
    button.disabled = true;
    try {
      const message = {
        type:"sinatok-live-comment",
        content,
        sentAt:Date.now(),
        senderId:liveRoom.localParticipant.identity
      };
      const sent = await sendLiveSignal(message);
      if (!sent) throw new Error("اتصال البث غير جاهز لإرسال الرسائل.");
      appendLiveComment(message, liveRoom.localParticipant, true);
      input.value = "";
    } catch (error) {
      liveStatus("تعذر إرسال التعليق: " + (error.message || "حاول مرة أخرى."), true);
    } finally {
      button.disabled = false;
      input.focus();
    }
  });

  client.auth.onAuthStateChange((_event, session) => {
    if (!session?.user) {
      closeRoom();
      stopLiveGiftScoreUpdates();
      if (liveRoom) liveRoom.disconnect();
      el("[data-room-list]").innerHTML = '<p class="st-muted">سجّل الدخول لعرض غرف الدردشة.</p>';
      el("[data-live-list]").innerHTML = '<p class="st-muted">سجّل الدخول لعرض البثوث المباشرة.</p>';
    } else {
      loadRooms();
      loadLiveRooms();
    }
  });

  loadRooms();
}
