// Rift Warriors — 3-Page Comment Section (General Chat, Suggestions, Report)
// Stored in localStorage with automatic profanity censoring (replaced with ######### hashtags)

const CommentsBoard = (() => {
  const STORAGE_KEY = "rift_warriors_comments_v1";
  const NAME_KEY = "rift_warriors_comment_name_v1";
  const CLIENT_ID_KEY = "rift_warriors_client_id_v1";
  let usingCloud = false;
  let remotePosts = { general: null, suggestions: null, report: null };

  function getClientId() {
    try {
      if (typeof localStorage === "undefined") return "local";
      let cid = localStorage.getItem(CLIENT_ID_KEY);
      if (!cid) {
        cid = `c_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem(CLIENT_ID_KEY, cid);
      }
      return cid;
    } catch (_) {
      return "local";
    }
  }

  async function syncFromCloud(channel) {
    if (typeof fetch === "undefined") return;
    try {
      const res = await fetch(`/api/comments?channel=${encodeURIComponent(channel)}`);
      if (!res.ok) return;
      const json = await res.json();
      if (json && Array.isArray(json.posts)) {
        usingCloud = true;
        const cid = getClientId();
        const seeded = defaultData()[channel];
        remotePosts[channel] = [
          ...seeded,
          ...json.posts.map((p) => ({
            id: p.id,
            author: p.author,
            text: p.text,
            tag: p.tag || "",
            ts: p.ts,
            own: p.client_id === cid
          }))
        ];
        render();
      }
    } catch (_) {
      // Offline / local fallback automatically stays active
    }
  }

  let activeTab = "general"; // general | suggestions | report
  let onOpenCb = null;
  let onCloseCb = null;
  let onAdminUnlockCb = null;
  let getDefaultName = () => "Adventurer";

  // Word-boundary profanity filter list (replaces matched words with exact-length '#' strings)
  const BAD_WORDS = [
    "fuck", "fucking", "fucked", "fucker", "motherfucker",
    "shit", "shitty", "bullshit", "bitch", "bitches",
    "asshole", "bastard", "dick", "dickhead", "cock",
    "pussy", "cunt", "slut", "whore", "fag", "faggot",
    "nigger", "nigga", "retard", "retarded", "kys",
    "damn", "crap", "piss", "stfu", "wtf", "dumbass",
    "idiot", "moron", "sucks", "sex", "porn", "nude", "nudes",
    "boobs", "penis", "vagina", "tits", "arsehole", "wanker",
    "twat", "prick", "douche", "douchebag", "jackass"
  ];

  // Build normalized leetspeak regex for each word while respecting word boundaries
  function normalizeChar(ch) {
    const map = {
      a: "[a@4]",
      b: "[b8]",
      c: "[c(]",
      e: "[e3]",
      g: "[g9]",
      i: "[i1!|]",
      l: "[l1|]",
      o: "[o0]",
      s: "[s$5]",
      t: "[t7+]",
      u: "[uv]"
    };
    return map[ch] || ch;
  }

  const BAD_REGEXES = BAD_WORDS.map((word) => {
    const body = word
      .split("")
      .map((ch) => `${normalizeChar(ch)}+`)
      .join("[\\W_]*");
    return new RegExp(`(?<![a-z0-9])${body}(?![a-z0-9])`, "gi");
  });

  function censorText(input) {
    const raw = String(input || "");
    let text = raw;
    let censored = false;
    for (const rx of BAD_REGEXES) {
      text = text.replace(rx, (match) => {
        censored = true;
        return "#".repeat(Math.max(3, match.length));
      });
    }
    return { text, censored };
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function defaultData() {
    const now = Date.now();
    return {
      general: [
        {
          id: "seed_gen_1",
          author: "Rift Warriors Team",
          text: "Welcome to General Chat! Share which civilisation you picked (Sunforged or Ashbound) and chat with fellow warriors. Keep it friendly — bad language is automatically muted with #########.",
          tag: "Welcome",
          ts: now - 3600000,
          own: false
        }
      ],
      suggestions: [
        {
          id: "seed_sug_1",
          author: "Rift Warriors Team",
          text: "Have an idea for a new ability, boss, village NPC, or cosmetic? Drop your suggestions here!",
          tag: "Guide",
          ts: now - 3500000,
          own: false
        }
      ],
      report: [
        {
          id: "seed_rep_1",
          author: "Rift Warriors Team",
          text: "Spotted a bug, wall-clip, audio glitch, or balance issue? Pick a category below and report it so we can fix it fast.",
          tag: "Guide",
          ts: now - 3400000,
          own: false
        }
      ]
    };
  }

  function loadData() {
    try {
      const raw = typeof localStorage !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
      if (!raw) return defaultData();
      const parsed = JSON.parse(raw);
      return {
        general: Array.isArray(parsed.general) ? parsed.general : defaultData().general,
        suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : defaultData().suggestions,
        report: Array.isArray(parsed.report) ? parsed.report : defaultData().report
      };
    } catch (_) {
      return defaultData();
    }
  }

  function saveData(data) {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      }
    } catch (_) {}
  }

  function formatTime(ts) {
    try {
      const d = new Date(ts);
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch (_) {
      return "";
    }
  }

  function render() {
    const data = loadData();
    const list = document.getElementById("commentList");
    const catWrap = document.getElementById("commentTagWrap");
    const input = document.getElementById("commentInput");
    if (!list) return;

    document.querySelectorAll(".comment-tab").forEach((btn) => {
      const isAct = btn.dataset.tab === activeTab;
      btn.classList.toggle("active", isAct);
    });

    if (catWrap && catWrap.classList) {
      catWrap.classList.toggle("hidden", activeTab !== "report");
    }

    if (input) {
      input.placeholder = activeTab === "general"
        ? "Write a message in General Chat..."
        : activeTab === "suggestions"
          ? "Share your suggestion to improve Rift Warriors..."
          : "Describe the bug or issue you found...";
    }

    const posts = (usingCloud && remotePosts[activeTab]) ? remotePosts[activeTab] : (data[activeTab] || []);
    list.innerHTML = "";

    if (posts.length === 0) {
      list.innerHTML = `<div class="comment-empty">No posts yet. Be the first!</div>`;
      return;
    }

    posts.forEach((post) => {
      const card = document.createElement("div");
      card.className = "comment-card" + (post.own ? " own" : "");
      const tagHtml = post.tag
        ? `<span class="comment-tag tag-${escapeHtml(post.tag.toLowerCase().replace(/[^a-z0-9]/g, ""))}">${escapeHtml(post.tag)}</span>`
        : "";
      const delHtml = post.own
        ? `<button class="comment-del-btn" data-del="${escapeHtml(post.id)}" title="Delete your post">Delete</button>`
        : "";
      card.innerHTML = `
        <div class="comment-meta">
          <div class="comment-author-row">
            <span class="comment-author">${escapeHtml(post.author)}</span>
            ${tagHtml}
          </div>
          <div class="comment-meta-right">
            <span class="comment-time">${escapeHtml(formatTime(post.ts))}</span>
            ${delHtml}
          </div>
        </div>
        <div class="comment-text">${escapeHtml(post.text)}</div>
      `;
      if (post.own) {
        const delBtn = card.querySelector("[data-del]");
        if (delBtn) {
          delBtn.addEventListener("click", () => deletePost(post.id));
        }
      }
      list.appendChild(card);
    });
    list.scrollTop = list.scrollHeight;
  }

  function getLockedName() {
    try {
      const saved = typeof localStorage !== "undefined" ? localStorage.getItem(NAME_KEY) : "";
      return saved ? saved.trim() : "";
    } catch (_) {
      return "";
    }
  }

  function syncNameUI() {
    const nameEl = document.getElementById("commentName");
    const lockedEl = document.getElementById("commentNameLocked");
    const locked = getLockedName();
    if (locked) {
      if (nameEl && nameEl.classList) nameEl.classList.add("hidden");
      if (lockedEl) {
        lockedEl.textContent = `🔒 ${locked}`;
        if (lockedEl.classList) lockedEl.classList.remove("hidden");
      }
    } else {
      if (nameEl && nameEl.classList) nameEl.classList.remove("hidden");
      if (lockedEl && lockedEl.classList) lockedEl.classList.add("hidden");
    }
  }

  function addPost() {
    const nameEl = document.getElementById("commentName");
    const inputEl = document.getElementById("commentInput");
    const tagEl = document.getElementById("commentTag");
    const noteEl = document.getElementById("commentFilterNote");
    if (!inputEl) return;

    const rawText = inputEl.value.trim();
    if (!rawText) return;

    // Secret Admin unlock trigger in General Chat (never posted publicly!)
    if (activeTab === "general" && rawText.toLowerCase() === "admin") {
      inputEl.value = "";
      const box = document.getElementById("adminAuthBox");
      const passEl = document.getElementById("adminPassInput");
      if (noteEl && noteEl.classList) noteEl.classList.add("hidden");
      if (box && box.classList) box.classList.remove("hidden");
      if (passEl) {
        passEl.value = "";
        if (passEl.focus) passEl.focus();
      }
      return;
    }

    let locked = getLockedName();
    let nameCensored = false;
    if (!locked) {
      const rawName = nameEl ? nameEl.value.trim() : "";
      if (!rawName) {
        if (noteEl) {
          noteEl.textContent = "Please choose your permanent nickname first (required).";
          noteEl.classList.remove("hidden");
        }
        if (nameEl && nameEl.focus) nameEl.focus();
        return;
      }
      const nameRes = censorText(rawName);
      locked = nameRes.text.slice(0, 28);
      nameCensored = nameRes.censored;
      try {
        if (typeof localStorage !== "undefined") {
          localStorage.setItem(NAME_KEY, locked);
        }
      } catch (_) {}
      syncNameUI();
    }

    const textRes = censorText(rawText);

    const data = loadData();
    const post = {
      id: `p_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      author: locked,
      text: textRes.text.slice(0, 500),
      tag: activeTab === "report" && tagEl ? tagEl.value : (activeTab === "suggestions" ? "Idea" : ""),
      ts: Date.now(),
      own: true
    };
    data[activeTab].push(post);
    saveData(data);

    // Also push to shared Cloudflare D1 backend if available!
    if (typeof fetch !== "undefined") {
      fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: activeTab,
          author: post.author,
          text: post.text,
          tag: post.tag,
          clientId: getClientId()
        })
      }).then((r) => (r.ok ? syncFromCloud(activeTab) : null)).catch(() => {});
    }

    inputEl.value = "";
    if (noteEl) {
      if (nameCensored || textRes.censored) {
        noteEl.textContent = "Inappropriate language was muted with #########.";
        noteEl.classList.remove("hidden");
      } else {
        noteEl.classList.add("hidden");
      }
    }
    if (typeof AudioSFX !== "undefined") AudioSFX.click();
    render();
  }

  function deletePost(id) {
    const data = loadData();
    data[activeTab] = (data[activeTab] || []).filter((p) => !(p.id === id && p.own));
    saveData(data);
    if (usingCloud && remotePosts[activeTab]) {
      remotePosts[activeTab] = remotePosts[activeTab].filter((p) => !(p.id === id && p.own));
    }
    if (typeof fetch !== "undefined") {
      fetch(`/api/comments?id=${encodeURIComponent(id)}&clientId=${encodeURIComponent(getClientId())}`, {
        method: "DELETE"
      }).then(() => syncFromCloud(activeTab)).catch(() => {});
    }
    if (typeof AudioSFX !== "undefined") AudioSFX.click();
    render();
  }

  function open(tab = "general") {
    const overlay = document.getElementById("commentsOverlay");
    if (!overlay) return;
    if (tab && ["general", "suggestions", "report"].includes(tab)) {
      activeTab = tab;
    }
    syncNameUI();
    const noteEl = document.getElementById("commentFilterNote");
    if (noteEl && noteEl.classList) noteEl.classList.add("hidden");
    if (onOpenCb) onOpenCb();
    render();
    syncFromCloud(activeTab);
    overlay.classList.add("active");
    if (typeof AudioSFX !== "undefined") AudioSFX.click();
  }

  function close() {
    const overlay = document.getElementById("commentsOverlay");
    if (!overlay) return;
    overlay.classList.remove("active");
    if (onCloseCb) onCloseCb();
  }

  function isOpen() {
    const overlay = document.getElementById("commentsOverlay");
    return !!(overlay && overlay.classList && overlay.classList.contains("active"));
  }

  function init(opts = {}) {
    if (opts.onOpen) onOpenCb = opts.onOpen;
    if (opts.onClose) onCloseCb = opts.onClose;
    if (opts.onAdminUnlock) onAdminUnlockCb = opts.onAdminUnlock;
    if (opts.getDefaultName) getDefaultName = opts.getDefaultName;

    const tryAdminUnlock = () => {
      const box = document.getElementById("adminAuthBox");
      const passEl = document.getElementById("adminPassInput");
      const noteEl = document.getElementById("commentFilterNote");
      const val = passEl ? passEl.value : "";
      if (val === "DanCode") {
        if (box && box.classList) box.classList.add("hidden");
        if (passEl) passEl.value = "";
        if (noteEl) {
          noteEl.textContent = "Admin Mode unlocked! Use the Skip (Admin) button in-game.";
          noteEl.classList.remove("hidden");
        }
        if (typeof AudioSFX !== "undefined") AudioSFX.levelUp();
        if (onAdminUnlockCb) onAdminUnlockCb();
      } else {
        if (noteEl) {
          noteEl.textContent = "Incorrect admin password.";
          noteEl.classList.remove("hidden");
        }
        if (typeof AudioSFX !== "undefined") AudioSFX.hit();
      }
    };
    const unlockBtn = document.getElementById("btnAdminUnlock");
    if (unlockBtn) unlockBtn.addEventListener("click", tryAdminUnlock);
    const cancelBtn = document.getElementById("btnAdminCancel");
    if (cancelBtn) {
      cancelBtn.addEventListener("click", () => {
        const box = document.getElementById("adminAuthBox");
        if (box && box.classList) box.classList.add("hidden");
      });
    }
    const passEl = document.getElementById("adminPassInput");
    if (passEl) {
      passEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter") { e.preventDefault(); tryAdminUnlock(); }
      });
    }

    document.querySelectorAll(".comment-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTab = btn.dataset.tab;
        if (typeof AudioSFX !== "undefined") AudioSFX.click();
        render();
        syncFromCloud(activeTab);
      });
    });

    const closeBtn = document.getElementById("btnCloseComments");
    if (closeBtn) closeBtn.addEventListener("click", close);

    const sendBtn = document.getElementById("btnCommentSend");
    if (sendBtn) sendBtn.addEventListener("click", addPost);

    const inputEl = document.getElementById("commentInput");
    if (inputEl) {
      inputEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          addPost();
        }
      });
    }
  }

  return { init, open, close, isOpen, censorText };
})();
