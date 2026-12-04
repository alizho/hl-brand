// Keeps each slider's --p (how far along it is) current, so the track can fill
// up to the thumb in WebKit, which has no ::range-progress. Covers dragging,
// keyboard, and values React sets after a reset or a new page.
function fill(input: HTMLInputElement) {
  const min = Number(input.min || 0);
  const max = Number(input.max || 100);
  const p = max === min ? 0 : ((Number(input.value) - min) / (max - min)) * 100;
  input.style.setProperty("--p", `${p}%`);
}

function fillAll() {
  document.querySelectorAll<HTMLInputElement>('input[type="range"]').forEach(fill);
}

export function initRangeFill() {
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t instanceof HTMLInputElement && t.type === "range") fill(t);
  });
  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      fillAll();
    });
  }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["value", "min", "max"] });
  fillAll();
}
