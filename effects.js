/* KotokiBank effects.js
   使い方: index.html の </body> の直前に
   <script src="effects.js"></script>
   を1行足すだけ。既存の処理は変えません。 */

// 背景はCSSのアニメーションに任せる（JSの単色背景で上書きしない）
window.applyBackground = function () {};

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
(function () {
  const img = document.getElementById("card-illust");
  if (!img) return;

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
    card.className = "kb-card design-" + (design + 1) + (flip ? " flip" : "");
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
})();

// パスワードを間違えたらロック画面が震える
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

/* ===== カードを自分でカスタマイズ =====
   名前・下4桁・色（プリセット/自由）・模様・光の有無。
   設定は localStorage に保存されるので、次に開いてもそのまま。 */
(function () {
  const card = document.querySelector(".kb-card");
  const wrap = document.querySelector(".card-illust-wrap");
  if (!card || !wrap) return;

  const PRESETS = [
    ["#06b6d4", "#7c3aed"], ["#312e81", "#db2777"], ["#059669", "#22d3ee"],
    ["#ea580c", "#f59e0b"], ["#111827", "#6b7280"], ["#be123c", "#fb7185"],
    ["#0ea5e9", "#a3e635"], ["#facc15", "#f97316"]
  ];
  const saved = JSON.parse(localStorage.getItem("kbCardCustom") || "{}");
  const state = Object.assign(
    { name: "BLUE", last4: "2026", c1: "", c2: "", pattern: "", shine: true },
    saved
  );

  const btn = document.createElement("button");
  btn.className = "kb-custom-btn";
  btn.type = "button";
  btn.textContent = "🎨 カードをカスタマイズ";
  wrap.after(btn);

  const panel = document.createElement("div");
  panel.className = "kb-custom";
  panel.innerHTML =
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
    '<label class="kb-check"><input type="checkbox" id="kb-shine" checked> 光が横切るエフェクト</label>' +
    '<button type="button" class="kb-reset" id="kb-reset">初期デザインに戻す</button>';
  btn.after(panel);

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
    const PATTERNS = {
      "pattern-stars": "radial-gradient(rgba(255,255,255,.9) 1.2px,transparent 1.6px)",
      "pattern-stripes": "repeating-linear-gradient(45deg,rgba(255,255,255,.16) 0 10px,transparent 10px 24px)",
      "pattern-dots": "radial-gradient(rgba(255,255,255,.35) 5px,transparent 6px)"
    };
    const layers = [];
    if (state.pattern) layers.push(PATTERNS[state.pattern]);
    if (state.c1 && state.c2) layers.push(`linear-gradient(135deg, ${state.c1}, ${state.c2})`);
    card.style.backgroundImage = layers.join(",");
    card.style.backgroundSize = state.pattern === "pattern-dots" ? "30px 30px,cover"
      : state.pattern === "pattern-stars" ? "46px 46px,cover" : "";
    card.classList.remove("pattern-stars", "pattern-stripes", "pattern-dots");
    if (state.pattern) card.classList.add(state.pattern);
    card.classList.toggle("no-shine", !state.shine);
    localStorage.setItem("kbCardCustom", JSON.stringify(state));
  }
  apply();

  btn.addEventListener("click", () => panel.classList.toggle("open"));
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
  $("#kb-reset").addEventListener("click", () => {
    Object.assign(state, { name: "BLUE", last4: "2026", c1: "", c2: "", pattern: "", shine: true });
    $("#kb-name").value = state.name; $("#kb-last4").value = state.last4;
    $("#kb-pattern").value = ""; $("#kb-shine").checked = true;
    apply();
  });
})();
