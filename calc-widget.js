(function() {
'use strict';
var _calculator;
var _config;
var _color_detector;
var _style_injector;
var _clipboard;
var _dom_builder;
var _floating_mode;
var _keyboard_handler;
var _init;

// === calculator.js ===
_calculator = (function() {
class Calculator {
  constructor() {
    this.display = '0';
    this._prev = null;
    this._op = null;
    this._waitingOperand = false;
    this._hasDecimal = false;
    this.memory = 0;
    this.hasMemory = false;
    this.history = [];
  }

  inputDigit(d) {
    if (this._waitingOperand) {
      this.display = d;
      this._waitingOperand = false;
      this._hasDecimal = false;
    } else if (this.display === '0' && d !== '0') {
      this.display = d;
    } else if (this.display === '0' && d === '0') {
      // stay at 0
    } else {
      this.display += d;
    }
  }

  inputDecimal() {
    if (this._waitingOperand) {
      this.display = '0.';
      this._waitingOperand = false;
      this._hasDecimal = true;
      return;
    }
    if (!this._hasDecimal) {
      this.display += '.';
      this._hasDecimal = true;
    }
  }

  inputOperator(op) {
    const current = parseFloat(this.display);

    if (this._prev !== null && !this._waitingOperand) {
      const result = this._compute(this._prev, current, this._op);
      this.display = this._formatResult(result);
      this._prev = result;
    } else {
      this._prev = current;
    }

    this._op = op;
    this._waitingOperand = true;
    this._hasDecimal = false;
  }

  equals() {
    if (this._prev === null || this._op === null) return;

    const current = parseFloat(this.display);
    const expression = `${this._formatResult(this._prev)} ${this._op} ${this.display}`;
    const result = this._compute(this._prev, current, this._op);

    if (result !== null) {
      this._addHistory(expression, this._formatResult(result));
    }

    this.display = this._formatResult(result);
    this._prev = null;
    this._op = null;
    this._waitingOperand = true;
    this._hasDecimal = false;
  }

  percentage() {
    const current = parseFloat(this.display);
    this.display = this._formatResult(current / 100);
  }

  toggleSign() {
    if (this.display === '0' || this.display === 'Error') return;
    if (this.display.startsWith('-')) {
      this.display = this.display.slice(1);
    } else {
      this.display = '-' + this.display;
    }
  }

  clear() {
    this.display = '0';
    this._prev = null;
    this._op = null;
    this._waitingOperand = false;
    this._hasDecimal = false;
  }

  memoryClear() {
    this.memory = 0;
    this.hasMemory = false;
  }

  memoryRecall() {
    if (this.hasMemory) {
      this.display = this._formatResult(this.memory);
      this._waitingOperand = true;
    }
  }

  memoryAdd() {
    this.memory += parseFloat(this.display);
    this.hasMemory = true;
    this._waitingOperand = true;
  }

  memorySubtract() {
    this.memory -= parseFloat(this.display);
    this.hasMemory = true;
    this._waitingOperand = true;
  }

  _compute(a, b, op) {
    switch (op) {
      case '+': return a + b;
      case '−': return a - b;
      case '×': return a * b;
      case '÷': return b === 0 ? null : a / b;
      default: return null;
    }
  }

  _formatResult(n) {
    if (n === null) return 'Error';
    const s = String(n);
    if (s.length > 12) {
      return parseFloat(n.toPrecision(10)).toString();
    }
    return s;
  }

  _addHistory(expression, result) {
    this.history.unshift({ expression, result });
    if (this.history.length > 20) {
      this.history.pop();
    }
  }

  clearHistory() {
    this.history = [];
  }
}


return { Calculator };
})();

// === config.js ===
_config = (function() {
function readConfig() {
  const scriptEl = typeof _calcWidgetScript !== 'undefined' ? _calcWidgetScript : document.currentScript;
  const globalConfig = window.CalcWidgetConfig || {};

  const dataTarget = scriptEl ? scriptEl.getAttribute('data-target') : null;
  const dataPrimaryColor = scriptEl ? scriptEl.getAttribute('data-primary-color') : null;
  const dataMode = scriptEl ? scriptEl.getAttribute('data-mode') : null;

  return {
    target: globalConfig.target || dataTarget || null,
    primaryColor: globalConfig.primaryColor || dataPrimaryColor || null,
    mode: globalConfig.mode || dataMode || (dataTarget ? 'inline' : 'floating')
  };
}


return { readConfig };
})();

// === color-detector.js ===
_color_detector = (function() {
const DEFAULT_PRIMARY = '#0ea5e9';

function detectColors(manualPrimary) {
  if (manualPrimary) {
    return { primary: manualPrimary };
  }

  const rootStyles = getComputedStyle(document.documentElement);
  const cssVar = rootStyles.getPropertyValue('--primary-color').trim()
    || rootStyles.getPropertyValue('--accent-color').trim();

  if (cssVar) {
    return { primary: cssVar };
  }

  return { primary: DEFAULT_PRIMARY };
}

function derivePalette(primary) {
  return {
    primary,
    primaryDark: darken(primary, 15),
    primaryLight: lighten(primary, 40),
    primaryBg: lighten(primary, 48),
    text: '#0c4a6e',
    textMuted: '#475569',
    bg: '#f0f9ff',
    border: '#e0f2fe',
    white: '#ffffff',
    digitBg: '#ffffff',
    digitBorder: '#e2e8f0',
    utilBg: '#f1f5f9',
    memoryBg: '#e0f2fe',
    memoryText: '#0369a1'
  };
}

function lighten(hex, percent) {
  const rgb = hexToRgb(hex);
  const r = Math.min(255, rgb.r + Math.round((255 - rgb.r) * percent / 100));
  const g = Math.min(255, rgb.g + Math.round((255 - rgb.g) * percent / 100));
  const b = Math.min(255, rgb.b + Math.round((255 - rgb.b) * percent / 100));
  return rgbToHex(r, g, b);
}

function darken(hex, percent) {
  const rgb = hexToRgb(hex);
  const r = Math.max(0, Math.round(rgb.r * (1 - percent / 100)));
  const g = Math.max(0, Math.round(rgb.g * (1 - percent / 100)));
  const b = Math.max(0, Math.round(rgb.b * (1 - percent / 100)));
  return rgbToHex(r, g, b);
}

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return {
    r: parseInt(h.substring(0, 2), 16),
    g: parseInt(h.substring(2, 4), 16),
    b: parseInt(h.substring(4, 6), 16)
  };
}

function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(c => c.toString(16).padStart(2, '0')).join('');
}


return { detectColors, derivePalette, lighten, darken };
})();

