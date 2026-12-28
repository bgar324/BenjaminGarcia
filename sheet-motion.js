const phone = matchMedia("(max-width: 640px)");

export function enableSheetDrag(sheet, dismiss) {
  const header = sheet.querySelector("header");
  let drag;
  let suppressClick = false;

  header.addEventListener("dragstart", event => {
    if (phone.matches) event.preventDefault();
  });
  header.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick = false;
    if (!phone.matches || sheet.classList.contains("closing-sheet")) return;
    drag = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      lastY: event.clientY, time: event.timeStamp, speed: 0, active: false,
    };
  });

  header.addEventListener("pointermove", event => {
    if (drag?.id !== event.pointerId) return;
    const dy = event.clientY - drag.y;
    if (!drag.active) {
      if (Math.abs(dy) < 6) return;
      if (dy < 0 || Math.abs(event.clientX - drag.x) > dy) {
        drag = null;
        return;
      }
      // Leave taps on links and buttons alone until a downward pull is clear.
      header.setPointerCapture(event.pointerId);
      drag.active = suppressClick = true;
      drag.top = sheet.getBoundingClientRect().top;
      sheet.classList.add("pulled", "dragging");
    }
    const dt = event.timeStamp - drag.time;
    if (dt > 0) {
      drag.speed = (event.clientY - drag.lastY) / dt;
      drag.lastY = event.clientY;
      drag.time = event.timeStamp;
    }
    sheet.style.transform = `translate3d(0, ${Math.max(0, drag.top + dy)}px, 0)`;
  });

  function release(event) {
    if (event.type === "lostpointercapture" && event.target !== header) return;
    if (drag?.id !== event.pointerId) return;
    const pull = drag;
    drag = null;
    if (!pull.active) return;
    const distance = event.clientY - pull.y;
    const flick = distance > 30 && pull.speed > 0.65 && event.timeStamp - pull.time < 80;
    sheet.classList.remove("dragging");
    if (event.type === "pointerup" && (distance > Math.min(140, innerHeight * .18) || flick)) {
      dismiss();
    } else {
      sheet.style.removeProperty("transform");
    }
  }
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
    header.addEventListener(type, release);
  header.addEventListener("click", event => {
    if (!suppressClick || !event.detail) return;
    event.preventDefault();
    event.stopPropagation();
  }, true);
  sheet.addEventListener("close", () => { drag = null; });
}

function resetSheet(sheet) {
  sheet.classList.remove("closing-sheet", "pulled", "dragging");
  sheet.style.removeProperty("transform");
}

export function openSheet(sheet) {
  resetSheet(sheet);
  if (!sheet.open) sheet.showModal();
}

export function closeSheet(sheet, afterClose) {
  if (sheet.classList.contains("closing-sheet")) return;
  // Keep the modal in the top layer until the slide finishes, including on Safari.
  const finish = () => {
    sheet.close();
    resetSheet(sheet);
    afterClose?.();
  };
  if (!matchMedia("(max-width: 640px) and (prefers-reduced-motion: no-preference)").matches)
    return finish();

  // Continue from the current position, even during a drag or interrupted entrance.
  sheet.style.transform = `translate3d(0, ${sheet.getBoundingClientRect().top}px, 0)`;
  sheet.classList.add("closing-sheet");
  const slide = sheet.getAnimations().find(a => a.animationName === "slide-out");
  if (!slide) return finish();
  const complete = () => {
    if (sheet.classList.contains("closing-sheet")) finish();
  };
  slide.finished.then(complete, complete);
}
