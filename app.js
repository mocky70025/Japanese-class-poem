// ============================================================
// 詩のロード画面 — app.js
// ============================================================

const tabs = document.querySelectorAll('.tab');
const screens = document.querySelectorAll('.screen');
const shuffleBtn = document.getElementById('shuffleBtn');

let currentPoemIndex = -1;
let progressTimer = null;

/* ----- Pick a random poem (different from last one) ----- */
function pickPoem() {
  if (POEMS.length <= 1) return POEMS[0];
  let idx;
  do {
    idx = Math.floor(Math.random() * POEMS.length);
  } while (idx === currentPoemIndex);
  currentPoemIndex = idx;
  return POEMS[idx];
}

/* ----- Inject the poem into the currently-visible screen ----- */
function renderPoem(poem) {
  const active = document.querySelector('.screen.is-active');
  if (!active) return;

  active.querySelectorAll('[data-poem-body]').forEach(el => {
    el.textContent = poem.body;
  });
  active.querySelectorAll('[data-poem-author]').forEach(el => {
    el.textContent = poem.author;
  });
  active.querySelectorAll('[data-poem-title]').forEach(el => {
    el.textContent = poem.title;
  });

  // Add fade-in animation to poem body
  active.querySelectorAll('[data-poem-body]').forEach(el => {
    el.classList.remove('poem-fade-in');
    void el.offsetWidth; // restart animation
    el.classList.add('poem-fade-in');
  });
}

/* ----- Animate the fake loading progress 0 -> 100, then loop ----- */
function startProgressLoop() {
  if (progressTimer) clearInterval(progressTimer);
  let pct = 0;
  let paused = false; // 100%到達後のリセット待ち中は tick を止める
  const update = () => {
    if (paused) return;
    pct += Math.random() * 4 + 1; // 1〜5% ずつ進む
    if (pct >= 100) {
      pct = 100;
      updatePercent(pct);
      paused = true;
      setTimeout(() => {
        renderPoem(pickPoem());
        pct = 0;
        updatePercent(pct);
        paused = false;
      }, 1200);
    } else {
      updatePercent(pct);
    }
  };
  progressTimer = setInterval(update, 350);
  update();
}

function updatePercent(pct) {
  const rounded = Math.floor(pct);
  document.querySelectorAll('[data-percent]').forEach(el => {
    // Game screen shows "73%", stream shows "73"
    if (el.closest('.screen--game')) {
      el.textContent = rounded + '%';
    } else {
      el.textContent = rounded;
    }
  });
  document.querySelectorAll('[data-barfill]').forEach(el => {
    el.style.width = rounded + '%';
  });
}

/* ----- Tab switching ----- */
function switchTo(pattern) {
  tabs.forEach(t => {
    t.classList.toggle('is-active', t.dataset.pattern === pattern);
  });
  screens.forEach(s => {
    s.classList.toggle('is-active', s.dataset.screen === pattern);
  });
  // Re-render the same poem into the newly-active screen
  renderPoem(POEMS[currentPoemIndex >= 0 ? currentPoemIndex : 0]);
}

tabs.forEach(t => {
  t.addEventListener('click', () => switchTo(t.dataset.pattern));
});

shuffleBtn.addEventListener('click', () => {
  renderPoem(pickPoem());
});

/* ----- Initial render ----- */
renderPoem(pickPoem());
startProgressLoop();
