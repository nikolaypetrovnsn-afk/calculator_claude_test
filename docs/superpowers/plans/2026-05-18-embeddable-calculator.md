# Встраиваемый калькулятор — план реализации

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Создать встраиваемый через script-тег калькулятор с floating/inline режимами, автоопределением цветов сайта, историей вычислений и копированием результата.

**Architecture:** Inline-виджет с изоляцией через CSS-префиксы `calc-w-` и `:where()`. Исходники в `src/` — по файлу на модуль. Сборка через `build.js` в один `calc-widget.js`. Без зависимостей.

**Tech Stack:** Чистый JavaScript (ES2020+), без фреймворков и сборщиков. Тесты логики через Node.js `assert`.

---

## Файловая структура

| Файл | Назначение |
|------|-----------|
| `src/calculator.js` | Логика вычислений, память, история |
| `src/config.js` | Чтение data-атрибутов и глобального объекта |
| `src/color-detector.js` | Автоопределение цветов сайта |
| `src/style-injector.js` | Генерация и вставка CSS с CSS-переменными |
| `src/dom-builder.js` | Создание DOM-дерева калькулятора |
| `src/floating-mode.js` | Кнопка-триггер, панель, анимации, сворачивание |
| `src/keyboard-handler.js` | Ввод с клавиатуры |
| `src/clipboard.js` | Копирование результата с fallback |
| `src/init.js` | Точка входа, оркестрация модулей |
| `build.js` | Сборка src/ → calc-widget.js |
| `test/calculator.test.js` | Тесты логики калькулятора |
| `index.html` | Демо-страница |

---

### Task 1: Инициализация проекта

**Files:**
- Create: `.gitignore`
- Modify: `docs/superpowers/plans/2026-05-18-embeddable-calculator.md`

- [ ] **Step 1: Инициализировать git-репозиторий**

```bash
cd /Users/nikolay.petrov/Documents/Калькулятор
git init
```

- [ ] **Step 2: Обновить .gitignore**

```gitignore
.superpowers/
node_modules/
```

- [ ] **Step 3: Создать директории src и test**

```bash
mkdir -p src test
```

- [ ] **Step 4: Закоммитить**

```bash
git add -A
git commit -m "chore: init project structure"
```

---

### Task 2: Calculator — логика вычислений

**Files:**
- Create: `src/calculator.js`
- Create: `test/calculator.test.js`

- [ ] **Step 1: Написать тест — базовые операции**

Создать `test/calculator.test.js`:

