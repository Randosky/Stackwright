import assert from "node:assert/strict";
import { test } from "node:test";

import { SOURCE_LIMIT, evaluate } from "../src/pages/Sandbox/evaluate.ts";

test("вычисляет выражения, объявления и условие JavaScript", () => {
  const source =
    'const count = 15; const result = count / 20; console.log(result); console.log(result > 0 ? "да" : "нет");';

  assert.deepEqual(evaluate(source), { lines: ["0.75", "да"] });
});

test("вычисляет только ветвь, до которой дошло выполнение", () => {
  assert.deepEqual(evaluate("console.log(false && missing); console.log(0 ?? 7);"), { lines: ["false", "0"] });
});

test("ограничивает доступные операции и не передаёт их в браузер", () => {
  for (const source of [
    "fetch('/api/session');",
    "console.log(globalThis);",
    "console.log(document.cookie);",
    "console.log((() => 42)());",
    "while (true) {}",
    "import './example.js';",
    "console['log']('пример');",
  ]) {
    const result = evaluate(source);

    assert.equal(result.lines.length, 0);
    assert.ok(result.error, source);
  }
});

test("ограничивает объём ввода, вложенность и вывод", () => {
  const deepNesting = 40;
  const longLine = 1000;
  const largeOutput = 6;

  assert.match(evaluate(" ".repeat(SOURCE_LIMIT + 1)).error, /слишком длинная/);
  assert.match(evaluate("console.log(" + "!".repeat(deepNesting) + "true);").error, /лимит/);
  const source = 'const chunk = "' + "a".repeat(longLine) + '";\n' + "console.log(chunk);".repeat(largeOutput);

  assert.match(evaluate(source).error, /лимит вывода/);
});
