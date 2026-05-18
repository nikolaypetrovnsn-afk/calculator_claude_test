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

  document.addEventListener('click', (e) => {
    if (!isOpen) return;
    if (refs.root.contains(e.target)) return;
    close();
  });

  if (isOpen) {
    open();
  }

  return { open, close };
}

function setupInlineMode(refs) {
  refs.panel.classList.remove('calc-w-panel--hidden');
  refs.trigger.remove();
  refs.closeBtn.remove();
}

module.exports = { setupFloatingMode, setupInlineMode };
