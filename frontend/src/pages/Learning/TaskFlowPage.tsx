import { useCallback, useState } from "react";
import type { FormEvent } from "react";

import Markdown from "react-markdown";

import { learningText, maxHintLevel } from "./learning.config";

import type { Milestone, MilestoneProgress } from "../../store/types";

import styles from "./Learning.module.scss";

import { useFragmentTarget } from "../../hooks/useFragmentTarget";
import { useLoad } from "../../hooks/useLoad";
import { useSubmit } from "../../hooks/useSubmit";
import { useAppDispatch } from "../../store";
import { fetchTaskflow } from "../../store/slices/catalogSlice/api/fetchTaskflow";
import { revealMilestoneHint } from "../../store/slices/learningSlice/api/revealMilestoneHint";
import { updateMilestoneProgress } from "../../store/slices/learningSlice/api/updateMilestoneProgress";

/** Показывает развитие учебного проекта и контрольные точки. */
export const TaskFlowPage = () => {
  const dispatch = useAppDispatch();
  const { data, error } = useLoad(useCallback(() => dispatch(fetchTaskflow()), [dispatch]));

  useFragmentTarget(Boolean(data));

  return (
    <div className={styles.content}>
      <h1>{learningText.taskflowTitle}</h1>
      {error && (
        <p
          className={styles.error}
          role="alert"
        >
          {error}
        </p>
      )}
      {!data && !error && <p role="status">{learningText.loading}</p>}
      {data && (
        <>
          <article className={`${styles.surface} ${styles.prose}`}>
            <Markdown skipHtml>{data.overview}</Markdown>
          </article>
          {data.milestones.map(milestone => (
            <MilestoneCard
              key={milestone.slug}
              milestone={milestone}
            />
          ))}
        </>
      )}
    </div>
  );
};

const MilestoneCard = ({ milestone }: { milestone: Milestone }) => {
  const dispatch = useAppDispatch();
  const submission = useSubmit();
  const [current, setCurrent] = useState(milestone);
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const progress: MilestoneProgress = {
      status: String(fields.get("status")) as MilestoneProgress["status"],
      gitUrl: String(fields.get("gitUrl") ?? ""),
      gitRef: String(fields.get("gitRef") ?? ""),
      checklistChecks: Object.fromEntries(current.checklist.map(item => [item.id, fields.has(item.id)])),
    };

    void submission.run(async () => {
      setCurrent(await dispatch(updateMilestoneProgress({ slug: current.slug, progress })).unwrap());
    });
  };
  const reveal = () => {
    void submission.run(async () => {
      setCurrent(await dispatch(revealMilestoneHint(current.slug)).unwrap());
    });
  };

  return (
    <section
      id={`milestone-${current.slug}`}
      tabIndex={-1}
      className={styles.surface}
      aria-labelledby={`milestone-${current.slug}`}
    >
      <h2 id={`milestone-${current.slug}`}>{current.title}</h2>
      <p>{current.description}</p>
      <p>{current.requirements}</p>
      <form
        className={styles.stack}
        onSubmit={save}
      >
        <label
          className={styles.field}
          htmlFor={`${current.slug}-status`}
        >
          {learningText.milestoneStatus}
          <select
            className={styles.control}
            id={`${current.slug}-status`}
            name="status"
            defaultValue={current.progress.status}
          >
            <option value="not_started">{learningText.milestoneNotStarted}</option>
            <option value="in_progress">{learningText.milestoneInProgress}</option>
            <option value="done">{learningText.milestoneDone}</option>
          </select>
        </label>
        <label
          className={styles.field}
          htmlFor={`${current.slug}-url`}
        >
          {learningText.repositoryUrl}
          <input
            className={styles.control}
            id={`${current.slug}-url`}
            name="gitUrl"
            defaultValue={current.progress.gitUrl}
          />
        </label>
        <label
          className={styles.field}
          htmlFor={`${current.slug}-ref`}
        >
          {learningText.repositoryRef}
          <input
            className={styles.control}
            id={`${current.slug}-ref`}
            name="gitRef"
            defaultValue={current.progress.gitRef}
          />
        </label>
        <div className={styles.checks}>
          {current.checklist.map(item => (
            <label
              key={item.id}
              htmlFor={`${current.slug}-${item.id}`}
            >
              <input
                id={`${current.slug}-${item.id}`}
                type="checkbox"
                name={item.id}
                defaultChecked={current.progress.checklistChecks[item.id]}
              />
              {item.text}
            </label>
          ))}
        </div>
        <div className={styles.actions}>
          <button
            className={styles.primaryButton}
            type="submit"
            disabled={submission.busy}
          >
            {learningText.save}
          </button>
          {current.openedLevel < maxHintLevel && (
            <button
              className={styles.button}
              type="button"
              disabled={submission.busy}
              onClick={reveal}
            >
              {learningText.hint}
            </button>
          )}
        </div>
      </form>
      {current.hints.map(hint => (
        <p key={hint.level}>{hint.body}</p>
      ))}
      {current.reference && (
        <>
          <h3>{learningText.reference}</h3>
          <pre>{current.reference}</pre>
        </>
      )}
      {submission.error && (
        <p
          className={styles.error}
          role="alert"
        >
          {submission.error}
        </p>
      )}
    </section>
  );
};
