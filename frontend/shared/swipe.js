/** Pointer and keyboard navigation shared by the two homepage carousels. */
export function bindSwipe(el, prev, next) {
  let start = null,
    moved = false;
  el.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    start = { x: e.clientX, y: e.clientY, id: e.pointerId };
    moved = false;
  });
  el.addEventListener("pointermove", (e) => {
    if (start && Math.abs(e.clientX - start.x) > 12) {
      moved = true;
      if (!el.hasPointerCapture(e.pointerId)) el.setPointerCapture(e.pointerId);
    }
  });
  el.addEventListener("pointerup", (e) => {
    if (!start) return;
    const dx = e.clientX - start.x,
      dy = e.clientY - start.y;
    if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy))
      dx < 0 ? next() : prev();
    start = null;
  });
  el.addEventListener("pointerleave", () => {
    start = null;
  });
  el.addEventListener("pointercancel", () => {
    start = null;
  });
  el.addEventListener(
    "click",
    (e) => {
      if (moved) {
        e.preventDefault();
        e.stopImmediatePropagation();
        moved = false;
      }
    },
    true,
  );
  el.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      e.key === "ArrowLeft" ? prev() : next();
    }
  });
}
