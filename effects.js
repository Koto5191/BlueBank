/* KotokiBank effects.js
   使い方: index.html の </body> の直前に
   <script src="effects.js"></script>
   を1行足すだけ。既存の処理は変えません。 */

// 背景はCSSのアニメーションに任せる（JSの単色背景で上書きしない）
window.applyBackground = function () {};

// scriptタグがどこにあっても、HTMLが読み終わってから初期化する
function kbReady(fn) {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fn);
  } else {
    fn();
  }
}

// ボタンの波紋 + 入金/返済でキラキラ
document.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const rect = btn.getBoundingClientRect();
  const ripple = document.createElement("span");
  const size = Math.max(rect.width, rect.height);
  ripple.className = "ripple";
  ripple.style.width = ripple.style.height = size + "px";
  ripple.style.left = (e.clientX - rect.left - size / 2) + "px";
  ripple.style.top = (e.clientY - rect.top - size / 2) + "px";
  if (getComputedStyle(btn).position === "static") btn.style.position = "relative";
  btn.style.overflow = "hidden";
  btn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 650);

  if (btn.classList.contains("deposit")) sparkleBurst(e.clientX, e.clientY);
});

function sparkleBurst(x, y) {
  const marks = ["✨", "💙", "🪙", "⭐"];
  for (let i = 0; i < 10; i++) {
    const s = document.createElement("span");
    s.className = "sparkle";
    s.textContent = marks[i % marks.length];
    s.style.left = x + "px";
    s.style.top = y + "px";
    s.style.setProperty("--dx", (Math.random() * 170 - 85) + "px");
    s.style.setProperty("--dy", (-40 - Math.random() * 110) + "px");
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 950);
  }
}

// card1.png〜4.png の代わりに、CSSで描くホログラムカードに差し替える
// （HTMLはそのまま。矢印ボタンもそのまま使えます）
kbReady(function initKbCard() {
  const img = document.getElementById("card-illust");
  if (!img || img.classList.contains("kb-card")) return;

  const card = document.createElement("div");
  card.id = "card-illust";
  card.className = "kb-card";
  card.innerHTML =
    '<div class="kb-top"><div class="kb-bank">🏦 KotokiBank</div><div class="kb-wave">)))</div></div>' +
    '<div class="kb-chip"></div>' +
    '<div class="kb-bottom"><div class="kb-number">•••• •••• •••• 2026</div>' +
    '<div class="kb-holder"><span>BLUE</span><span>KOTOKI</span></div></div>';
  img.replaceWith(card);

  let design = Number(localStorage.getItem("illustIndex") || 0) % 4;
  function applyDesign(flip) {
    // カスタマイズで付けた模様・光オフのクラスは、デザイン切替でも消さない
    const keep = [...card.classList].filter(
      (c) => c.startsWith("pattern-") || c === "no-shine"
    );
    card.className =
      "kb-card design-" + (design + 1) + (flip ? " flip" : "") +
      (keep.length ? " " + keep.join(" ") : "");
    localStorage.setItem("illustIndex", design);
  }
  applyDesign(false);

  window.prevIllust = function () { design = (design + 3) % 4; applyDesign(true); };
  window.nextIllust = function () { design = (design + 1) % 4; applyDesign(true); };
  card.addEventListener("click", () => window.nextIllust());

  // マウス / 指に合わせて傾く
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform =
      `rotateY(${px * 16}deg) rotateX(${-py * 13}deg) scale(1.03)`;
  });
  card.addEventListener("pointerleave", () => { card.style.transform = ""; });
});

// パスワードを間違えたらロック画面が震える
kbReady(function initKbShake() {
const errorBox = document.getElementById("password-error");
if (errorBox) {
  new MutationObserver(() => {
    if (!errorBox.textContent) return;
    const lock = document.getElementById("lock-screen");
    lock.classList.remove("shake");
    void lock.offsetWidth;
    lock.classList.add("shake");
  }).observe(errorBox, { childList: true, characterData: true, subtree: true });
}
});