// === style-injector.js ===
_style_injector = (function() {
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


return { injectStyles };
})();

// === clipboard.js ===
_clipboard = (function() {
function copyToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.left = '-9999px';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch (e) {
    ok = false;
  }
  document.body.removeChild(ta);
  return ok;
}


return { copyToClipboard };
})();

// === dom-builder.js ===
_dom_builder = (function() {
function el(tag, className, attrs, children) {
  const node = document.createElement(tag);
  if (className) {
    node.className = className;
  }
  if (attrs) {
    if (attrs.text) {
      node.textContent = attrs.text;
    }
    if (attrs.data) {
      Object.entries(attrs.data).forEach(([key, value]) => {
        node.dataset[key] = value;
      });
    }
    Object.entries(attrs).forEach(([key, value]) => {
      if (key === 'text' || key === 'data') return;
      node.setAttribute(key, value);
    });
  }
  if (children) {
    const flat = Array.isArray(children) ? children.flat() : [children];
    flat.forEach(child => {
      if (child instanceof Element) {
        node.appendChild(child);
      } else if (child != null) {
        node.appendChild(document.createTextNode(String(child)));
      }
    });
  }
  return node;
}

function buildDOM() {
  const digitBtns = {};
  const opBtns = {};
  const utilBtns = {};
  const memoryBtns = {};

  // Digits: 7,8,9,4,5,6,1,2,3,0
  const digitLabels = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '0'];
  const digitElements = digitLabels.map(label => {
    const attrs = { text: label };
    if (label === '0') {
      attrs.data = { span: '2' };
    }
    const btn = el('button', 'calc-w-btn calc-w-btn--digit', attrs);
    digitBtns[label] = btn;
    return btn;
  });

  // Decimal point (classified as digit)
  const dotBtn = el('button', 'calc-w-btn calc-w-btn--digit', { text: '.' });
  digitBtns['.'] = dotBtn;

  // Operators: ÷, ×, −, +
  const opLabels = ['÷', '×', '−', '+'];
  const opElements = opLabels.map(label => {
    const btn = el('button', 'calc-w-btn calc-w-btn--op', { text: label });
    opBtns[label] = btn;
    return btn;
  });

  // Utility: C, ±, %
  const utilLabels = ['C', '±', '%'];
  const utilElements = utilLabels.map(label => {
    const btn = el('button', 'calc-w-btn calc-w-btn--util', { text: label });
    utilBtns[label] = btn;
    return btn;
  });

  // Equals
  const equalsBtn = el('button', 'calc-w-btn calc-w-btn--equals', { text: '=' });

  // Memory buttons: MC, MR, M+, M−
  const memoryLabels = ['MC', 'MR', 'M+', 'M−'];
  const memoryElements = memoryLabels.map(label => {
    const btn = el('button', 'calc-w-btn calc-w-btn--memory', { text: label });
    memoryBtns[label] = btn;
    return btn;
  });

  // Key rows for calc-w-keys (4 columns)
  // Row 1: 7, 8, 9, ÷
  // Row 2: 4, 5, 6, ×
  // Row 3: 1, 2, 3, −
  // Row 4: 0 (span 2), ., +
  // Then: C, ±, %, =
  const keys = el('div', 'calc-w-keys', null, [
    digitElements[0], digitElements[1], digitElements[2], opElements[0],  // 7, 8, 9, ÷
    digitElements[3], digitElements[4], digitElements[5], opElements[1],  // 4, 5, 6, ×
    digitElements[6], digitElements[7], digitElements[8], opElements[2],  // 1, 2, 3, −
    digitElements[9], dotBtn,                    opElements[3],            // 0, ., +
    utilElements[0], utilElements[1], utilElements[2], equalsBtn          // C, ±, %, =
  ]);

  // Display
  const memoryIndicator = el('span', 'calc-w-memory-indicator', { text: 'M' });
  const result = el('span', 'calc-w-result', { text: '0' });
  const copyBtn = el('button', 'calc-w-copy', { 'aria-label': 'Копировать результат', text: '📋' });
  const display = el('div', 'calc-w-display', null, [memoryIndicator, result, copyBtn]);

  // Memory row
  const memory = el('div', 'calc-w-memory', null, memoryElements);

  // Header
  const title = el('span', 'calc-w-title', { text: 'Калькулятор' });
  const closeBtn = el('button', 'calc-w-close', { 'aria-label': 'Закрыть', text: '×' });
  const header = el('div', 'calc-w-header', null, [title, closeBtn]);

  // History (before panel, since panel references it)
  const historyList = el('div', 'calc-w-history-list calc-w-history-list--hidden');
  const historyToggle = el('button', 'calc-w-history-toggle', { text: 'История ▾' });
  const historyContainer = el('div', 'calc-w-history', null, [historyToggle, historyList]);

  // Panel
  const panel = el('div', 'calc-w-panel calc-w-panel--hidden', null, [header, display, memory, keys, historyContainer]);

  // Trigger
  const trigger = el('button', 'calc-w-trigger calc-w-trigger--hidden', { 'aria-label': 'Открыть калькулятор', text: '⚙' });

  // Root
  const root = el('div', 'calc-w-root', null, [trigger, panel]);

  return {
    root,
    trigger,
    panel,
    header,
    title,
    closeBtn,
    display,
    memoryIndicator,
    result,
    copyBtn,
    memoryBtns,
    digitBtns,
    opBtns,
    utilBtns,
    equalsBtn,
    historyContainer,
    historyToggle,
    historyList
  };
}


return { buildDOM };
})();

