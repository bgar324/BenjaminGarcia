export function openSheet(sheet) {
  sheet.classList.remove("closing-sheet");
  if (!sheet.open) sheet.showModal();
}

export function closeSheet(sheet, afterClose) {
  if (sheet.classList.contains("closing-sheet")) return;
  // Keep the modal in the top layer until the slide finishes, including on Safari.
  const finish = () => {
    sheet.close();
    sheet.classList.remove("closing-sheet");
    sheet.style.removeProperty("--slide-start");
    afterClose?.();
  };
  if (!matchMedia("(max-width: 640px) and (prefers-reduced-motion: no-preference)").matches)
    return finish();

  sheet.style.setProperty("--slide-start", getComputedStyle(sheet).transform);
  sheet.classList.add("closing-sheet");
  const slide = sheet.getAnimations().find(a => a.animationName === "slide-out");
  if (!slide) return finish();
  const complete = () => {
    if (sheet.classList.contains("closing-sheet")) finish();
  };
  slide.finished.then(complete, complete);
}