```js
'use strict';

const assert = require('assert');
const { Calculator } = require('../src/calculator');

let calc;

function reset() {
  calc = new Calculator();
}

// === Базовые операции ===

describe('Calculator', () => {
  beforeEach(reset);

  describe('digit input', () => {
    it('starts at 0', () => {
      assert.strictEqual(calc.display, '0');
    });

    it('inputs single digit', () => {
      calc.inputDigit('5');
      assert.strictEqual(calc.display, '5');
    });

    it('inputs multiple digits', () => {
      calc.inputDigit('1');
      calc.inputDigit('2');
      calc.inputDigit('3');
      assert.strictEqual(calc.display, '123');
    });

    it('replaces leading 0', () => {
      calc.inputDigit('0');
      calc.inputDigit('7');
      assert.strictEqual(calc.display, '7');
    });
  });

  describe('decimal point', () => {
    it('adds decimal point', () => {
      calc.inputDigit('5');
      calc.inputDecimal();
      assert.strictEqual(calc.display, '5.');
    });

    it('ignores second decimal point', () => {
      calc.inputDigit('5');
      calc.inputDecimal();
      calc.inputDecimal();
      assert.strictEqual(calc.display, '5.');
    });

    it('starts with 0. when decimal is first', () => {
      calc.inputDecimal();
      assert.strictEqual(calc.display, '0.');
    });
  });

  describe('addition', () => {
    it('5 + 3 = 8', () => {
      calc.inputDigit('5');
      calc.inputOperator('+');
      calc.inputDigit('3');
      calc.equals();
      assert.strictEqual(calc.display, '8');
    });
  });

  describe('subtraction', () => {
    it('9 - 4 = 5', () => {
      calc.inputDigit('9');
      calc.inputOperator('−');
      calc.inputDigit('4');
      calc.equals();
      assert.strictEqual(calc.display, '5');
    });
  });

  describe('multiplication', () => {
    it('6 × 7 = 42', () => {
      calc.inputDigit('6');
      calc.inputOperator('×');
      calc.inputDigit('7');
      calc.equals();
      assert.strictEqual(calc.display, '42');
    });
  });

  describe('division', () => {
    it('8 ÷ 2 = 4', () => {
      calc.inputDigit('8');
      calc.inputOperator('÷');
      calc.inputDigit('2');
      calc.equals();
      assert.strictEqual(calc.display, '4');
    });

    it('division by zero shows Error', () => {
      calc.inputDigit('5');
      calc.inputOperator('÷');
      calc.inputDigit('0');
      calc.equals();
      assert.strictEqual(calc.display, 'Error');
    });
  });

  describe('chained operations', () => {
    it('5 + 3 + 2 = 10', () => {
      calc.inputDigit('5');
      calc.inputOperator('+');
      calc.inputDigit('3');
      calc.inputOperator('+');
      calc.inputDigit('2');
      calc.equals();
      assert.strictEqual(calc.display, '10');
    });
  });

  describe('percentage', () => {
    it('50% = 0.5', () => {
      calc.inputDigit('5');
      calc.inputDigit('0');
      calc.percentage();
      assert.strictEqual(calc.display, '0.5');
    });
  });

  describe('sign change', () => {
    it('toggles sign positive to negative', () => {
      calc.inputDigit('5');
      calc.toggleSign();
      assert.strictEqual(calc.display, '-5');
    });

    it('toggles sign negative to positive', () => {
      calc.inputDigit('5');
      calc.toggleSign();
      calc.toggleSign();
      assert.strictEqual(calc.display, '5');
    });

    it('does nothing on 0', () => {
      calc.toggleSign();
      assert.strictEqual(calc.display, '0');
    });
  });

  describe('clear', () => {
    it('resets everything', () => {
      calc.inputDigit('5');
      calc.inputOperator('+');
      calc.inputDigit('3');
      calc.clear();
      assert.strictEqual(calc.display, '0');
    });
  });
});
```

- [ ] **Step 2: Запустить тест, убедиться что падает**

```bash
cd /Users/nikolay.petrov/Documents/Калькулятор
node test/calculator.test.js
```

Expected: ошибка `Cannot find module '../src/calculator'`

- [ ] **Step 3: Написать реализацию Calculator**

Создать `src/calculator.js`:

```js
'use strict';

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

module.exports = { Calculator };
```

- [ ] **Step 4: Запустить тесты, убедиться что проходят**

```bash
node test/calculator.test.js
```

Expected: все тесты PASS

- [ ] **Step 5: Написать тесты — память и история**

Добавить в `test/calculator.test.js` в конец, внутри `describe('Calculator', ...)`:

```js
  describe('memory', () => {
    it('M+ stores value', () => {
      calc.inputDigit('5');
      calc.memoryAdd();
      assert.strictEqual(calc.memory, 5);
      assert.strictEqual(calc.hasMemory, true);
    });

    it('M− subtracts from memory', () => {
      calc.inputDigit('5');
      calc.memoryAdd();
      calc.clear();
      calc.inputDigit('3');
      calc.memorySubtract();
      assert.strictEqual(calc.memory, 2);
    });

    it('MR recalls memory', () => {
      calc.inputDigit('5');
      calc.memoryAdd();
      calc.clear();
      calc.memoryRecall();
      assert.strictEqual(calc.display, '5');
    });

    it('MC clears memory', () => {
      calc.inputDigit('5');
      calc.memoryAdd();
      calc.memoryClear();
      assert.strictEqual(calc.hasMemory, false);
      assert.strictEqual(calc.memory, 0);
    });
  });

  describe('history', () => {
    it('records operation after equals', () => {
      calc.inputDigit('5');
      calc.inputOperator('+');
      calc.inputDigit('3');
      calc.equals();
      assert.strictEqual(calc.history.length, 1);
      assert.strictEqual(calc.history[0].expression, '5 + 3');
      assert.strictEqual(calc.history[0].result, '8');
    });

    it('limits to 20 entries', () => {
      for (let i = 0; i < 22; i++) {
        calc.inputDigit('1');
        calc.inputOperator('+');
        calc.inputDigit('1');
        calc.equals();
      }
      assert.strictEqual(calc.history.length, 20);
    });

    it('clearHistory empties history', () => {
      calc.inputDigit('5');
      calc.inputOperator('+');
      calc.inputDigit('3');
      calc.equals();
      calc.clearHistory();
      assert.strictEqual(calc.history.length, 0);
    });
  });
```