// === floating-mode.js ===
_floating_mode = (function() {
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


return { setupFloatingMode, setupInlineMode };
})();

// === keyboard-handler.js ===
_keyboard_handler = (function() {
function setupKeyboardHandler(refs, calc, updateDisplay) {
  document.addEventListener('keydown', (e) => {
    if (!refs.root.contains(document.activeElement) && document.activeElement !== document.body) return;

    const key = e.key;

    if (/^[0-9]$/.test(key)) {
      e.preventDefault();
      calc.inputDigit(key);
      updateDisplay();
    } else if (key === '.') {
      e.preventDefault();
      calc.inputDecimal();
      updateDisplay();
    } else if (key === '+') {
      e.preventDefault();
      calc.inputOperator('+');
      updateDisplay();
    } else if (key === '-') {
      e.preventDefault();
      calc.inputOperator('−');
      updateDisplay();
    } else if (key === '*') {
      e.preventDefault();
      calc.inputOperator('×');
      updateDisplay();
    } else if (key === '/') {
      e.preventDefault();
      calc.inputOperator('÷');
      updateDisplay();
    } else if (key === 'Enter' || key === '=') {
      e.preventDefault();
      calc.equals();
      updateDisplay();
    } else if (key === 'Escape') {
      e.preventDefault();
      calc.clear();
      updateDisplay();
    }
  });
}


return { setupKeyboardHandler };
})();

