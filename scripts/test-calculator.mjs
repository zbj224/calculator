import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const match = html.match(/<script>([\s\S]*?)<\/script>/);
if (!match) throw new Error('index.html: inline <script> not found');

// 用最小 DOM 桩在 Node 里执行页面内联脚本，直接测真实发布代码。
const listeners = {};
function fakeElement(name) {
  return {
    textContent: '',
    classList: { toggle() {} },
    addEventListener(type, fn) {
      listeners[`${name}:${type}`] = fn;
    },
  };
}

const elements = {
  value: fakeElement('value'),
  expression: fakeElement('expression'),
  keys: fakeElement('keys'),
};

const document = {
  getElementById: (id) => elements[id] ?? null,
  addEventListener: (type, fn) => {
    listeners[type] = fn;
  },
};

vm.runInContext(match[1], vm.createContext({ document, console }), {
  filename: 'index.html',
});

const shown = () => elements.value.textContent;
const click = (action, value) =>
  listeners['keys:click']({ target: { closest: () => ({ dataset: { action, value } }) } });
const key = (k) =>
  listeners.keydown({
    key: k,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    preventDefault() {},
  });

const cases = [
  ['四则运算 12 + 30 = 42', () => {
    click('clear');
    for (const ch of '12') key(ch);
    click('operator', '+');
    for (const ch of '30') key(ch);
    click('equals');
  }, '42'],

  ['浮点误差 0.1 + 0.2 = 0.3', () => {
    click('clear');
    for (const ch of '0.1') key(ch);
    click('operator', '+');
    for (const ch of '0.2') key(ch);
    click('equals');
  }, '0.3'],

  ['除以 0 显示 Error', () => {
    click('clear');
    for (const ch of '9') key(ch);
    click('operator', '/');
    key('0');
    click('equals');
  }, 'Error'],

  ['重复 = 复用上一次运算', () => {
    click('clear');
    for (const ch of '5') key(ch);
    click('operator', '+');
    key('3');
    click('equals');
    click('equals');
  }, '11'],

  ['无待定运算时 = 不改变结果', () => {
    click('clear');
    click('digit', '7');
    click('digit', '8');
    click('equals');
  }, '78'],

  ['百分比 50% = 0.5', () => {
    click('clear');
    for (const ch of '50') key(ch);
    click('percent');
  }, '0.5'],

  ['正负号 7 -> -7', () => {
    click('clear');
    key('7');
    click('negate');
  }, '-7'],

  ['退格 123 -> 12', () => {
    click('clear');
    for (const ch of '123') key(ch);
    click('backspace');
  }, '12'],

  ['键盘 8 / 2 Enter = 4', () => {
    click('clear');
    key('8');
    key('/');
    key('2');
    key('Enter');
  }, '4'],

  ['平方根 √9 = 3', () => {
    click('clear');
    key('9');
    click('sqrt');
  }, '3'],

  ['平方 9² = 81', () => {
    click('clear');
    key('9');
    click('square');
  }, '81'],

  ['倒数 1/0 = Error', () => {
    click('clear');
    key('0');
    click('reciprocal');
  }, 'Error'],

  ['负数开方显示 Error', () => {
    click('clear');
    key('9');
    click('negate');
    click('sqrt');
  }, 'Error'],

  ['ANS 取回上次结果', () => {
    click('clear');
    key('5');
    click('operator', '+');
    key('3');
    click('equals');
    click('clear');
    click('ans');
  }, '8'],
];

for (const [name, run, expected] of cases) {
  run();
  assert.equal(shown(), expected, name);
  console.log(`ok - ${name}`);
}
console.log(`\ncalculator smoke test: ${cases.length} cases passed`);
