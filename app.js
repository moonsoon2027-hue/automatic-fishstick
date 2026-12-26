let setupRoomsUI = null;
let setupAdminUI = null;
let setupDiscoverUI = null;
const supabaseUrl = window.SINATOK_SUPABASE_URL;
const publishableKey = window.SINATOK_SUPABASE_PUBLISHABLE_KEY;

const fileInput = document.querySelector("#video-file");
const statusElement = document.querySelector("#upload-status");
const uploadedVideos = document.querySelector("#uploaded-videos");
const uploadButtons = document.querySelectorAll("[data-upload-trigger]");
let currentVideoUserId = null;

function appendAccountBadges(target, badges) {
  target.querySelector(".sinatok-account-badges")?.remove();
  if (!badges?.is_verified && !badges?.is_vip) return;
  const wrap = document.createElement("span");
  wrap.className = "sinatok-account-badges";
  wrap.style.cssText = "display:inline-flex;align-items:center;gap:5px;margin-inline-start:6px;vertical-align:middle;";
  if (badges.is_verified) {
    const verified = document.createElement("span");
    verified.textContent = "✓";
    verified.title = "حساب رسمي موثّق";
    verified.setAttribute("aria-label", "حساب رسمي موثّق");
    verified.style.cssText = "display:inline-flex;align-items:center;justify-content:center;width:17px;height:17px;border-radius:50%;background:#168bff;color:#fff;font-size:12px;font-weight:900;line-height:1;";
    wrap.append(verified);
  }
  if (badges.is_vip) {
    const vip = document.createElement("span");
    vip.textContent = "VIP 👑";
    vip.title = badges.is_lifetime ? "عضوية VIP مدى الحياة" : "عضوية VIP";
    vip.setAttribute("aria-label", vip.title);
    vip.setAttribute("aria-label", "عضوية VIP");
    vip.style.cssText = "display:inline-flex;align-items:center;padding:2px 6px;border-radius:7px;background:linear-gradient(135deg,#ffe08a,#c78a18);color:#392400;font-size:10px;font-weight:900;white-space:nowrap;";
    wrap.append(vip);
  }
  target.append(wrap);
}

async function openPublicProfile(client, userId) {
  if (!userId) return;
  let overlay = document.getElementById("sinatok-public-profile");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "sinatok-public-profile";
    overlay.style.cssText = "position:fixed;inset:0;z-index:10050;background:rgba(0,0,0,.82);display:flex;align-items:flex-start;justify-content:center;padding:8px 12px;direction:rtl;";
    overlay.innerHTML = `
      <section style="width:min(100%,420px);max-height:94dvh;overflow:auto;background:#17232b;color:#fff;border:1px solid #20d9d2;border-radius:18px;padding:12px;text-align:center;position:relative;">
        <button type="button" data-profile-close style="position:absolute;top:10px;left:10px;border:0;border-radius:50%;width:36px;height:36px;background:#30414b;color:#fff;font-size:22px;">×</button>
        <img data-public-avatar alt="الصورة الشخصية" style="width:112px;height:112px;object-fit:cover;border-radius:50%;border:3px solid #20d9d2;margin:4px auto 4px;display:block;background:#24313a;">
        <h3 data-public-name style="margin:8px 0;color:#fff;">الملف الشخصي</h3>
        <p data-public-username style="margin:0 0 8px;color:#aebdc7;" dir="ltr"></p>
        <p data-public-bio style="margin:8px 0 12px;color:#e1e8ec;overflow-wrap:anywhere;"></p>
        <button type="button" data-public-follow style="display:block;width:100%;min-height:44px;margin:0 0 14px;padding:10px;background:#20d9d2;color:#071519;border:0;border-radius:10px;font-weight:800;font-size:16px;">متابعة</button>
        <button type="button" data-public-message hidden style="display:block;width:100%;min-height:44px;margin:0 0 14px;padding:10px;background:#102b36;color:#20e5df;border:1px solid #20e5df;border-radius:10px;font-weight:800;font-size:16px;">✉ مراسلة</button>
        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;">
          <div style="background:rgba(255,255,255,.07);padding:10px 3px;border-radius:10px;"><b data-public-followers style="display:block;color:#20d9d2;font-size:19px;">0</b><small>المتابعون</small></div>
          <div style="background:rgba(255,255,255,.07);padding:10px 3px;border-radius:10px;"><b data-public-following style="display:block;color:#20d9d2;font-size:19px;">0</b><small>يتابع</small></div>
          <div style="background:rgba(255,255,255,.07);padding:10px 3px;border-radius:10px;"><b data-public-likes style="display:block;color:#20d9d2;font-size:19px;">0</b><small>الإعجابات</small></div>
        </div>
        <h4 style="margin:18px 0 10px;text-align:right;color:#20d9d2;">فيديوهات الحساب</h4>
        <div data-public-videos style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;text-align:initial;"></div>
        <p data-public-status role="status" style="color:#aebdc7;margin:14px 0 0;"></p>
      </section>`;
    overlay.addEventListener("click", event => {
      if (event.target === overlay || event.target.closest("[data-profile-close]")) overlay.remove();
    });
    document.body.append(overlay);
  }
  const el = selector => overlay.querySelector(selector);
  el("[data-public-status]").textContent = "جارٍ تحميل البروفايل...";
  el("[data-public-name]").textContent = "الملف الشخصي";
  el("[data-public-username]").textContent = "";
  el("[data-public-bio]").textContent = "";
  el("[data-public-followers]").textContent = "…";
  el("[data-public-following]").textContent = "…";
  el("[data-public-likes]").textContent = "…";
  const followButton = el("[data-public-follow]");
  followButton.hidden = true;
  followButton.disabled = true;
  try {
    const [{ data: authData, error: authError }, profileResult, badgesResult, followersResult, followingResult, videosResult] = await Promise.all([
      client.auth.getUser(),
      client.from("user_profiles").select("username,display_name,avatar_url,bio").eq("user_id", userId).maybeSingle(),
      client.from("account_badges").select("is_verified,is_vip,is_lifetime").eq("user_id", userId).maybeSingle(),
      client.from("user_follows").select("follower_id", {count:"exact",head:true}).eq("following_id", userId),
      client.from("user_follows").select("following_id", {count:"exact",head:true}).eq("follower_id", userId),
      client.from("video_posts").select("id,storage_path,caption,created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(60)
    ]);
    if (authError) throw authError;
    if (profileResult.error) throw profileResult.error;
    if (badgesResult.error) throw badgesResult.error;
    if (followersResult.error) throw followersResult.error;
    if (followingResult.error) throw followingResult.error;
    if (videosResult.error) throw videosResult.error;
    const profile = profileResult.data || {};
    const messageButton = el("[data-public-message]");
    messageButton.hidden = !!authData?.user && authData.user.id === userId;
    messageButton.onclick = () => {
      if (typeof window.SinaTokOpenPrivateMessages === "function") {
        window.SinaTokOpenPrivateMessages({
          user_id: userId,
          username: profile.username || "",
          display_name: profile.display_name || profile.username || "مستخدم سيناتوك",
          avatar_url: profile.avatar_url || ""
        });
      }
    };
    el("[data-public-avatar]").src = profile.avatar_url || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Ccircle cx='20' cy='20' r='20' fill='%23313f49'/%3E%3Ccircle cx='20' cy='15' r='7' fill='%23aab8c2'/%3E%3Cpath d='M7 37c1-8 6-12 13-12s12 4 13 12' fill='%23aab8c2'/%3E%3C/svg%3E";
    el("[data-public-name]").textContent = profile.display_name || profile.username || "مستخدم سيناتوك";
    appendAccountBadges(el("[data-public-name]"), badgesResult.data);
    el("[data-public-username]").textContent = profile.username ? "@" + profile.username : "";
    el("[data-public-bio]").textContent = profile.bio || "";
    const profileVideos = videosResult.data || [];
    const videoIds = profileVideos.map(video => video.id);
    const profileGrid = el("[data-public-videos]");
    profileGrid.replaceChildren();
    if (!profileVideos.length) {
      const empty = document.createElement("p");
      empty.textContent = "لا توجد فيديوهات منشورة حتى الآن.";
      empty.style.cssText = "grid-column:1/-1;color:#aebdc7;padding:14px 4px;text-align:center;";
      profileGrid.append(empty);
    } else {
      const playableProfileVideos = await Promise.all(profileVideos.map(async video => {
        const { data: signedData, error: signedError } = await client.storage
          .from("videos").createSignedUrl(video.storage_path, 60 * 60);
        return signedError || !signedData?.signedUrl
          ? null
          : { ...video, signed_url: signedData.signedUrl };
      }));
      playableProfileVideos.filter(Boolean).forEach(video => {
        const tile = document.createElement("button");
        tile.type = "button";
        tile.style.cssText = "position:relative;display:block;width:100%;aspect-ratio:3/4;padding:0;overflow:hidden;border:1px solid rgba(32,217,210,.35);border-radius:8px;background:#0a1117;color:white;";
        const preview = document.createElement("video");
        preview.src = video.signed_url;
        preview.muted = true;
        preview.playsInline = true;
        preview.preload = "metadata";
        preview.style.cssText = "width:100%;height:100%;object-fit:cover;display:block;";
        const playMark = document.createElement("span");
        playMark.textContent = "▶";
        playMark.style.cssText = "position:absolute;inset:auto 7px 7px auto;background:#071519cc;border-radius:20px;padding:3px 8px;font-size:13px;";
        tile.append(preview, playMark);
        tile.setAttribute("aria-label", video.caption || "تشغيل فيديو");
        tile.addEventListener("click", () => {
          let activeIndex = playableProfileVideos.findIndex(item => String(item.id) === String(video.id));
          if (activeIndex < 0) activeIndex = 0;
          const viewer = document.createElement("div");
          viewer.style.cssText = "position:fixed;inset:0;z-index:10070;background:rgba(0,0,0,.98);display:flex;align-items:center;justify-content:center;padding:12px;direction:rtl;touch-action:none;overscroll-behavior-y:contain;";
          const close = document.createElement("button");
          close.type = "button";
          close.textContent = "×";
          close.setAttribute("aria-label", "إغلاق الفيديو");
          close.style.cssText = "position:absolute;top:14px;left:14px;z-index:3;width:42px;height:42px;border:0;border-radius:50%;background:#263740;color:#fff;font-size:28px;";
          const fullPlayer = document.createElement("video");
          fullPlayer.controls = true;
          fullPlayer.autoplay = true;
          fullPlayer.playsInline = true;
          fullPlayer.style.cssText = "width:100%;max-width:480px;height:88dvh;max-height:88dvh;object-fit:contain;background:#000;border-radius:12px;";
          const positionLabel = document.createElement("div");
          positionLabel.style.cssText = "position:absolute;bottom:12px;right:0;left:0;text-align:center;color:#fff;font-size:12px;text-shadow:0 1px 4px #000;pointer-events:none;";
          let pointerStartY = 0;
          let pointerStartX = 0;
          let activePointerId = null;
          const showVideoAt = index => {
            if (!playableProfileVideos.length) return;
            activeIndex = (index + playableProfileVideos.length) % playableProfileVideos.length;
            const selected = playableProfileVideos[activeIndex];
            fullPlayer.pause();
            fullPlayer.src = selected.signed_url;
            fullPlayer.load();
            fullPlayer.play().catch(() => {});
            positionLabel.textContent = (activeIndex + 1).toLocaleString("ar-EG") + " / " + playableProfileVideos.length.toLocaleString("ar-EG") + (selected.caption ? " · " + selected.caption : "");
          };
          const closeViewer = () => { fullPlayer.pause(); fullPlayer.removeAttribute("src"); viewer.remove(); };
          close.addEventListener("click", closeViewer);
          viewer.addEventListener("click", event => { if (event.target === viewer) closeViewer(); });
          const nextVideo = document.createElement("button");
          nextVideo.type = "button";
          nextVideo.textContent = "الفيديو التالي ⌃";
          nextVideo.setAttribute("aria-label", "تشغيل الفيديو التالي");
          nextVideo.style.cssText = "position:absolute;right:14px;bottom:58px;z-index:4;border:1px solid #20d9d2;border-radius:22px;padding:10px 15px;background:#071519e8;color:#fff;font-size:14px;";
          nextVideo.addEventListener("click", () => showVideoAt(activeIndex + 1));
          const previousVideo = document.createElement("button");
          previousVideo.type = "button";
          previousVideo.textContent = "⌄ الفيديو السابق";
          previousVideo.setAttribute("aria-label", "تشغيل الفيديو السابق");
          previousVideo.style.cssText = "position:absolute;left:14px;bottom:58px;z-index:4;border:1px solid #d6ad55;border-radius:22px;padding:10px 15px;background:#071519e8;color:#fff;font-size:14px;";
          previousVideo.addEventListener("click", () => showVideoAt(activeIndex - 1));
          viewer.addEventListener("pointerdown", event => {
            if (event.target === close || event.target === nextVideo || event.target === previousVideo || event.button !== 0) return;
            activePointerId = event.pointerId;
            pointerStartY = event.clientY;
            pointerStartX = event.clientX;
          }, true);
          viewer.addEventListener("pointerup", event => {
            if (activePointerId === null || event.pointerId !== activePointerId) return;
            const deltaY = event.clientY - pointerStartY;
            const deltaX = event.clientX - pointerStartX;
            activePointerId = null;
            if (Math.abs(deltaY) > 45 && Math.abs(deltaY) > Math.abs(deltaX)) {
              showVideoAt(activeIndex + (deltaY < 0 ? 1 : -1));
            }
          }, true);
          viewer.addEventListener("pointercancel", () => { activePointerId = null; }, true);
          viewer.addEventListener("wheel", event => {
            if (event.deltaY < -25) showVideoAt(activeIndex + 1);
          }, { passive: true });
          viewer.append(close, fullPlayer, previousVideo, nextVideo, positionLabel);
          document.body.append(viewer);
          showVideoAt(activeIndex);
        });
        profileGrid.append(tile);
      });
      if (!profileGrid.children.length) {
        const failed = document.createElement("p");
        failed.textContent = "تعذر تجهيز فيديوهات هذا الحساب للمشاهدة.";
        failed.style.cssText = "grid-column:1/-1;color:#aebdc7;padding:14px 4px;text-align:center;";
        profileGrid.append(failed);
      }
    }
    let likesCount = 0;
    if (videoIds.length) {
      const likesResult = await client.from("video_likes").select("id",{count:"exact",head:true}).in("video_id",videoIds);
      if (likesResult.error) throw likesResult.error;
      likesCount = likesResult.count || 0;
    }
    let followersCount = Number(followersResult.count || 0);
    el("[data-public-followers]").textContent = followersCount.toLocaleString("ar-EG");
    el("[data-public-following]").textContent = Number(followingResult.count || 0).toLocaleString("ar-EG");
    el("[data-public-likes]").textContent = Number(likesCount).toLocaleString("ar-EG");

    const currentUser = authData?.user;
    if (currentUser && currentUser.id !== userId) {
      followButton.hidden = false;
      const existingFollow = await client.from("user_follows")
        .select("follower_id").eq("follower_id", currentUser.id)
        .eq("following_id", userId).maybeSingle();
      if (existingFollow.error) throw existingFollow.error;
      let isFollowing = !!existingFollow.data;
      const renderFollowButton = () => {
        followButton.textContent = isFollowing ? "إلغاء المتابعة" : "متابعة";
        followButton.style.background = isFollowing ? "#30414b" : "#20d9d2";
        followButton.style.color = "#fff";
        followButton.disabled = false;
      };
      renderFollowButton();
      followButton.onclick = async () => {
        if (followButton.disabled) return;
        followButton.disabled = true;
        followButton.textContent = "جارٍ التنفيذ...";
        try {
          if (isFollowing) {
            const { error } = await client.from("user_follows").delete()
              .eq("follower_id", currentUser.id).eq("following_id", userId);
            if (error) throw error;
            isFollowing = false;
            followersCount = Math.max(0, followersCount - 1);
          } else {
            const { error } = await client.from("user_follows")
              .insert({ follower_id: currentUser.id, following_id: userId });
            if (error) throw error;
            isFollowing = true;
            followersCount += 1;
          }
          el("[data-public-followers]").textContent = followersCount.toLocaleString("ar-EG");
          el("[data-public-status]").textContent = isFollowing ? "تمت المتابعة بنجاح" : "تم إلغاء المتابعة";
          renderFollowButton();
        } catch (error) {
          el("[data-public-status]").textContent = "تعذر تنفيذ الطلب: " + error.message;
          renderFollowButton();
        }
      };
    }
    el("[data-public-status]").textContent = "";
  } catch (error) {
    el("[data-public-status]").textContent = "تعذر تحميل البروفايل: " + error.message;
  }
}

