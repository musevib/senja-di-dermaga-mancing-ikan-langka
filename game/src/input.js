// Masukan pemain: klik/tahan tetikus dan papan tombol.
// Koordinat layar diubah ke koordinat permainan 1280x720.

export function attachInput(canvas, handlers) {
  const held = { pointer: false, space: false };

  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    return { x, y };
  }

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    canvas.setPointerCapture?.(event.pointerId);
    held.pointer = true;
    const p = toGameCoords(event);
    handlers.onPress(p.x, p.y);
  });

  canvas.addEventListener('pointerup', (event) => {
    event.preventDefault();
    held.pointer = false;
    handlers.onRelease();
  });

  canvas.addEventListener('pointercancel', () => {
    held.pointer = false;
    handlers.onRelease();
  });

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space') {
      event.preventDefault();
      if (!event.repeat) {
        held.space = true;
        handlers.onActionKey();
      }
      return;
    }
    if (event.repeat) return;
    handlers.onKey(event.code);
  });

  window.addEventListener('keyup', (event) => {
    if (event.code === 'Space') {
      held.space = false;
      handlers.onRelease();
    }
  });

  return {
    isHolding() {
      return held.pointer || held.space;
    },
  };
}
