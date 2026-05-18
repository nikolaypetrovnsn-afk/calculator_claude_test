'use strict';

function injectStyles(palette) {
  const style = document.createElement('style');
  style.setAttribute('data-calc-widget', '');
  style.textContent = generateCSS(palette);
  document.head.appendChild(style);
}

function generateCSS(p) {
  return `
:where(.calc-w-root) {
  all: initial;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  font-size: 16px;
  line-height: 1;
  box-sizing: border-box;
  color: ${p.text};
}

:where(.calc-w-root) *,
:where(.calc-w-root) *::before,
:where(.calc-w-root) *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

:where(.calc-w-root) button {
  all: initial;
  font-family: inherit;
  font-size: 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  transition: opacity 0.15s;
}

:where(.calc-w-root) button:hover {
  opacity: 0.85;
}

:where(.calc-w-root) button:active {
  opacity: 0.7;
}

:where(.calc-w-trigger) {
  position: fixed;
  bottom: 24px;
  right: 24px;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: ${p.primary};
  color: #fff;
  font-size: 24px;
  z-index: 999999;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border: none;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  transition: transform 0.2s, opacity 0.2s;
}

:where(.calc-w-trigger):hover {
  transform: scale(1.1);
}

:where(.calc-w-trigger--hidden) {
  display: none;
}

:where(.calc-w-panel) {
  position: fixed;
  bottom: 90px;
  right: 24px;
  width: 320px;
  background: ${p.bg};
  border: 1px solid ${p.border};
  border-radius: 20px;
  padding: 16px;
  z-index: 999998;
  box-shadow: 0 8px 32px rgba(0,0,0,0.12);
  transition: transform 0.2s ease, opacity 0.2s ease;
  transform: translateY(0);
  opacity: 1;
}

:where(.calc-w-panel--hidden) {
  transform: translateY(20px);
  opacity: 0;
  pointer-events: none;
}

:where(.calc-w-root[data-mode="inline"] .calc-w-panel) {
  position: static;
  box-shadow: none;
}

:where(.calc-w-header) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

:where(.calc-w-title) {
  font-size: 14px;
  font-weight: 600;
  color: ${p.text};
}

:where(.calc-w-close) {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: ${p.utilBg};
  color: ${p.textMuted};
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border: none;
}

:where(.calc-w-display) {
  background: #fff;
  border: 1px solid ${p.border};
  border-radius: 12px;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  margin-bottom: 12px;
  gap: 8px;
  min-height: 52px;
}

:where(.calc-w-memory-indicator) {
  font-size: 12px;
  color: ${p.memoryText};
  background: ${p.memoryBg};
  padding: 2px 6px;
  border-radius: 4px;
  display: none;
}

:where(.calc-w-memory-indicator--active) {
  display: inline;
}

:where(.calc-w-result) {
  font-size: 24px;
  font-weight: 500;
  color: ${p.text};
  flex: 1;
  text-align: right;
  word-break: break-all;
}

:where(.calc-w-copy) {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: transparent;
  color: ${p.textMuted};
  font-size: 16px;
  cursor: pointer;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

:where(.calc-w-copy--copied) {
  color: #16a34a;
}

:where(.calc-w-memory) {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
  margin-bottom: 8px;
}

:where(.calc-w-btn--memory) {
  height: 36px;
  background: ${p.memoryBg};
  color: ${p.memoryText};
  font-size: 14px;
  border: none;
}

:where(.calc-w-keys) {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
  margin-bottom: 8px;
}

:where(.calc-w-btn--digit) {
  height: 48px;
  background: ${p.digitBg};
  color: ${p.text};
  border: 1px solid ${p.digitBorder};
}

:where(.calc-w-btn--digit[data-span="2"]) {
  grid-column: span 2;
}

:where(.calc-w-btn--op) {
  height: 48px;
  background: ${p.primary};
  color: #fff;
  border: none;
  font-weight: 600;
}

:where(.calc-w-btn--util) {
  height: 48px;
  background: ${p.utilBg};
  color: ${p.textMuted};
  border: none;
}

:where(.calc-w-btn--equals) {
  height: 48px;
  background: ${p.primaryDark};
  color: #fff;
  border: none;
  font-weight: 700;
}

:where(.calc-w-history) {
  margin-top: 4px;
}

:where(.calc-w-history-toggle) {
  width: 100%;
  height: 32px;
  background: transparent;
  color: ${p.textMuted};
  font-size: 13px;
  border: none;
  border-radius: 6px;
}

:where(.calc-w-history-list) {
  max-height: 120px;
  overflow-y: auto;
  margin-top: 4px;
  background: #fff;
  border: 1px solid ${p.border};
  border-radius: 8px;
  padding: 4px;
}

:where(.calc-w-history-list--hidden) {
  display: none;
}

:where(.calc-w-history-item) {
  padding: 6px 8px;
  font-size: 13px;
  color: ${p.text};
  cursor: pointer;
  border-radius: 4px;
  display: flex;
  justify-content: space-between;
}

:where(.calc-w-history-item):hover {
  background: ${p.primaryBg};
}

:where(.calc-w-history-item-result) {
  font-weight: 600;
  color: ${p.primary};
}

:where(.calc-w-history-clear) {
  width: 100%;
  height: 28px;
  background: transparent;
  color: ${p.textMuted};
  font-size: 12px;
  border: none;
  border-top: 1px solid ${p.border};
  border-radius: 0 0 8px 8px;
  cursor: pointer;
}
`;
}

module.exports = { injectStyles };
