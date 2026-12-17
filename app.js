const supabaseUrl = window.SINATOK_SUPABASE_URL;
const publishableKey = window.SINATOK_SUPABASE_PUBLISHABLE_KEY;

const fileInput = document.querySelector("#video-file");
const statusElement = document.querySelector("#upload-status");
const uploadedVideos = document.querySelector("#uploaded-videos");
const uploadButtons = document.querySelectorAll("[data-upload-trigger]");
let currentVideoUserId = null;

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
      top: 64px;
      right: 0;
      bottom: 72px;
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
  player.muted = true;
  observeVideoAutoplay(player);

  const soundButton = document.createElement("button");
  soundButton.type = "button";
  soundButton.textContent = "🔊";
  soundButton.setAttribute("aria-label", "تشغيل أو كتم صوت الفيديو");
  soundButton.style.cssText = "position:absolute;top:65px;left:12px;z-index:8;width:38px;height:38px;padding:0;border:1px solid #20d9d2;border-radius:50%;background:#071416;color:white;font-size:16px;cursor:pointer;";
  soundButton.addEventListener("click", () => {
    player.muted = !player.muted;
    if (player.paused) player.play().catch(() => {});
    soundButton.textContent = player.muted ? "🔊" : "🔇";
  });

  const details = document.createElement("div");
  details.className = "details";
  const authorRow = document.createElement("div");
  authorRow.style.cssText = "display:flex;align-items:center;gap:9px;margin-bottom:8px;";
  const authorAvatar = document.createElement("img");
  authorAvatar.alt = "";
  authorAvatar.style.cssText = "width:42px;height:42px;border-radius:50%;object-fit:cover;border:2px solid #20e5df;background:#17232c;flex:0 0 42px;";
  if (video.author_profile?.avatar_url) {
    authorAvatar.src = video.author_profile.avatar_url;
  } else {
    authorAvatar.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Ccircle cx='24' cy='24' r='24' fill='%2317232c'/%3E%3Ccircle cx='24' cy='18' r='8' fill='%2395a5b3'/%3E%3Cpath d='M8 45c1-10 7-15 16-15s15 5 16 15' fill='%2395a5b3'/%3E%3C/svg%3E";
  }
  const author = document.createElement("b");
  author.textContent = video.author_profile?.display_name || video.author_profile?.username || "مستخدم سيناتوك";
  author.style.cssText = "color:#fff;font-size:15px;";
  authorRow.append(authorAvatar, author);
  const caption = document.createElement("p");
  caption.textContent = video.caption || "مقطع جديد";
  const date = document.createElement("small");
  date.textContent = `♫ ${new Date(video.created_at).toLocaleDateString("ar")}`;
  details.append(authorRow, caption, date);

  const engagement = document.createElement("div");
  engagement.className = "video-engagement";
  engagement.style.cssText = "position:absolute;left:12px;bottom:125px;z-index:7;display:flex;flex-direction:column;gap:14px;align-items:center;";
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
    if (userIds.length) {
      const { data: profiles, error: profilesError } = await client.from("user_profiles")
        .select("user_id,username,display_name,avatar_url").in("user_id", userIds);
      if (!profilesError) profileMap = new Map((profiles || []).map(profile => [profile.user_id, profile]));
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
      const identity = document.createElement("div");
      identity.style.cssText = "display:flex;align-items:center;gap:8px;";
      if (profile?.avatar_url) {
        const avatar = document.createElement("img");
        avatar.src = profile.avatar_url;
        avatar.alt = "";
        avatar.loading = "lazy";
        avatar.style.cssText = "width:30px;height:30px;border-radius:50%;object-fit:cover;";
        identity.append(avatar);
      }
      const name = document.createElement("b");
      name.textContent = profile?.display_name || profile?.username || "مستخدم سيناتوك";
      identity.append(name);
      const body = document.createElement("p");
      body.textContent = row.content;
      body.style.cssText = "margin:4px 0;overflow-wrap:anywhere;";
      const time = document.createElement("small");
      time.textContent = new Date(row.created_at).toLocaleString("ar");
      time.style.cssText = "color:#62717d;font-size:11px;";
      item.append(identity, body, time);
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
    const publisherIds = [...new Set(playableVideos.map(video => video.user_id).filter(Boolean))];
    let publisherProfiles = new Map();
    if (publisherIds.length) {
      const { data: profiles, error: profilesError } = await client
        .from("user_profiles")
        .select("user_id,display_name,username,avatar_url")
        .in("user_id", publisherIds);
      if (profilesError) console.error("تعذر تحميل بيانات ناشري الفيديوهات:", profilesError);
      else publisherProfiles = new Map((profiles || []).map(profile => [profile.user_id, profile]));
    }
    playableVideos.forEach(video => {
      video.author_profile = publisherProfiles.get(video.user_id) || null;
    });
    const uniqueVideos = [...new Map(playableVideos.map(video => [String(video.id), video])).values()];
    uploadedVideos.replaceChildren(
      ...uniqueVideos.map(video => createVideoCard(video, client))
    );
    const feed = document.getElementById("video-feed");
    if (feed) feed.classList.toggle("has-uploaded-videos", uniqueVideos.length > 0);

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

  if (uploadedVideos) {
    const { data: publisherProfile } = await client.from("user_profiles")
      .select("user_id,display_name,username,avatar_url")
      .eq("user_id", session.user.id).maybeSingle();
    uploadedVideos.prepend(createVideoCard({
      ...data,
      signed_url: signedData.signedUrl,
      author_profile: publisherProfile || {
        display_name: session.user.user_metadata?.full_name || session.user.user_metadata?.name || session.user.email?.split("@")[0]
      }
    }, client));
  }
    }

