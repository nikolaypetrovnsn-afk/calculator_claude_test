'use strict';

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

module.exports = { buildDOM };
