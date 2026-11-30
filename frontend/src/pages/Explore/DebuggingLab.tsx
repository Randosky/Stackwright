import { useEffect, useState } from "react";

import Markdown from "react-markdown";

import type { LabData } from "../../store/slices/exploreSlice/exploreSlice.types";

import styles from "./DebuggingLab.module.scss";
import shared from "./Explore.module.scss";

import { useAppSelector } from "../../store";
import { selectSession } from "../../store/slices/sessionSlice";

const hypothesisLimit = 3000;
const labels = {
  symptoms: "Что наблюдаем",
  expected: "Ожидаемое поведение",
  evidence: "Данные для расследования",
  hypothesis: "Ваша гипотеза",
  hypothesisHint: "Что могло вызвать симптомы и как это проверить?",
  diagnosis: "Проверить гипотезу",
  hints: "Подсказки",
  reveal: "Показать следующую подсказку",
  reset: "Начать разбор заново",
  solved: "Верный диагноз",
  retry: "Проверьте ещё одну гипотезу",
};

type LabWorkspaceProps = { data: LabData; storageKey: string };
const readHypothesis = (key: string) => {
  try {
    return window.localStorage.getItem(key)?.slice(0, hypothesisLimit) ?? "";
  } catch {
    return "";
  }
};

const LabWorkspace = ({ data, storageKey }: LabWorkspaceProps) => {
  const [hypothesis, setHypothesis] = useState(() => readHypothesis(storageKey));
  const [selected, setSelected] = useState<string>();
  const [visibleHints, showHints] = useState(0);
  const result = data.choices.find(choice => choice.label === selected);

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, hypothesis);
    } catch {
      // Во временном режиме браузера заметка остаётся в памяти страницы.
    }
  }, [hypothesis, storageKey]);

  const reset = () => {
    setSelected(undefined);
    showHints(0);
    setHypothesis("");
  };

  return (
    <div className={styles.board}>
      <div className={styles.stack}>
        <section className={`${shared.panel} ${styles.stack}`}>
          <h2 className={shared.panelTitle}>{labels.symptoms}</h2>
          <ul className={shared.plainList}>
            {data.symptoms.map(symptom => (
              <li key={symptom}>{symptom}</li>
            ))}
          </ul>
          <h3 className={shared.panelTitle}>{labels.expected}</h3>
          <p>{data.expected}</p>
        </section>
        <section className={`${shared.panel} ${styles.stack}`}>
          <h2 className={shared.panelTitle}>{labels.evidence}</h2>
          {data.evidence.map(item => (
            <details
              className={styles.evidence}
              key={item.title}
            >
              <summary>{item.title}</summary>
              <div className={shared.prose}>
                <Markdown skipHtml>{item.body}</Markdown>
              </div>
            </details>
          ))}
        </section>
      </div>
      <div className={styles.stack}>
        <section className={`${shared.panel} ${styles.stack}`}>
          <label className={styles.hypothesis}>
            {labels.hypothesis}
            <textarea
              maxLength={hypothesisLimit}
              value={hypothesis}
              placeholder={labels.hypothesisHint}
              onChange={event => setHypothesis(event.currentTarget.value)}
            />
          </label>
          <h2 className={shared.panelTitle}>{labels.diagnosis}</h2>
          <div className={`${shared.actions} ${styles.choices}`}>
            {data.choices.map(choice => (
              <button
                type="button"
                key={choice.label}
                aria-pressed={selected === choice.label}
                onClick={() => setSelected(choice.label)}
              >
                {choice.label}
              </button>
            ))}
          </div>
          {result && (
            <div
              className={`${styles.feedback} ${result.correct ? "" : styles.retry}`}
              role="status"
            >
              <strong>{result.correct ? labels.solved : labels.retry}</strong>
              <p>{result.feedback}</p>
            </div>
          )}
        </section>
        <section className={`${shared.panel} ${styles.stack}`}>
          <h2 className={shared.panelTitle}>{labels.hints}</h2>
          {visibleHints > 0 && (
            <ul className={shared.plainList}>
              {data.hints.slice(0, visibleHints).map(hint => (
                <li key={hint}>{hint}</li>
              ))}
            </ul>
          )}
          <div className={shared.actions}>
            {visibleHints < data.hints.length && (
              <button
                type="button"
                onClick={() => showHints(count => count + 1)}
              >
                {labels.reveal}
              </button>
            )}
            <button
              type="button"
              onClick={reset}
            >
              {labels.reset}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

/** Даёт ученику данные об инциденте и обратную связь по выбранному диагнозу. */
export const DebuggingLab = ({ slug, data }: { slug: string; data: LabData }) => {
  const { user } = useAppSelector(selectSession);
  const storageKey = `stackwright:lab:${user?.id ?? "guest"}:${slug}`;

  return (
    <LabWorkspace
      key={storageKey}
      storageKey={storageKey}
      data={data}
    />
  );
};