// تشغيل فيديو واحد عند ظهوره داخل مساحة العرض، وإيقافه عند مغادرتها.
let videoAutoplayObserver = null;

function observeVideoAutoplay(player) {
  if (!("IntersectionObserver" in window)) return;
  if (!videoAutoplayObserver) {
    videoAutoplayObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const video = entry.target;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
          const playResult = video.play();
          if (playResult && typeof playResult.catch === "function") {
            playResult.catch(() => {});
          }
        } else {
          video.pause();
        }
      });
    }, { threshold: [0, 0.25, 0.6, 0.8, 1] });
  }
  videoAutoplayObserver.observe(player);
}

// افتح صوت فيديو الخلاصة افتراضيًا، وأعد محاولة التشغيل عند أول تفاعل
// لأن متصفحات أندرويد تمنع التشغيل التلقائي بالصوت قبل تفاعل المستخدم.
let sinatokFeedAudioUnlocked = false;
document.addEventListener("pointerdown", () => {
  if (sinatokFeedAudioUnlocked) return;
  sinatokFeedAudioUnlocked = true;
  const players = [...document.querySelectorAll(".video-player")];
  const visiblePlayer = players
    .map(video => ({ video, rect: video.getBoundingClientRect() }))
    .filter(item => item.rect.bottom > 0 && item.rect.top < window.innerHeight)
    .sort((a, b) => {
      const visible = item => Math.max(0, Math.min(item.rect.bottom, window.innerHeight) - Math.max(item.rect.top, 0));
      return visible(b) - visible(a);
    })[0]?.video;
  if (!visiblePlayer) return;
  visiblePlayer.muted = false;
  visiblePlayer.defaultMuted = false;
  const playResult = visiblePlayer.play?.();
  if (playResult && typeof playResult.catch === "function") playResult.catch(() => {});
  const card = visiblePlayer.closest(".video");
  const soundButton = card?.querySelector("button[aria-label=\"تشغيل أو كتم صوت الفيديو\"]");
  if (soundButton) soundButton.textContent = "🔊";
}, { capture: true, passive: true });

// مساحة تمرير رأسية مستقلة تعرض فيديوًا واحدًا في كل مرة.
(function setupVideoFeedLayout() {
  if (document.getElementById("sinatok-video-feed-style")) return;
  const style = document.createElement("style");
  style.id = "sinatok-video-feed-style";
  style.textContent = `
    .app {
      height: 100dvh;
      min-height: 100dvh;
      overflow: hidden;
    }
    #uploaded-videos {
      position: absolute;
      top: 0;
      right: 0;
      bottom: 82px;
      left: 0;
      z-index: 5;
      display: flex;
      flex-direction: column;
      height: auto;
      min-height: 0;
      overflow-y: auto;
      overscroll-behavior-y: contain;
      -webkit-overflow-scrolling: touch;
      scroll-snap-type: y mandatory;
      scrollbar-width: none;
      touch-action: pan-y;
      background: #080b10;
    }
    #uploaded-videos::-webkit-scrollbar { display: none; }
    /* Hide the old sample cards while real database videos are displayed. */
    #video-feed.has-uploaded-videos > section.video { display: none !important; }
    #uploaded-videos .video-engagement { pointer-events: auto; }
    #uploaded-videos .video {
      position: relative;
      width: 100%;
      height: 100%;
      min-height: 100%;
      max-height: none;
      margin: 0;
      flex: 0 0 100%;
      scroll-snap-align: start;
      scroll-snap-stop: always;
    }
    #uploaded-videos .video-player {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  `;
  document.head.append(style);
})();

const maxFileSize = 100 * 1024 * 1024;
const allowedExtensions = new Set(["mp4", "webm", "mov", "m4v", "3gp", "ogg"]);

const contentTypes = {
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
  m4v: "video/x-m4v",
  "3gp": "video/3gpp",
  ogg: "video/ogg",
};

function showStatus(message, { error = false, progress } = {}) {
  if (!statusElement) return;
  statusElement.replaceChildren();
  statusElement.dataset.visible = "true";
  statusElement.dataset.error = String(error);

  const text = document.createElement("span");
  text.textContent = message;
  statusElement.append(text);

  if (progress !== undefined) {
    const progressBar = document.createElement("progress");
    progressBar.max = 100;
    progressBar.value = progress;
    progressBar.setAttribute("aria-label", "تقدم رفع الفيديو");
    statusElement.append(progressBar);
  }
}