/* ===== カード設定画面 =====
   テーマ・名前・下4桁・色・模様・写真・光の有無。
   設定は localStorage に保存されるので、次に開いてもそのまま。 */
kbReady(function initKbSettings() {
  const card = document.querySelector(".kb-card");
  const wrap = document.querySelector(".card-illust-wrap");
  if (!card || !wrap || document.querySelector(".kb-custom-btn")) return;

  const PRESETS = [
    ["#06b6d4", "#7c3aed"], ["#312e81", "#db2777"], ["#059669", "#22d3ee"],
    ["#ea580c", "#f59e0b"], ["#111827", "#6b7280"], ["#be123c", "#fb7185"],
    ["#0ea5e9", "#a3e635"], ["#facc15", "#f97316"]
  ];
  // テーマ一覧：カードの色・模様と、画面全体の色がまとめて変わります
  const THEMES = [
    { id: "ocean",   label: "🌊 オーシャン",   c1: "#06b6d4", c2: "#2563eb", pattern: "",                bg: ["#00c2ff", "#2563eb", "#7c3aed"], accent: "#2563eb" },
    { id: "galaxy",  label: "🌌 ギャラクシー", c1: "#312e81", c2: "#db2777", pattern: "pattern-stars",   bg: ["#1e1b4b", "#6d28d9", "#db2777"], accent: "#7c3aed" },
    { id: "sakura",  label: "🌸 さくら",       c1: "#f9a8d4", c2: "#e11d48", pattern: "pattern-dots",    bg: ["#fbcfe8", "#f472b6", "#e11d48"], accent: "#e11d48" },
    { id: "mint",    label: "🌿 ミント",       c1: "#059669", c2: "#22d3ee", pattern: "",                bg: ["#6ee7b7", "#059669", "#0891b2"], accent: "#059669" },
    { id: "sunset",  label: "🌇 サンセット",   c1: "#ea580c", c2: "#f59e0b", pattern: "pattern-stripes", bg: ["#fdba74", "#ea580c", "#be123c"], accent: "#ea580c" },
    { id: "gold",    label: "👑 ゴールド",     c1: "#92400e", c2: "#facc15", pattern: "",                bg: ["#fde68a", "#d97706", "#78350f"], accent: "#d97706" },
    { id: "mono",    label: "🖤 モノクロ",     c1: "#111827", c2: "#6b7280", pattern: "pattern-stripes", bg: ["#9ca3af", "#374151", "#111827"], accent: "#374151" },
    { id: "photo",   label: "🐶 写真メイン",   c1: "#2563eb", c2: "#7c3aed", pattern: "", photo: "card1.jpg", bg: ["#00c2ff", "#2563eb", "#7c3aed"], accent: "#2563eb" }
  ];
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem("kbCardCustom") || "{}"); } catch (e) { saved = {}; }
  const state = Object.assign(
    { name: "BLUE", last4: "2026", c1: "", c2: "", pattern: "", shine: true, photo: "card1.jpg", theme: "" },
    saved
  );

  const btn = document.createElement("button");
  btn.className = "kb-custom-btn";
  btn.type = "button";
  btn.textContent = "⚙️ カード設定 v6";
  wrap.after(btn);

  const panel = document.createElement("div");
  panel.className = "kb-custom kb-settings";
  panel.innerHTML =
    '<div class="kb-settings-head"><h2>⚙️ カード設定</h2>' +
    '<button type="button" class="kb-close" id="kb-close" aria-label="閉じる">✕</button></div>' +
    '<label>テーマ</label><div class="kb-themes">' +
      THEMES.map((t) =>
        `<button type="button" class="kb-theme" data-theme="${t.id}">` +
        `<span class="kb-theme-card" style="background:linear-gradient(135deg,${t.c1},${t.c2})"></span>${t.label}</button>`
      ).join("") +
    '</div>' +
    '<label>名前</label><input type="text" id="kb-name" maxlength="18" placeholder="BLUE">' +
    '<label>カード番号の下4桁</label><input type="text" id="kb-last4" maxlength="4" inputmode="numeric" placeholder="2026">' +
    '<label>色のプリセット</label><div class="kb-swatches">' +
      PRESETS.map((p, i) =>
        `<button type="button" class="kb-swatch" data-i="${i}" aria-label="色${i + 1}" style="background:linear-gradient(135deg,${p[0]},${p[1]})"></button>`
      ).join("") +
    '</div>' +
    '<label>好きな色で作る（左 → 右）</label><div class="kb-colors">' +
      '<input type="color" id="kb-c1" value="#06b6d4"><span>→</span><input type="color" id="kb-c2" value="#7c3aed">' +
    '</div>' +
    '<label>模様</label><select id="kb-pattern">' +
      '<option value="">なし</option><option value="pattern-stars">星空</option>' +
      '<option value="pattern-stripes">ストライプ</option><option value="pattern-dots">ドット</option>' +
    '</select>' +
    '<label>カードの写真</label>' +
    '<label class="kb-file" for="kb-photo"><span class="kb-file-icon">🖼️</span>' +
    '<span class="kb-file-text"><strong>写真を選ぶ</strong><small id="kb-file-name">タップして画像を選択</small></span>' +
    '<span class="kb-file-arrow">›</span></label>' +
    '<input type="file" id="kb-photo" accept="image/*" hidden>' +
    '<div class="kb-colors" style="margin-top:8px">' +
      '<button type="button" class="kb-reset" id="kb-photo-card1" style="margin-top:0">デフォルト画像を使う</button>' +
      '<button type="button" class="kb-reset" id="kb-photo-none" style="margin-top:0">写真なし</button>' +
    '</div>' +
    '<label class="kb-check"><input type="checkbox" id="kb-shine" checked> 光が横切るエフェクト</label>' +
    '<button type="button" class="kb-reset" id="kb-reset">初期デザインに戻す</button>' +
    '<button type="button" class="unlock-btn" id="kb-done" style="margin-top:12px">完了</button>';
  document.body.appendChild(panel); // カードの外に置くと、iPhoneでも画面の中央に出る

  const $ = (id) => panel.querySelector(id);
  $("#kb-name").value = state.name;
  $("#kb-last4").value = state.last4;
  if (state.c1) $("#kb-c1").value = state.c1;
  if (state.c2) $("#kb-c2").value = state.c2;
  $("#kb-pattern").value = state.pattern;
  $("#kb-shine").checked = state.shine;

  function apply() {
    card.querySelector(".kb-holder span").textContent = state.name || "BLUE";
    card.querySelector(".kb-number").textContent =
      "•••• •••• •••• " + (state.last4 || "2026");
    // 模様はCSSの ::after オーバーレイで重ねる（背景に混ぜると、
    // 写真・色なしのときにカードのグラデーションが消えてしまうため）
    const rgba = (hex, a) => {
      const n = parseInt(hex.slice(1), 16);
      return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
    };
    const layers = [], sizes = [];
    if (state.photo) {
      // 写真の上に、色をうっすら重ねる（色未設定なら青〜紫）
      const c1 = state.c1 || "#2563eb", c2 = state.c2 || "#7c3aed";
      layers.push(`linear-gradient(135deg, ${rgba(c1, .38)}, ${rgba(c2, .38)})`);
      sizes.push("cover");
      layers.push(`url("${state.photo}")`);
      sizes.push("cover");
    } else if (state.c1 && state.c2) {
      layers.push(`linear-gradient(135deg, ${state.c1}, ${state.c2})`);
      sizes.push("cover");
    }
    card.style.backgroundImage = layers.join(",");
    card.style.backgroundSize = sizes.join(",");
    card.style.backgroundPosition = "center 32%";
    card.classList.remove("pattern-stars", "pattern-stripes", "pattern-dots");
    if (state.pattern) card.classList.add(state.pattern);
    card.classList.toggle("no-shine", !state.shine);
    // テーマで画面全体の色も変える
    const theme = THEMES.find((t) => t.id === state.theme);
    if (theme) {
      document.body.style.setProperty("--bg1", theme.bg[0]);
      document.body.style.setProperty("--bg2", theme.bg[1]);
      document.body.style.setProperty("--bg3", theme.bg[2]);
      document.body.style.setProperty("--accent", theme.accent);
      document.body.style.setProperty("--accent2", theme.c1);
      document.body.style.setProperty("--deposit-bg",
        `linear-gradient(135deg,${theme.c1},${theme.c2})`);
    }
    panel.querySelectorAll(".kb-theme").forEach((el) =>
      el.classList.toggle("selected", el.dataset.theme === state.theme));
    try { localStorage.setItem("kbCardCustom", JSON.stringify(state)); } catch (e) {}
  }
  apply();

  btn.addEventListener("click", () => panel.classList.add("open"));
  const closeSettings = () => panel.classList.remove("open");
  $("#kb-close").addEventListener("click", closeSettings);
  $("#kb-done").addEventListener("click", closeSettings);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSettings(); });
  // 設定画面の外側を押したら閉じる（後ろのボタンは押されないようにする）
  document.addEventListener("click", (e) => {
    if (!panel.classList.contains("open")) return;
    if (panel.contains(e.target) || btn.contains(e.target)) return;
    e.preventDefault(); e.stopPropagation();
    closeSettings();
  }, true);

  function selectTheme(t, sparkle) {
    state.theme = t.id;
    state.c1 = t.c1; state.c2 = t.c2; state.pattern = t.pattern;
    if (t.photo) {
      state.photo = state.photoBackup || t.photo;
    } else {
      // 写真テーマ以外は写真を外して、テーマの色をそのまま見せる
      // （自分で選んだ写真は消さずに取っておく）
      if (state.photo && state.photo.startsWith("data:")) state.photoBackup = state.photo;
      state.photo = "";
    }
    $("#kb-c1").value = t.c1; $("#kb-c2").value = t.c2;
    $("#kb-pattern").value = t.pattern;
    apply();
    if (sparkle) sparkleBurst(innerWidth / 2, 220);
  }
  panel.querySelectorAll(".kb-theme").forEach((el) =>
    el.addEventListener("click", () =>
      selectTheme(THEMES.find((x) => x.id === el.dataset.theme), true))
  );
  // 矢印ボタンとカードのタップでもテーマを切り替えられるようにする
  // （写真やカスタム色があると、元のデザイン切替は見た目が変わらなかったため）
  function cycleTheme(dir) {
    const i = THEMES.findIndex((t) => t.id === state.theme);
    const next = i === -1
      ? (dir > 0 ? 0 : THEMES.length - 1)
      : (i + dir + THEMES.length) % THEMES.length;
    card.classList.remove("flip"); void card.offsetWidth; card.classList.add("flip");
    selectTheme(THEMES[next], false);
  }
  window.prevIllust = () => cycleTheme(-1);
  window.nextIllust = () => cycleTheme(1);
  $("#kb-name").addEventListener("input", (e) => { state.name = e.target.value.toUpperCase(); apply(); });
  $("#kb-last4").addEventListener("input", (e) => {
    state.last4 = e.target.value.replace(/\D/g, "").slice(0, 4);
    e.target.value = state.last4; apply();
  });
  panel.querySelectorAll(".kb-swatch").forEach((sw) =>
    sw.addEventListener("click", () => {
      const p = PRESETS[Number(sw.dataset.i)];
      state.c1 = p[0]; state.c2 = p[1];
      $("#kb-c1").value = p[0]; $("#kb-c2").value = p[1];
      apply(); sparkleBurst(innerWidth / 2, 220);
    })
  );
  $("#kb-c1").addEventListener("input", (e) => { state.c1 = e.target.value; if (!state.c2) state.c2 = $("#kb-c2").value; apply(); });
  $("#kb-c2").addEventListener("input", (e) => { state.c2 = e.target.value; if (!state.c1) state.c1 = $("#kb-c1").value; apply(); });
  $("#kb-pattern").addEventListener("change", (e) => { state.pattern = e.target.value; apply(); });
  $("#kb-shine").addEventListener("change", (e) => { state.shine = e.target.checked; apply(); });
  $("#kb-photo-card1").addEventListener("click", () => { state.photo = "card1.jpg"; apply(); });
  $("#kb-photo-none").addEventListener("click", () => { state.photo = ""; apply(); });
  $("#kb-photo").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    $("#kb-file-name").textContent = file.name;
    const img = new Image();
    img.onload = () => {
      // 保存できるサイズに縮小してから localStorage へ
      const scale = Math.min(1, 800 / img.width);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      state.photo = canvas.toDataURL("image/jpeg", 0.82);
      URL.revokeObjectURL(img.src);
      apply();
    };
    img.src = URL.createObjectURL(file);
  });
  $("#kb-reset").addEventListener("click", () => {
    Object.assign(state, { name: "BLUE", last4: "2026", c1: "", c2: "", pattern: "", shine: true, photo: "card1.jpg", photoBackup: "", theme: "" });
    ["--bg1", "--bg2", "--bg3", "--accent", "--accent2", "--deposit-bg"]
      .forEach((v) => document.body.style.removeProperty(v));
    $("#kb-name").value = state.name; $("#kb-last4").value = state.last4;
    $("#kb-c1").value = "#06b6d4"; $("#kb-c2").value = "#7c3aed";
    $("#kb-photo").value = "";
    $("#kb-pattern").value = ""; $("#kb-shine").checked = true;
    apply();
  });
});

