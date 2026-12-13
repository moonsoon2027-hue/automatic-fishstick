const supabaseUrl = window.SINATOK_SUPABASE_URL;
const publishableKey = window.SINATOK_SUPABASE_PUBLISHABLE_KEY;
const fileInput = document.querySelector("#video-file");
const statusElement = document.querySelector("#upload-status");
const uploadedVideos = document.querySelector("#uploaded-videos");
const uploadButtons = document.querySelectorAll("[data-upload-trigger]");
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

function createVideoCard(video) {
  const card = document.createElement("section");
  card.className = "video";

  const player = document.createElement("video");
  player.className = "video-player";
  player.src = video.public_url;
  player.controls = true;
  player.playsInline = true;
  player.preload = "metadata";
  player.setAttribute("aria-label", "فيديو من سينا توك");

  const details = document.createElement("div");
  details.className = "details";
  const author = document.createElement("b");
  author.textContent = "@sina_creator";
  const caption = document.createElement("p");
  caption.textContent = video.caption || "مقطع جديد من سينا توك";
  const date = document.createElement("small");
  date.textContent = `♫ ${new Date(video.created_at).toLocaleDateString("ar")}`;
  details.append(author, caption, date);
  card.append(player, details);
  return card;
}

async function loadVideos(client) {
  const { data, error } = await client
    .from("video_posts")
    .select("id, storage_path, public_url, caption, created_at")
    .order("created_at", { ascending: false })
    .limit(30);

  if (error) {
    showStatus(`تعذر تحميل الفيديوهات: ${error.message}`, { error: true });
    return;
  }

  const cards = data.map(createVideoCard);
  uploadedVideos.replaceChildren(...cards);
}

async function getAuthenticatedSession(client) {
  const { data: sessionData, error: sessionError } = await client.auth.getSession();
  if (sessionError) throw sessionError;
  if (sessionData.session) return sessionData.session;

  const { data, error } = await client.auth.signInAnonymously();
  if (error) throw error;
  if (!data.session) throw new Error("تعذر بدء جلسة الرفع.");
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
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    });
    request.addEventListener("load", () => {
      if (request.status >= 200 && request.status < 300) {
        resolve();
        return;
      }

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
    throw new Error("اختر ملف فيديو بصيغة MP4 أو WebM أو MOV أو M4V أو 3GP أو OGG.");
  }
  if (file.size > maxFileSize) {
    throw new Error("الحد الأقصى لحجم الفيديو 100 ميجابايت.");
  }
  if (file.size === 0) throw new Error("ملف الفيديو فارغ.");

  const session = await getAuthenticatedSession(client);
  const path = `${session.user.id}/${crypto.randomUUID()}.${extension}`;
  const contentType = file.type || contentTypes[extension];
  const uploadFile = file.type ? file : new File([file], file.name, { type: contentType });

  await uploadWithProgress(path, uploadFile, session, (progress) => {
    showStatus(`جارٍ رفع الفيديو... ${progress}%`, { progress });
  });

  const { data: publicUrl } = client.storage.from("videos").getPublicUrl(path);
  const { data, error } = await client
    .from("video_posts")
    .insert({
      user_id: session.user.id,
      storage_path: path,
      public_url: publicUrl.publicUrl,
      caption: file.name,
    })
    .select("id, storage_path, public_url, caption, created_at")
    .single();

  if (error) {
    const { error: cleanupError } = await client.storage.from("videos").remove([path]);
    if (cleanupError) {
      throw new Error(`تعذر حفظ الفيديو في قائمة العرض (${error.message})، كما تعذر حذف الملف المرفوع (${cleanupError.message}).`);
    }
    throw new Error(`تعذر حفظ الفيديو في قائمة العرض: ${error.message}`);
  }

  uploadedVideos.prepend(createVideoCard(data));
}

async function initializeSupabase() {
  if (!supabaseUrl || !publishableKey || publishableKey === "YOUR_SUPABASE_PUBLISHABLE_KEY") {
    uploadButtons.forEach((button) => {
      button.addEventListener("click", () => {
        showStatus("أضف مفتاح Supabase publishable في ملف supabase-config.js لتفعيل الرفع.", { error: true });
      });
    });
    return;
  }

  let createClient;
  try {
    ({ createClient } = await import("https://esm.sh/@supabase/supabase-js@2"));
  } catch {
    showStatus("تعذر تحميل مكتبة Supabase. تحقق من اتصال الإنترنت ثم أعد تحميل الصفحة.", { error: true });
    uploadButtons.forEach((button) => {
      button.addEventListener("click", () => {
        showStatus("تعذر تحميل مكتبة Supabase. تحقق من اتصال الإنترنت ثم أعد تحميل الصفحة.", { error: true });
      });
    });
    return;
  }

  const supabase = createClient(supabaseUrl, publishableKey);
setupAccountUI(supabase);
  uploadButtons.forEach((button) => {
    button.addEventListener("click", () => fileInput.click());
  });
  fileInput.addEventListener("change", async () => {
    const [file] = fileInput.files || [];
    if (!file) return;

    uploadButtons.forEach((button) => {
      button.disabled = true;
    });
    try {
      await uploadVideo(supabase, file);
      showStatus("تم رفع الفيديو بنجاح.");
    } catch (error) {
      showStatus(`تعذر رفع الفيديو: ${error.message}`, { error: true });
    } finally {
      fileInput.value = "";
      uploadButtons.forEach((button) => {
        button.disabled = false;
      });
    }
  });

  loadVideos(supabase);
}

initializeSupabase();
// بداية إعداد الحسابات
function setupAccountUI(client) {
  const box = document.createElement("div");
  box.style.cssText = "padding:16px;background:#222;margin:12px;border-radius:12px;";
  box.innerHTML = `
    <h3>حسابك في سينا توك</h3>
    <input id="account-email" type="email" placeholder="البريد الإلكتروني" style="width:100%;padding:12px;margin:6px 0;">
    <input id="account-password" type="password" placeholder="كلمة المرور" style="width:100%;padding:12px;margin:6px 0;">
    <button id="account-register">إنشاء حساب</button>
    <button id="account-login">دخول</button>
    <p id="account-status"></p>
  `;
  document.querySelector("header").insertAdjacentElement("afterend", box);
  const email = box.querySelector("#account-email");
  const password = box.querySelector("#account-password");
  const message = box.querySelector("#account-status");

  box.querySelector("#account-register").onclick = async () => {
    try {
      const { error } = await client.auth.updateUser({
        email: email.value.trim(),
        password: password.value
      });
      if (error) throw error;
      message.textContent = "تم إنشاء الحساب. راجع بريدك الإلكتروني لتأكيده.";
    } catch (error) {
      message.textContent = error.message;
    }
  };

  box.querySelector("#account-login").onclick = async () => {
    try {
      const { error } = await client.auth.signInWithPassword({
        email: email.value.trim(),
        password: password.value
      });
      if (error) throw error;
      message.textContent = "تم تسجيل الدخول بنجاح.";
    } catch (error) {
      message.textContent = error.message;
    }
  };
}