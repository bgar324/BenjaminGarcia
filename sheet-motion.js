const phone = matchMedia("(max-width: 640px)");

export function enableSheetDrag(sheet, dismiss) {
  const header = sheet.querySelector("header");
  let drag;
  let suppressClick = false;

  header.addEventListener("dragstart", event => {
    if (phone.matches) event.preventDefault();
  });
  function begin(point, time, touch) {
    if (drag?.touch || drag?.active) return;
    suppressClick = false;
    if (!phone.matches || sheet.classList.contains("closing-sheet")) return;
    drag = {
      touch, id: touch ? point.identifier : point.pointerId,
      x: point.clientX, y: point.clientY,
      lastY: point.clientY, time, speed: 0, active: false,
    };
  }

  function move(point, time) {
    const dy = point.clientY - drag.y;
    if (!drag.active) {
      if (dy < 5 || Math.abs(point.clientX - drag.x) > dy) return;
      if (!drag.touch) header.setPointerCapture(drag.id);
      drag.active = suppressClick = true;
      drag.top = sheet.getBoundingClientRect().top;
      sheet.classList.add("pulled", "dragging");
    }
    const dt = time - drag.time;
    if (dt > 0) {
      drag.speed = (point.clientY - drag.lastY) / dt;
      drag.lastY = point.clientY;
      drag.time = time;
    }
    sheet.style.transform = `translate3d(0, ${Math.max(0, drag.top + dy)}px, 0)`;
  }

  function release(point, time, cancelled) {
    const pull = drag;
    drag = null;
    if (!pull.active) return;
    const distance = point.clientY - pull.y;
    const flick = distance > 30 && pull.speed > 0.65 && time - pull.time < 80;
    sheet.classList.remove("dragging");
    if (!cancelled && (distance > Math.min(140, innerHeight * .18) || flick)) {
      dismiss();
    } else {
      sheet.style.removeProperty("transform");
    }
  }

  // WebKit can drop pointer capture while a finger is still down. Touch events
  // stay on their original target, even as the header moves under the finger.
  header.addEventListener("touchstart", event => {
    if (event.touches.length === 1) begin(event.changedTouches[0], event.timeStamp, true);
  }, { passive: true });
  function trackTouch(event) {
    if (!drag?.touch) return;
    const finger = Array.from(event.changedTouches).find(t => t.identifier === drag.id);
    if (!finger) return;
    if (event.type === "touchmove") {
      move(finger, event.timeStamp);
      if (drag.active && event.cancelable) event.preventDefault();
    } else {
      release(finger, event.timeStamp, event.type === "touchcancel");
    }
  }
  header.addEventListener("touchmove", trackTouch, { passive: false });
  header.addEventListener("touchend", trackTouch);
  header.addEventListener("touchcancel", trackTouch);

  header.addEventListener("pointerdown", event => {
    if (event.pointerType !== "touch" && event.isPrimary && event.button === 0)
      begin(event, event.timeStamp, false);
  });
  function trackPointer(event) {
    if (!drag || drag.touch || drag.id !== event.pointerId) return;
    if (event.type === "lostpointercapture" && event.target !== header) return;
    if (event.type === "pointermove") move(event, event.timeStamp);
    else release(event, event.timeStamp, event.type !== "pointerup");
  }
  for (const type of ["pointermove", "pointerup", "pointercancel", "lostpointercapture"])
    header.addEventListener(type, trackPointer);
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
