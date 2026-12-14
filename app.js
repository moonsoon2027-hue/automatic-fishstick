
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

// ===============================
// GENERAL STATUS
// ===============================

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

// ===============================
// VIDEO DISPLAY
// ===============================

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
  date.textContent =
    `♫ ${new Date(video.created_at).toLocaleDateString("ar")}`;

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
    showStatus(`تعذر تحميل الفيديوهات: ${error.message}`, {
      error: true,
    });
    return;
  }

  if (uploadedVideos) {
    const cards = (data || []).map(createVideoCard);
    uploadedVideos.replaceChildren(...cards);
  }
}

// ===============================
// AUTHENTICATION
// ===============================

async function getAuthenticatedSession(client) {
  const { data: sessionData, error: sessionError } =
    await client.auth.getSession();

  if (sessionError) throw sessionError;

  if (sessionData.session) {
    return sessionData.session;
  }

  const { data, error } = await client.auth.signInAnonymously();

  if (error) throw error;

  if (!data.session) {
    throw new Error("تعذر بدء جلسة المستخدم.");
  }

  return data.session;
}

// ===============================
// VIDEO UPLOAD
// ===============================

function uploadWithProgress(path, file, session, onProgress) {
  return new Promise((resolve, reject) => {
    const encodedPath = path
      .split("/")
      .map(encodeURIComponent)
      .join("/");

    const request = new XMLHttpRequest();

    request.open(
      "POST",
      `${supabaseUrl}/storage/v1/object/videos/${encodedPath}`
    );

    request.setRequestHeader("apikey", publishableKey);
    request.setRequestHeader(
      "Authorization",
      `Bearer ${session.access_token}`
    );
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
        if (request.responseText) {
          message = request.responseText;
        }
      }

      reject(new Error(message));
    });

    request.addEventListener("error", () => {
      reject(new Error("تعذر الاتصال بخدمة التخزين."));
    });

    request.addEventListener("timeout", () => {
      reject(new Error("انتهت مهلة رفع الفيديو."));
    });

    request.send(file);
  });
}

async function uploadVideo(client, file) {
  const extension = file.name.split(".").pop()?.toLowerCase();

  if (
    !extension ||
    !allowedExtensions.has(extension) ||
    (file.type && !file.type.startsWith("video/"))
  ) {
    throw new Error(
      "اختر فيديو بصيغة MP4 أو WebM أو MOV أو M4V أو 3GP أو OGG."
    );
  }

  if (file.size > maxFileSize) {
    throw new Error("الحد الأقصى لحجم الفيديو 100 ميجابايت.");
  }

  if (file.size === 0) {
    throw new Error("ملف الفيديو فارغ.");
  }

  const session = await getAuthenticatedSession(client);
  const path =
    `${session.user.id}/${crypto.randomUUID()}.${extension}`;

  const contentType = file.type || contentTypes[extension];

  const uploadFile = file.type
    ? file
    : new File([file], file.name, { type: contentType });

  await uploadWithProgress(path, uploadFile, session, (progress) => {
    showStatus(`جارٍ رفع الفيديو... ${progress}%`, { progress });
  });

  const { data: publicUrl } = client.storage
    .from("videos")
    .getPublicUrl(path);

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
    const { error: cleanupError } = await client.storage
      .from("videos")
      .remove([path]);

    if (cleanupError) {
      throw new Error(
        `تعذر حفظ الفيديو (${error.message})، وتعذر حذف الملف المرفوع (${cleanupError.message}).`
      );
    }

    throw new Error(`تعذر حفظ الفيديو: ${error.message}`);
  }

  if (uploadedVideos) {
    uploadedVideos.prepend(createVideoCard(data));
  }
}

// ===============================
// ACCOUNT UI
// ===============================

