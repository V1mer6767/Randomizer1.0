const tabs = document.querySelectorAll(".tab");
const panels = document.querySelectorAll("[data-mode-panel]");

const numberResult = document.getElementById("numberResult");
const nameResult = document.getElementById("nameResult");

const minEl = document.getElementById("min");
const maxEl = document.getElementById("max");
const countEl = document.getElementById("count");
const uniqueEl = document.getElementById("unique");

const namesEl = document.getElementById("names");

const KEY_STORAGE = "randomizer_names_v1";

// ---------- Helpers ----------
function randInt(min, max) {
  // inclusive
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function normalizeNames(raw) {
  // split by newlines or commas, trim, remove empties
  return raw
    .split(/[\n,]+/g)
    .map(s => s.trim())
    .filter(Boolean);
}

function setResult(el, text) {
  el.textContent = text;
  el.animate(
    [
      { transform: "translateY(0px) scale(1)", opacity: 1 },
      { transform: "translateY(-2px) scale(1.02)", opacity: 1 },
      { transform: "translateY(0px) scale(1)", opacity: 1 }
    ],
    { duration: 220, easing: "ease-out" }
  );
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

// ---------- Tabs ----------
tabs.forEach(btn => {
  btn.addEventListener("click", () => {
    const mode = btn.dataset.mode;

    tabs.forEach(b => {
      const active = b === btn;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", active ? "true" : "false");
    });

    panels.forEach(p => p.classList.toggle("show", p.dataset.modePanel === mode));
  });
});

// ---------- Number mode ----------
document.getElementById("genNumber").addEventListener("click", () => {
  let min = Number(minEl.value);
  let max = Number(maxEl.value);
  let count = Number(countEl.value);

  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    setResult(numberResult, "Введи числа 🙂");
    return;
  }

  if (count < 1) count = 1;
  if (count > 50) count = 50;

  // swap if wrong order
  if (min > max) [min, max] = [max, min];

  const range = max - min + 1;
  const unique = uniqueEl.checked;

  if (unique && count > range) {
    setResult(numberResult, `Неможливо: у діапазоні лише ${range}`);
    return;
  }

  let out = [];

  if (!unique) {
    for (let i = 0; i < count; i++) out.push(randInt(min, max));
  } else {
    const used = new Set();
    while (out.length < count) {
      const n = randInt(min, max);
      if (!used.has(n)) {
        used.add(n);
        out.push(n);
      }
    }
  }

  setResult(numberResult, out.join(" • "));
});

document.getElementById("swap").addEventListener("click", () => {
  const a = minEl.value;
  minEl.value = maxEl.value;
  maxEl.value = a;
});

document.getElementById("copyNumber").addEventListener("click", async () => {
  const text = numberResult.textContent.trim();
  if (!text || text === "—") return;
  const ok = await copyText(text);
  if (!ok) setResult(numberResult, text + " (скопіюй вручну)");
});

// ---------- Name mode ----------
function saveNames() {
  localStorage.setItem(KEY_STORAGE, namesEl.value);
}

function loadNames() {
  const saved = localStorage.getItem(KEY_STORAGE);
  if (saved) namesEl.value = saved;
}

document.getElementById("genName").addEventListener("click", () => {
  const list = normalizeNames(namesEl.value);
  saveNames();

  if (list.length === 0) {
    setResult(nameResult, "Додай хоча б 1 ім’я 🙂");
    return;
  }

  const pick = list[randInt(0, list.length - 1)];
  setResult(nameResult, pick);
});

document.getElementById("shuffle").addEventListener("click", () => {
  const list = normalizeNames(namesEl.value);
  if (list.length === 0) return;

  // Fisher-Yates
  for (let i = list.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [list[i], list[j]] = [list[j], list[i]];
  }

  namesEl.value = list.join("\n");
  saveNames();
  setResult(nameResult, "Готово ✅");
});

document.getElementById("clearNames").addEventListener("click", () => {
  namesEl.value = "";
  saveNames();
  setResult(nameResult, "Очищено");
});

document.getElementById("copyName").addEventListener("click", async () => {
  const text = nameResult.textContent.trim();
  if (!text || text === "—") return;
  const ok = await copyText(text);
  if (!ok) setResult(nameResult, text + " (скопіюй вручну)");
});

namesEl.addEventListener("input", saveNames);

// Enter = generate current mode
document.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  const activeMode = document.querySelector(".tab.active")?.dataset.mode;
  if (activeMode === "number") document.getElementById("genNumber").click();
  if (activeMode === "name") document.getElementById("genName").click();
});

// init
loadNames();