/* ===== 最初に開いたときは「通常」画面から =====
   前回開いていた口座（貯金・Koto）ではなく、毎回「通常」を表示します。 */
kbReady(function initKbStartNormal() {
  localStorage.setItem("currentAccount", "normal");
  try {
    if (typeof switchAccount === "function") switchAccount("normal");
  } catch (e) { /* 本体の読み込み前でも、上の保存で通常になります */ }
});

/* ===== 全画面 / ホーム画面に追加 =====
   iPhoneのSafariでは、サイト側からタブやアドレスバーを消すことはできません。
   ホーム画面に追加して、そこから開くとタブなしの全画面アプリになります。 */
kbReady(function initKbFullscreen() {
  const cardEl = document.querySelector(".card");
  if (!cardEl || document.querySelector(".kb-fullscreen-btn")) return;

  const isStandalone =
    window.navigator.standalone === true ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    window.matchMedia("(display-mode: standalone)").matches;
  if (isStandalone) return; // すでにアプリとして開いている

  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const btn = document.createElement("button");
  btn.className = "kb-fullscreen-btn";
  btn.type = "button";
  btn.textContent = isIOS ? "📱 アプリ化" : "⛶ 全画面";
  cardEl.appendChild(btn);

  const guide = document.createElement("div");
  guide.className = "kb-custom kb-settings kb-guide";
  guide.innerHTML =
    '<div class="kb-settings-head"><h2>📱 アプリとして開く</h2>' +
    '<button type="button" class="kb-close" aria-label="閉じる">✕</button></div>' +
    '<ol class="kb-guide-steps">' +
    '<li>Safariの下（または上）の<strong>共有ボタン</strong>を押す</li>' +
    '<li><strong>「ホーム画面に追加」</strong>を選ぶ</li>' +
    '<li>右上の<strong>「追加」</strong>を押す</li>' +
    '<li>ホーム画面の<strong>KotokiBankアイコン</strong>から開く</li></ol>' +
    '<p class="kb-guide-note">そうすると、Safariのタブやアドレスバーが出ない全画面で開きます。</p>' +
    '<button type="button" class="unlock-btn">わかりました</button>';
  document.body.appendChild(guide);
  const closeGuide = () => guide.classList.remove("open");
  guide.querySelector(".kb-close").addEventListener("click", closeGuide);
  guide.querySelector(".unlock-btn").addEventListener("click", closeGuide);
  guide.addEventListener("click", (e) => { if (e.target === guide) closeGuide(); });

  btn.addEventListener("click", async () => {
    if (isIOS) { guide.classList.add("open"); return; }
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch (e) {
      guide.classList.add("open");
    }
  });
  document.addEventListener("fullscreenchange", () => {
    btn.textContent = document.fullscreenElement ? "⛶ 戻す" : "⛶ 全画面";
  });
});
