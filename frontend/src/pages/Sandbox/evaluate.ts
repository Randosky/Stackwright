import { parse } from "acorn";
import type { BinaryExpression, Expression, Program, UnaryExpression } from "acorn";

type Value = string | number | boolean | null;
type ExecutionResult = { lines: string[]; error?: string };

export const SOURCE_LIMIT = 4096;
const OUTPUT_LIMIT = 4096;
const STATEMENT_LIMIT = 40;
const EXPRESSION_LIMIT = 256;
const NESTING_LIMIT = 32;

const fail = (message: string): never => {
  throw new Error(message);
};

const number = (value: Value) => (typeof value === "number" ? value : fail("Для этой операции нужны числа."));

const unary = (operator: UnaryExpression["operator"], argument: Value) => {
  switch (operator) {
    case "!":
      return !argument;

    case "-":
      return -number(argument);

    case "+":
      return number(argument);

    default:
      return fail("Этот унарный оператор недоступен.");
  }
};

const arithmetic = (operator: BinaryExpression["operator"], left: Value, right: Value) => {
  if (operator === "===") return left === right;

  if (operator === "!==") return left !== right;

  if (operator === "+" && (typeof left === "string" || typeof right === "string")) {
    const combined = String(left) + String(right);

    return combined.length <= OUTPUT_LIMIT ? combined : fail("Строка слишком длинная.");
  }

  const a = number(left);
  const b = number(right);

  switch (operator) {
    case "+":
      return a + b;

    case "-":
      return a - b;

    case "*":
      return a * b;

    case "/":
      return a / b;

    case "%":
      return a % b;

    case "<":
      return a < b;

    case "<=":
      return a <= b;

    case ">":
      return a > b;

    case ">=":
      return a >= b;

    default:
      return fail("Этот оператор недоступен. Для сравнения используйте === или !==.");
  }
};

const createEvaluation = (bindings: ReadonlyMap<string, Value>) => {
  let remaining = EXPRESSION_LIMIT;

  const valueOf = (expression: Expression, depth = 0): Value => {
    remaining -= 1;

    if (remaining < 0 || depth > NESTING_LIMIT) {
      return fail("Превышен лимит выражений или вложенности.");
    }

    const read = (part: Expression) => valueOf(part, depth + 1);

    switch (expression.type) {
      case "Literal": {
        const { value } = expression;

        if (value === null || typeof value === "boolean" || typeof value === "string" || typeof value === "number") {
          return value;
        }

        return fail("Используйте числа, строки, true, false или null.");
      }

      case "Identifier":
        return bindings.has(expression.name) ? (bindings.get(expression.name) ?? null) : fail("Имя не объявлено.");

      case "ConditionalExpression":
        return read(expression.test) ? read(expression.consequent) : read(expression.alternate);

      case "LogicalExpression": {
        const left = read(expression.left);

        if (expression.operator === "&&") return left && read(expression.right);

        if (expression.operator === "||") return left || read(expression.right);

        return left ?? read(expression.right);
      }

      case "UnaryExpression":
        return unary(expression.operator, read(expression.argument));

      case "BinaryExpression":
        if (expression.left.type !== "PrivateIdentifier") {
          return arithmetic(expression.operator, read(expression.left), read(expression.right));
        }

        return fail("Обращение к свойствам недоступно.");

      default:
        return fail("Здесь доступны простые выражения, const и console.log(выражение).");
    }
  };

  return valueOf;
};

const outputValue = (call: Expression, bindings: ReadonlyMap<string, Value>) => {
  if (call.type !== "CallExpression" || call.callee.type !== "MemberExpression") {
    return fail("Для вывода используйте console.log с одним выражением.");
  }

  const { callee } = call;
  const plainCall = !call.optional && !callee.optional && !callee.computed;
  const consoleName = callee.object.type === "Identifier" && callee.object.name === "console";
  const logName = callee.property.type === "Identifier" && callee.property.name === "log";

  if (!plainCall || !consoleName || !logName || bindings.has("console") || call.arguments.length !== 1) {
    return fail("Для вывода используйте console.log с одним выражением.");
  }

  const value = call.arguments[0];

  if (!value || value.type === "SpreadElement") {
    return fail("Ожидается одно выражение для вывода.");
  }

  return value;
};

const runStatement = (
  statement: Program["body"][number],
  bindings: Map<string, Value>,
  read: (part: Expression) => Value
) => {
  if (statement.type === "ExpressionStatement") {
    return String(read(outputValue(statement.expression, bindings)));
  }

  if (statement.type !== "VariableDeclaration" || statement.kind !== "const") {
    return fail("Эта инструкция недоступна в учебном режиме.");
  }

  for (const { id, init } of statement.declarations) {
    if (id.type !== "Identifier" || !init) {
      return fail("Объявляйте переменные в формате const имя = выражение.");
    }

    bindings.set(id.name, read(init));
  }

  return undefined;
};

/**
 * Вычисляет ограниченное подмножество JavaScript через дерево синтаксиса.
 *
 * @param {string} source Исходный учебный код.
 * @returns {ExecutionResult} Строки консоли либо понятная ошибка.
 */
export const evaluate = (source: string): ExecutionResult => {
  const lines: string[] = [];

  if (source.length > SOURCE_LIMIT) {
    return { lines, error: "Программа слишком длинная." };
  }

  try {
    const program = parse(source, { ecmaVersion: "latest", sourceType: "module" });

    if (program.body.length > STATEMENT_LIMIT) {
      return { lines, error: "Слишком много инструкций." };
    }

    const bindings = new Map<string, Value>();
    const read = createEvaluation(bindings);
    let outputSize = 0;

    for (const statement of program.body) {
      const line = runStatement(statement, bindings, read);

      if (line === undefined) continue;

      outputSize += line.length + 1;

      if (outputSize > OUTPUT_LIMIT) return fail("Превышен лимит вывода.");

      lines.push(line);
    }

    return { lines };
  } catch (error: unknown) {
    if (error instanceof SyntaxError) return { lines, error: "Проверьте синтаксис программы." };

    if (error instanceof RangeError) return { lines, error: "Слишком глубокая вложенность." };

    return { lines, error: error instanceof Error ? error.message : "Не удалось выполнить программу." };
  }
};