- [ ] **Step 6: Запустить все тесты**

```bash
node test/calculator.test.js
```

Expected: все тесты PASS

- [ ] **Step 7: Закоммитить**

```bash
git add src/calculator.js test/calculator.test.js
git commit -m "feat: add calculator logic with tests"
```

---

### Task 3: Config — чтение конфигурации

**Files:**
- Create: `src/config.js`

- [ ] **Step 1: Написать реализацию Config**

Создать `src/config.js`:

```js
'use strict';

function readConfig() {
  const scriptEl = document.currentScript;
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

module.exports = { readConfig };
```

- [ ] **Step 2: Закоммитить**

```bash
git add src/config.js
git commit -m "feat: add config module"
```

---

### Task 4: ColorDetector — автоопределение цветов

**Files:**
- Create: `src/color-detector.js`

- [ ] **Step 1: Написать реализацию ColorDetector**

Создать `src/color-detector.js`:

```js
'use strict';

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

module.exports = { detectColors, derivePalette, lighten, darken };
```

- [ ] **Step 2: Закоммитить**

```bash
git add src/color-detector.js
git commit -m "feat: add color detector with palette derivation"
```

---

### Task 5: StyleInjector — генерация и вставка CSS

**Files:**
- Create: `src/style-injector.js`

- [ ] **Step 1: Написать реализацию StyleInjector**

Создать `src/style-injector.js`:

```js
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
```

- [ ] **Step 2: Закоммитить**

```bash
git add src/style-injector.js
git commit -m "feat: add style injector with CSS generation"
```

---

### Task 6: Clipboard — копирование результата

**Files:**
- Create: `src/clipboard.js`

- [ ] **Step 1: Написать реализацию Clipboard**

Создать `src/clipboard.js`:

```js
'use strict';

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

module.exports = { copyToClipboard };
```

- [ ] **Step 2: Закоммитить**

```bash
git add src/clipboard.js
git commit -m "feat: add clipboard module with fallback"
```

---

### Task 7: DOMBuilder — создание DOM-дерева

**Files:**
- Create: `src/dom-builder.js`

- [ ] **Step 1: Написать реализацию DOMBuilder**

Создать `src/dom-builder.js`:

