'use strict';

function setupFloatingMode(refs) {
  let isOpen = sessionStorage.getItem('calc-widget-open') !== 'false';

  function open() {
    refs.panel.classList.remove('calc-w-panel--hidden');
    refs.trigger.classList.add('calc-w-trigger--hidden');
    isOpen = true;
    sessionStorage.setItem('calc-widget-open', 'true');
  }

  function close() {
    refs.panel.classList.add('calc-w-panel--hidden');
    refs.trigger.classList.remove('calc-w-trigger--hidden');
    isOpen = false;
    sessionStorage.setItem('calc-widget-open', 'false');
  }

  refs.trigger.addEventListener('click', open);
  refs.closeBtn.addEventListener('click', close);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) close();
  });

  // Drag by header
  setupDrag(refs.header, refs.panel);

  if (isOpen) {
    open();
  }

  return { open, close };
}

function setupDrag(handle, panel) {
  let dragging = false;
  let startX, startY, startLeft, startTop;
  let wasDragged = false;

  function onPointerDown(e) {
    if (e.target.closest('button')) return;
    dragging = true;
    wasDragged = false;

    // Switch from bottom/right to top/left positioning
    const rect = panel.getBoundingClientRect();
    panel.style.top = rect.top + 'px';
    panel.style.left = rect.left + 'px';
    panel.style.right = 'auto';
    panel.style.bottom = 'auto';

    startX = e.clientX;
    startY = e.clientY;
    startLeft = rect.left;
    startTop = rect.top;

    handle.style.cursor = 'grabbing';
    e.preventDefault();
  }

  function onPointerMove(e) {
    if (!dragging) return;
    wasDragged = true;

    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    const newLeft = Math.max(0, Math.min(window.innerWidth - panel.offsetWidth, startLeft + dx));
    const newTop = Math.max(0, Math.min(window.innerHeight - panel.offsetHeight, startTop + dy));

    panel.style.left = newLeft + 'px';
    panel.style.top = newTop + 'px';
  }

  function onPointerUp() {
    if (!dragging) return;
    dragging = false;
    handle.style.cursor = 'grab';
  }

  handle.style.cursor = 'grab';

  handle.addEventListener('mousedown', onPointerDown);
  handle.addEventListener('touchstart', (e) => {
    const touch = e.touches[0];
    onPointerDown({ clientX: touch.clientX, clientY: touch.clientY, target: e.target, preventDefault: () => e.preventDefault() });
  }, { passive: false });

  document.addEventListener('mousemove', onPointerMove);
  document.addEventListener('touchmove', (e) => {
    if (!dragging) return;
    const touch = e.touches[0];
    onPointerMove({ clientX: touch.clientX, clientY: touch.clientY });
  }, { passive: false });

  document.addEventListener('mouseup', onPointerUp);
  document.addEventListener('touchend', onPointerUp);
}

function setupInlineMode(refs) {
  refs.panel.classList.remove('calc-w-panel--hidden');
  refs.trigger.remove();
  refs.closeBtn.remove();
}

module.exports = { setupFloatingMode, setupInlineMode };