function createVideoCard(video, client) {
  const card = document.createElement("section");
  card.className = "video";
  card.dataset.videoId = String(video.id);

  const player = document.createElement("video");
  player.className = "video-player";
  player.src = video.signed_url;
  player.controls = true;
  player.playsInline = true;
  player.preload = "metadata";
  player.setAttribute("aria-label", "فيديو من سيناتوك");
  player.muted = false;
  player.defaultMuted = false;
  observeVideoAutoplay(player);

  const soundButton = document.createElement("button");
  soundButton.type = "button";
  soundButton.textContent = "🔊";
  soundButton.setAttribute("aria-label", "تشغيل أو كتم صوت الفيديو");
  soundButton.style.cssText = "position:absolute;top:12px;left:12px;z-index:8;width:38px;height:38px;padding:0;border:1px solid #20d9d2;border-radius:50%;background:#071416;color:white;font-size:16px;cursor:pointer;";
  soundButton.addEventListener("click", () => {
    player.muted = !player.muted;
    if (player.paused) player.play().catch(() => {});
    soundButton.textContent = player.muted ? "🔇" : "🔊";
  });

  const details = document.createElement("div");
  details.className = "details";
  const profile = video.profile || {};
  const author = document.createElement("div");
  author.style.cssText = "display:flex;align-items:center;gap:8px;max-width:calc(100% - 58px);margin-bottom:7px;cursor:pointer;";
  const avatar = document.createElement("img");
  avatar.alt = "";
  avatar.loading = "lazy";
  avatar.style.cssText = "width:38px;height:38px;min-width:38px;border-radius:50%;object-fit:cover;border:2px solid #20d9d2;background:#24313a;";
  avatar.src = profile.avatar_url || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Ccircle cx='20' cy='20' r='20' fill='%23313f49'/%3E%3Ccircle cx='20' cy='15' r='7' fill='%23aab8c2'/%3E%3Cpath d='M7 37c1-8 6-12 13-12s12 4 13 12' fill='%23aab8c2'/%3E%3C/svg%3E";
  avatar.onerror = () => { avatar.style.display = "none"; };
  const identity = document.createElement("span");
  identity.style.cssText = "display:flex;flex-direction:column;min-width:0;gap:2px;";
  const authorName = document.createElement("b");
  authorName.textContent = profile.display_name || profile.username || "مستخدم سيناتوك";
  authorName.style.cssText = "font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;";
  const handle = document.createElement("small");
  handle.textContent = profile.username ? "@" + profile.username : "سيناتوك";
  handle.style.cssText = "font-size:11px;opacity:.8;";
  identity.append(authorName, handle);
  author.append(avatar, identity);
  appendAccountBadges(author, video.badges);
  author.setAttribute("role", "button");
  author.setAttribute("tabindex", "0");
  author.setAttribute("aria-label", "عرض الملف الشخصي");
  const openAuthor = () => openPublicProfile(client, video.user_id);
  author.addEventListener("click", openAuthor);
  author.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openAuthor();
    }
  });
  const caption = document.createElement("p");
  caption.textContent = video.caption || "مقطع جديد من سيناتوك";
  const date = document.createElement("small");
  date.textContent = `♫ ${new Date(video.created_at).toLocaleDateString("ar")}`;
  details.append(author, caption, date);

  const engagement = document.createElement("div");
  engagement.className = "video-engagement";
  engagement.style.cssText = "position:absolute;left:12px;bottom:135px;z-index:7;display:flex;flex-direction:column;gap:14px;align-items:center;";
  const likeButton = document.createElement("button");
  likeButton.type = "button";
  likeButton.style.cssText = "width:48px;height:48px;border:1px solid rgba(32,229,223,.4);border-radius:50%;background:rgba(5,12,18,.78);color:white;font-size:24px;";
  likeButton.setAttribute("aria-label", "إعجاب بالفيديو");
  const likeCount = document.createElement("small");
  likeCount.style.cssText = "color:white;text-shadow:0 1px 4px #000;font-size:12px;";
  const commentToggle = document.createElement("button");
  commentToggle.type = "button";
  commentToggle.textContent = "💬";
  commentToggle.style.cssText = likeButton.style.cssText;
  commentToggle.setAttribute("aria-label", "عرض التعليقات");
  const commentCount = document.createElement("small");
  commentCount.style.cssText = likeCount.style.cssText;
  engagement.append(likeButton, likeCount, commentToggle, commentCount);

  const commentPanel = document.createElement("div");
  commentPanel.style.cssText = "display:none;position:absolute;right:10px;left:72px;bottom:112px;z-index:9;max-height:42%;overflow:auto;padding:12px;border:0;border-radius:0;background:transparent;color:#fff;box-shadow:none;direction:rtl;";
  const commentHeading = document.createElement("b");
  commentHeading.textContent = "التعليقات";
  const commentList = document.createElement("div");
  commentList.style.cssText = "max-height:180px;overflow:auto;margin:8px 0;";
  const commentForm = document.createElement("form");
  commentForm.style.cssText = "display:flex;gap:6px;align-items:center;";
  const commentInput = document.createElement("input");
  commentInput.type = "text";
  commentInput.maxLength = 500;
  commentInput.placeholder = "اكتب تعليقك...";
  commentInput.setAttribute("aria-label", "اكتب تعليقك");
  commentInput.style.cssText = "min-width:0;flex:1;padding:10px;border-radius:9px;border:1px solid #cbd7df;background:rgba(0,0,0,.28);color:#fff;";
  const commentSend = document.createElement("button");
  commentSend.type = "submit";
  commentSend.textContent = "إرسال";
  commentSend.style.cssText = "padding:10px;border:0;border-radius:9px;background:#20d9d2;color:#061416;font-weight:bold;";
  commentForm.append(commentInput, commentSend);
  commentPanel.append(commentHeading, commentList, commentForm);

  async function refreshEngagement() {
    const session = await getAuthenticatedSession(client);
    const userId = session.user.id;
    const [countResult, ownLikeResult, commentsResult] = await Promise.all([
      client.from("video_likes").select("id", { count: "exact", head: true }).eq("video_id", video.id),
      client.from("video_likes").select("id").eq("video_id", video.id).eq("user_id", userId).maybeSingle(),
      client.from("video_comments").select("id", { count: "exact", head: true }).eq("video_id", video.id)
    ]);
    if (countResult.error) throw countResult.error;
    if (ownLikeResult.error) throw ownLikeResult.error;
    if (commentsResult.error) throw commentsResult.error;
    const liked = Boolean(ownLikeResult.data);
    likeButton.textContent = liked ? "♥" : "♡";
    likeButton.style.color = liked ? "#ff5277" : "#fff";
    likeCount.textContent = Number(countResult.count || 0).toLocaleString("ar-EG");
    commentCount.textContent = Number(commentsResult.count || 0).toLocaleString("ar-EG");
    likeButton.dataset.liked = String(liked);
  }

  async function loadComments() {
    commentList.replaceChildren();
    const { data, error } = await client.from("video_comments")
      .select("id,user_id,content,created_at")
      .eq("video_id", video.id)
      .order("created_at", { ascending: false })
      .limit(30);
    if (error) throw error;
    const rows = data || [];
    const userIds = [...new Set(rows.map(row => row.user_id))];
    let profileMap = new Map();
    let badgesMap = new Map();
    if (userIds.length) {
      const [{ data: profiles, error: profilesError }, { data: badges }] = await Promise.all([
        client.from("user_profiles").select("user_id,username,display_name,avatar_url").in("user_id", userIds),
        client.from("account_badges").select("user_id,is_verified,is_vip,is_lifetime").in("user_id", userIds)
      ]);
      if (!profilesError) profileMap = new Map((profiles || []).map(profile => [profile.user_id, profile]));
      badgesMap = new Map((badges || []).map(item => [item.user_id, item]));
    }
    if (!rows.length) {
      const empty = document.createElement("p");
      empty.textContent = "لسه مفيش تعليقات. كن أول واحد يعلق ❤️";
      commentList.append(empty);
      return;
    }
    rows.forEach(row => {
      const item = document.createElement("div");
      item.style.cssText = "padding:8px 0;border-bottom:1px solid rgba(255,255,255,.12);";
      const profile = profileMap.get(row.user_id);
      const author = document.createElement("div");
      author.style.cssText = "display:flex;align-items:center;gap:8px;min-width:0;";
      const avatar = document.createElement("img");
      avatar.alt = "";
      avatar.loading = "lazy";
      avatar.style.cssText = "width:30px;height:30px;min-width:30px;border-radius:50%;object-fit:cover;border:1px solid rgba(32,217,210,.7);background:#24313a;";
      if (profile?.avatar_url) {
        avatar.src = profile.avatar_url;
      } else {
        avatar.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Ccircle cx='20' cy='20' r='20' fill='%23313f49'/%3E%3Ccircle cx='20' cy='15' r='7' fill='%23aab8c2'/%3E%3Cpath d='M7 37c1-8 6-12 13-12s12 4 13 12' fill='%23aab8c2'/%3E%3C/svg%3E";
      }
      avatar.onerror = () => { avatar.style.display = "none"; };
      const name = document.createElement("b");
      name.textContent = profile?.display_name || profile?.username || "مستخدم سيناتوك";
      name.style.cssText = "font-size:13px;overflow:hidden;text-overflow:ellipsis;";
      author.append(avatar, name);
      appendAccountBadges(author, badgesMap.get(row.user_id));
      author.style.cursor = "pointer";
      author.setAttribute("role", "button");
      author.setAttribute("tabindex", "0");
      author.setAttribute("aria-label", "عرض الملف الشخصي");
      const openAuthorProfile = () => openPublicProfile(client, row.user_id);
      author.addEventListener("click", openAuthorProfile);
      author.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openAuthorProfile();
        }
      });
      const body = document.createElement("p");
      body.textContent = row.content;
      body.style.cssText = "margin:4px 0;overflow-wrap:anywhere;";
      const time = document.createElement("small");
      time.textContent = new Date(row.created_at).toLocaleString("ar");
      time.style.cssText = "color:#62717d;font-size:11px;";
      item.append(author, body, time);
      if (row.user_id === currentVideoUserId) {
        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "حذف";
        remove.style.cssText = "margin-right:8px;border:0;background:none;color:#ff8b9e;";
        remove.addEventListener("click", async () => {
          remove.disabled = true;
          const { error: deleteError } = await client.from("video_comments").delete().eq("id", row.id);
          if (deleteError) {
            remove.disabled = false;
            showStatus("تعذر حذف التعليق: " + deleteError.message, { error: true });
            return;
          }
          await loadComments();
          await refreshEngagement();
        });
        item.append(remove);
      }
      commentList.append(item);
    });
  }

  likeButton.addEventListener("click", async () => {
    likeButton.disabled = true;
    try {
      const session = await getAuthenticatedSession(client);
      const liked = likeButton.dataset.liked === "true";
      const result = liked
        ? await client.from("video_likes").delete().eq("video_id", video.id).eq("user_id", session.user.id)
        : await client.from("video_likes").insert({ video_id: video.id, user_id: session.user.id });
      if (result.error) throw result.error;
      await refreshEngagement();
    } catch (error) {
      showStatus("تعذر تسجيل الإعجاب: " + error.message, { error: true });
    } finally {
      likeButton.disabled = false;
    }
  });

  commentToggle.addEventListener("click", async () => {
    const opening = commentPanel.style.display === "none";
    commentPanel.style.display = opening ? "block" : "none";
    if (opening) {
      try { await loadComments(); }
      catch (error) { showStatus("تعذر تحميل التعليقات: " + error.message, { error: true }); }
    }
  });

  commentForm.addEventListener("submit", async event => {
    event.preventDefault();
    const content = commentInput.value.trim();
    if (!content) return;
    commentSend.disabled = true;
    try {
      const session = await getAuthenticatedSession(client);
      const { error } = await client.from("video_comments").insert({
        video_id: video.id, user_id: session.user.id, content
      });
      if (error) throw error;
      commentInput.value = "";
      await loadComments();
      await refreshEngagement();
    } catch (error) {
      showStatus("تعذر إرسال التعليق: " + error.message, { error: true });
    } finally {
      commentSend.disabled = false;
    }
  });

  if (video.user_id && video.user_id === currentVideoUserId) {
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "حذف الفيديو";
    deleteButton.setAttribute("aria-label", "حذف الفيديو الخاص بك");
    deleteButton.style.cssText = "margin-top:10px;padding:9px 16px;border:0;border-radius:9px;background:#b42318;color:#fff;font-weight:bold;cursor:pointer;";
    deleteButton.addEventListener("click", async () => {
      if (!window.confirm("هل أنت متأكد من حذف الفيديو نهائيًا؟")) return;
      deleteButton.disabled = true;
      deleteButton.textContent = "جارٍ الحذف...";
      try {
        const { error: storageError } = await client.storage.from("videos").remove([video.storage_path]);
        if (storageError) throw storageError;
        const { data: deletedRow, error: databaseError } = await client.from("video_posts")
          .delete().eq("id", video.id).eq("user_id", currentVideoUserId).select("id").maybeSingle();
        if (databaseError) throw databaseError;
        if (!deletedRow) throw new Error("لم يتم حذف سجل الفيديو. تحقق من صلاحيات الحذف.");
        if (videoAutoplayObserver) videoAutoplayObserver.unobserve(player);
        player.pause();
        card.remove();
        showStatus("تم حذف الفيديو بنجاح.");
      } catch (error) {
        showStatus("تعذر حذف الفيديو: " + error.message, { error: true });
        deleteButton.disabled = false;
        deleteButton.textContent = "حذف الفيديو";
      }
    });
    details.append(deleteButton);
  }

  card.append(player, soundButton, details, engagement, commentPanel);
  refreshEngagement().catch(error => {
    console.error("تعذر تحميل تفاعلات الفيديو:", error);
    likeCount.textContent = "—";
    commentCount.textContent = "—";
  });
  return card;
}

async function loadVideos(client) {
  const { data: sessionData, error: sessionError } = await client.auth.getSession();
  if (sessionError) {
    showStatus(`تعذر التحقق من جلسة الدخول: ${sessionError.message}`, { error: true });
    return;
  }

  const session = sessionData.session;
  if (!session?.user || session.user.is_anonymous) {
    currentVideoUserId = null;
    if (uploadedVideos) uploadedVideos.replaceChildren();
    return;
  }
  currentVideoUserId = session.user.id;

  const { data, error } = await client
    .from("video_posts")
    .select("id, user_id, storage_path, caption, created_at")
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) {
    showStatus(`تعذر تحميل الفيديوهات: ${error.message}`, { error: true });
    return;
  }

  if (uploadedVideos) {
    const results = await Promise.all((data || []).map(async video => {
      const { data: signedData, error: signedError } = await client.storage
        .from("videos")
        .createSignedUrl(video.storage_path, 60 * 60);
      if (signedError || !signedData?.signedUrl) {
        console.error("تعذر إنشاء رابط مشاهدة آمن:", signedError);
        return { video, error: signedError || new Error("لم يرجع التخزين رابط مشاهدة.") };
      }
      return { video: { ...video, signed_url: signedData.signedUrl }, error: null };
    }));

    const failed = results.filter(result => result.error);
    const playableVideos = results
      .filter(result => result.video?.signed_url)
      .map(result => result.video);
    const uniqueVideos = [...new Map(playableVideos.map(video => [String(video.id), video])).values()];
    const ownerIds = [...new Set(uniqueVideos.map(video => video.user_id).filter(Boolean))];
    let profileMap = new Map();
    let badgeMap = new Map();
    if (ownerIds.length) {
      const [{ data: profiles, error: profileError }, { data: badges, error: badgeError }] = await Promise.all([
        client.from("user_profiles").select("user_id,username,display_name,avatar_url").in("user_id", ownerIds),
        client.from("account_badges").select("user_id,is_verified,is_vip,is_lifetime").in("user_id", ownerIds)
      ]);
      if (profileError) console.warn("تعذر تحميل بيانات أصحاب الفيديوهات:", profileError);
      else profileMap = new Map((profiles || []).map(profile => [profile.user_id, profile]));
      if (badgeError) console.warn("تعذر تحميل شارات أصحاب الفيديوهات:", badgeError);
      else badgeMap = new Map((badges || []).map(badge => [badge.user_id, badge]));
    }
    uploadedVideos.replaceChildren(
      ...uniqueVideos.map(video => createVideoCard({
        ...video,
        profile: profileMap.get(video.user_id) || null,
        badges: badgeMap.get(video.user_id) || null
      }, client))
    );
    const feed = document.getElementById("video-feed");
    if (feed) {
      feed.classList.toggle("has-uploaded-videos", uniqueVideos.length > 0);
      // لا تعرض المقاطع التعريفية الثابتة بجانب الفيديوهات الحقيقية؛
      // عند عدم وجود منشورات فعلية تظل شاشة التعريف ظاهرة كما هي.
      feed.querySelectorAll(":scope > .video").forEach(card => {
        card.hidden = uniqueVideos.length > 0;
      });
    }

    if (failed.length) {
      const firstError = failed[0].error?.message || "خطأ غير معروف";
      showStatus(`تم العثور على ${data?.length || 0} فيديو، لكن تعذر تجهيز مشاهدة ${failed.length} منها: ${firstError}`, { error: true });
    } else if (!playableVideos.length) {
      showStatus("لا توجد فيديوهات منشورة بهذا الحساب حتى الآن.");
    }
  }
}

async function getAuthenticatedSession(client) {
  const { data: sessionData, error: sessionError } = await client.auth.getSession();
  if (sessionError) throw sessionError;
  if (sessionData.session) return sessionData.session;

  const { data, error } = await client.auth.signInAnonymously();
  if (error) throw error;
  if (!data.session) throw new Error("تعذر بدء جلسة المستخدم.");
  return data.session;
}

function uploadWithProgress(path, file, session, onProgress) {
  return new Promise((resolve, reject) => {
    const encodedPath = path.split("/").map(encodeURIComponent).join("/");
    const request = new XMLHttpRequest();

    request.open("POST", `${supabaseUrl}/storage/v1/object/videos/${encodedPath}`);
    request.setRequestHeader("apikey", publishableKey);
    request.setRequestHeader("Authorization", `Bearer ${session.access_token}`);
    request.setRequestHeader("Content-Type", file.type);
    request.timeout = 10 * 60 * 1000;

    request.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    });

    request.addEventListener("load", () => {
      if (request.status >= 200 && request.status < 300) return resolve();

      let message = `HTTP ${request.status}`;
      try {
        const response = JSON.parse(request.responseText);
        message = response.message || response.error || message;
      } catch {
        if (request.responseText) message = request.responseText;
      }
      reject(new Error(message));
    });

    request.addEventListener("error", () => reject(new Error("تعذر الاتصال بخدمة التخزين.")));
    request.addEventListener("timeout", () => reject(new Error("انتهت مهلة رفع الفيديو.")));
    request.send(file);
  });
}

