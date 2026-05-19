'use strict';

const { Calculator } = require('./calculator');
const { readConfig } = require('./config');
const { detectColors, derivePalette } = require('./color-detector');
const { injectStyles } = require('./style-injector');
const { buildDOM } = require('./dom-builder');
const { setupFloatingMode, setupInlineMode } = require('./floating-mode');
const { setupKeyboardHandler } = require('./keyboard-handler');
const { copyToClipboard } = require('./clipboard');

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

module.exports = { init };