// === init.js ===
_init = (function() {
const { Calculator } = _calculator;
const { readConfig } = _config;
const { detectColors, derivePalette } = _color_detector;
const { injectStyles } = _style_injector;
const { buildDOM } = _dom_builder;
const { setupFloatingMode, setupInlineMode } = _floating_mode;
const { setupKeyboardHandler } = _keyboard_handler;
const { copyToClipboard } = _clipboard;

function el(tag, className, attrs, children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (attrs) {
    Object.entries(attrs).forEach(([k, v]) => {
      if (k === 'text') node.textContent = v;
      else node.setAttribute(k, v);
    });
  }
  if (children) {
    (Array.isArray(children) ? children : [children]).forEach(c => {
      if (typeof c === 'string') node.appendChild(document.createTextNode(c));
      else if (c) node.appendChild(c);
    });
  }
  return node;
}

function init() {
  try {
    const config = readConfig();
    const calc = new Calculator();
    const colors = detectColors(config.primaryColor);
    const palette = derivePalette(colors.primary);

    injectStyles(palette);
    const refs = buildDOM();

  // Set mode
  if (config.mode === 'inline' && config.target) {
    refs.root.dataset.mode = 'inline';
    const container = document.querySelector(config.target);
    if (container) {
      container.appendChild(refs.root);
    }
    setupInlineMode(refs);
  } else {
    refs.root.dataset.mode = 'floating';
    document.body.appendChild(refs.root);
    setupFloatingMode(refs);
  }

  // Display update
  function updateDisplay() {
    refs.result.textContent = calc.display;

    if (calc.hasMemory) {
      refs.memoryIndicator.classList.add('calc-w-memory-indicator--active');
    } else {
      refs.memoryIndicator.classList.remove('calc-w-memory-indicator--active');
    }

    renderHistory();
  }

  // History rendering
  function renderHistory() {
    refs.historyList.innerHTML = '';
    if (calc.history.length === 0) {
      refs.historyList.classList.add('calc-w-history-list--hidden');
      return;
    }

    refs.historyList.classList.remove('calc-w-history-list--hidden');

    calc.history.forEach(entry => {
      const item = el('div', 'calc-w-history-item', null, [
        el('span', null, { text: entry.expression }),
        el('span', 'calc-w-history-item-result', { text: entry.result })
      ]);
      item.addEventListener('click', () => {
        calc.display = entry.result;
        calc._waitingOperand = true;
        updateDisplay();
      });
      refs.historyList.appendChild(item);
    });

    const clearBtn = el('button', 'calc-w-history-clear', { text: 'Очистить историю' });
    clearBtn.addEventListener('click', () => {
      calc.clearHistory();
      updateDisplay();
    });
    refs.historyList.appendChild(clearBtn);
  }

  // Wire up digit buttons (including decimal point)
  Object.entries(refs.digitBtns).forEach(([label, btn]) => {
    btn.addEventListener('click', () => {
      if (label === '.') {
        calc.inputDecimal();
      } else {
        calc.inputDigit(label);
      }
      updateDisplay();
    });
  });

  // Wire up operator buttons
  Object.entries(refs.opBtns).forEach(([label, btn]) => {
    btn.addEventListener('click', () => {
      calc.inputOperator(label);
      updateDisplay();
    });
  });

  // Wire up utility buttons
  refs.utilBtns['C'].addEventListener('click', () => { calc.clear(); updateDisplay(); });
  refs.utilBtns['±'].addEventListener('click', () => { calc.toggleSign(); updateDisplay(); });
  refs.utilBtns['%'].addEventListener('click', () => { calc.percentage(); updateDisplay(); });

  // Equals
  refs.equalsBtn.addEventListener('click', () => { calc.equals(); updateDisplay(); });

  // Memory buttons (M− uses Unicode minus U+2212)
  refs.memoryBtns['MC'].addEventListener('click', () => { calc.memoryClear(); updateDisplay(); });
  refs.memoryBtns['MR'].addEventListener('click', () => { calc.memoryRecall(); updateDisplay(); });
  refs.memoryBtns['M+'].addEventListener('click', () => { calc.memoryAdd(); updateDisplay(); });
  refs.memoryBtns['M−'].addEventListener('click', () => { calc.memorySubtract(); updateDisplay(); });

  // Copy button
  refs.copyBtn.addEventListener('click', () => {
    if (calc.display === 'Error') return;
    copyToClipboard(calc.display);
    refs.copyBtn.textContent = '✓';
    refs.copyBtn.classList.add('calc-w-copy--copied');
    setTimeout(() => {
      refs.copyBtn.textContent = '\u{1F4CB}';
      refs.copyBtn.classList.remove('calc-w-copy--copied');
    }, 1500);
  });

  // History toggle
  refs.historyToggle.addEventListener('click', () => {
    refs.historyList.classList.toggle('calc-w-history-list--hidden');
  });

  // Keyboard
  setupKeyboardHandler(refs, calc, updateDisplay);

  updateDisplay();
  } catch (e) {
    console.error('[calc-widget] Init failed:', e);
  }
}


return { init };
})();

var _calcWidgetScript = document.currentScript;

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", _init.init);
} else {
  _init.init();
}
})();