async function uploadVideo(client, file) {
   const extension = file.name.split(".").pop()?.toLowerCase();

  if (!extension || !allowedExtensions.has(extension) || (file.type && !file.type.startsWith("video/"))) {
    throw new Error("اختر فيديو بصيغة MP4 أو WebM أو MOV أو M4V أو 3GP أو OGG.");
  }
  if (file.size > maxFileSize) throw new Error("الحد الأقصى لحجم الفيديو 100 ميجابايت.");
  if (file.size === 0) throw new Error("ملف الفيديو فارغ.");

  const session = await getAuthenticatedSession(client);
  currentVideoUserId = session.user.id;
  const path = `${session.user.id}/${crypto.randomUUID()}.${extension}`;
  const contentType = file.type || contentTypes[extension];
  const uploadFile = file.type ? file : new File([file], file.name, { type: contentType });

  await uploadWithProgress(path, uploadFile, session, (progress) => {
    showStatus(`جارٍ رفع الفيديو... ${progress}%`, { progress });
  });

  const { data: signedData, error: signedError } = await client.storage
    .from("videos")
    .createSignedUrl(path, 60 * 60);
  if (signedError || !signedData?.signedUrl) {
    await client.storage.from("videos").remove([path]);
    throw signedError || new Error("تعذر إنشاء رابط مشاهدة آمن للفيديو.");
  }

  const { data, error } = await client.from("video_posts").insert({
    user_id: session.user.id,
    storage_path: path,
    caption: file.name,
  }).select("id, user_id, storage_path, caption, created_at").single();

  if (error) {
    const { error: cleanupError } = await client.storage.from("videos").remove([path]);
    if (cleanupError) {
      throw new Error(`تعذر حفظ الفيديو (${error.message})، وتعذر حذف الملف المرفوع (${cleanupError.message}).`);
    }
    throw new Error(`تعذر حفظ الفيديو: ${error.message}`);
  }

  if (uploadedVideos) uploadedVideos.prepend(createVideoCard({ ...data, signed_url: signedData.signedUrl }, client));
    }