function setupAccountUI(client) {
  const box = document.createElement("div");
  box.style.cssText = "padding:16px;background:#222;color:white;margin:12px;border-radius:12px;direction:rtl;";
  box.id = "sinatok-account-panel";
  box.innerHTML = `
    <h3>حسابك في سينا توك</h3>
    <div id="account-form">
      <input id="account-email" type="email" placeholder="البريد الإلكتروني" autocomplete="email"
        style="width:100%;padding:12px;margin:6px 0;box-sizing:border-box;">
      <input id="account-password" type="password" placeholder="كلمة المرور (8 أحرف على الأقل)" autocomplete="current-password"
        style="width:100%;padding:12px;margin:6px 0;box-sizing:border-box;">
      <button id="account-register" type="button">إنشاء حساب</button>
      <button id="account-login" type="button">دخول</button>
    </div>
    <div id="account-logged-in" hidden>
      <p id="account-welcome"></p>
      <section id="account-profile-editor" style="padding:14px;margin:12px 0;border:1px solid rgba(32,229,223,.25);border-radius:14px;background:#101923;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin:0 0 12px;">
          <h4 style="margin:0;color:#20e5df;">الملف الشخصي</h4>
          <button id="account-profile-save" type="button" style="display:inline-block;width:auto;min-width:76px;min-height:36px;margin:0;padding:7px 18px;background:linear-gradient(135deg,#20e5df,#0c9e9d);color:#061416;border:0;border-radius:10px;font-size:14px;font-weight:900;position:static;z-index:1;box-shadow:0 3px 10px rgba(32,229,223,.18);">حفظ</button>
        </div>
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
          <img id="account-avatar-preview" alt="الصورة الشخصية" style="width:82px;height:82px;border-radius:50%;object-fit:cover;background:#263746;border:2px solid #20e5df;">
          <div>
            <button id="account-avatar-choose" type="button">اختيار صورة</button>
            <input id="account-avatar-file" type="file" accept="image/jpeg,image/png,image/webp" hidden>
            <small style="display:block;margin-top:6px;color:#aab8c4;">JPG أو PNG أو WEBP — حتى 2 ميجابايت</small>
          </div>
        </div>
        <label for="account-display-name" style="display:block;margin:6px 0 2px;">الاسم الظاهر</label>
        <input id="account-display-name" type="text" maxlength="40" placeholder="اكتب اسمك" style="width:100%;box-sizing:border-box;min-height:38px;padding:8px 10px;margin:4px 0 8px;">
        <label for="account-username" style="display:block;margin:6px 0 2px;">اسم المستخدم</label>
        <input id="account-username" type="text" maxlength="24" placeholder="username" dir="ltr" style="width:100%;box-sizing:border-box;min-height:38px;padding:8px 10px;margin:4px 0 8px;">
        <label for="account-bio" style="display:block;margin:6px 0 2px;">نبذة عنك</label>
        <textarea id="account-bio" maxlength="160" rows="2" placeholder="اكتب نبذة قصيرة عنك" style="width:100%;box-sizing:border-box;min-height:58px;padding:8px 10px;margin:4px 0 8px;border-radius:10px;background:#080f17;color:white;border:1px solid rgba(32,229,223,.25);"></textarea>

        <p id="account-profile-status" aria-live="polite"></p>
      </section>
      <button id="account-logout" type="button">تسجيل الخروج</button>
    </div>
    <p id="account-status" aria-live="polite"></p>
  `;

  const header = document.querySelector("header");
  if (header) header.insertAdjacentElement("afterend", box);
  else document.body.prepend(box);

  const form = box.querySelector("#account-form");
  const loggedIn = box.querySelector("#account-logged-in");
  const welcome = box.querySelector("#account-welcome");
  const email = box.querySelector("#account-email");
  const password = box.querySelector("#account-password");
  const message = box.querySelector("#account-status");
  const registerButton = box.querySelector("#account-register");
  const loginButton = box.querySelector("#account-login");
  const logoutButton = box.querySelector("#account-logout");
  const displayNameInput = box.querySelector("#account-display-name");
  const usernameInput = box.querySelector("#account-username");
  const bioInput = box.querySelector("#account-bio");
  const avatarPreview = box.querySelector("#account-avatar-preview");
  const avatarFile = box.querySelector("#account-avatar-file");
  const avatarChoose = box.querySelector("#account-avatar-choose");
  const profileSave = box.querySelector("#account-profile-save");
  const profileStatus = box.querySelector("#account-profile-status");
  let activeProfileUserId = null;

  function profileMessage(text, error = false) {
    profileStatus.textContent = text;
    profileStatus.style.color = error ? "#ff9292" : "#8cff9b";
  }

  async function loadAccountProfile(user) {
    if (!user || user.is_anonymous) return;
    activeProfileUserId = user.id;
    profileMessage("جارٍ تحميل بيانات البروفايل...");
    try {
      let { data, error } = await client.from("user_profiles")
        .select("user_id,username,display_name,avatar_url,bio")
        .eq("user_id", user.id).maybeSingle();
      if (error) throw error;
      let profileCreated = false;
      if (!data) {
        const fallbackName = user.user_metadata?.full_name || user.user_metadata?.name || (user.email || "").split("@")[0] || "مستخدم سيناتوك";
        const fallbackUsername = "user_" + user.id.replace(/-/g, "").slice(0, 10);
        const created = await client.from("user_profiles").insert({
          user_id: user.id, username: fallbackUsername, display_name: fallbackName
        }).select("user_id,username,display_name,avatar_url,bio").single();
        if (created.error) throw created.error;
        data = created.data;
        profileCreated = true;
      }
      displayNameInput.value = data.display_name || "";
      usernameInput.value = data.username || "";
      bioInput.value = data.bio || "";
      avatarPreview.src = data.avatar_url || "";
      avatarPreview.style.visibility = data.avatar_url ? "visible" : "hidden";
      avatarPreview.alt = data.avatar_url ? "الصورة الشخصية" : "لم يتم اختيار صورة بعد";
      profileMessage(profileCreated
        ? "تم إنشاء البروفايل بنجاح ❤️ تقدر تضيف صورتك وتكمل بياناتك."
        : "تم تحميل البروفايل بنجاح ❤️ تقدر تعدل بياناتك وتحفظها.");
    } catch (error) {
      profileMessage("تعذر تحميل البروفايل: " + error.message, true);
    }
  }

  function setMessage(text, error = false) {
    message.textContent = text;
    message.style.color = error ? "#ff7777" : "#8cff9b";
  }
  function setBusy(busy) {
    registerButton.disabled = busy;
    loginButton.disabled = busy;
    logoutButton.disabled = busy;
  }
  function renderSession(session) {
    const user = session?.user || null;
    const isPermanentAccount = Boolean(user && !user.is_anonymous);
    form.hidden = isPermanentAccount;
    loggedIn.hidden = !isPermanentAccount;
    if (isPermanentAccount) {
      welcome.textContent = `أهلاً بيك في سيناتوك ❤️ ${user.email || ""}`;
      if (activeProfileUserId !== user.id) loadAccountProfile(user);
    } else {
      activeProfileUserId = null;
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
      setMessage("تم تسجيل الدخول بنجاح.");
      loadVideos(client);
      loadWalletBalance(client);
      loadEarningsBalance(client);
      refreshSocialGiftUI(client);
    } else if (event === "SIGNED_OUT") {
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

  avatarChoose.addEventListener("click", () => avatarFile.click());

  avatarFile.addEventListener("change", async () => {
    const file = avatarFile.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 2 * 1024 * 1024) {
      profileMessage("اختار صورة JPG أو PNG أو WEBP وحجمها لا يزيد عن 2 ميجابايت.", true);
      avatarFile.value = "";
      return;
    }
    if (!activeProfileUserId) {
      profileMessage("سجل الدخول أولاً لرفع الصورة.", true);
      return;
    }
    avatarChoose.disabled = true;
    profileMessage("جارٍ رفع الصورة...");
    try {
      const session = await getAuthenticatedSession(client);
      const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      const path = `${session.user.id}/${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await client.storage.from("avatars").upload(path, file, {
        cacheControl: "3600", contentType: file.type, upsert: false
      });
      if (uploadError) throw uploadError;
      const { data: publicData } = client.storage.from("avatars").getPublicUrl(path);
      const avatarUrl = publicData.publicUrl;
      const { error: saveError } = await client.from("user_profiles")
        .update({ avatar_url: avatarUrl, updated_at: new Date().toISOString() })
        .eq("user_id", session.user.id);
      if (saveError) throw saveError;
      avatarPreview.src = avatarUrl;
      avatarPreview.style.visibility = "visible";
      profileMessage("تم رفع الصورة وحفظها بنجاح ❤️");
      document.dispatchEvent(new CustomEvent("sinatok-profile-updated", { detail: { userId: session.user.id, avatarUrl } }));
    } catch (error) {
      profileMessage("تعذر رفع الصورة: " + error.message, true);
    } finally {
      avatarChoose.disabled = false;
      avatarFile.value = "";
    }
  });

  profileSave.addEventListener("click", async () => {
    const displayName = displayNameInput.value.trim();
    const username = usernameInput.value.trim().replace(/^@/, "").toLowerCase().replace(/\s+/g, "_");
    usernameInput.value = username;
    const bio = bioInput.value.trim();
    if (displayName.length < 2 || displayName.length > 40) {
      profileMessage("الاسم الظاهر لازم يكون من حرفين إلى 40 حرفًا.", true);
      return;
    }
    if (!/^[a-z0-9_.]{3,24}$/.test(username)) {
      profileMessage("اسم المستخدم من 3 إلى 24 حرفًا إنجليزيًا أو أرقام أو _ أو نقطة.", true);
      return;
    }
    profileSave.disabled = true;
    profileMessage("جارٍ حفظ بياناتك...");
    try {
      const session = await getAuthenticatedSession(client);
      const { data: savedProfile, error } = await client.from("user_profiles").update({
        display_name: displayName, username, bio, updated_at: new Date().toISOString()
      }).eq("user_id", session.user.id)
        .select("user_id,display_name,username,bio").maybeSingle();
      if (error) {
        if (error.code === "23505") throw new Error("اسم المستخدم ده مستخدم بالفعل. اختار اسمًا مختلفًا.");
        throw error;
      }
      if (!savedProfile) {
        throw new Error("لم يتم العثور على سجل البروفايل الخاص بحسابك، لذلك لم تُحفظ التغييرات. سجّل الخروج وادخل مرة أخرى، وإذا استمرت المشكلة سنصلح سجل الحساب.");
      }
      profileMessage("تم حفظ بيانات البروفايل بنجاح ❤️");
      document.dispatchEvent(new CustomEvent("sinatok-profile-updated", { detail: { userId: session.user.id, displayName, username } }));
    } catch (error) {
      profileMessage("تعذر حفظ البيانات: " + error.message, true);
    } finally {
      profileSave.disabled = false;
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
        .select("user_id, username, display_name, avatar_url")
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

      const identity = document.createElement("div");
      identity.style.cssText = "display:flex;align-items:center;gap:9px;min-width:0;";
      if (profile.avatar_url) {
        const avatar = document.createElement("img");
        avatar.src = profile.avatar_url;
        avatar.alt = "";
        avatar.loading = "lazy";
        avatar.style.cssText = "width:38px;height:38px;border-radius:50%;object-fit:cover;flex:0 0 38px;";
        identity.append(avatar);
      }
      const name = document.createElement("span");
      name.textContent = `${label}${profile.username ? ` (@${profile.username})` : ""}`;
      identity.append(name);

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

      row.append(identity, button);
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

  const definitions = [
    { id: "home", label: "الرئيسية", icon: "⌂" },
    { id: "wallet", label: "المحفظة", icon: "🪙" },
    { id: "following", label: "المتابعة", icon: "♧" },
    { id: "create", label: "إنشاء", icon: "＋" },
    { id: "gifts", label: "الهدايا", icon: "🎁" },
    { id: "earnings", label: "الأرباح", icon: "💵" },
    { id: "account", label: "حسابي", icon: "♙" }
  ];

  const panels = {
    home: [
      document.querySelector("#upload-status"),
      document.querySelector(".feed"),
      document.querySelector(".notice")
    ],
    wallet: [document.querySelector("#sinatok-wallet")],
    following: [document.querySelector("#sinatok-social-gifts")],
    gifts: [document.querySelector("#sinatok-gift-panel")],
    earnings: [document.querySelector("#sinatok-earnings-panel")],
    account: [document.querySelector("#sinatok-account-panel")]
  };

  const screens = {};

  definitions.filter(item => item.id !== "create").forEach(item => {
    const screen = document.createElement("main");
    screen.id = "sinatok-screen-" + item.id;
    screen.style.display = "none";
    screen.style.paddingBottom = "76px";
    app.insertBefore(screen, nav);
    screens[item.id] = screen;

    (panels[item.id] || []).filter(Boolean).forEach(element => {
      screen.append(element);
    });
  });

  nav.replaceChildren();

  definitions.forEach(item => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.screen = item.id;
    button.innerHTML = item.icon + "<small>" + item.label + "</small>";

    button.addEventListener("click", (event) => {
      event.preventDefault();
      if (item.id === "create") {
        let menu = document.querySelector("#sinatok-create-menu");
        if (!menu) {
          menu = document.createElement("div");
          menu.id = "sinatok-create-menu";
          menu.setAttribute("role", "dialog");
          menu.setAttribute("aria-label", "إنشاء محتوى");
          menu.style.cssText = "position:fixed;bottom:82px;left:50%;transform:translateX(-50%);z-index:60;display:flex;gap:10px;padding:12px;background:#101923;border:1px solid rgba(32,229,223,.35);border-radius:18px;box-shadow:0 8px 28px rgba(0,0,0,.55);direction:rtl;";
          const uploadChoice = document.createElement("button");
          uploadChoice.type = "button";
          uploadChoice.textContent = "🎬 رفع فيديو";
          uploadChoice.style.cssText = "border:0;border-radius:12px;padding:13px 17px;background:#20d9d2;color:#061416;font-weight:900;white-space:nowrap;";
          uploadChoice.addEventListener("click", () => {
            menu.remove();
            if (fileInput) fileInput.click();
          });
          const liveChoice = document.createElement("button");
          liveChoice.type = "button";
          liveChoice.textContent = "🔴 بث مباشر";
          liveChoice.style.cssText = "border:1px solid #e8bd65;border-radius:12px;padding:13px 17px;background:#292116;color:#f5d995;font-weight:900;white-space:nowrap;";
          liveChoice.addEventListener("click", () => {
            menu.remove();
            window.alert("اختيار البث المباشر جاهز في القائمة. تشغيل البث نفسه يحتاج استكمال شاشة البث وربط LiveKit.");
          });
          menu.append(uploadChoice, liveChoice);
          document.body.append(menu);
        } else {
          menu.remove();
        }
        return;
      }

      Object.entries(screens).forEach(([id, screen]) => {
        screen.style.display = id === item.id ? "block" : "none";
      });

      nav.querySelectorAll("button").forEach(btn => {
        btn.classList.toggle("sel", btn.dataset.screen === item.id);
        btn.style.color =
          btn.dataset.screen === item.id ? "#26d9d2" : "#aaa";
      });

      window.scrollTo(0, 0);
    });

    if (item.id === "create") {
      button.classList.add("nav-create-button");
      button.setAttribute("aria-label", "رفع فيديو أو بدء بث مباشر");
      button.style.cssText = "flex:0 0 58px;width:58px;height:58px;align-self:center;margin:0 5px;padding:3px;box-sizing:border-box;border-radius:50%;background:linear-gradient(145deg,#20e5df,#087e91);border:2px solid #20e5df;box-shadow:0 0 18px rgba(32,229,223,.35);overflow:hidden;";
      const avatar = document.createElement("img");
      avatar.id = "sinatok-create-avatar";
      avatar.alt = "صورتك";
      avatar.style.cssText = "display:block;width:100%;height:100%;border-radius:50%;object-fit:cover;background:#17232c;";
      avatar.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Ccircle cx='24' cy='24' r='24' fill='%2317232c'/%3E%3Ccircle cx='24' cy='18' r='8' fill='%2395a5b3'/%3E%3Cpath d='M8 45c1-10 7-15 16-15s15 5 16 15' fill='%2395a5b3'/%3E%3C/svg%3E";
      button.replaceChildren(avatar);
    }
    nav.append(button);
  });

  nav.querySelector('[data-screen="home"]').click();

  // اعرض صورة صاحب الحساب في زر الإنشاء الأوسط.
  (async () => {
    try {
      const session = await getAuthenticatedSession(client);
      const { data: profile, error } = await client.from("user_profiles")
        .select("avatar_url").eq("user_id", session.user.id).maybeSingle();
      if (error) throw error;
      const avatar = nav.querySelector("#sinatok-create-avatar");
      if (avatar && profile?.avatar_url) avatar.src = profile.avatar_url;
    } catch (error) {
      console.warn("تعذر تحميل صورة زر الإنشاء:", error);
    }
  })();
}

async function initializeSupabase() {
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
  } catch {
    showStatus("تعذر تحميل مكتبة Supabase. تحقق من اتصال الإنترنت.", { error: true });
    return;
  }

  const supabase = createClient(supabaseUrl, publishableKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  });

  // شغّل فيديو واحد فقط في نفس الوقت.
  document.addEventListener("play", (event) => {
    const activeVideo = event.target;
    if (!(activeVideo instanceof HTMLVideoElement)) return;
    document.querySelectorAll("video").forEach(video => {
      if (video !== activeVideo) video.pause();
    });
  }, true);

  setupAccountUI(supabase);
  setupWalletUI(supabase);
  setupSocialGiftUI(supabase);
  setupScreenNavigation();

  uploadButtons.forEach(button => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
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

}

initializeSupabase();
