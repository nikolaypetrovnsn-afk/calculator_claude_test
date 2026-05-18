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