```js
'use strict';

function el(tag, className, attrs, children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (attrs) {
    Object.entries(attrs).forEach(([k, v]) => {
      if (k === 'text') { node.textContent = v; }
      else if (k === 'data') { Object.entries(v).forEach(([dk, dv]) => node.dataset[dk] = dv); }
      else { node.setAttribute(k, v); }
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

function buildDOM(calc) {
  const refs = {};

  refs.memoryIndicator = el('span', 'calc-w-memory-indicator', { text: 'M' });

  refs.result = el('span', 'calc-w-result', { text: '0' });

  refs.copyBtn = el('button', 'calc-w-copy', { 'aria-label': 'Копировать результат', text: '\u{1F4CB}' });

  refs.display = el('div', 'calc-w-display', null, [
    refs.memoryIndicator,
    refs.result,
    refs.copyBtn
  ]);

  refs.memoryBtns = {};
  const memKeys = ['MC', 'MR', 'M+', 'M−'];
  const memRow = el('div', 'calc-w-memory', null,
    memKeys.map(label => {
      const btn = el('button', 'calc-w-btn calc-w-btn--memory', { text: label });
      refs.memoryBtns[label] = btn;
      return btn;
    })
  );

  refs.digitBtns = {};
  refs.opBtns = {};
  const keyRows = [
    ['7','8','9','÷'],
    ['4','5','6','×'],
    ['1','2','3','−'],
    ['0','.','+'],
  ];
  const utilRow = ['C', '±', '%'];

  const keysEl = el('div', 'calc-w-keys');

  keyRows.forEach(row => {
    row.forEach(label => {
      let cls = 'calc-w-btn';
      let refObj;
      if (/\d/.test(label) || label === '.') {
        cls += ' calc-w-btn--digit';
        refObj = refs.digitBtns;
      } else {
        cls += ' calc-w-btn--op';
        refObj = refs.opBtns;
      }
      const attrs = { text: label };
      if (label === '0') attrs.data = { span: '2' };
      const btn = el('button', cls, attrs);
      refObj[label] = btn;
      keysEl.appendChild(btn);
    });
  });

  refs.utilBtns = {};
  utilRow.forEach(label => {
    const btn = el('button', 'calc-w-btn calc-w-btn--util', { text: label });
    refs.utilBtns[label] = btn;
    keysEl.appendChild(btn);
  });

  refs.equalsBtn = el('button', 'calc-w-btn calc-w-btn--equals', { text: '=' });
  keysEl.appendChild(refs.equalsBtn);

  refs.historyList = el('div', 'calc-w-history-list calc-w-history-list--hidden');
  refs.historyToggle = el('button', 'calc-w-history-toggle', { text: 'История ▾' });
  refs.historyContainer = el('div', 'calc-w-history', null, [
    refs.historyToggle,
    refs.historyList
  ]);

  refs.closeBtn = el('button', 'calc-w-close', { 'aria-label': 'Закрыть', text: '×' });
  refs.title = el('span', 'calc-w-title', { text: 'Калькулятор' });
  refs.header = el('div', 'calc-w-header', null, [refs.title, refs.closeBtn]);

  refs.panel = el('div', 'calc-w-panel calc-w-panel--hidden', null, [
    refs.header,
    refs.display,
    memRow,
    keysEl,
    refs.historyContainer
  ]);

  refs.trigger = el('button', 'calc-w-trigger calc-w-trigger--hidden', { 'aria-label': 'Открыть калькулятор', text: '⚙' });

  refs.root = el('div', 'calc-w-root', null, [refs.trigger, refs.panel]);

  return refs;
}

module.exports = { buildDOM };
```

- [ ] **Step 2: Закоммитить**

```bash
git add src/dom-builder.js
git commit -m "feat: add DOM builder module"
```

---

### Task 8: FloatingMode — кнопка-триггер, панель, сворачивание

**Files:**
- Create: `src/floating-mode.js`

- [ ] **Step 1: Написать реализацию FloatingMode**

Создать `src/floating-mode.js`:

```js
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
```

- [ ] **Step 2: Закоммитить**

```bash
git add src/floating-mode.js
git commit -m "feat: add floating mode with toggle and inline mode"
```

---

### Task 9: KeyboardHandler — ввод с клавиатуры

**Files:**
- Create: `src/keyboard-handler.js`

- [ ] **Step 1: Написать реализацию KeyboardHandler**

Создать `src/keyboard-handler.js`:

```js
'use strict';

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

module.exports = { setupKeyboardHandler };
```

- [ ] **Step 2: Закоммитить**

```bash
git add src/keyboard-handler.js
git commit -m "feat: add keyboard handler"
```

---

### Task 10: Init — точка входа и связка модулей

**Files:**
- Create: `src/init.js`

- [ ] **Step 1: Написать реализацию Init**

Создать `src/init.js`:

