export function setupAdminUI(client) {
  if (!client || document.getElementById("sinatok-admin-launch")) return;
  const launch = document.createElement("button");
  launch.id = "sinatok-admin-launch";
  launch.type = "button";
  launch.textContent = "👑  لوحة الإدارة";
  launch.style.cssText = "width:100%;margin-top:8px;padding:12px;border:1px solid #d5a83d;border-radius:10px;background:#30260d;color:#ffe29a;font-weight:800;text-align:right;";
  launch.style.display = "none";
  launch.hidden = true;

  const menu = document.querySelector(".sinatok-side-menu");
  if (menu) menu.append(launch);
  else {
    const nav = document.querySelector(".nav");
    if (nav) nav.append(launch);
  }

  const call = async (action, extra = {}) => {
    const { data, error } = await client.functions.invoke("admin-dashboard", {
      body: { action, ...extra }
    });
    if (error) throw error;
    if (data?.error) throw new Error(data.error);
    return data;
  };

  let overlay;
  let activeTab = "overview";
  const make = (tag, text, css) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (css) node.style.cssText = css;
    return node;
  };
  const money = value => "$" + Number(value || 0).toFixed(2);

  function close() {
    overlay?.remove();
    overlay = null;
  }

  async function load(tab) {
    activeTab = tab;
    const content = overlay.querySelector("[data-admin-content]");
    content.replaceChildren(make("p", "جارٍ تحميل البيانات...", "color:#aab8c2;text-align:center;padding:20px;"));
    try {
      if (tab === "overview") {
        const data = await call("overview");
        const metrics = data.metrics || {};
        const cards = [
          ["المستخدمون", metrics.users],
          ["البثوث النشطة", metrics.liveRooms],
          ["طلبات السحب المعلقة", metrics.pendingWithdrawals],
          ["إجمالي الطلبات المعلقة", money(metrics.financial?.pending_withdrawals_usd)],
          ["حصة المنصة المسجلة", money(metrics.financial?.platform_share_usd)],
          ["أرباح المستلمين المسجلة", money(metrics.financial?.recipient_earnings_usd)],
          ["أرباح المضيفين المسجلة", money(metrics.financial?.host_earnings_usd)],
          ["المبالغ المصروفة", money(metrics.financial?.paid_withdrawals_usd)]
        ];
        const grid = make("div", undefined, "display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;");
        cards.forEach(([label, value]) => {
          const card = make("div", undefined, "background:#20313b;border:1px solid #344955;border-radius:12px;padding:13px;min-width:0;");
          card.append(make("small", label, "display:block;color:#aab8c2;margin-bottom:7px;"));
          card.append(make("strong", String(value ?? 0), "display:block;color:#20d9d2;font-size:20px;overflow-wrap:anywhere;"));
          grid.append(card);
        });
        content.replaceChildren(grid, make("p", "لوحة اطلاع فقط في المرحلة الحالية. اعتماد طلبات السحب أو تحويل أموال المنصة غير مفعّل قبل مراجعة دورة الدفع بالكامل.", "color:#ffd88a;line-height:1.7;margin-top:14px;"));
      } else if (tab === "users") {
        const data = await call("users");
        const list = make("div");
        (data.users || []).forEach(user => {
          const row = make("button", undefined, "display:block;width:100%;padding:14px 11px;border:0;border-bottom:1px solid #344955;border-radius:0;background:transparent;color:#fff;text-align:right;cursor:pointer;touch-action:manipulation;position:relative;z-index:1;pointer-events:auto;");
          row.type = "button";
          row.setAttribute("aria-label", "عرض تفاصيل المستخدم " + (user.display_name || user.username || user.user_id));
          row.append(make("strong", user.display_name || user.username || "مستخدم سيناتوك"));
          row.append(make("div", "@" + (user.username || "—"), "color:#aab8c2;font-size:12px;margin-top:5px;"));
          row.append(make("div", "اضغط لعرض التفاصيل ←", "color:#20d9d2;font-size:12px;margin-top:7px;"));
          const showDetails = async () => {
            const content = overlay.querySelector("[data-admin-content]");
            content.replaceChildren(make("p", "جارٍ تحميل تفاصيل المستخدم..."));
            try {
              const details = await call("user_details", { user_id: user.user_id });
              const p = details.user || {};
              const back = make("button", "رجوع لقائمة المستخدمين", "padding:10px 13px;border:1px solid #40545f;border-radius:9px;background:#1c2b34;color:#fff;margin-bottom:12px;");
              back.onclick = () => load("users");
              const panel = make("section", undefined, "padding:14px;border:1px solid #344955;border-radius:12px;background:#20313b;line-height:1.9;");
              [
                ["الاسم", p.display_name || "غير محدد"],
                ["اسم المستخدم", p.username ? "@" + p.username : "غير محدد"],
                ["نبذة", p.bio || "لا توجد نبذة"],
                ["تاريخ إنشاء الحساب", p.created_at ? new Date(p.created_at).toLocaleString("ar-EG") : "غير متاح"],
                ["معرّف الحساب", p.user_id || user.user_id]
              ].forEach(([label, value]) => {
                panel.append(make("div", label, "color:#20d9d2;font-size:12px;margin-top:8px;"));
                panel.append(make("div", String(value), "overflow-wrap:anywhere;"));
              });
              content.replaceChildren(back, panel);
            } catch (error) {
              content.replaceChildren(make("p", "تعذر تحميل التفاصيل: " + (error.message || "خطأ غير معروف"), "color:#ffaaaa;"));
            }
          };
          row.onclick = () => {
            showDetails().catch(error => {
              const content = overlay?.querySelector("[data-admin-content]");
              if (content) content.replaceChildren(make("p", "تعذر فتح تفاصيل المستخدم: " + (error.message || "خطأ غير معروف"), "color:#ffaaaa;line-height:1.7;"));
            });
          };
          list.append(row);
        });
        content.replaceChildren(list.childElementCount ? list : make("p", "لا يوجد مستخدمون."));
      } else if (tab === "streams") {
        const data = await call("streams");
        const list = make("div");
        (data.streams || []).forEach(stream => {
          const row = make("div", undefined, "padding:11px;border-bottom:1px solid #344955;");
          row.append(make("strong", stream.title || "بث مباشر"));
          row.append(make("div", (stream.display_name || stream.username || "مستخدم") + " · " + (stream.is_live ? "مباشر الآن" : "انتهى"), "color:#aab8c2;font-size:13px;margin-top:5px;"));
          row.append(make("div", stream.id, "color:#82949e;font-size:10px;overflow-wrap:anywhere;margin-top:4px;"));
          list.append(row);
        });
        content.replaceChildren(list.childElementCount ? list : make("p", "لا توجد بثوث."));
      } else if (tab === "withdrawals") {
        const data = await call("withdrawals");
        const list = make("div");
        (data.withdrawals || []).forEach(item => {
          const row = make("section", undefined, "padding:12px;margin-bottom:9px;border:1px solid #344955;border-radius:12px;background:#20313b;");
          row.append(make("strong", money(item.amount_usd) + " · " + (item.status || "—")));
          row.append(make("div", (item.display_name || item.username || "مستخدم") + " · " + (item.payout_method || "طريقة غير محددة"), "color:#c0cbd1;margin-top:6px;"));
          row.append(make("div", "بيانات الدفع: " + (item.payout_details || "—"), "color:#aab8c2;font-size:12px;overflow-wrap:anywhere;margin-top:5px;"));
          row.append(make("div", "رقم الطلب: " + item.id, "color:#82949e;font-size:10px;overflow-wrap:anywhere;margin-top:5px;"));
          list.append(row);
        });
        content.replaceChildren(list.childElementCount ? list : make("p", "لا توجد طلبات سحب."));
      }
    } catch (error) {
      content.replaceChildren(make("p", "تعذر تحميل البيانات: " + (error.message || "خطأ غير معروف"), "color:#ffaaaa;line-height:1.7;"));
    }
  }

  function open() {
    if (overlay) return;
    overlay = make("div", undefined, "position:fixed;inset:0;z-index:12000;background:#09151d;color:#fff;direction:rtl;padding:12px;overflow:auto;font-family:inherit;");
    const header = make("header", undefined, "display:flex;flex-direction:column;align-items:stretch;gap:8px;max-width:760px;margin:0 auto 14px;padding:8px 0;position:sticky;top:0;z-index:3;background:#09151d;");
    header.append(make("h2", "👑 إدارة سيناتوك", "margin:8px 0;font-size:21px;"));
    const headerActions = make("div", undefined, "display:flex;align-items:stretch;gap:8px;width:100%;");
    const backBtn = make("button", "رجوع للتطبيق ←", "flex:1;min-height:46px;padding:11px 14px;border:2px solid #d5a83d;border-radius:10px;background:#30260d;color:#ffe29a;font-size:15px;font-weight:900;cursor:pointer;touch-action:manipulation;");
    backBtn.type = "button";
    backBtn.setAttribute("aria-label", "الرجوع إلى التطبيق");
    backBtn.onclick = close;
    const closeBtn = make("button", "إغلاق", "flex:0 0 auto;min-height:46px;padding:11px 16px;border:0;border-radius:10px;background:#30414b;color:#fff;font-size:14px;font-weight:700;cursor:pointer;touch-action:manipulation;");
    closeBtn.type = "button";
    closeBtn.onclick = close;
    headerActions.append(backBtn, closeBtn);
    header.append(headerActions);
    const tabs = make("div", undefined, "display:flex;gap:7px;overflow:auto;max-width:760px;margin:0 auto 12px;");
    [["overview","نظرة عامة"],["users","المستخدمون"],["streams","البثوث"],["withdrawals","طلبات السحب"]].forEach(([id,label]) => {
      const btn = make("button", label, "flex:0 0 auto;padding:10px 12px;border:1px solid #40545f;border-radius:9px;background:#1c2b34;color:#fff;");
      btn.onclick = () => load(id);
      tabs.append(btn);
    });
    const content = make("main", undefined, "max-width:760px;margin:0 auto;padding-bottom:110px;");
    content.dataset.adminContent = "true";
    const bottomActions = make("div", undefined, "position:fixed;left:12px;right:12px;bottom:0;z-index:12002;max-width:736px;margin:0 auto;padding:10px 0 calc(10px + env(safe-area-inset-bottom));background:#09151d;border-top:1px solid #40545f;");
    const bottomBackBtn = make("button", "رجوع للتطبيق ←", "display:block;width:100%;min-height:52px;padding:13px 16px;border:2px solid #d5a83d;border-radius:12px;background:#30260d;color:#ffe29a;font-size:16px;font-weight:900;cursor:pointer;touch-action:manipulation;");
    bottomBackBtn.type = "button";
    bottomBackBtn.onclick = close;
    bottomActions.append(bottomBackBtn);
    overlay.append(header, tabs, content, bottomActions);
    document.body.append(overlay);
    load(activeTab);
  }

  launch.addEventListener("click", open);
  const refreshAdminVisibility = async () => {
    launch.hidden = true;
    try {
      const overview = await call("overview");
      if (overview?.role !== "super_admin") throw new Error("غير مصرح");
      launch.hidden = false;
      launch.style.display = "block";
    } catch {
      launch.hidden = true;
      launch.style.display = "none";
      close();
    }
  };
  client.auth.onAuthStateChange((_event, session) => {
    if (session) queueMicrotask(refreshAdminVisibility);
    else {
      launch.hidden = true;
      close();
    }
  });
  refreshAdminVisibility();
}