function setupAccountUI(client) {
  const box = document.createElement("div");

  box.style.cssText = `
    padding:16px;
    background:#222;
    color:white;
    margin:12px;
    border-radius:12px;
    direction:rtl;
  `;

  box.innerHTML = `
    <h3>حسابك في سينا توك</h3>

    <input
      id="account-email"
      type="email"
      placeholder="البريد الإلكتروني"
      autocomplete="email"
      style="width:100%;padding:12px;margin:6px 0;box-sizing:border-box;"
    >

    <input
      id="account-password"
      type="password"
      placeholder="كلمة المرور (8 أحرف على الأقل)"
      autocomplete="new-password"
      style="width:100%;padding:12px;margin:6px 0;box-sizing:border-box;"
    >

    <button id="account-register" type="button">إنشاء حساب</button>
    <button id="account-login" type="button">دخول</button>

    <p id="account-status" aria-live="polite"></p>
  `;

  const header = document.querySelector("header");

  if (header) {
    header.insertAdjacentElement("afterend", box);
  } else {
    document.body.prepend(box);
  }

  const email = box.querySelector("#account-email");
  const password = box.querySelector("#account-password");
  const message = box.querySelector("#account-status");
  const registerButton = box.querySelector("#account-register");
  const loginButton = box.querySelector("#account-login");

  function setMessage(text, error = false) {
    message.textContent = text;
    message.style.color = error ? "#ff7777" : "#8cff9b";
  }

  function setBusy(busy) {
    registerButton.disabled = busy;
    loginButton.disabled = busy;
  }

  function validateInputs() {
    const emailValue = email.value.trim();
    const passwordValue = password.value;

    if (!emailValue || !email.validity.valid) {
      setMessage("اكتب بريدًا إلكترونيًا صحيحًا.", true);
      return false;
    }

    if (passwordValue.length < 8) {
      setMessage("كلمة المرور يجب أن تكون 8 أحرف على الأقل.", true);
      return false;
    }

    return true;
  }

  registerButton.addEventListener("click", async () => {
    if (!validateInputs()) return;

    setBusy(true);
    setMessage("جارٍ إنشاء حسابك...");

    try {
      const session = await getAuthenticatedSession(client);

      if (!session.user.is_anonymous) {
        setMessage(
          "أنت مسجل بالفعل بحساب دائم. استخدم تسجيل الدخول إذا أردت الدخول بحساب آخر.",
          true
        );
        return;
      }

      const { error } = await client.auth.updateUser({
        email: email.value.trim(),
        password: password.value,
      });

      if (error) throw error;

      setMessage(
        "تم إرسال رسالة تأكيد إلى بريدك الإلكتروني. افتح الرسالة واضغط رابط التأكيد لتفعيل حسابك."
      );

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

      if (!data.user) {
        throw new Error("لم يتم العثور على بيانات الحساب.");
      }

      setMessage("تم تسجيل الدخول بنجاح.");
      password.value = "";

      await loadVideos(client);
      await loadWalletBalance(client);
      await refreshFollowUsers(client);
      await loadGiftCatalog(client);
      await loadGiftReceivers(client);
    } catch (error) {
      setMessage(`تعذر تسجيل الدخول: ${error.message}`, true);
    } finally {
      setBusy(false);
    }
  });
}

// ===============================
// COIN WALLET
// ===============================

async function loadWalletBalance(client) {
  const balanceElement =
    document.querySelector("#sinatok-coin-balance");

  const statusElement =
    document.querySelector("#sinatok-wallet-status");

  if (!balanceElement || !statusElement) return;

  statusElement.textContent = "جارٍ تحميل الرصيد...";

  try {
    const session = await getAuthenticatedSession(client);

    const { data, error } = await client
      .from("coin_wallets")
      .select("balance")
      .eq("user_id", session.user.id)
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      balanceElement.textContent = "0 🪙";
      statusElement.textContent =
        "لم يتم إنشاء محفظة لهذا الحساب بعد.";
      return;
    }

    balanceElement.textContent =
      `${Number(data.balance || 0).toLocaleString("ar-EG")} 🪙`;

    statusElement.textContent = "تم تحميل المحفظة بنجاح ❤️";
  } catch (error) {
    statusElement.textContent =
      "تعذر تحميل الرصيد: " + error.message;
  }
}