```js
'use strict';

const { Calculator } = require('./calculator');
const { readConfig } = require('./config');
const { detectColors, derivePalette } = require('./color-detector');
const { injectStyles } = require('./style-injector');
const { buildDOM } = require('./dom-builder');
const { setupFloatingMode, setupInlineMode } = require('./floating-mode');
const { setupKeyboardHandler } = require('./keyboard-handler');
const { copyToClipboard } = require('./clipboard');

function init() {
  const config = readConfig();
  const calc = new Calculator();
  const colors = detectColors(config.primaryColor);
  const palette = derivePalette(colors.primary);

  injectStyles(palette);
  const refs = buildDOM(calc);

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

  // Wire up digit buttons
  Object.entries(refs.digitBtns).forEach(([label, btn]) => {
    btn.addEventListener('click', () => {
      calc.inputDigit(label);
      updateDisplay();
    });
  });

  // Wire up operator buttons
  Object.entries(refs.opBtns).forEach(([label, btn]) => {
    btn.addEventListener('click', () => {
      if (label === '.') {
        calc.inputDecimal();
      } else {
        calc.inputOperator(label);
      }
      updateDisplay();
    });
  });

  // Wire up utility buttons
  refs.utilBtns['C'].addEventListener('click', () => { calc.clear(); updateDisplay(); });
  refs.utilBtns['±'].addEventListener('click', () => { calc.toggleSign(); updateDisplay(); });
  refs.utilBtns['%'].addEventListener('click', () => { calc.percentage(); updateDisplay(); });

  // Equals
  refs.equalsBtn.addEventListener('click', () => { calc.equals(); updateDisplay(); });

  // Memory buttons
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
}

module.exports = { init };
```

- [ ] **Step 2: Закоммитить**

```bash
git add src/init.js
git commit -m "feat: add init module with full wiring"
```

---

### Task 11: Build-скрипт — сборка в один файл

**Files:**
- Create: `build.js`

- [ ] **Step 1: Написать build.js**

Создать `build.js`:

```js
'use strict';

const fs = require('fs');
const path = require('path');

const SRC_DIR = path.join(__dirname, 'src');
const OUT_FILE = path.join(__dirname, 'calc-widget.js');

const MODULE_ORDER = [
  'calculator.js',
  'config.js',
  'color-detector.js',
  'style-injector.js',
  'clipboard.js',
  'dom-builder.js',
  'floating-mode.js',
  'keyboard-handler.js',
  'init.js'
];

function build() {
  const parts = [];

  parts.push('(function() {');
  parts.push("'use strict';");

  const exportsMap = {};

  MODULE_ORDER.forEach(filename => {
    const filepath = path.join(SRC_DIR, filename);
    let source = fs.readFileSync(filepath, 'utf8');

    // Remove 'use strict' from individual modules
    source = source.replace(/^'use strict';\s*\n?/, '');

    // Replace module.exports with internal registration
    const modName = filename.replace('.js', '');
    source = source.replace(
      /module\.exports\s*=\s*\{([^}]+)\}/,
      (match, exports) => {
        const names = exports.split(',').map(s => s.trim()).filter(Boolean);
        exportsMap[modName] = names;
        return `/* exports: ${names.join(', ')} */`;
      }
    );

    // Replace require calls with direct references
    source = source.replace(
      /require\('\.\/([^']+)'\)/g,
      (match, modPath) => modPath.replace('./', '')
    );

    parts.push(`// === ${filename} ===`);
    parts.push(source);
  });

  // Build init call
  parts.push('init();');
  parts.push('})();');

  const output = parts.join('\n');
  fs.writeFileSync(OUT_FILE, output, 'utf8');
  console.log(`Built: ${OUT_FILE} (${(output.length / 1024).toFixed(1)} KB)`);
}

