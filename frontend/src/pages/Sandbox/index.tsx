import { useEffect, useRef, useState } from "react";

import styles from "./Sandbox.module.scss";

import { SOURCE_LIMIT } from "./evaluate";
import { startWorker } from "./startWorker";

const timeoutMs = 2000;
const firstExample = {
  id: "http",
  title: "Статус HTTP",
  instruction: "Поменяйте код 200 на 503. Как изменится сообщение?",
  source: 'const status = 200;\nconst ready = status === 200;\nconsole.log(ready ? "Доступно" : "Попробуйте позже");',
};

const examples = [
  firstExample,
  {
    id: "cache",
    title: "Попадания в кеш",
    instruction: "Кеш обслуживает часть запросов. Поменяйте число попаданий и сравните результаты.",
    source: "const requests = 20;\nconst hits = 15;\nconst ratio = hits / requests;\nconsole.log(ratio);",
  },
  {
    id: "checks",
    title: "Перед выпуском",
    instruction: "Проверьте, при каких значениях обе проверки разрешат выпуск.",
    source: "const testsPassed = true;\nconst buildPassed = false;\nconsole.log(testsPassed && buildPassed);",
  },
];

const labels = {
  title: "Песочница JavaScript",
  introduction: "Доступны переменные const, простые выражения и console.log. Меняйте пример и сверяйте результат.",
  choose: "Пример",
  code: "Код",
  output: "Вывод",
  start: "Выполнить",
  reset: "Вернуть пример",
  idle: "Здесь появится результат.",
  running: "Выполняется…",
  empty: "Программа ничего не вывела.",
  timeout: "Истекло время выполнения.",
  workerError: "Не удалось запустить программу.",
};

type Result = { lines: string[]; error?: string };

/** Открывает учебный редактор и запускает программу в отдельном Worker. */
export const SandboxPage = () => {
  const [example, setExample] = useState(firstExample);
  const [source, setSource] = useState(example.source);
  const [result, setResult] = useState<Result>();
  const [busy, setBusy] = useState(false);
  const running = useRef<ReturnType<typeof startWorker> | null>(null);
  const timeout = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(timeout.current);
      running.current?.stop();
    },
    []
  );

  const restore = (next: typeof example) => {
    window.clearTimeout(timeout.current);
    running.current?.stop();
    running.current = null;
    setBusy(false);
    setExample(next);
    setSource(next.source);
    setResult(undefined);
  };

  const run = () => {
    if (running.current) return;

    setBusy(true);
    setResult(undefined);

    const finish = (outcome: Result) => {
      window.clearTimeout(timeout.current);
      running.current?.stop();
      running.current = null;
      setResult(outcome);
      setBusy(false);
    };

    try {
      const execution = startWorker();
      const { worker } = execution;

      running.current = execution;
      const settle = (outcome: Result) => {
        if (running.current === execution) finish(outcome);
      };

      worker.onmessage = (event: MessageEvent<Result>) => settle(event.data);
      worker.onerror = () => settle({ lines: [], error: labels.workerError });
      timeout.current = window.setTimeout(() => settle({ lines: [], error: labels.timeout }), timeoutMs);
      worker.postMessage(source);
    } catch {
      finish({ lines: [], error: labels.workerError });
    }
  };
  const output = result?.lines.join("\n");
  const message = busy ? labels.running : labels.idle;

  return (
    <section className={styles.page}>
      <header>
        <h1>{labels.title}</h1>
        <p>{labels.introduction}</p>
      </header>
      <label className={styles.selector}>
        {labels.choose}
        <select
          value={example.id}
          onChange={event => {
            const next = examples.find(item => item.id === event.currentTarget.value);

            if (next) restore(next);
          }}
        >
          {examples.map(item => (
            <option
              key={item.id}
              value={item.id}
            >
              {item.title}
            </option>
          ))}
        </select>
      </label>
      <p>{example.instruction}</p>
      <div className={styles.workspace}>
        <label className={styles.editor}>
          {labels.code}
          <textarea
            spellCheck={false}
            maxLength={SOURCE_LIMIT}
            value={source}
            onChange={event => setSource(event.currentTarget.value)}
          />
        </label>
        <section
          className={styles.console}
          aria-labelledby="sandbox-output"
        >
          <h2 id="sandbox-output">{labels.output}</h2>
          <div role="status">
            {output && <pre>{output}</pre>}
            {result?.error && <p className={styles.error}>{result.error}</p>}
            {!result && <p>{message}</p>}
            {result && !output && !result.error && <p>{labels.empty}</p>}
          </div>
        </section>
      </div>
      <div className={styles.actions}>
        <button
          type="button"
          onClick={run}
          disabled={busy || !source.trim()}
        >
          {labels.start}
        </button>
        <button
          type="button"
          onClick={() => restore(example)}
        >
          {labels.reset}
        </button>
      </div>
    </section>
  );
};
