'use strict';

const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { Calculator } = require('../src/calculator');

let calc;

function reset() {
  calc = new Calculator();
}

// === Basic operations ===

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
    it('6 x 7 = 42', () => {
      calc.inputDigit('6');
      calc.inputOperator('×');
      calc.inputDigit('7');
      calc.equals();
      assert.strictEqual(calc.display, '42');
    });
  });

  describe('division', () => {
    it('8 / 2 = 4', () => {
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

  describe('memory', () => {
    it('M+ stores value', () => {
      calc.inputDigit('5');
      calc.memoryAdd();
      assert.strictEqual(calc.memory, 5);
      assert.strictEqual(calc.hasMemory, true);
    });

    it('M- subtracts from memory', () => {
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
});