build();
```

- [ ] **Step 2: Запустить сборку и проверить**

```bash
node build.js
```

Expected: `Built: calc-widget.js (XX.X KB)`

- [ ] **Step 3: Закоммитить**

```bash
git add build.js
git commit -m "feat: add build script"
```

---

### Task 12: Демо-страница и ручное тестирование

**Files:**
- Create: `index.html`

- [ ] **Step 1: Создать демо-страницу**

Создать `index.html`:

```html
<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Калькулятор — демо</title>
  <style>
    body { font-family: sans-serif; max-width: 800px; margin: 40px auto; padding: 0 20px; }
    h1 { color: #0c4a6e; }
    .demo-section { margin: 40px 0; padding: 24px; background: #f8fafc; border-radius: 12px; }
    .demo-section h2 { margin-top: 0; color: #0369a1; }
    #inline-calc { margin-top: 16px; }
  </style>
</head>
<body>
  <h1>Калькулятор — демо</h1>

  <div class="demo-section">
    <h2>Floating-режим</h2>
    <p>Кнопка калькулятора в правом нижнем углу.</p>
  </div>

  <div class="demo-section">
    <h2>Inline-режим</h2>
    <div id="inline-calc"></div>
  </div>

  <div class="demo-section">
    <h2>С кастомным цветом</h2>
    <div id="custom-calc"></div>
  </div>

  <!-- Floating mode (default) -->
  <script src="calc-widget.js"></script>

  <!-- Inline mode -->
  <script>
    window.CalcWidgetConfig = { mode: 'inline', target: '#inline-calc' };
  </script>
  <script src="calc-widget.js" data-target="#inline-calc"></script>

  <!-- Custom color inline -->
  <script>
    window.CalcWidgetConfig = { mode: 'inline', target: '#custom-calc', primaryColor: '#16a34a' };
  </script>
  <script src="calc-widget.js" data-target="#custom-calc" data-primary-color="#16a34a"></script>
</body>
</html>
```

- [ ] **Step 2: Открыть в браузере и проверить**

```bash
open index.html
```

Проверить:
- [ ] Floating-режим: кнопка-триггер в правом нижнем углу, клик открывает панель
- [ ] Inline-режим: калькулятор встроен в блок
- [ ] Кастомный цвет: кнопки операторов зелёные вместо голубых
- [ ] Все кнопки работают: цифры, операторы, =, C, ±, %, память
- [ ] Клавиатура работает: цифры, +, -, *, /, Enter, Escape
- [ ] Копирование результата: клик на иконку 📋
- [ ] История: раскрывается, записи кликабельны, очистка работает
- [ ] Сворачивание: кнопка × закрывает панель, клик на триггер открывает
- [ ] Стили сайта не ломают калькулятор

- [ ] **Step 3: Закоммитить**

```bash
git add index.html
git commit -m "feat: add demo page"
```

---

### Task 13: Исправления по результатам тестирования

**Files:**
- Modify: `src/*.js`, `build.js` по необходимости

- [ ] **Step 1: Протестировать edge-кейсы и исправить баги**

Проверить и исправить:
- Повторное нажатие оператора меняет оператор
- Нажатие = несколько раз не дублирует результат в историю
- Ввод очень длинных чисел
- Копирование "Error" не должно копировать
- История не показывается, когда пуста

- [ ] **Step 2: Пересобрать и проверить**

```bash
node build.js
```

- [ ] **Step 3: Закоммитить исправления**

```bash
git add -A
git commit -m "fix: edge case fixes after manual testing"
```

---

### Task 14: Финальная сборка и очистка

**Files:**
- Modify: `build.js` (минификация)
- Create: `calc-widget.min.js`

- [ ] **Step 1: Добавить минификацию в build.js**

Обновить `build.js` — добавить простую минификацию (удаление комментариев, лишних пробелов и переносов):

```js
function minify(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, '')       // block comments
    .replace(/\/\/.*$/gm, '')                 // line comments
    .replace(/^\s+/gm, '')                    // leading whitespace
    .replace(/\n{2,}/g, '\n')                // multiple newlines
    .trim();
}
```

И в конец функции `build()`:

```js
  const minified = minify(output);
  const minFile = path.join(__dirname, 'calc-widget.min.js');
  fs.writeFileSync(minFile, minified, 'utf8');
  console.log(`Built: ${minFile} (${(minified.length / 1024).toFixed(1)} KB)`);
```

- [ ] **Step 2: Пересобрать**

```bash
node build.js
```

Expected: оба файла созданы, минифицированный меньше

- [ ] **Step 3: Закоммитить**

```bash
git add -A
git commit -m "feat: add minified build output"
```
