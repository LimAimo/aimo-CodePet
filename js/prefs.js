// 记住颜色、过渡时长、速度和背景（音效不保存，每次默认关闭）
const PREFS_KEY = "aimo-codepet-prefs";

function savePrefs() {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify({
      color: state.shiny ? "shiny" : state.bodyColor,
      trans: state.transDurationMs,
      speed: state.speed,
      bg: state.bg,
      art: state.art
    }));
  } catch (_) {}
}

// 通过触发原有控件来恢复，界面状态会一起同步
function restorePrefs() {
  let p = null;
  try { p = JSON.parse(localStorage.getItem(PREFS_KEY)); } catch (_) {}
  if (p) {
    const pick = (cls, key, value) =>
      [...document.querySelectorAll(cls)].find(el => el.dataset[key] === String(value));
    const swatch = pick(".swatch", "color", p.color);
    if (swatch) swatch.click();
    else if (/^#[0-9a-f]{6}$/i.test(p.color)) {
      customColorInput.value = p.color;
      customColorInput.dispatchEvent(new Event("input"));
    }
    [pick(".trans-btn", "ms", p.trans), pick(".speed-btn", "speed", p.speed), pick(".bg-btn", "bg", p.bg), pick(".art-btn", "art", p.art)]
      .forEach(el => el && el.click());
  }
  document.querySelectorAll(".swatch, .trans-btn, .speed-btn, .bg-btn, .art-btn")
    .forEach(el => el.addEventListener("click", savePrefs));
  customColorInput.addEventListener("input", savePrefs);
}
