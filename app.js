// app.js
// ────────────────────────────────
// ▽ 設定 ==========================
const ROWS = 1;               // 行数
const COLS = 10;              // 列数（= 問題数）
const numsTop  = [2, 4, 7, 0, 5, 9, 6, 3, 1, 8]; // 上段固定
const numsSide = [3];                                 // 左列固定
// =================================

// ▽ 設定セクション（ROWS, COLS, numsTop…）のすぐ下に追加
const BEST_KEY = `best_${ROWS}x${COLS}`;   // 例: best_1x10

// ページ読み込み時にベストを表示
const bestSaved = localStorage.getItem(BEST_KEY);
if (bestSaved) {
  document.getElementById("best").textContent = `ベスト: ${bestSaved} 秒`;
}

// ---- タイマー変数 ----
let startTime     = null;
let timerInterval = null;

// ---- DOM 参照 ----
const grid = document.getElementById("grid");

// ---- 汎用セル ----
function makeCell(content, extra) {
  const div = document.createElement("div");
  div.className = `cell ${extra || ""}`.trim();
  div.textContent = content;
  return div;
}

// ---- タイマー関数 ----
function startTimer() {
  startTime = Date.now();
  timerInterval = setInterval(() => {
    const s = ((Date.now() - startTime) / 1000).toFixed(2);
    document.getElementById("timer").textContent = `タイム: ${s} 秒`;
  }, 10);
}
function stopTimer() {
  clearInterval(timerInterval);
}

// ---- 採点 ----
function grade() {
  stopTimer();

  let correct = 0;
  const answers = document.querySelectorAll(".answer");

  answers.forEach(inp => {
    const ok = Number(inp.value) === Number(inp.dataset.correct);
    inp.style.background = ok ? "#c7ffc7" : "#ffc7c7";
    if (ok) correct++;
    inp.disabled = true;
  });

  // 経過秒
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);

  /// ★ここを追加 ── live タイマーを確定値でそろえる
  document.getElementById("timer").textContent = `タイム: ${elapsed} 秒`;

  // 自己ベスト判定・保存
  const bestPrev = parseFloat(localStorage.getItem(BEST_KEY));
  if (!bestPrev || elapsed < bestPrev) {
    localStorage.setItem(BEST_KEY, elapsed);
    document.getElementById("best").textContent = `ベスト: ${elapsed} 秒`;
  }

  document.getElementById("result").textContent =
    `正解: ${correct} / ${answers.length}`;
}

// ===============================
// 1. グリッド生成（1行10マス）
// ===============================
grid.appendChild(makeCell("＋", "symbol"));          // 左上
numsTop.forEach(n => grid.appendChild(makeCell(n, "header"))); // 上段

numsSide.forEach(sideNum => {
  grid.appendChild(makeCell(sideNum, "header"));    // 左列
  numsTop.forEach((topNum, colIdx) => {

    const input = document.createElement("input");
    input.type  = "number";
    input.className = "answer cell";
    input.dataset.correct = topNum + sideNum;

    // ① モバイルでテンキー & 音声入力アイコンだけを出す
    input.inputMode = "numeric";        // iOS/Android のテンキー
    input.autocomplete = "off";
    input.pattern = "[0-9]*";

    // ② 最初の入力でタイマー開始
    input.addEventListener("input", () => {
  if (!startTime) startTimer();

  const expectedLen = String(input.dataset.correct).length;
  if (input.value.length === expectedLen) {      // ←ここで桁数チェック
    const list = [...document.querySelectorAll(".answer")];
    const idx  = list.indexOf(input);
    if (idx < list.length - 1) {
      list[idx + 1].focus();
    } else {
      grade();
    }
  }
});

    grid.appendChild(input);
  });
});

// －－－－－－ ファイル末尾あたりに追加 －－－－－－
// リセット（もう一回ボタン）
// ────────────────────────
// 一番ラクなのはページを丸ごとリロードする方法。
// “次の挑戦” を押すたびに新しい数字を出したいならこの一行だけで OK。
document.getElementById("reset").addEventListener("click", () => location.reload());


// 最初のマスにフォーカス
document.querySelector(".answer").focus();