function setupAccountUI(client) {
  const box = document.createElement("div");
  box.style.cssText = "padding:8px;background:#222;color:white;margin:-20px 12px 12px;border-radius:12px;direction:rtl;";
  box.id = "sinatok-account-panel";
  box.innerHTML = `
    <div id="account-form">
      <input id="account-email" type="email" placeholder="البريد الإلكتروني" autocomplete="email"
        style="width:100%;padding:12px;margin:6px 0;box-sizing:border-box;">
      <input id="account-password" type="password" placeholder="كلمة المرور (8 أحرف على الأقل)" autocomplete="current-password"
        style="width:100%;padding:12px;margin:6px 0;box-sizing:border-box;">
      <button id="account-register" type="button">إنشاء حساب</button>
      <button id="account-login" type="button">دخول</button>
    </div>
    <div id="account-logged-in" hidden>
      <section id="profile-editor" style="padding:10px;margin:4px 0 12px;border:1px solid #20d9d2;border-radius:12px;position:relative;">
        <div id="profile-summary" style="display:flex;flex-direction:column;align-items:center;text-align:center;padding:2px 8px 6px;margin:0 0 6px;border-radius:14px;background:rgba(32,217,210,.07);">
          <img id="profile-main-avatar" alt="الصورة الشخصية" style="width:108px;height:108px;border-radius:50%;object-fit:cover;border:3px solid #20d9d2;background:#24313a;box-shadow:0 4px 18px rgba(0,0,0,.35);">
          <b id="profile-main-name" style="display:block;margin-top:10px;font-size:20px;color:#fff;">مستخدم سيناتوك</b>
          <small id="profile-main-username" dir="ltr" style="margin-top:3px;color:#aebdc7;"></small>
          <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;width:100%;margin-top:16px;">
            <div style="padding:9px 3px;border-radius:10px;background:rgba(255,255,255,.06);"><b id="profile-followers-count" style="display:block;font-size:19px;color:#20d9d2;">0</b><small style="color:#ddd;">المتابعون</small></div>
            <div style="padding:9px 3px;border-radius:10px;background:rgba(255,255,255,.06);"><b id="profile-following-count" style="display:block;font-size:19px;color:#20d9d2;">0</b><small style="color:#ddd;">أتابعهم</small></div>
            <div style="padding:9px 3px;border-radius:10px;background:rgba(255,255,255,.06);"><b id="profile-likes-count" style="display:block;font-size:19px;color:#20d9d2;">0</b><small style="color:#ddd;">الإعجابات</small></div>
          </div>
        </div>
        <button id="profile-save" type="button" style="display:block !important;visibility:visible !important;opacity:1 !important;width:100%;min-height:52px;margin:8px 0 14px;padding:14px;background:linear-gradient(135deg,#20e5df,#087e91);color:#061015;border:0;border-radius:12px;font-weight:900;font-size:17px;position:relative;z-index:10;">حفظ البروفايل</button>
        <p id="profile-status" role="status" aria-live="polite" style="display:block;min-height:24px;margin:4px 0 12px;color:#8cff9b;font-size:14px;"></p>
        <input id="profile-display-name" type="text" maxlength="60" placeholder="الاسم الظاهر" autocomplete="nickname">
        <input id="profile-username" type="text" maxlength="30" placeholder="اسم المستخدم (مثال: mohamed_salem)" autocomplete="username" dir="ltr">
        <label for="profile-avatar-file" style="display:block;margin:8px 0;color:#ddd;">الصورة الشخصية (اختياري)</label>
        <input id="profile-avatar-file" type="file" accept="image/jpeg,image/png,image/webp" style="width:100%;padding:8px;margin:6px 0;box-sizing:border-box;">
        <img id="profile-avatar-preview" alt="معاينة الصورة الشخصية" hidden style="width:88px;height:88px;object-fit:cover;border-radius:50%;border:2px solid #20d9d2;margin:8px auto;display:block;">
      </section>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0 14px;">
        <button type="button" data-open-screen="wallet">🪙 المحفظة</button>
        <button type="button" data-open-screen="earnings">💵 الأرباح</button>
      </div>
      <button id="account-logout" type="button">تسجيل الخروج</button>
    </div>
      <section id="sinatok-subscription-section" style="margin:12px 0;padding:12px;border:1px solid rgba(32,217,210,.45);border-radius:14px;background:linear-gradient(145deg,rgba(32,217,210,.10),rgba(12,20,30,.75));text-align:center;">
        <h4 style="margin:2px 0 8px;color:#20d9d2;">⭐ عضويات سيناتوك</h4>
        <p style="margin:0 0 10px;color:#d8e5e9;font-size:13px;">اختار العضوية المناسبة واستمتع بمزايا سيناتوك.</p>
        <button id="sinatok-subscription-open" type="button" style="display:block;width:100%;min-height:48px;padding:12px;border:0;border-radius:11px;background:linear-gradient(135deg,#20e5df,#087e91);color:#061015;font-weight:900;font-size:16px;">⭐ الاشتراك في سيناتوك</button>
        <div id="sinatok-subscription-dialog" hidden role="dialog" aria-modal="true" aria-labelledby="sinatok-subscription-title" style="position:fixed;inset:0;z-index:10060;background:rgba(0,0,0,.82);padding:18px;align-items:center;justify-content:center;">
          <div style="width:min(100%,420px);max-height:90dvh;overflow:auto;padding:16px;border:1px solid #20d9d2;border-radius:18px;background:#17232b;color:#fff;text-align:right;direction:rtl;box-shadow:0 18px 55px rgba(0,0,0,.55);">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
              <h3 id="sinatok-subscription-title" style="margin:0;color:#20d9d2;">باقات سيناتوك الشهرية</h3>
              <button id="sinatok-subscription-close" type="button" aria-label="إغلاق" style="width:36px;min-width:36px;height:36px;padding:0;border:0;border-radius:50%;background:#30414b;color:#fff;font-size:22px;">×</button>
            </div>
            <article style="margin-top:14px;padding:13px;border:1px solid rgba(32,217,210,.35);border-radius:12px;background:rgba(255,255,255,.04);">
              <b style="color:#72e8ff;">التوثيق الأزرق</b>
              <div style="margin:7px 0;font-size:22px;font-weight:900;">4.99$ <small style="font-size:12px;color:#b8c7ce;">شهريًا</small></div>
              <p style="margin:0;color:#d4e0e5;font-size:13px;">طلب مراجعة وتوثيق الحساب وفق شروط سيناتوك.</p>
              <button type="button" data-subscription-tier="blue" style="width:100%;margin-top:10px;padding:12px;border:0;border-radius:9px;background:#20d9d2;color:#061015;font-weight:900;">الدفع والاشتراك عبر PayPal</button>
            </article>
            <article style="margin-top:10px;padding:13px;border:1px solid rgba(236,190,91,.5);border-radius:12px;background:rgba(255,255,255,.04);">
              <b style="color:#ffd779;">التوثيق الأزرق + VIP 👑</b>
              <div style="margin:7px 0;font-size:22px;font-weight:900;">7.99$ <small style="font-size:12px;color:#b8c7ce;">شهريًا</small></div>
              <p style="margin:0;color:#d4e0e5;font-size:13px;">طلب مراجعة الحساب مع مزايا عضوية VIP.</p>
              <button type="button" data-subscription-tier="blue_vip" style="width:100%;margin-top:10px;padding:12px;border:0;border-radius:9px;background:#ffd779;color:#201800;font-weight:900;">الدفع والاشتراك عبر PayPal</button>
            </article>
            <p id="sinatok-subscription-status" role="status" aria-live="polite" style="margin:12px 0 0;color:#b8c7ce;font-size:13px;line-height:1.8;">سيتم تحويلك إلى PayPal لإتمام الدفع بعد التحقق من توفر الباقة. التوثيق الأزرق يخضع لمراجعة الحساب ولا يُمنح تلقائيًا بالدفع.</p>
          </div>
        </div>
      </section>
    <p id="account-status" aria-live="polite"></p>
  `;

  const header = document.querySelector("header");
  if (header) {
    header.insertAdjacentElement("afterend", box);
  } else {
    document.body.prepend(box);
  }

  const form = box.querySelector("#account-form");
  const loggedIn = box.querySelector("#account-logged-in");
  const email = box.querySelector("#account-email");
  const password = box.querySelector("#account-password");
  const message = box.querySelector("#account-status");
  const registerButton = box.querySelector("#account-register");
  const loginButton = box.querySelector("#account-login");
  const logoutButton = box.querySelector("#account-logout");
  const welcome = document.getElementById("sinatok-welcome");
  const welcomeStart = document.getElementById("sinatok-welcome-start");
  welcomeStart?.addEventListener("click", () => {
    if (welcome) welcome.hidden = true;
    window.__sinatokShowScreen?.("account");
    email.focus();
  });
  const profileDisplayName = box.querySelector("#profile-display-name");
  const profileUsername = box.querySelector("#profile-username");
  const profileAvatarFile = box.querySelector("#profile-avatar-file");
  const profileAvatarPreview = box.querySelector("#profile-avatar-preview");
  const profileMainAvatar = box.querySelector("#profile-main-avatar");
  const profileMainName = box.querySelector("#profile-main-name");
  const profileMainUsername = box.querySelector("#profile-main-username");
  const profileFollowersCount = box.querySelector("#profile-followers-count");
  const profileFollowingCount = box.querySelector("#profile-following-count");
  const profileLikesCount = box.querySelector("#profile-likes-count");
  let currentAvatarUrl = "";
  const profileSaveButton = box.querySelector("#profile-save");
  const subscriptionSection = box.querySelector("#sinatok-subscription-section");
  const subscriptionOpenButton = box.querySelector("#sinatok-subscription-open");
  const subscriptionDialog = box.querySelector("#sinatok-subscription-dialog");
  const subscriptionCloseButton = box.querySelector("#sinatok-subscription-close");
  subscriptionOpenButton.addEventListener("click", () => { subscriptionDialog.hidden = false; subscriptionDialog.style.display = "flex"; });
  subscriptionCloseButton.addEventListener("click", () => { subscriptionDialog.hidden = true; subscriptionDialog.style.display = "none"; });
  subscriptionDialog.addEventListener("click", event => {
    if (event.target === subscriptionDialog) {
      subscriptionDialog.hidden = true;
      subscriptionDialog.style.display = "none";
    }
  });

  const subscriptionStatus = box.querySelector("#sinatok-subscription-status");
  const subscriptionPlanButtons = [...box.querySelectorAll("[data-subscription-tier]")];
  subscriptionPlanButtons.forEach(button => {
    button.addEventListener("click", async () => {
      const tier = button.dataset.subscriptionTier;
      subscriptionPlanButtons.forEach(item => item.disabled = true);
      subscriptionStatus.textContent = "جارٍ تجهيز الاشتراك الآمن...";
      subscriptionStatus.style.color = "#8cff9b";
      try {
        const { data: sessionData, error: sessionError } = await client.auth.getSession();
        if (sessionError) throw sessionError;
        if (!sessionData?.session?.access_token) {
          throw new Error("سجّل الدخول أولًا ثم حاول الاشتراك مرة أخرى.");
        }
        const { data, error } = await client.functions.invoke("create-paypal-subscription", {
          body: { plan_tier: tier }
        });
        if (error) {
          let detail = "";
          try { detail = await error.context?.json?.().then(value => value.error || "").catch(() => ""); } catch {}
          throw new Error(detail || error.message || "تعذر بدء الاشتراك.");
        }
        if (!data?.approval_url || !/^https:\/\/www\.paypal\.com\//i.test(data.approval_url)) {
          throw new Error(data?.error || "لم يرجع PayPal رابط موافقة صالحًا.");
        }
        subscriptionStatus.textContent = "تم تجهيز الطلب. سيتم فتح PayPal الآن لإتمام موافقتك.";
        window.location.assign(data.approval_url);
      } catch (error) {
        subscriptionStatus.textContent = error?.message || "حدث خطأ أثناء تجهيز الاشتراك.";
        subscriptionStatus.style.color = "#ff8888";
        subscriptionPlanButtons.forEach(item => item.disabled = false);
      }
    });
  });

  function setMessage(text, error = false) {
    message.textContent = text;
    message.style.color = error ? "#ff7777" : "#8cff9b";
  }
  function setBusy(busy) {
    registerButton.disabled = busy;
    loginButton.disabled = busy;
    logoutButton.disabled = busy;
  }
  async function loadProfile(user) {
    if (!user || user.is_anonymous) return;
    profileSaveButton.disabled = true;
    try {
      const [{ data, error }, { data: badges, error: badgesError }] = await Promise.all([
        client.from("user_profiles").select("username,display_name,avatar_url,bio").eq("user_id", user.id).maybeSingle(),
        client.from("account_badges").select("is_verified,is_vip,is_lifetime").eq("user_id", user.id).maybeSingle()
      ]);
      if (error) throw error;
      if (badgesError) throw badgesError;
      subscriptionSection.hidden = badges?.is_verified === true && badges?.is_vip === true;
      profileDisplayName.value = data?.display_name || user.user_metadata?.display_name || "";
      profileUsername.value = data?.username || "";
      currentAvatarUrl = data?.avatar_url || "";
      if (currentAvatarUrl) {
        profileAvatarPreview.src = currentAvatarUrl;
        profileAvatarPreview.hidden = false;
      } else {
        profileAvatarPreview.removeAttribute("src");
        profileAvatarPreview.hidden = true;
      }
      profileAvatarFile.value = "";
      profileMainAvatar.src = currentAvatarUrl || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Ccircle cx='20' cy='20' r='20' fill='%23313f49'/%3E%3Ccircle cx='20' cy='15' r='7' fill='%23aab8c2'/%3E%3Cpath d='M7 37c1-8 6-12 13-12s12 4 13 12' fill='%23aab8c2'/%3E%3C/svg%3E";
      profileMainName.textContent = data?.display_name || data?.username || user.user_metadata?.display_name || "مستخدم سيناتوك";
      appendAccountBadges(profileMainName, badges);
      profileMainUsername.textContent = data?.username ? "@" + data.username : "";
      await loadProfileStats(user.id);
    } catch (error) {
      setMessage("تعذر تحميل البروفايل: " + error.message, true);
    } finally {
      profileSaveButton.disabled = false;
    }
  }

  async function loadProfileStats(userId) {
    const [followersResult, followingResult, videosResult] = await Promise.all([
      client.from("user_follows").select("follower_id", { count: "exact", head: true }).eq("following_id", userId),
      client.from("user_follows").select("following_id", { count: "exact", head: true }).eq("follower_id", userId),
      client.from("video_posts").select("id").eq("user_id", userId)
    ]);
    if (followersResult.error) throw followersResult.error;
    if (followingResult.error) throw followingResult.error;
    if (videosResult.error) throw videosResult.error;
    const videoIds = (videosResult.data || []).map(video => video.id);
    let likesCount = 0;
    if (videoIds.length) {
      const likesResult = await client.from("video_likes")
        .select("id", { count: "exact", head: true }).in("video_id", videoIds);
      if (likesResult.error) throw likesResult.error;
      likesCount = likesResult.count || 0;
    }
    profileFollowersCount.textContent = Number(followersResult.count || 0).toLocaleString("ar-EG");
    profileFollowingCount.textContent = Number(followingResult.count || 0).toLocaleString("ar-EG");
    profileLikesCount.textContent = Number(likesCount).toLocaleString("ar-EG");
  }

  profileAvatarFile.addEventListener("change", () => {
    const file = profileAvatarFile.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 2 * 1024 * 1024) {
      profileAvatarFile.value = "";
      setMessage("اختار صورة JPG أو PNG أو WEBP وحجمها لا يزيد عن 2 ميجابايت.", true);
      return;
    }
    const previewUrl = URL.createObjectURL(file);
    profileAvatarPreview.onload = () => URL.revokeObjectURL(previewUrl);
    profileAvatarPreview.src = previewUrl;
    profileAvatarPreview.hidden = false;
  });

  function renderSession(session) {
    const user = session?.user || null;
    const isPermanentAccount = Boolean(user && !user.is_anonymous);
    form.hidden = isPermanentAccount;
    loggedIn.hidden = !isPermanentAccount;
    const welcome = document.getElementById("sinatok-welcome");
    if (welcome) welcome.hidden = isPermanentAccount;
    if (isPermanentAccount) {
      loadProfile(user);
    }
  }

  function validateInputs() {
    if (!email.value.trim() || !email.validity.valid) {
      setMessage("اكتب بريدًا إلكترونيًا صحيحًا.", true);
      return false;
    }
    if (password.value.length < 8) {
      setMessage("كلمة المرور يجب أن تكون 8 أحرف على الأقل.", true);
      return false;
    }
    return true;
  }

  client.auth.getSession().then(({ data, error }) => {
    if (error) {
      setMessage("تعذر استعادة جلسة الدخول: " + error.message, true);
      return;
    }
    renderSession(data.session);
    if (data.session?.user && !data.session.user.is_anonymous) {
      loadVideos(client);
      loadWalletBalance(client);
      loadEarningsBalance(client);
      refreshSocialGiftUI(client);
    }
  });

  client.auth.onAuthStateChange((event, session) => {
    renderSession(session);
    if (event === "SIGNED_IN" && session?.user && !session.user.is_anonymous) {
      window.__sinatokShowScreen?.("home");
      setMessage("تم تسجيل الدخول بنجاح.");
      loadVideos(client);
      loadWalletBalance(client);
      loadEarningsBalance(client);
      refreshSocialGiftUI(client);
    } else if (event === "SIGNED_OUT") {
      window.__sinatokShowScreen?.("home");
      if (welcome) welcome.hidden = false;
      setMessage("تم تسجيل الخروج.");
    }
  });

  registerButton.addEventListener("click", async () => {
    if (!validateInputs()) return;
    setBusy(true);
    setMessage("جارٍ إنشاء حسابك...");
    try {
      const session = await getAuthenticatedSession(client);
      if (!session.user.is_anonymous) {
        setMessage("أنت مسجل بالفعل بحساب دائم. سجل الخروج أولاً لإنشاء حساب آخر.", true);
        return;
      }
      const { error } = await client.auth.updateUser({
        email: email.value.trim(),
        password: password.value,
      });
      if (error) throw error;
      setMessage("تم إرسال رسالة تأكيد إلى بريدك الإلكتروني. افتح الرسالة واضغط رابط التأكيد لتفعيل حسابك.");
      password.value = "";
    } catch (error) {
      setMessage(`تعذر إنشاء الحساب: ${error.message}`, true);
    } finally {
      setBusy(false);
    }
  });

  loginButton.addEventListener("click", async () => {
    if (!validateInputs()) return;
    setBusy(true);
    setMessage("جارٍ تسجيل الدخول...");
    try {
      const { data, error } = await client.auth.signInWithPassword({
        email: email.value.trim(),
        password: password.value,
      });
      if (error) throw error;
      if (!data.user) throw new Error("لم يتم العثور على بيانات الحساب.");
      setMessage("تم تسجيل الدخول بنجاح.");
      password.value = "";
    } catch (error) {
      setMessage(`تعذر تسجيل الدخول: ${error.message}`, true);
    } finally {
      setBusy(false);
    }
  });

  const profileStatus = box.querySelector("#profile-status");
  function setProfileStatus(text, error = false) {
    profileStatus.textContent = text;
    profileStatus.style.color = error ? "#ff7777" : "#8cff9b";
  }

  profileSaveButton.addEventListener("click", async () => {
    profileSaveButton.disabled = true;
    setProfileStatus("جارٍ التحقق من الحساب...");
    try {
      const { data: sessionData, error: sessionError } = await client.auth.getSession();
      if (sessionError) throw sessionError;
      const user = sessionData.session?.user;
      if (!user || user.is_anonymous) throw new Error("سجّل الدخول بحسابك أولاً لحفظ البروفايل.");

      const username = profileUsername.value.trim().toLowerCase().replace(/\\s+/g, "_");
      const displayName = profileDisplayName.value.trim();
      let avatarUrl = currentAvatarUrl;

      if (!username) throw new Error("اكتب اسم المستخدم أولاً.");
      if (!/^[a-z0-9_]{3,30}$/.test(username)) {
        throw new Error("اسم المستخدم من 3 إلى 30 حرفًا، ويقبل الحروف الإنجليزية والأرقام وشرطة سفلية فقط.");
      }

      const selectedAvatar = profileAvatarFile.files?.[0] || null;
      if (selectedAvatar && (!["image/jpeg", "image/png", "image/webp"].includes(selectedAvatar.type) || selectedAvatar.size > 2 * 1024 * 1024)) {
        throw new Error("اختار صورة JPG أو PNG أو WEBP وحجمها لا يزيد عن 2 ميجابايت.");
      }

      profileUsername.value = username;
      setProfileStatus("جارٍ حفظ البروفايل...");
      const { data: existing, error: lookupError } = await client.from("user_profiles")
        .select("user_id").eq("username", username).neq("user_id", user.id).maybeSingle();
      if (lookupError) throw lookupError;
      if (existing) throw new Error("اسم المستخدم مستخدم بالفعل. اختار اسمًا تانيًا.");

      if (selectedAvatar) {
        const extension = selectedAvatar.type === "image/png" ? "png"
          : selectedAvatar.type === "image/webp" ? "webp" : "jpg";
        const avatarPath = `${user.id}/${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await client.storage.from("avatars").upload(avatarPath, selectedAvatar, {
          cacheControl: "3600",
          upsert: false,
          contentType: selectedAvatar.type
        });
        if (uploadError) throw uploadError;
        const { data: publicUrlData } = client.storage.from("avatars").getPublicUrl(avatarPath);
        if (!publicUrlData?.publicUrl) throw new Error("تعذر إنشاء رابط عرض الصورة بعد رفعها.");
        avatarUrl = publicUrlData.publicUrl;
      }

      const { data: savedProfile, error } = await client.from("user_profiles").upsert({
        user_id: user.id,
        username,
        display_name: displayName || username,
        avatar_url: avatarUrl || null,
        updated_at: new Date().toISOString()
      }, { onConflict: "user_id" })
        .select("user_id,username,display_name,avatar_url")
        .single();
      if (error) {
        if (error.code === "23505") throw new Error("اسم المستخدم مستخدم بالفعل. اختار اسمًا تانيًا.");
        throw error;
      }
      if (!savedProfile || savedProfile.user_id !== user.id || savedProfile.username !== username) {
        throw new Error("لم نتأكد من حفظ البيانات في قاعدة البيانات. حاول مرة أخرى.");
      }

      currentAvatarUrl = avatarUrl || "";
      profileAvatarFile.value = "";
      if (currentAvatarUrl) {
        profileAvatarPreview.src = currentAvatarUrl;
        profileAvatarPreview.hidden = false;
      }
      profileMainAvatar.src = currentAvatarUrl || profileMainAvatar.src;
      profileMainName.textContent = displayName || username;
      const { data: savedBadges, error: savedBadgesError } = await client
        .from("account_badges")
        .select("is_verified,is_vip,is_lifetime")
        .eq("user_id", user.id)
        .maybeSingle();
      if (savedBadgesError) throw savedBadgesError;
      appendAccountBadges(profileMainName, savedBadges);
      profileMainUsername.textContent = "@" + username;
      setProfileStatus("تم حفظ البروفايل بنجاح ❤️");
    } catch (error) {
      const detail = error?.message || String(error) || "حدث خطأ غير معروف.";
      setProfileStatus("تعذر حفظ البروفايل: " + detail, true);
    } finally {
      profileSaveButton.disabled = false;
    }
  });

  logoutButton.addEventListener("click", async () => {
    setBusy(true);
    try {
      const { error } = await client.auth.signOut();
      if (error) throw error;
    } catch (error) {
      setMessage(`تعذر تسجيل الخروج: ${error.message}`, true);
    } finally {
      setBusy(false);
    }
  });
  }
// ===============================
// SINATOK COIN WALLET
// ===============================

async function loadWalletBalance(client) {
  const balanceElement = document.querySelector("#sinatok-coin-balance");
  const status = document.querySelector("#sinatok-wallet-status");
  if (!balanceElement || !status) return;

  status.textContent = "جارٍ تحميل الرصيد...";
  try {
    const session = await getAuthenticatedSession(client);
    const { data, error } = await client.from("coin_wallets")
      .select("balance").eq("user_id", session.user.id).maybeSingle();
    if (error) throw error;
    if (!data) {
      balanceElement.textContent = "0 🪙";
      status.textContent = "لم يتم إنشاء محفظة لهذا الحساب بعد.";
      return;
    }
    balanceElement.textContent = `${Number(data.balance || 0).toLocaleString("ar-EG")} 🪙`;
    status.textContent = "تم تحميل المحفظة بنجاح ❤️";
  } catch (error) {
    status.textContent = `تعذر تحميل الرصيد: ${error.message}`;
  }
}

function setupWalletUI(client) {
  if (document.querySelector("#sinatok-wallet")) return;
  const walletBox = document.createElement("section");
  walletBox.id = "sinatok-wallet";
  walletBox.style.cssText = "margin:16px;padding:20px;border-radius:18px;background:linear-gradient(135deg,#17172c,#292950);color:white;text-align:center;direction:rtl;font-family:Arial,sans-serif;";
  walletBox.innerHTML = `
    <h2>💰 محفظة سيناتوك</h2><p>رصيد العملات</p>
    <h1 id="sinatok-coin-balance">0 🪙</h1>
    <p id="sinatok-wallet-status">جارٍ تحميل المحفظة...</p>
    <button id="sinatok-refresh-wallet" type="button"
      style="padding:12px 22px;border:0;border-radius:10px;background:#f5c542;color:#17172c;font-weight:bold;">تحديث الرصيد</button>
  `;
  const header = document.querySelector("header");
  if (header) header.insertAdjacentElement("afterend", walletBox);
  else document.body.prepend(walletBox);

  walletBox.querySelector("#sinatok-refresh-wallet").addEventListener("click", async (event) => {
    event.currentTarget.disabled = true;
    await loadWalletBalance(client);
    event.currentTarget.disabled = false;
  });
  loadWalletBalance(client);
}

// ===============================
// FOLLOWING, GIFTS AND EARNINGS
// ===============================

let socialGiftClient = null;

function makePanel(title, id) {
  const panel = document.createElement("section");
  panel.id = id;
  panel.style.cssText = "margin:16px;padding:18px;border-radius:16px;background:#202033;color:white;direction:rtl;font-family:Arial,sans-serif;";
  const heading = document.createElement("h2");
  heading.textContent = title;
  panel.append(heading);
  return panel;
}

function makeMessage(parent, id) {
  const message = document.createElement("p");
  message.id = id;
  message.setAttribute("aria-live", "polite");
  message.style.cssText = "font-size:14px;line-height:1.6;";
  parent.append(message);
  return message;
}

function makeSelect(id, placeholder) {
  const select = document.createElement("select");
  select.id = id;
  select.style.cssText = "display:block;width:100%;padding:12px;margin:10px 0;border-radius:9px;box-sizing:border-box;";
  const option = document.createElement("option");
  option.value = "";
  option.textContent = placeholder;
  select.append(option);
  return select;
}

async function loadWithdrawalHistory(client) {
  const list = document.querySelector("#sinatok-withdrawal-history");
  if (!list) return;
  list.textContent = "جارٍ تحميل طلبات السحب...";
  try {
    const { data, error } = await client
      .from("withdrawal_requests")
      .select("id,amount_usd,payout_method,status,created_at")
      .order("created_at", { ascending: false })
      .limit(10);
    if (error) throw error;
    list.replaceChildren();
    if (!data || !data.length) {
      list.textContent = "لا توجد طلبات سحب حتى الآن.";
      return;
    }
    const labels = { pending: "قيد المراجعة", approved: "تمت الموافقة", rejected: "مرفوض", paid: "تم الدفع" };
    data.forEach((item) => {
      const row = document.createElement("div");
      row.style.cssText = "padding:10px;margin:7px 0;border-radius:9px;background:#ffffff12;text-align:right;";
      const amount = document.createElement("strong");
      amount.textContent = "$" + Number(item.amount_usd).toFixed(2);
      const detail = document.createElement("div");
      detail.style.cssText = "font-size:13px;margin-top:4px;color:#d6d6e4;";
      detail.textContent = (item.payout_method || "—") + " · " + (labels[item.status] || item.status);
      const date = document.createElement("small");
      date.textContent = item.created_at ? new Date(item.created_at).toLocaleDateString("ar-EG") : "";
      row.append(amount, detail, date);
      list.append(row);
    });
  } catch (error) {
    list.textContent = "تعذر تحميل طلبات السحب: " + error.message;
  }
}

async function loadEarningsBalance(client) {
  const amountElement = document.querySelector("#sinatok-earnings-balance");
  const status = document.querySelector("#sinatok-earnings-status");
  if (!amountElement || !status) return;

  status.textContent = "جارٍ تحميل الأرباح...";
  try {
    const session = await getAuthenticatedSession(client);
    const { data, error } = await client.rpc("get_my_earnings_balance_v1");
    if (error) throw error;
    amountElement.textContent = `$${Number(data || 0).toFixed(2)}`;
    status.textContent = session.user.is_anonymous
      ? "سجّل حسابًا دائمًا لتفعيل تحويل الأرباح."
      : "الرصيد المعروض بالدولار الأمريكي.";
  } catch (error) {
    amountElement.textContent = "غير متاح";
    status.textContent = `تعذر قراءة محفظة الأرباح: ${error.message}`;
  }
}

function setupSocialGiftUI(client) {
  if (document.querySelector("#sinatok-social-gifts")) return;
  socialGiftClient = client;

  const followPanel = makePanel("👥 المتابعة", "sinatok-social-gifts");
  const followList = document.createElement("div");
  followList.id = "sinatok-follow-list";
  const followMessage = makeMessage(followPanel, "sinatok-follow-status");
  followPanel.append(followList);

  const giftPanel = makePanel("🎁 إرسال هدية", "sinatok-gift-panel");
  const recipientSelect = makeSelect("sinatok-gift-recipient", "اختر مستلم الهدية");
  const giftSelect = makeSelect("sinatok-gift-choice", "اختر الهدية");
  const quantityInput = document.createElement("input");
  quantityInput.id = "sinatok-gift-quantity";
  quantityInput.type = "number";
  quantityInput.min = "1";
  quantityInput.max = "1000";
  quantityInput.step = "1";
  quantityInput.value = "1";
  quantityInput.inputMode = "numeric";
  quantityInput.style.cssText = "width:100%;padding:12px;margin:8px 0;box-sizing:border-box;";
  quantityInput.setAttribute("aria-label", "عدد الهدايا");

  const sendButton = document.createElement("button");
  sendButton.type = "button";
  sendButton.textContent = "إرسال الهدية";
  sendButton.style.cssText = "padding:12px 22px;border:0;border-radius:10px;background:#f5c542;color:#17172c;font-weight:bold;";
  const giftMessage = makeMessage(giftPanel, "sinatok-gift-status");

  giftPanel.append(recipientSelect, giftSelect, quantityInput, sendButton);

  const earningsPanel = makePanel("💵 أرباحك", "sinatok-earnings-panel");
  const earningsAmount = document.createElement("h2");
  earningsAmount.id = "sinatok-earnings-balance";
  earningsAmount.textContent = "$0.00";
  const earningsStatus = makeMessage(earningsPanel, "sinatok-earnings-status");
  const conversionInput = document.createElement("input");
  conversionInput.id = "sinatok-conversion-amount";
  conversionInput.type = "number";
  conversionInput.min = "10";
  conversionInput.max = "100";
  conversionInput.step = "0.01";
  conversionInput.placeholder = "المبلغ بالدولار (من 10 إلى 100)";
  conversionInput.inputMode = "decimal";
  conversionInput.style.cssText = "display:block;width:100%;padding:12px;margin:10px 0;border-radius:9px;box-sizing:border-box;";
  conversionInput.setAttribute("aria-label", "مبلغ تحويل الأرباح بالدولار");

  const conversionButton = document.createElement("button");
  conversionButton.type = "button";
  conversionButton.textContent = "تحويل الأرباح إلى كوينز";
  conversionButton.style.cssText = "padding:12px 22px;border:0;border-radius:10px;background:#f5c542;color:#17172c;font-weight:bold;";
  const conversionMessage = makeMessage(earningsPanel, "sinatok-conversion-status");
  earningsPanel.append(earningsAmount, conversionInput, conversionButton);

  conversionButton.addEventListener("click", async () => {
    const session = await getAuthenticatedSession(client);
    if (session.user.is_anonymous) {
      conversionMessage.textContent = "يجب إنشاء حساب دائم وتسجيل الدخول قبل تحويل الأرباح.";
      conversionMessage.style.color = "#ff9999";
      return;
    }

    const amount = Number(conversionInput.value);
    if (!Number.isFinite(amount) || amount < 10 || amount > 100 || Math.round(amount * 100) !== amount * 100) {
      conversionMessage.textContent = "اكتب مبلغًا من 10 إلى 100 دولار، بحد أقصى منزلتين عشريتين.";
      conversionMessage.style.color = "#ff9999";
      return;
    }

    const storageKey = "sinatok_pending_earnings_conversion_v1";
    let pending;
    try { pending = JSON.parse(sessionStorage.getItem(storageKey) || "null"); } catch (_) { pending = null; }
    if (!pending || Number(pending.amount) !== amount || !pending.requestKey) {
      pending = { amount, requestKey: crypto.randomUUID() };
      sessionStorage.setItem(storageKey, JSON.stringify(pending));
    }

    conversionButton.disabled = true;
    conversionMessage.style.color = "#ffffff";
    conversionMessage.textContent = "جارٍ تنفيذ التحويل... لا تضغط مرة أخرى.";
    try {
      const { data, error } = await client.rpc("convert_earnings_to_coins_v3", {
        p_amount_usd: amount,
        p_request_key: pending.requestKey,
      });
      if (error) throw error;
      if (!data || data.success === false) throw new Error(data?.message || "لم يتم تأكيد التحويل.");
      sessionStorage.removeItem(storageKey);
      conversionMessage.style.color = "#8cff9b";
      conversionMessage.textContent = `تم التحويل بنجاح: ${Number(data.amount_usd ?? data.amount ?? amount).toFixed(2)} دولار مقابل ${Number(data.coins_added ?? data.coins ?? 0).toLocaleString("ar-EG")} كوين.`;
      await loadWalletBalance(client);
      await loadEarningsBalance(client);
    } catch (error) {
      conversionMessage.style.color = "#ff9999";
      conversionMessage.textContent = `تعذر تأكيد التحويل: ${error.message}. أعد المحاولة بنفس المبلغ لتجنب التكرار.`;
    } finally {
      conversionButton.disabled = false;
    }
  });

  const withdrawalTitle = document.createElement("h3");
  withdrawalTitle.textContent = "سحب رصيد الأرباح";
  const withdrawalAmount = document.createElement("input");
  withdrawalAmount.type = "number";
  withdrawalAmount.min = "10";
  withdrawalAmount.step = "0.01";
  withdrawalAmount.placeholder = "مبلغ السحب بالدولار (10 دولار على الأقل)";
  withdrawalAmount.inputMode = "decimal";
  withdrawalAmount.style.cssText = "display:block;width:100%;padding:12px;margin:10px 0;border-radius:9px;box-sizing:border-box;";
  const payoutMethod = document.createElement("select");
  payoutMethod.style.cssText = "display:block;width:100%;padding:12px;margin:10px 0;border-radius:9px;box-sizing:border-box;";
  [["","اختر طريقة استلام المبلغ"],["InstaPay","إنستا باي"],["Vodafone Cash","فودافون كاش"],["Bank Transfer","تحويل بنكي"]].forEach(([value,label]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    payoutMethod.append(option);
  });
  const payoutDetails = document.createElement("input");
  payoutDetails.type = "text";
  payoutDetails.maxLength = 500;
  payoutDetails.placeholder = "بيانات الاستلام (رقم المحفظة أو الحساب)";
  payoutDetails.style.cssText = "display:block;width:100%;padding:12px;margin:10px 0;border-radius:9px;box-sizing:border-box;";
  const withdrawalButton = document.createElement("button");
  withdrawalButton.type = "button";
  withdrawalButton.textContent = "إرسال طلب السحب";
  withdrawalButton.style.cssText = "padding:12px 22px;border:0;border-radius:10px;background:#f5c542;color:#17172c;font-weight:bold;";
  const withdrawalMessage = makeMessage(earningsPanel, "sinatok-withdrawal-status");
  const withdrawalHistoryTitle = document.createElement("h3");
  withdrawalHistoryTitle.textContent = "طلبات السحب السابقة";
  const withdrawalHistory = document.createElement("div");
  withdrawalHistory.id = "sinatok-withdrawal-history";
  earningsPanel.append(withdrawalTitle, withdrawalAmount, payoutMethod, payoutDetails, withdrawalButton, withdrawalHistoryTitle, withdrawalHistory);
  let pendingWithdrawal = null;

  withdrawalButton.addEventListener("click", async () => {
    let session;
    try {
      session = await getAuthenticatedSession(client);
      if (session.user.is_anonymous) {
        withdrawalMessage.textContent = "يجب إنشاء حساب دائم قبل طلب سحب الأرباح.";
        withdrawalMessage.style.color = "#ff9999";
        return;
      }
    } catch (error) {
      withdrawalMessage.textContent = "سجّل الدخول أولاً لطلب السحب.";
      withdrawalMessage.style.color = "#ff9999";
      return;
    }

    const amount = Number(withdrawalAmount.value);
    const method = payoutMethod.value;
    const details = payoutDetails.value.trim();
    if (!Number.isFinite(amount) || amount < 10 || Math.round(amount * 100) !== amount * 100) {
      withdrawalMessage.textContent = "الحد الأدنى للسحب 10 دولارات، واكتب المبلغ حتى منزلتين عشريتين.";
      withdrawalMessage.style.color = "#ff9999";
      return;
    }
    if (!method || !details) {
      withdrawalMessage.textContent = "اختر طريقة الاستلام واكتب بياناتها.";
      withdrawalMessage.style.color = "#ff9999";
      return;
    }

    const signature = [amount, method, details].join("|");
    if (!pendingWithdrawal || pendingWithdrawal.signature !== signature) {
      pendingWithdrawal = { signature, requestKey: crypto.randomUUID() };
    }

    withdrawalButton.disabled = true;
    withdrawalMessage.style.color = "#ffffff";
    withdrawalMessage.textContent = "جارٍ إرسال طلب السحب...";
    try {
      const { data, error } = await client.rpc("request_withdrawal", {
        p_amount: amount,
        p_method: method,
        p_details: details,
        p_request_key: pendingWithdrawal.requestKey
      });
      if (error) throw error;
      if (!data) throw new Error("لم يتم تأكيد رقم طلب السحب.");
      pendingWithdrawal = null;
      withdrawalAmount.value = "";
      payoutDetails.value = "";
      withdrawalMessage.style.color = "#8cff9b";
      withdrawalMessage.textContent = "تم إرسال طلب السحب بنجاح. رقم الطلب: " + data;
      await loadEarningsBalance(client);
      await loadWithdrawalHistory(client);
    } catch (error) {
      withdrawalMessage.style.color = "#ff9999";
      withdrawalMessage.textContent = "تعذر إرسال طلب السحب: " + error.message + ". أعد المحاولة بنفس البيانات لتجنب تكرار الطلب.";
    } finally {
      withdrawalButton.disabled = false;
    }
  });
  loadWithdrawalHistory(client);

  const wallet = document.querySelector("#sinatok-wallet");
  const videos = document.querySelector("#uploaded-videos");
  const anchor = wallet || document.querySelector("header");
  if (anchor) anchor.insertAdjacentElement("afterend", followPanel);
  else document.body.append(followPanel);
  followPanel.insertAdjacentElement("afterend", giftPanel);
  giftPanel.insertAdjacentElement("afterend", earningsPanel);

  sendButton.addEventListener("click", async () => {
    const receiverId = recipientSelect.value;
    const giftId = giftSelect.value;
    const quantity = Number(quantityInput.value);

    if (!receiverId || !giftId) {
      giftMessage.textContent = "اختر المستلم والهدية أولاً.";
      giftMessage.style.color = "#ff9999";
      return;
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 1000) {
      giftMessage.textContent = "اكتب كمية صحيحة من 1 إلى 1000.";
      giftMessage.style.color = "#ff9999";
      return;
    }

    const confirmed = window.confirm("هل تريد إرسال الهدية وخصم الكوينز من رصيدك؟");
    if (!confirmed) return;

    sendButton.disabled = true;
    giftMessage.style.color = "#ffffff";
    giftMessage.textContent = "جارٍ إرسال الهدية...";
    try {
      const { data, error } = await client.rpc("send_gift", {
        p_receiver_id: receiverId,
        p_gift_id: giftId,
        p_quantity: quantity,
        p_room_id: null,
      });
      if (error) throw error;
      if (!data?.success) throw new Error("لم يتم تأكيد إرسال الهدية من الخادم.");

      giftMessage.style.color = "#8cff9b";
      giftMessage.textContent =
`تم إرسال الهدية. تم خصم ${Number(data.total_coins || 0).toLocaleString("ar-EG")} كوين. قيمة أرباح المستلم $${Number(data.recipient_earnings || 0).toFixed(2)}.`;
    } catch (error) {
      giftMessage.style.color = "#ff9999";
      giftMessage.textContent = `تعذر إرسال الهدية: ${error.message}`;
    } finally {
      sendButton.disabled = false;
    }
  });
                                  }

async function refreshSocialGiftUI(client) {
  if (!client || !document.querySelector("#sinatok-social-gifts")) return;

  const followList = document.querySelector("#sinatok-follow-list");
  const followMessage = document.querySelector("#sinatok-follow-status");
  const recipientSelect = document.querySelector("#sinatok-gift-recipient");
  const giftSelect = document.querySelector("#sinatok-gift-choice");

  try {
    const session = await getAuthenticatedSession(client);
    const userId = session.user.id;

    const [profilesResult, followsResult, giftsResult] = await Promise.all([
      client.from("user_profiles")
        .select("user_id, username, display_name")
        .neq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(50),
      client.from("user_follows")
        .select("following_id")
        .eq("follower_id", userId),
      client.from("gift_catalog")
        .select("id, name, emoji, price_coins")
        .eq("active", true)
        .order("price_coins", { ascending: true }),
    ]);

    if (profilesResult.error) throw profilesResult.error;
    if (followsResult.error) throw followsResult.error;
    if (giftsResult.error) throw giftsResult.error;

    const followedIds = new Set((followsResult.data || []).map(row => row.following_id));
    const profiles = profilesResult.data || [];

    followList.replaceChildren();
    recipientSelect.replaceChildren(new Option("اختر مستلم الهدية", ""));

    profiles.forEach(profile => {
      const label = profile.display_name || profile.username || "مستخدم سيناتوك";
      recipientSelect.append(new Option(label, profile.user_id));

      const row = document.createElement("div");
      row.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid #444;";

      const name = document.createElement("span");
      name.textContent = `${label}${profile.username ? ` (@${profile.username})` : ""}`;

      const button = document.createElement("button");
      button.type = "button";
      button.textContent = followedIds.has(profile.user_id) ? "إلغاء المتابعة" : "متابعة";

      button.addEventListener("click", async () => {
        button.disabled = true;
        try {
          if (followedIds.has(profile.user_id)) {
            const { error } = await client.from("user_follows")
              .delete()
              .eq("follower_id", userId)
              .eq("following_id", profile.user_id);
            if (error) throw error;
          } else {
            const { error } = await client.from("user_follows")
              .insert({ follower_id: userId, following_id: profile.user_id });
            if (error) throw error;
          }
          await refreshSocialGiftUI(client);
        } catch (error) {
          followMessage.textContent = `تعذر تحديث المتابعة: ${error.message}`;
          followMessage.style.color = "#ff9999";
          button.disabled = false;
        }
      });

      row.append(name, button);
      followList.append(row);
    });

    followMessage.textContent = profiles.length
      ? `تم تحميل ${profiles.length} حسابًا. يمكنك متابعة أي حساب أو اختيار مستلم للهدية.`
      : "لا يوجد مستخدمون آخرون ظاهرون حاليًا.";
    followMessage.style.color = "#8cff9b";

    giftSelect.replaceChildren(new Option("اختر الهدية", ""));
    (giftsResult.data || []).forEach(gift => {
      const label = `${gift.emoji || "🎁"} ${gift.name} — ${Number(gift.price_coins).toLocaleString("ar-EG")} كوين`;
      giftSelect.append(new Option(label, gift.id));
    });
  } catch (error) {
    followMessage.textContent = `تعذر تحميل المتابعة والهدايا: ${error.message}`;
    followMessage.style.color = "#ff9999";
    const giftMessage = document.querySelector("#sinatok-gift-status");
    if (giftMessage) giftMessage.textContent = "تحقق من تسجيل الدخول وصلاحيات قراءة الجداول.";
  }
                                           }
                                           function setupScreenNavigation() {
  const app = document.querySelector(".app");
  const nav = document.querySelector(".nav");
  if (!app || !nav) return;

  // عند تشغيل التنقل قبل الاتصال بقاعدة البيانات، أعد إلحاق اللوحات
  // التي تُنشأ لاحقًا دون إعادة إنشاء الشريط أو تكرار مستمعات الأحداث.
  const existingHome = document.getElementById("sinatok-screen-home");
  if (existingHome) {
    const latePanels = {
      rooms: ["#sinatok-rooms-panel"],
      home: ["#upload-status", ".feed", ".notice"],
      wallet: ["#sinatok-wallet"],
      following: ["#sinatok-social-gifts"],
      discover: ["#sinatok-discover-panel"],
      gifts: ["#sinatok-gift-panel"],
      earnings: ["#sinatok-earnings-panel"],
      account: ["#sinatok-account-panel"]
    };
    Object.entries(latePanels).forEach(([id, selectors]) => {
      const screen = document.getElementById("sinatok-screen-" + id);
      selectors.forEach(selector => {
        const panel = document.querySelector(selector);
        if (screen && panel && panel.parentElement !== screen) screen.append(panel);
      });
    });
    document.querySelectorAll("#sinatok-account-panel [data-open-screen]").forEach(button => {
      if (button.dataset.navigationBound === "true") return;
      button.dataset.navigationBound = "true";
      button.addEventListener("click", () => {
        const id = button.dataset.openScreen;
        window.__sinatokShowScreen?.(id);
      });
    });
    return;
  }

  // الشريط السفلي يُبنى بالكامل هنا؛ امسح الأزرار القديمة الثابتة أولاً لمنع التكرار وتداخل الواجهات.
  nav.replaceChildren();

  const definitions = [
    { id: "home", label: "الرئيسية", icon: "⌂" },
    { id: "rooms", label: "الغرف", icon: "💬" },
    { id: "following", label: "المتابعة", icon: "♧" },
    { id: "discover", label: "استكشاف", icon: "⌕" },
    { id: "gifts", label: "الهدايا", icon: "🎁" },
    { id: "account", label: "حسابي", icon: "♙" }
  ];

  const panels = {
    rooms: [document.querySelector("#sinatok-rooms-panel")],
    home: [
      document.querySelector("#upload-status"),
      document.querySelector(".feed"),
      document.querySelector(".notice")
    ],
    wallet: [document.querySelector("#sinatok-wallet")],
    following: [document.querySelector("#sinatok-social-gifts")],
    discover: [document.querySelector("#sinatok-discover-panel")],
    gifts: [document.querySelector("#sinatok-gift-panel")],
    earnings: [document.querySelector("#sinatok-earnings-panel")],
    account: [
      document.querySelector("#sinatok-account-panel")
    ]
  };

  const screens = {};

  definitions.forEach(item => {
    const screen = document.createElement("main");
    screen.id = "sinatok-screen-" + item.id;
    screen.style.display = "none";
    screen.style.paddingBottom = "100px";
    screen.style.height = "calc(100dvh - 82px)";
    screen.style.minHeight = "0";
    screen.style.overflowY = item.id === "home" ? "hidden" : "auto";
    screen.style.overscrollBehaviorY = "contain";
    screen.style.webkitOverflowScrolling = "touch";
    screen.style.touchAction = "pan-y";
    screen.style.boxSizing = "border-box";
    app.insertBefore(screen, nav);
    screens[item.id] = screen;
    if (item.id === "account") {
      screen.style.paddingTop = "0";
      screen.style.marginTop = "-18px";
    }

    (panels[item.id] || []).filter(Boolean).forEach(element => {
      screen.append(element);
    });
  });

  ["wallet", "earnings"].forEach(id => {
    const screen = document.createElement("main");
    screen.id = "sinatok-screen-" + id;
    screen.style.display = "none";
    screen.style.paddingBottom = "100px";
    screen.style.height = "calc(100dvh - 82px)";
    screen.style.minHeight = "0";
    screen.style.overflowY = "auto";
    screen.style.overscrollBehaviorY = "contain";
    screen.style.webkitOverflowScrolling = "touch";
    screen.style.touchAction = "pan-y";
    screen.style.boxSizing = "border-box";
    app.insertBefore(screen, nav);
    screens[id] = screen;
    (panels[id] || []).filter(Boolean).forEach(element => screen.append(element));
  });

  // سجل تنقل موحد يدعم زر الرجوع داخل التطبيق وزر رجوع أندرويد/المتصفح.
  const navigationStack = ["home"];
  const navigationKey = "sinatok-screen-navigation";
  try {
    history.replaceState({ ...(history.state || {}), [navigationKey]: "home" }, "");
  } catch (_) {}

  const backButton = document.createElement("button");
  backButton.type = "button";
  backButton.id = "sinatok-back-button";
  backButton.textContent = "→";
  backButton.setAttribute("aria-label", "الرجوع للصفحة السابقة");
  backButton.style.cssText = "display:none;position:fixed;top:58px;right:12px;z-index:10040;width:32px;height:32px;min-height:32px;padding:0;border:1px solid rgba(32,229,223,.45);border-radius:50%;background:rgba(8,20,27,.88);color:#20e5df;font-size:20px;font-weight:700;line-height:1;box-shadow:0 2px 8px #0004;cursor:pointer;";
  app.append(backButton);

  const renderScreen = id => {
    if (!screens[id]) return;
    Object.entries(screens).forEach(([key, screen]) => {
      screen.style.display = key === id ? "block" : "none";
      if (key === id && key !== "home") screen.scrollTop = 0;
    });
    // The live action dock is moved to body for WebView layout reasons.
    // Hide it whenever the app navigates away from the rooms screen.
    if (id !== "rooms") {
      // Leaving the rooms/live screen must also clear its fullscreen layout.
      // The live room may remain connected, but its controls must never float
      // over Home/feed or any other app screen.
      document.body.classList.remove("st-live-dock-active", "st-sinatok-live-fullscreen");
      const liveDock = document.querySelector("body > .st-live-bottom-actions");
      if (liveDock) {
        liveDock.hidden = false;
        liveDock.style.setProperty("display", "none", "important");
        liveDock.style.setProperty("visibility", "hidden", "important");
        liveDock.style.setProperty("pointer-events", "none", "important");
      }
      const roomsPanel = document.getElementById("sinatok-rooms-panel");
      const roomsScreen = document.getElementById("sinatok-screen-rooms");
      roomsPanel?.classList.remove("st-live-screen-mode", "st-live-dock-active", "st-live-keyboard-open");
      roomsScreen?.classList.remove("st-live-screen-mode");
      if (roomsScreen) {
        Object.assign(roomsScreen.style, {
          position: "", inset: "", width: "", height: "calc(100dvh - 82px)",
          minHeight: "0", maxHeight: "", padding: "", paddingBottom: "100px",
          margin: "", overflow: "auto", zIndex: "", boxSizing: "border-box",
          background: ""
        });
      }
      roomsPanel?.style.removeProperty("--sinatok-keyboard-inset");
      document.body.style.removeProperty("--sinatok-keyboard-inset");
      document.body.style.removeProperty("--sinatok-main-nav-offset");
      nav.hidden = false;
      nav.removeAttribute("aria-hidden");
      ["display","visibility","opacity","pointer-events","height","min-height","max-height"].forEach(property => nav.style.removeProperty(property));
    }
    nav.querySelectorAll("[data-screen]").forEach(button => {
      button.classList.toggle("sel", button.dataset.screen === id);
    });
    backButton.style.display = id === "home" ? "none" : "block";
    window.scrollTo(0, 0);
  };

  const showScreen = (id, options = {}) => {
    if (!screens[id]) return;
    const current = navigationStack[navigationStack.length - 1] || "home";
    if (current === id) return;
    if (options.fromPop) {
      renderScreen(id);
      return;
    }
    navigationStack.push(id);
    try {
      history.pushState({ ...(history.state || {}), [navigationKey]: id }, "");
    } catch (_) {}
    renderScreen(id);
  };

  const goBack = () => {
    if (navigationStack.length > 1) {
      history.back();
    } else if (navigationStack[navigationStack.length - 1] !== "home") {
      navigationStack.splice(0, navigationStack.length, "home");
      renderScreen("home");
    }
  };

  backButton.addEventListener("click", goBack);
  window.addEventListener("popstate", event => {
    // Keep Android/browser Back synchronized with the actual screen stored in history.
    const target = event.state?.[navigationKey];
    if (target && screens[target]) {
      const existingIndex = navigationStack.lastIndexOf(target);
      if (existingIndex >= 0) navigationStack.splice(existingIndex + 1);
      else navigationStack.splice(0, navigationStack.length, target);
      renderScreen(target);
      return;
    }
    // If another component changed browser history, return safely to the app home
    // instead of hiding the dock or leaving a stale screen selected.
    navigationStack.splice(0, navigationStack.length, "home");
    renderScreen("home");
  });

  const makeDockButton = (id, icon, label, onClick) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "sinatok-dock-item";
    button.dataset.screen = id;
    button.innerHTML = "<span>" + icon + "</span><small>" + label + "</small>";
    button.addEventListener("click", onClick || (() => showScreen(id)));
    nav.append(button);
    return button;
  };

  makeDockButton("home", "⌂", "الرئيسية", () => showScreen("home"));
  makeDockButton("discover", "⌕", "استكشاف", () => showScreen("discover"));
  makeDockButton("rooms", "🔴", "اللايفات", () => {
    showScreen("rooms");
    window.__sinatokPendingRoomTab = "live";
    const liveTab = document.querySelector('#sinatok-rooms-panel [data-room-tab="live"]');
    if (liveTab) {
      liveTab.click();
      window.__sinatokPendingRoomTab = null;
    }
  });

  const logoButton = document.createElement("button");
  logoButton.type = "button";
  logoButton.className = "sinatok-dock-logo";
  logoButton.setAttribute("aria-label", "فتح خدمات سيناتوك");
  logoButton.innerHTML = '<span class="sinatok-dock-logo-mark">S</span><small>سيناتوك</small>';

  const logoMenu = document.createElement("div");
  logoMenu.className = "sinatok-logo-menu";
  logoMenu.hidden = true;
  const logoActions = [
    ["🔴", "بث مباشر", () => {
      showScreen("rooms");
      window.__sinatokPendingRoomTab = "live";
      const tab = document.querySelector('#sinatok-rooms-panel [data-room-tab="live"]');
      if (tab) {
        tab.click();
        window.__sinatokPendingRoomTab = null;
      } else {
        const screen = document.getElementById("sinatok-screen-rooms");
        if (screen) screen.innerHTML = '<div id="sinatok-rooms-loading" style="padding:28px 16px;text-align:center;color:#20e5df;direction:rtl"><h3>جارٍ تجهيز البث المباشر…</h3><p style="color:#aebdc7">لحظات ويتم تحميل خدمات سيناتوك.</p></div>';
      }
    }],
    ["💬", "دردشة", () => {
      showScreen("rooms");
      window.__sinatokPendingRoomTab = "chat";
      const tab = document.querySelector('#sinatok-rooms-panel [data-room-tab="chat"]');
      if (tab) {
        tab.click();
        window.__sinatokPendingRoomTab = null;
      } else {
        const screen = document.getElementById("sinatok-screen-rooms");
        if (screen) screen.innerHTML = '<div id="sinatok-rooms-loading" style="padding:28px 16px;text-align:center;color:#20e5df;direction:rtl"><h3>جارٍ تجهيز الدردشة…</h3><p style="color:#aebdc7">لحظات ويتم تحميل خدمات سيناتوك.</p></div>';
      }
    }],
    ["＋", "رفع فيديو", () => {
      if (fileInput) fileInput.click();
    }]
  ];
  logoActions.forEach(([icon, label, action]) => {
    const item = document.createElement("button");
    item.type = "button";
    item.innerHTML = "<span>" + icon + "</span><small>" + label + "</small>";
    item.addEventListener("click", () => {
      logoMenu.hidden = true;
      action();
    });
    logoMenu.append(item);
  });
  logoButton.addEventListener("click", () => {
    sideMenu.hidden = true;
    logoMenu.hidden = !logoMenu.hidden;
  });

  const moreWrap = document.createElement("div");
  moreWrap.className = "sinatok-dock-more";
  const moreButton = document.createElement("button");
  moreButton.type = "button";
  moreButton.className = "sinatok-dock-item";
  moreButton.setAttribute("aria-label", "القائمة");
  moreButton.innerHTML = '<span>☰</span><small>القائمة</small>';

  const sideMenu = document.createElement("div");
  sideMenu.className = "sinatok-dock-menu sinatok-side-menu";
  sideMenu.hidden = true;
  [
    ["🪙", "المحفظة", "wallet"],
    ["💵", "الأرباح", "earnings"],
    ["♙", "الملف الشخصي", "account"],
    ["♧", "المتابعة", "following"],
    ["🎁", "الهدايا", "gifts"]
  ].forEach(([icon, label, id]) => {
    const item = document.createElement("button");
    item.type = "button";
    item.textContent = icon + "  " + label;
    item.addEventListener("click", () => {
      sideMenu.hidden = true;
      logoMenu.hidden = true;
      showScreen(id);
    });
    sideMenu.append(item);
  });
  moreButton.addEventListener("click", () => {
    logoMenu.hidden = true;
    sideMenu.hidden = !sideMenu.hidden;
  });
  moreWrap.append(moreButton, sideMenu);
  nav.append(logoButton, moreWrap, logoMenu);

  document.addEventListener("click", event => {
    if (!logoButton.contains(event.target) && !logoMenu.contains(event.target)) logoMenu.hidden = true;
    if (!moreWrap.contains(event.target)) sideMenu.hidden = true;
  });

  document.querySelectorAll("#sinatok-account-panel [data-open-screen]").forEach(button => {
    button.addEventListener("click", () => {
      const id = button.dataset.openScreen;
      if (screens[id]) showScreen(id);
    });
  });

  window.__sinatokShowScreen = showScreen;
  showScreen("home");
}

async function initializeSupabase() {
  // ابنِ واجهة التطبيق والتنقل أولًا؛ لا تجعل ظهور التصميم معتمدًا
  // على تحميل مكتبة Supabase أو نجاح الاتصال بخدماتها.
  setupScreenNavigation();

  // حمّل الوحدات الاختيارية بعد بناء التنقل؛ تعطل وحدة الغرف أو الإدارة
  // لا يمنع تشغيل الواجهة الأساسية.
  // لا تجعل تحميل لوحة الإدارة الاختيارية يحجب تشغيل البث والدردشة.
  // حمّل وحدة الغرف وحدها أولًا لأنها المسؤولة عن واجهة البث.
  let roomsModuleError = null;
  try {
    const roomsModule = await import("./rooms.js?v=live-chat-input-inline-20261221-3");
    setupRoomsUI = roomsModule.setupRoomsUI;
  } catch (error) {
    roomsModuleError = error;
    console.error("SinaTok rooms module failed to load", error);
  }

  if (!supabaseUrl || !publishableKey || publishableKey === "YOUR_SUPABASE_PUBLISHABLE_KEY") {
    uploadButtons.forEach(button => {
      button.addEventListener("click", () => {
        showStatus("أضف مفتاح Supabase publishable في ملف supabase-config.js.", { error: true });
      });
    });
    showStatus("إعدادات الاتصال بقاعدة البيانات غير مكتملة.", { error: true });
    return;
  }

  let createClient;
  try {
    ({ createClient } = await import("https://esm.sh/@supabase/supabase-js@2"));
  } catch (primaryError) {
    try {
      ({ createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm"));
    } catch (fallbackError) {
      try {
        ({ createClient } = await import("https://cdn.skypack.dev/@supabase/supabase-js@2"));
      } catch (thirdPartyError) {
        console.error("Supabase SDK failed to load from all CDNs", primaryError, fallbackError, thirdPartyError);
        showStatus("تعذر تحميل خدمات سيناتوك. أعد تحميل الصفحة أو تحقق من اتصال الإنترنت.", { error: true });
        return;
      }
    }
  }

  try {
    const discoverModule = await import("./discover.js?v=discover-trending-20261220-2");
    setupDiscoverUI = discoverModule.setupDiscoverUI;
  } catch (error) {
    console.error("SinaTok discover module failed to load", error);
  }

  const supabase = createClient(supabaseUrl, publishableKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  });

  window.SinaTokOpenPublicProfile = userId => openPublicProfile(supabase, userId);

  // شغّل فيديو واحد فقط في نفس الوقت.
  document.addEventListener("play", (event) => {
    const activeVideo = event.target;
    if (!(activeVideo instanceof HTMLVideoElement)) return;
    document.querySelectorAll("video").forEach(video => {
      if (video !== activeVideo) video.pause();
    });
  }, true);

  // جهّز الغرف أولًا وبشكل مستقل عن لوحات الحساب والمحفظة؛
  // فشل أي لوحة جانبية يجب ألا يترك زر البث والدردشة على شاشة انتظار دائمة.
  if (typeof setupRoomsUI === "function") {
    try {
      setupRoomsUI(supabase);
    } catch (roomsSetupError) {
      roomsModuleError = roomsSetupError;
      console.error("SinaTok rooms UI setup failed", roomsSetupError);
    }
  } else if (!roomsModuleError) {
    roomsModuleError = new Error("لم يتم تحميل وحدة الغرف.");
  }

  // أعد ربط اللوحة التي أُنشئت للتو بشاشة الغرف قبل تنفيذ أي تهيئة أخرى.
  setupScreenNavigation();

  if (roomsModuleError) {
    const roomScreen = document.getElementById("sinatok-screen-rooms");
    if (roomScreen) {
      const errorBox = document.createElement("div");
      errorBox.style.cssText = "padding:22px 16px;text-align:center;direction:rtl;color:#fff";
      const heading = document.createElement("h3");
      heading.style.color = "#20e5df";
      heading.textContent = "تعذر تشغيل خدمات الغرف";
      const message = document.createElement("p");
      message.style.cssText = "color:#ffb0b0;line-height:1.8";
      message.textContent = "حدث خطأ أثناء تحميل واجهة الدردشة والبث. أعد تحميل الصفحة، وإذا تكرر الخطأ أرسل هذه الشاشة للدعم.";
      const detail = document.createElement("small");
      detail.style.cssText = "display:block;direction:ltr;word-break:break-word;color:#9ba8b5";
      detail.textContent = String(roomsModuleError?.message || roomsModuleError).slice(0, 220);
      errorBox.append(heading, message, detail);
      roomScreen.replaceChildren(errorBox);
    }
    document.getElementById("sinatok-rooms-loading")?.remove();
  }

  // نفّذ اختيار البث/الدردشة الذي ضغطه المستخدم أثناء تحميل الخدمات.
  const pendingRoomTab = window.__sinatokPendingRoomTab;
  if (pendingRoomTab) {
    const pendingTab = document.querySelector('#sinatok-rooms-panel [data-room-tab="' + pendingRoomTab + '"]');
    if (pendingTab) pendingTab.click();
    window.__sinatokPendingRoomTab = null;
  }

  // شغّل بقية اللوحات بمعزل؛ تعطل إحداها لا يوقف بقية التطبيق.
  const runOptionalSetup = (name, setup) => {
    if (typeof setup !== "function") return;
    try {
      setup(supabase);
    } catch (error) {
      console.error("SinaTok " + name + " setup failed", error);
    }
  };
  runOptionalSetup("account", setupAccountUI);
  runOptionalSetup("wallet", setupWalletUI);
  runOptionalSetup("social gifts", setupSocialGiftUI);
  runOptionalSetup("discover", setupDiscoverUI);
  // حمّل لوحة الإدارة بعد تجهيز واجهة الغرف حتى لا توقف بدء البث.
  import("./admin.js?v=admin-boot-4")
    .then(module => {
      setupAdminUI = module.setupAdminUI;
      runOptionalSetup("admin", setupAdminUI);
    })
    .catch(error => console.error("SinaTok admin module failed to load", error));

  // أُنشئت لوحات الحساب والمحفظة والهدايا بعد بناء التنقل؛ أعد ربطها
  // بشاشاتها الآن حتى لا تبقى خارج نظام العرض أو مخفية عن المستخدم.
  setupScreenNavigation();

  uploadButtons.forEach(button => {
    button.addEventListener("click", () => {
      if (fileInput) fileInput.click();
    });
  });

  if (fileInput) {
    fileInput.addEventListener("change", async () => {
      const [file] = fileInput.files || [];
      if (!file) return;

      uploadButtons.forEach(button => { button.disabled = true; });
      try {
        await uploadVideo(supabase, file);
        showStatus("تم رفع الفيديو بنجاح.");
      } catch (error) {
        showStatus(`تعذر رفع الفيديو: ${error.message}`, { error: true });
      } finally {
        fileInput.value = "";
        uploadButtons.forEach(button => { button.disabled = false; });
      }
    });
  }
  
  // حمّل الفيديوهات المنشورة عند فتح التطبيق؛ كانت الوظيفة معرفة دون استدعاء.
  loadVideos(supabase).catch(error => {
    console.error("SinaTok home feed failed to load", error);
    showStatus("تعذر تحميل فيديوهات الصفحة الرئيسية: " + (error?.message || error), { error: true });
  });

}

initializeSupabase();
