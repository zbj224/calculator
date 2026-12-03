# 计算器

一个零依赖的单文件网页计算器，打开 `index.html` 即可使用。

在线演示：https://zbj224.github.io/calculator/

## 功能

- 四则运算、连续运算、重复按 `=` 复用上一次运算
- 平方根 `√`、平方 `x²`、倒数 `1/x`、`ANS` 取回上次结果
- 百分比、正负号、退格、清空
- 结果自动消除浮点误差（如 `0.1 + 0.2 = 0.3`）
- 大数/小数自动切换科学计数法
- 除以 0 显示 `Error`

## 键盘快捷键

| 按键 | 功能 |
| --- | --- |
| `0`–`9` | 输入数字 |
| `.` | 小数点 |
| `+` `-` `*` `/` | 四则运算 |
| `Enter` / `=` | 等于 |
| `Backspace` | 退格 |
| `Esc` / `Delete` / `C` | 清空 |
| `%` | 百分比 |

## 使用

直接用浏览器打开 `index.html`，或在本目录启动一个静态服务器：

```bash
npx serve .
```

## 测试

CI 会执行无依赖的冒烟测试，本地同样可跑：

```bash
node scripts/test-calculator.mjs
```

## 结构

```
index.html                     应用全部内容（HTML + CSS + JS）
scripts/test-calculator.mjs    冒烟测试（Node 内联脚本 + DOM 桩）
.github/workflows/ci.yml       GitHub Actions：测试（push main / pull_request）
.github/workflows/pages.yml    GitHub Actions：发布到 GitHub Pages（push main）
```
