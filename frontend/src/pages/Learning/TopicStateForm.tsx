import { useState } from "react";
import type { FormEvent } from "react";

import { defaultLearningState, learningText, statusLabels } from "./learning.config";

import type { LearningState, ProgressStatus } from "../../store/types";

import styles from "./Learning.module.scss";

import { useSubmit } from "../../hooks/useSubmit";
import { useAppDispatch } from "../../store";
import { updateLearningState } from "../../store/slices/learningSlice/api/updateLearningState";

type TopicStateProps = { topicId: number; existing: LearningState | undefined };

const noteRows = 5;

/** Позволяет обновить статус, этапы освоения, закладку и заметку темы. */
export const TopicStateForm = ({ topicId, existing }: TopicStateProps) => {
  const dispatch = useAppDispatch();
  const { run, error, busy } = useSubmit();
  const [saved, setSaved] = useState(false);
  const current = existing ?? defaultLearningState;
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);

    setSaved(false);
    void run(async () => {
      await dispatch(
        updateLearningState({
          topicId,
          status: fields.get("status") as ProgressStatus,
          theoryCompleted: fields.has("theory"),
          practiceCompleted: fields.has("practice"),
          bookmarked: fields.has("bookmarked"),
          note: String(fields.get("note") ?? ""),
        })
      ).unwrap();
      setSaved(true);
    });
  };

  return (
    <section
      className={styles.surface}
      aria-labelledby="learning-state-title"
    >
      <h2 id="learning-state-title">{learningText.stateTitle}</h2>
      {current.reviewRequested && <p className={styles.notice}>{learningText.reviewRequested}</p>}
      <form
        className={styles.stack}
        onSubmit={save}
        onChange={() => setSaved(false)}
      >
        <label
          className={styles.field}
          htmlFor="topic-status"
        >
          {learningText.status}
          <select
            className={styles.control}
            id="topic-status"
            name="status"
            defaultValue={current.status}
          >
            {Object.entries(statusLabels).map(([key, label]) => (
              <option
                key={key}
                value={key}
              >
                {label}
              </option>
            ))}
          </select>
        </label>
        <div className={styles.checks}>
          <label htmlFor="topic-theory">
            <input
              id="topic-theory"
              type="checkbox"
              name="theory"
              defaultChecked={current.theoryCompleted}
            />
            {learningText.theory}
          </label>
          <label htmlFor="topic-practice">
            <input
              id="topic-practice"
              type="checkbox"
              name="practice"
              defaultChecked={current.practiceCompleted}
            />
            {learningText.practice}
          </label>
          <label htmlFor="topic-bookmark">
            <input
              id="topic-bookmark"
              type="checkbox"
              name="bookmarked"
              defaultChecked={current.bookmarked}
            />
            {learningText.bookmark}
          </label>
        </div>
        <label
          className={styles.field}
          htmlFor="topic-note"
        >
          {learningText.note}
          <textarea
            className={styles.control}
            id="topic-note"
            name="note"
            rows={noteRows}
            defaultValue={current.note}
          />
        </label>
        {error && (
          <p
            className={styles.error}
            role="alert"
          >
            {error}
          </p>
        )}
        <div className={styles.actions}>
          <button
            className={styles.primaryButton}
            type="submit"
            disabled={busy}
          >
            {busy ? learningText.saving : learningText.save}
          </button>
          {saved && <span role="status">{learningText.saved}</span>}
        </div>
      </form>
    </section>
  );
};