function setupWalletUI(client) {
  if (document.querySelector("#sinatok-wallet")) return;

  const walletBox = document.createElement("section");

  walletBox.id = "sinatok-wallet";

  walletBox.style.cssText = `
    margin:16px;
    padding:20px;
    border-radius:18px;
    background:linear-gradient(135deg,#17172c,#292950);
    color:white;
    text-align:center;
    direction:rtl;
    font-family:Arial,sans-serif;
  `;

  walletBox.innerHTML = `
    <h2>💰 محفظة سيناتوك</h2>
    <p>رصيد العملات</p>
    <h1 id="sinatok-coin-balance">0 🪙</h1>
    <p id="sinatok-wallet-status">جارٍ تحميل المحفظة...</p>

    <button id="sinatok-refresh-wallet"
      type="button"
      style="padding:12px 22px;border:0;border-radius:10px;
      background:#f5c542;color:#17172c;font-weight:bold;">
      تحديث الرصيد
    </button>
  `;

  const header = document.querySelector("header");

  if (header) {
    header.insertAdjacentElement("afterend", walletBox);
  } else {
    document.body.prepend(walletBox);
  }

  walletBox
    .querySelector("#sinatok-refresh-wallet")
    .addEventListener("click", () => loadWalletBalance(client));

  loadWalletBalance(client);
}

// ===============================
// FOLLOW SYSTEM
// ===============================

async function refreshFollowUsers(client) {
  const list = document.querySelector("#sinatok-follow-list");
  const status = document.querySelector("#sinatok-follow-status");

  if (!list) return;

  try {
    const session = await getAuthenticatedSession(client);
    const myId = session.user.id;

    const { data: profiles, error } = await client
      .from("user_profiles")
      .select("user_id, username, display_name, avatar_url")
      .neq("user_id", myId)
      .limit(50);

    if (error) throw error;

    const { data: follows, error: followError } = await client
      .from("user_follows")
      .select("following_id")
      .eq("follower_id", myId);

    if (followError) throw followError;

    const followingSet = new Set(
      (follows || []).map((item) => item.following_id)
    );

    list.replaceChildren();

    for (const profile of profiles || []) {
      const row = document.createElement("div");

      row.style.cssText = `
        padding:12px;
        margin:8px 0;
        background:#292943;
        border-radius:10px;
      `;

      const name = document.createElement("b");
      name.textContent =
        profile.display_name ||
        profile.username ||
        "مستخدم سيناتوك";

      const username = document.createElement("small");
      username.textContent = profile.username
        ? ` @${profile.username}`
        : "";

      const button = document.createElement("button");
      button.type = "button";

      const isFollowing = followingSet.has(profile.user_id);

      button.textContent = isFollowing
        ? "إلغاء المتابعة"
        : "متابعة";

      button.addEventListener("click", async () => {
        button.disabled = true;

        try {
          if (isFollowing) {
            const { error } = await client
              .from("user_follows")
              .delete()
              .eq("follower_id", myId)
              .eq("following_id", profile.user_id);

            if (error) throw error;
          } else {
            const { error } = await client
              .from("user_follows")
              .insert({
                follower_id: myId,
                following_id: profile.user_id,
              });

            if (error) throw error;
          }

          await refreshFollowUsers(client);
        } catch (error) {
          if (status) {
            status.textContent =
              "تعذر تحديث المتابعة: " + error.message;
          }

          button.disabled = false;
        }
      });

      row.append(
        name,
        username,
        document.createTextNode(" "),
        button
      );

      list.append(row);
    }

    if (status) {
      status.textContent =
        `عدد الحسابات المعروضة: ${(profiles || []).length}`;
    }
  } catch (error) {
    if (status) {
      status.textContent =
        "تعذر تحميل المستخدمين: " + error.message;
    }
  }
}

