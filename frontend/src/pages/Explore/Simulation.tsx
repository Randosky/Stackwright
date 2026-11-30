import { useEffect, useState } from "react";

import type {
  SimulationAction,
  SimulationData,
  SimulationState,
} from "../../store/slices/exploreSlice/exploreSlice.types";

import shared from "./Explore.module.scss";
import styles from "./Simulation.module.scss";

import { useAppSelector } from "../../store";
import { selectSession } from "../../store/slices/sessionSlice";

const speed = { slow: 2600, normal: 1400, fast: 650 } as const;
const speeds = ["slow", "normal", "fast"] as const;

type Speed = (typeof speeds)[number];
const historyLimit = 100;

const labels = {
  state: "Состояние системы",
  actions: "Доступные действия",
  step: "Следующий шаг",
  play: "Запустить",
  pause: "Пауза",
  back: "Назад на шаг",
  reset: "Сбросить",
  speed: "Скорость",
  slow: "Медленная",
  normal: "Обычная",
  fast: "Быстрая",
  end: "Сценарий завершён. Вернитесь на шаг назад или начните сначала.",
  invalid: "Не удалось открыть начальное состояние сценария.",
  history: "Журнал шагов",
  model: "Это учебная модель. Автовоспроизведение выбирает первое доступное действие.",
};

type HistoryEntry = { id: string; action: string; step: number };

const findState = (data: SimulationData, id: string) => data.states.find(state => state.id === id);
const initialHistory = (data: SimulationData): HistoryEntry[] => [{ id: data.initial, action: "", step: 0 }];

const readHistory = (data: SimulationData, key: string): HistoryEntry[] => {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(key) ?? "null");

    if (!Array.isArray(saved) || saved.length === 0 || saved.length > historyLimit || saved[0]?.id !== data.initial) {
      return initialHistory(data);
    }

    const entries = saved as HistoryEntry[];
    const valid = entries.every((entry, index) => {
      if (!entry || entry.step !== index || typeof entry.action !== "string") return false;

      if (!findState(data, entry.id)) return false;

      if (index === 0) return entry.action === "";

      const previous = entries[index - 1];

      return (
        previous &&
        findState(data, previous.id)?.actions.some(
          action => action.target === entry.id && action.label === entry.action
        )
      );
    });

    return valid ? entries : initialHistory(data);
  } catch {
    return initialHistory(data);
  }
};

const append = (history: HistoryEntry[], action: SimulationAction): HistoryEntry[] => [
  ...history,
  { id: action.target, action: action.label, step: history.length },
];

type SimulationWorkspaceProps = { data: SimulationData; storageKey: string };

const SimulationWorkspace = ({ data, storageKey }: SimulationWorkspaceProps) => {
  const [history, setHistory] = useState(() => readHistory(data, storageKey));
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState<Speed>("normal");
  const currentId = history.at(-1)?.id ?? data.initial;
  const current = findState(data, currentId) ?? findState(data, data.initial);
  const canMove = history.length < historyLimit;
  const actions = current?.actions.filter(action => Boolean(findState(data, action.target))) ?? [];
  const firstAction = actions[0];
  const running = playing && canMove && Boolean(firstAction);

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(history));
    } catch {
      // Во временном режиме браузера история остаётся в памяти страницы.
    }
  }, [history, storageKey]);

  useEffect(() => {
    if (!running || !firstAction) return;

    const timer = window.setTimeout(() => setHistory(entries => append(entries, firstAction)), speed[rate]);

    return () => window.clearTimeout(timer);
  }, [firstAction, running, rate, history.length]);

  const move = (action: SimulationAction) => {
    setPlaying(false);
    setHistory(entries => append(entries, action));
  };

  const back = () => {
    setPlaying(false);
    setHistory(entries => entries.slice(0, -1));
  };

  const reset = () => {
    setPlaying(false);
    setHistory(initialHistory(data));
  };

  if (!current) return <p role="alert">{labels.invalid}</p>;

  return (
    <div className={styles.shell}>
      <section
        className={`${shared.panel} ${styles.state}`}
        aria-label={labels.state}
      >
        <p className={shared.note}>{labels.model}</p>
        <div aria-live="polite">
          <h2 className={shared.panelTitle}>{current.title}</h2>
          <p>{current.detail}</p>
        </div>
        <Values state={current} />
        <div className={shared.actions}>
          <button
            type="button"
            className={shared.primary}
            disabled={!firstAction || !canMove}
            onClick={() => setPlaying(!running)}
          >
            {running ? labels.pause : labels.play}
          </button>
          <button
            type="button"
            disabled={!firstAction || !canMove}
            onClick={() => {
              if (firstAction) move(firstAction);
            }}
          >
            {labels.step}
          </button>
          <button
            type="button"
            disabled={history.length <= 1}
            onClick={back}
          >
            {labels.back}
          </button>
          <button
            type="button"
            onClick={reset}
          >
            {labels.reset}
          </button>
          <label className={styles.speed}>
            {labels.speed}
            <select
              value={rate}
              onChange={event => setRate(event.currentTarget.value as Speed)}
            >
              {speeds.map(option => (
                <option
                  key={option}
                  value={option}
                >
                  {labels[option]}
                </option>
              ))}
            </select>
          </label>
        </div>
        {canMove && actions.length > 0 && (
          <div
            className={`${shared.actions} ${styles.choices}`}
            aria-label={labels.actions}
          >
            {actions.map(action => (
              <button
                key={`${action.label}-${action.target}`}
                type="button"
                onClick={() => move(action)}
              >
                {action.label}
              </button>
            ))}
          </div>
        )}
        {(!canMove || actions.length === 0) && <p role="status">{labels.end}</p>}
      </section>
      <section className={shared.panel}>
        <h2 className={shared.panelTitle}>{labels.history}</h2>
        <ol className={`${shared.plainList} ${styles.journal}`}>
          {history.map(entry => {
            const title = findState(data, entry.id)?.title ?? entry.id;
            const text = entry.action ? `${entry.action} · ${title}` : title;

            return <li key={`${entry.id}-${entry.step}`}>{text}</li>;
          })}
        </ol>
      </section>
    </div>
  );
};

const Values = ({ state }: { state: SimulationState }) => (
  <dl className={styles.values}>
    {Object.entries(state.values).map(([label, value]) => (
      <div key={label}>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>
    ))}
  </dl>
);

/** Воспроизводит переходы учебной модели и сохраняет журнал для текущего аккаунта. */
export const Simulation = ({ slug, data }: { slug: string; data: SimulationData }) => {
  const { user } = useAppSelector(selectSession);
  const storageKey = `stackwright:simulation:${user?.id ?? "guest"}:${slug}`;

  return (
    <SimulationWorkspace
      key={storageKey}
      storageKey={storageKey}
      data={data}
    />
  );
};
