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