function setupFollowUI(client) {
  if (document.querySelector("#sinatok-follow-box")) return;

  const box = document.createElement("section");

  box.id = "sinatok-follow-box";

  box.style.cssText = `
    margin:16px;
    padding:16px;
    background:#202038;
    color:white;
    border-radius:16px;
    direction:rtl;
  `;

  box.innerHTML = `
    <h2>👥 المتابعون</h2>

    <p id="sinatok-follow-status">
      جارٍ تحميل المستخدمين...
    </p>

    <div id="sinatok-follow-list"></div>

    <button id="sinatok-refresh-follows" type="button">
      تحديث المستخدمين
    </button>
  `;

  const wallet = document.querySelector("#sinatok-wallet");

  if (wallet) {
    wallet.insertAdjacentElement("afterend", box);
  } else {
    document.body.append(box);
  }

  box
    .querySelector("#sinatok-refresh-follows")
    .addEventListener("click", () => refreshFollowUsers(client));

  refreshFollowUsers(client);
}

// ===============================
// GIFT CATALOG
// ===============================

async function loadGiftCatalog(client) {
  const select =
    document.querySelector("#sinatok-gift-select");

  const status =
    document.querySelector("#sinatok-gift-status");

  if (!select) return;

  try {
    const { data, error } = await client
      .from("gift_catalog")
      .select("id, name, emoji, price_coins")
      .eq("active", true)
      .order("price_coins", { ascending: true });

    if (error) throw error;

    select.replaceChildren();

    for (const gift of data || []) {
      const option = document.createElement("option");

      option.value = gift.id;
      option.textContent =
        `${gift.emoji || "🎁"} ${gift.name} - ${gift.price_coins} كوين`;

      select.append(option);
    }

    if (status) {
      status.textContent = data?.length
        ? "اختار الهدية والمستلم."
        : "لا توجد هدايا نشطة حاليًا.";
    }
  } catch (error) {
    if (status) {
      status.textContent =
        "تعذر تحميل الهدايا: " + error.message;
    }
  }
}

// ===============================
// GIFT RECEIVERS
// ===============================

async function loadGiftReceivers(client) {
  const select =
    document.querySelector("#sinatok-gift-receiver");

  const status =
    document.querySelector("#sinatok-gift-status");

  if (!select) return;

  try {
    const session = await getAuthenticatedSession(client);

    const { data, error } = await client
      .from("user_profiles")
      .select("user_id, username, display_name")
      .neq("user_id", session.user.id)
      .limit(100);

    if (error) throw error;

    select.replaceChildren();

    for (const profile of data || []) {
      const option = document.createElement("option");

      option.value = profile.user_id;
      option.textContent =
        profile.display_name ||
        profile.username ||
        "مستخدم سيناتوك";

      select.append(option);
    }

    if (!data?.length && status) {
      status.textContent =
        "لا يوجد مستخدمون آخرون للاختيار.";
    }
  } catch (error) {
    if (status) {
      status.textContent =
        "تعذر تحميل المستلمين: " + error.message;
    }
  }
}

// ===============================
// SEND GIFT USING SECURE RPC
// ===============================

async function sendSinatokGift(client) {
  const receiver =
    document.querySelector("#sinatok-gift-receiver");

  const gift =
    document.querySelector("#sinatok-gift-select");

  const quantityInput =
    document.querySelector("#sinatok-gift-quantity");

  const button =
    document.querySelector("#sinatok-send-gift");

  const status =
    document.querySelector("#sinatok-gift-status");

  if (!receiver || !gift || !quantityInput || !button || !status) {
    return;
  }

  const receiverId = receiver.value;
  const giftId = gift.value;
  const quantity = Number(quantityInput.value);

  if (!receiverId || !giftId) {
    status.textContent =
      "اختار المستلم والهدية أولًا.";
    return;
  }

  if (
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 1000
  ) {
    status.textContent =
      "الكمية يجب أن تكون من 1 إلى 1000.";
    return;
  }

  button.disabled = true;
  status.textContent = "جارٍ إرسال الهدية...";

  try {
    const { data, error } = await client.rpc("send_gift", {
      p_receiver_id: receiverId,
      p_gift_id: giftId,
      p_quant
