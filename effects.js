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

// カードイラストがマウス / 指に合わせて傾く
const illust = document.getElementById("card-illust");
if (illust) {
  illust.addEventListener("pointermove", (e) => {
    const r = illust.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    illust.style.transform =
      `rotateY(${px * 14}deg) rotateX(${-py * 12}deg) scale(1.03)`;
  });
  illust.addEventListener("pointerleave", () => {
    illust.style.transform = "";
  });
}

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
