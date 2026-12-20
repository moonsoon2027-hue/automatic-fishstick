export function setupDiscoverUI(client) {
  if (!client || document.getElementById("sinatok-discover-panel")) return;
  const app = document.querySelector(".app");
  const nav = document.querySelector(".nav");
  if (!app || !nav) return;

  const panel = document.createElement("section");
  panel.id = "sinatok-discover-panel";
  panel.dir = "rtl";
  panel.style.cssText = "min-height:100%;padding:18px 14px 110px;color:#fff;background:radial-gradient(ellipse at top,rgba(32,229,223,.09),transparent 48%),#070a10;";
  panel.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:16px">
      <div><h2 style="margin:0;color:#20e5df;font-size:23px">استكشاف 🔍</h2><small style="color:#9ba8b5">اكتشف أشخاصًا وفيديوهات جديدة</small></div>
      <span style="color:#e8bd65;font-size:12px">SINATOK</span>
    </div>
    <form data-discover-form style="display:flex;gap:8px;margin-bottom:12px">
      <input data-discover-query type="search" maxlength="80" placeholder="ابحث عن شخص أو فيديو أو #هاشتاج" aria-label="البحث في سيناتوك" style="flex:1;min-width:0;height:48px;padding:0 14px;border:1px solid rgba(32,229,223,.35);border-radius:13px;background:#101923;color:#fff;outline:none">
      <button type="submit" style="min-width:58px;border:0;border-radius:13px;background:linear-gradient(135deg,#20e5df,#087e91);color:#061519;font-weight:900">بحث</button>
    </form>
    <div data-discover-filters style="display:flex;gap:7px;overflow:auto;padding:2px 0 12px">
      <button type="button" data-filter="all" style="white-space:nowrap">الكل</button>
      <button type="button" data-filter="people" style="white-space:nowrap">الأشخاص</button>
      <button type="button" data-filter="videos" style="white-space:nowrap">الفيديوهات</button>
      <button type="button" data-filter="tags" style="white-space:nowrap">الهاشتاجات</button>
    </div>
    <section data-discover-trending style="margin:4px 0 18px">
      <div style="display:flex;align-items:center;justify-content:space-between;margin:0 0 10px">
        <h3 style="margin:0;color:#e8bd65;font-size:17px">🔥 الفيديوهات الرائجة</h3>
        <small style="color:#9ba8b5">الأكثر تفاعلًا مؤخرًا</small>
      </div>
      <div data-discover-trending-list style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px"></div>
      <p data-discover-trending-status role="status" style="color:#9ba8b5;font-size:12px;text-align:center;margin:8px 0"></p>
    </section>
    <p data-discover-status role="status" aria-live="polite" style="min-height:24px;color:#9ba8b5;font-size:13px;text-align:center">اكتب كلمة للبحث عن الحسابات والفيديوهات والهاشتاجات.</p>
    <div data-discover-people hidden>
      <h3 style="font-size:16px;color:#20e5df">الأشخاص</h3>
      <div data-discover-people-list style="display:grid;gap:9px"></div>
    </div>
    <div data-discover-tags hidden>
      <h3 style="font-size:16px;color:#e8bd65">هاشتاجات مرتبطة</h3>
      <div data-discover-tags-list style="display:flex;flex-wrap:wrap;gap:8px"></div>
    </div>
    <div data-discover-videos hidden>
      <h3 style="font-size:16px;color:#20e5df">الفيديوهات</h3>
      <div data-discover-videos-list style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px"></div>
    </div>`;
  app.insertBefore(panel, nav);

  const $ = selector => panel.querySelector(selector);
  const queryInput = $("[data-discover-query]");
  const status = $("[data-discover-status]");
  const peopleSection = $("[data-discover-people]");
  const tagsSection = $("[data-discover-tags]");
  const videosSection = $("[data-discover-videos]");
  const peopleList = $("[data-discover-people-list]");
  const tagsList = $("[data-discover-tags-list]");
  const videosList = $("[data-discover-videos-list]");
  let activeFilter = "all";
  let searchToken = 0;

  const styleFilters = () => {
    loadTrending();
  panel.querySelectorAll("[data-filter]").forEach(button => {
      const active = button.dataset.filter === activeFilter;
      button.style.cssText = "white-space:nowrap;padding:9px 13px;border:1px solid " + (active ? "#20e5df" : "rgba(32,229,223,.2)") + ";border-radius:20px;background:" + (active ? "rgba(32,229,223,.17)" : "#101923") + ";color:" + (active ? "#65fff5" : "#b8c7d0") + ";font-weight:800";
    });
  };
  styleFilters();

  const clearResults = () => {
    peopleList.replaceChildren();
    tagsList.replaceChildren();
    videosList.replaceChildren();
    peopleSection.hidden = true;
    tagsSection.hidden = true;
    videosSection.hidden = true;
  };
  const safeTerm = value => value.trim().replace(/[,%()]/g, " ").replace(/\s+/g, " ").slice(0, 70);
  const showEmpty = message => {
    const empty = document.createElement("p");
    empty.textContent = message;
    empty.style.cssText = "grid-column:1/-1;text-align:center;color:#9ba8b5;padding:12px";
    return empty;
  };

  function renderPerson(profile, badge) {
    const item = document.createElement("button");
    item.type = "button";
    item.style.cssText = "display:flex;align-items:center;gap:11px;width:100%;padding:10px;border:1px solid rgba(32,229,223,.18);border-radius:14px;background:linear-gradient(135deg,#14232d,#0d151e);color:#fff;text-align:right";
    const avatar = document.createElement("img");
    avatar.alt = "";
    avatar.loading = "lazy";
    avatar.src = profile.avatar_url || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Ccircle cx='20' cy='20' r='20' fill='%23313f49'/%3E%3Ccircle cx='20' cy='15' r='7' fill='%23aab8c2'/%3E%3Cpath d='M7 37c1-8 6-12 13-12s12 4 13 12' fill='%23aab8c2'/%3E%3C/svg%3E";
    avatar.style.cssText = "width:48px;height:48px;flex:0 0 48px;border-radius:50%;object-fit:cover;border:2px solid #20d9d2;background:#24313a";
    avatar.onerror = () => { avatar.style.display = "none"; };
    const copy = document.createElement("span");
    copy.style.cssText = "display:flex;flex-direction:column;gap:4px;min-width:0";
    const name = document.createElement("b");
    name.textContent = profile.display_name || profile.username || "مستخدم سيناتوك";
    const username = document.createElement("small");
    username.dir = "ltr";
    username.style.cssText = "color:#9ba8b5;text-align:right";
    username.textContent = profile.username ? "@" + profile.username : "";
    copy.append(name, username);
    if (badge?.is_verified || badge?.is_vip) {
      const mark = document.createElement("small");
      mark.textContent = [badge.is_verified ? "✓ موثّق" : "", badge.is_vip ? "VIP 👑" : ""].filter(Boolean).join(" · ");
      mark.style.color = "#e8bd65";
      copy.append(mark);
    }
    item.append(avatar, copy);
    item.addEventListener("click", () => window.SinaTokOpenPublicProfile?.(profile.user_id));
    return item;
  }

  async function renderVideo(video, profile, metrics = null) {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.style.cssText = "position:relative;display:block;width:100%;aspect-ratio:3/4;padding:0;overflow:hidden;border:1px solid rgba(32,217,210,.28);border-radius:12px;background:#101923;color:#fff;text-align:right";
    const player = document.createElement("video");
    player.src = video.signed_url;
    player.muted = true;
    player.playsInline = true;
    player.preload = "metadata";
    player.style.cssText = "width:100%;height:100%;object-fit:cover;display:block";
    const shade = document.createElement("span");
    shade.style.cssText = "position:absolute;inset:45% 0 0;background:linear-gradient(transparent,rgba(0,0,0,.82));";
    const caption = document.createElement("span");
    caption.textContent = video.caption || "فيديو على سيناتوك";
    caption.style.cssText = "position:absolute;right:7px;left:7px;bottom:8px;font-size:11px;line-height:1.5;text-shadow:0 1px 4px #000;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical";
    if (metrics) {
      const stats = document.createElement("span");
      stats.textContent = "♥ " + Number(metrics.likes || 0).toLocaleString("ar-EG") + "  ·  💬 " + Number(metrics.comments || 0).toLocaleString("ar-EG");
      stats.style.cssText = "position:absolute;top:7px;right:7px;z-index:1;padding:5px 7px;border-radius:9px;background:rgba(0,0,0,.62);color:#fff;font-size:10px";
      tile.append(stats);
    }
    tile.append(player, shade, caption);
    tile.addEventListener("click", () => {
      const viewer = document.createElement("div");
      viewer.style.cssText = "position:fixed;inset:0;z-index:10080;background:#000;display:flex;align-items:center;justify-content:center;padding:14px";
      const close = document.createElement("button");
      close.type = "button";
      close.textContent = "×";
      close.style.cssText = "position:absolute;top:14px;left:14px;z-index:2;width:42px;height:42px;border:0;border-radius:50%;background:#263740;color:#fff;font-size:28px";
      const full = document.createElement("video");
      full.src = video.signed_url;
      full.controls = true;
      full.autoplay = true;
      full.playsInline = true;
      full.style.cssText = "width:100%;max-width:480px;max-height:86dvh;object-fit:contain";
      const byline = document.createElement("p");
      byline.textContent = (profile?.display_name || profile?.username || "مستخدم سيناتوك") + (video.caption ? " · " + video.caption : "");
      byline.style.cssText = "position:absolute;bottom:12px;right:15px;left:15px;color:#fff;text-align:center;font-size:13px";
      const dismiss = () => { full.pause(); viewer.remove(); };
      close.addEventListener("click", dismiss);
      viewer.addEventListener("click", event => { if (event.target === viewer) dismiss(); });
      viewer.append(close, full, byline);
      document.body.append(viewer);
      full.play().catch(() => {});
    });
    return tile;
  }

  async function loadTrending() {
    const list = $("[data-discover-trending-list]");
    const message = $("[data-discover-trending-status]");
    list.replaceChildren();
    message.textContent = "جارٍ تحميل الفيديوهات الرائجة...";
    try {
      const postsResult = await client.from("video_posts")
        .select("id,user_id,storage_path,caption,created_at")
        .order("created_at", { ascending: false })
        .limit(60);
      if (postsResult.error) throw postsResult.error;
      const posts = postsResult.data || [];
      if (!posts.length) {
        message.textContent = "لا توجد فيديوهات منشورة حتى الآن.";
        return;
      }
      const ids = posts.map(post => post.id);
      const [likesResult, commentsResult] = await Promise.all([
        client.from("video_likes").select("video_id").in("video_id", ids).limit(2000),
        client.from("video_comments").select("video_id").in("video_id", ids).limit(2000)
      ]);
      if (likesResult.error) throw likesResult.error;
      if (commentsResult.error) throw commentsResult.error;
      const likes = new Map();
      const comments = new Map();
      (likesResult.data || []).forEach(row => likes.set(row.video_id, (likes.get(row.video_id) || 0) + 1));
      (commentsResult.data || []).forEach(row => comments.set(row.video_id, (comments.get(row.video_id) || 0) + 1));
      const now = Date.now();
      const ranked = posts.map(post => {
        const likeCount = likes.get(post.id) || 0;
        const commentCount = comments.get(post.id) || 0;
        const ageHours = Math.max(1, (now - new Date(post.created_at).getTime()) / 3600000);
        const score = (likeCount * 2 + commentCount * 3 + 1) / Math.pow(ageHours + 2, 0.45);
        return { ...post, metrics: { likes: likeCount, comments: commentCount }, score };
      }).sort((a, b) => b.score - a.score).slice(0, 12);
      const ownerIds = [...new Set(ranked.map(post => post.user_id))];
      const profilesResult = await client.from("user_profiles")
        .select("user_id,username,display_name,avatar_url").in("user_id", ownerIds);
      if (profilesResult.error) throw profilesResult.error;
      const profiles = new Map((profilesResult.data || []).map(profile => [profile.user_id, profile]));
      const prepared = await Promise.all(ranked.map(async post => {
        const signed = await client.storage.from("videos").createSignedUrl(post.storage_path, 3600);
        return signed.error || !signed.data?.signedUrl ? null : { ...post, signed_url: signed.data.signedUrl };
      }));
      const playable = prepared.filter(Boolean);
      for (const post of playable) {
        list.append(await renderVideo(post, profiles.get(post.user_id), post.metrics));
      }
      message.textContent = playable.length
        ? "مرتبة حسب التفاعل وحداثة النشر."
        : "لا توجد فيديوهات قابلة للتشغيل حاليًا.";
    } catch (error) {
      console.error("تعذر تحميل الفيديوهات الرائجة:", error);
      message.textContent = "تعذر تحميل الرائج حاليًا.";
    }
  }

  async function search() {
    const term = safeTerm(queryInput.value);
    const token = ++searchToken;
    clearResults();
    if (term.length < 2) {
      status.textContent = "اكتب حرفين على الأقل لبدء البحث.";
      return;
    }
    status.textContent = "جارٍ البحث...";
    const wantsTag = term.startsWith("#");
    const needle = wantsTag ? term.slice(1) : term;
    const pattern = "%" + needle + "%";
    try {
      let people = [];
      let videos = [];
      if (activeFilter === "all" || activeFilter === "people") {
        const result = await client.from("user_profiles")
          .select("user_id,username,display_name,avatar_url")
          .or("username.ilike." + pattern + ",display_name.ilike." + pattern)
          .limit(20);
        if (result.error) throw result.error;
        people = result.data || [];
      }
      if (activeFilter === "all" || activeFilter === "videos" || activeFilter === "tags") {
        let request = client.from("video_posts")
          .select("id,user_id,storage_path,caption,created_at")
          .ilike("caption", pattern)
          .order("created_at", { ascending: false })
          .limit(24);
        if (wantsTag || activeFilter === "tags") request = request.ilike("caption", "%#" + needle + "%");
        const result = await request;
        if (result.error) throw result.error;
        videos = result.data || [];
      }
      if (token !== searchToken) return;
      if (people.length) {
        const ids = people.map(person => person.user_id);
        const badgeResult = await client.from("account_badges")
          .select("user_id,is_verified,is_vip").in("user_id", ids);
        if (token !== searchToken) return;
        const badges = new Map((badgeResult.data || []).map(row => [row.user_id, row]));
        people.forEach(person => peopleList.append(renderPerson(person, badges.get(person.user_id))));
        peopleSection.hidden = activeFilter === "videos" || activeFilter === "tags";
      } else if (activeFilter === "all" || activeFilter === "people") {
        peopleList.append(showEmpty("لا توجد حسابات مطابقة."));
        peopleSection.hidden = activeFilter !== "all" && activeFilter !== "people";
      }
      const ownerIds = [...new Set(videos.map(video => video.user_id))];
      let profiles = new Map();
      if (ownerIds.length) {
        const result = await client.from("user_profiles")
          .select("user_id,username,display_name,avatar_url")
          .in("user_id", ownerIds);
        if (!result.error) profiles = new Map((result.data || []).map(row => [row.user_id, row]));
      }
      const playable = await Promise.all(videos.map(async video => {
        const signed = await client.storage.from("videos").createSignedUrl(video.storage_path, 3600);
        return signed.error || !signed.data?.signedUrl ? null : { ...video, signed_url: signed.data.signedUrl };
      }));
      if (token !== searchToken) return;
      const validVideos = playable.filter(Boolean);
      for (const video of validVideos) {
        const profile = profiles.get(video.user_id);
        videosList.append(await renderVideo(video, profile));
        const matches = (video.caption || "").match(/#[\p{L}\p{N}_]+/gu) || [];
        matches.forEach(tag => {
          if ([...tagsList.children].some(child => child.dataset.tag === tag)) return;
          const tagButton = document.createElement("button");
          tagButton.type = "button";
          tagButton.dataset.tag = tag;
          tagButton.textContent = tag;
          tagButton.style.cssText = "padding:8px 12px;border:1px solid rgba(232,189,101,.4);border-radius:20px;background:rgba(232,189,101,.08);color:#f3d28d";
          tagButton.addEventListener("click", () => { queryInput.value = tag; activeFilter = "tags"; styleFilters(); search(); });
          tagsList.append(tagButton);
        });
      }
      videosSection.hidden = activeFilter === "people" || (activeFilter === "tags" && !validVideos.length);
      tagsSection.hidden = activeFilter === "people" || activeFilter === "videos" || !tagsList.children.length;
      if (activeFilter === "tags" && !validVideos.length) videosList.append(showEmpty("لا توجد فيديوهات بهذا الهاشتاج."));
      if (activeFilter === "videos" && !validVideos.length) videosList.append(showEmpty("لا توجد فيديوهات مطابقة."));
      if (activeFilter === "all" && !people.length && !validVideos.length) status.textContent = "لم نعثر على نتائج. جرّب كلمة مختلفة.";
      else status.textContent = "تم البحث. اضغط على الحساب لفتح البروفايل أو على الفيديو لمشاهدته.";
    } catch (error) {
      if (token !== searchToken) return;
      status.textContent = "تعذر إكمال البحث: " + (error?.message || "خطأ غير معروف");
    }
  }

  panel.querySelector("[data-discover-form]").addEventListener("submit", event => {
    event.preventDefault();
    search();
  });
  panel.querySelectorAll("[data-filter]").forEach(button => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      styleFilters();
      if (queryInput.value.trim()) search();
      else {
        clearResults();
        status.textContent = "اكتب كلمة للبحث عن الحسابات والفيديوهات والهاشتاجات.";
      }
    });
  });
}
