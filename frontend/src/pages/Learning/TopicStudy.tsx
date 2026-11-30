import { useState } from "react";
import type { FormEvent } from "react";

import { learningText, quizSummary, reviewSummary } from "./learning.config";

import type { Exercise, QuizQuestion, QuizResult, ReviewPrompt, ReviewRating, ReviewSchedule } from "../../store/types";

import styles from "./Learning.module.scss";

import { useSubmit } from "../../hooks/useSubmit";
import { useAppDispatch } from "../../store";
import { revealHint } from "../../store/slices/learningSlice/api/revealHint";
import { saveExerciseChecks } from "../../store/slices/learningSlice/api/saveExerciseChecks";
import { submitQuiz } from "../../store/slices/learningSlice/api/submitQuiz";
import { submitReview } from "../../store/slices/learningSlice/api/submitReview";

const ratings: [ReviewRating, string][] = [
  ["forgot", learningText.forgot],
  ["hard", learningText.hard],
  ["remember", learningText.remember],
  ["confident", learningText.confident],
  ["postponed", learningText.postpone],
];

const quizVerdict = (correct: boolean | null) => {
  if (correct === null) return learningText.selfCheck;

  if (correct) return learningText.matched;

  return learningText.missed;
};

const quizItemText = (correct: boolean | null, explanation: string) => `${quizVerdict(correct)}. ${explanation}`;

type StudyProps = {
  topicId: number;
  exercises: Exercise[];
  questions: QuizQuestion[];
  prompts: ReviewPrompt[];
};

/**
 * Показывает задание, тест и самооценку для повторения.
 *
 * @param {StudyProps} props Материалы темы и её идентификатор.
 * @returns {JSX.Element} Блоки практики и проверки.
 */
export const TopicStudy = ({ topicId, exercises, questions, prompts }: StudyProps) => (
  <>
    {exercises.map(exercise => (
      <ExerciseBlock
        key={exercise.id}
        topicId={topicId}
        exercise={exercise}
      />
    ))}
    {questions.length > 0 && (
      <QuizBlock
        topicId={topicId}
        questions={questions}
      />
    )}
    <ReviewBlock
      topicId={topicId}
      prompts={prompts}
    />
  </>
);

const ExerciseBlock = ({ topicId, exercise }: { topicId: number; exercise: Exercise }) => {
  const dispatch = useAppDispatch();
  const submission = useSubmit();
  const [current, setCurrent] = useState(exercise);
  const reveal = () => {
    void submission.run(async () => {
      setCurrent(await dispatch(revealHint({ topicId, exerciseId: current.id })).unwrap());
    });
  };
  const saveChecks = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const checks = Object.fromEntries(current.acceptance.map(item => [item.id, fields.has(item.id)]));

    void submission.run(async () => {
      setCurrent(await dispatch(saveExerciseChecks({ topicId, exerciseId: current.id, checks })).unwrap());
    });
  };

  return (
    <section
      id={`exercise-${exercise.id}`}
      tabIndex={-1}
      className={styles.surface}
      aria-labelledby={`exercise-${current.id}`}
    >
      <h2 id={`exercise-${current.id}`}>{learningText.practiceTitle}</h2>
      <p>{current.goal}</p>
      {current.requirements.length > 0 && (
        <ul>
          {current.requirements.map(item => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
      {current.context && <p className={styles.muted}>{current.context}</p>}
      <form
        className={styles.stack}
        onSubmit={saveChecks}
      >
        <div className={styles.checks}>
          {current.acceptance.map(item => (
            <label
              key={item.id}
              htmlFor={`${current.id}-${item.id}`}
            >
              <input
                id={`${current.id}-${item.id}`}
                type="checkbox"
                name={item.id}
                defaultChecked={current.checks[item.id]}
              />
              {item.text}
            </label>
          ))}
        </div>
        <div className={styles.actions}>
          <button
            className={styles.button}
            type="submit"
            disabled={submission.busy}
          >
            {learningText.save}
          </button>
          {current.openedLevel < current.hintCount && (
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

const QuizBlock = ({ topicId, questions }: { topicId: number; questions: QuizQuestion[] }) => {
  const dispatch = useAppDispatch();
  const submission = useSubmit();
  const [result, setResult] = useState<QuizResult>();
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const answers = Object.fromEntries(
      questions.map(question => {
        if (question.kind === "multiple") return [question.id, fields.getAll(question.id).map(String)];

        return [question.id, String(fields.get(question.id) ?? "")];
      })
    );

    void submission.run(async () => {
      setResult(await dispatch(submitQuiz({ topicId, answers })).unwrap());
    });
  };

  return (
    <section
      className={styles.surface}
      aria-labelledby="topic-quiz"
    >
      <h2 id="topic-quiz">{learningText.quizTitle}</h2>
      <form
        className={styles.stack}
        onSubmit={submit}
      >
        {questions.map(question => (
          <fieldset
            key={question.id}
            className={styles.stack}
          >
            <legend>{question.prompt}</legend>
            {question.kind === "single" &&
              question.choices.map(choice => (
                <label
                  key={choice.id}
                  htmlFor={`${question.id}-${choice.id}`}
                >
                  <input
                    id={`${question.id}-${choice.id}`}
                    type="radio"
                    name={question.id}
                    value={choice.id}
                  />
                  {choice.text}
                </label>
              ))}
            {question.kind === "multiple" &&
              question.choices.map(choice => (
                <label
                  key={choice.id}
                  htmlFor={`${question.id}-${choice.id}`}
                >
                  <input
                    id={`${question.id}-${choice.id}`}
                    type="checkbox"
                    name={question.id}
                    value={choice.id}
                  />
                  {choice.text}
                </label>
              ))}
            {question.kind !== "single" && question.kind !== "multiple" && (
              <input
                className={styles.control}
                name={question.id}
                aria-label={question.prompt}
              />
            )}
          </fieldset>
        ))}
        <button
          className={styles.primaryButton}
          type="submit"
          disabled={submission.busy}
        >
          {learningText.quizSubmit}
        </button>
      </form>
      {submission.error && (
        <p
          className={styles.error}
          role="alert"
        >
          {submission.error}
        </p>
      )}
      {result && (
        <div role="status">
          <p>{quizSummary(result.autoCorrect, result.autoTotal)}</p>
          <ul>
            {result.items.map(item => (
              <li key={item.id}>{quizItemText(item.correct, item.explanation)}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};

const ReviewBlock = ({ topicId, prompts }: { topicId: number; prompts: ReviewPrompt[] }) => {
  const dispatch = useAppDispatch();
  const submission = useSubmit();
  const [schedule, setSchedule] = useState<ReviewSchedule>();
  const rate = (rating: ReviewRating) => {
    void submission.run(async () => {
      setSchedule(await dispatch(submitReview({ topicId, rating })).unwrap());
    });
  };

  return (
    <section
      className={styles.surface}
      aria-labelledby="topic-review"
    >
      <h2 id="topic-review">{learningText.reviewTitle}</h2>
      {prompts.map(prompt => (
        <p key={prompt.id}>{prompt.prompt}</p>
      ))}
      <div className={styles.actions}>
        {ratings.map(([rating, label]) => (
          <button
            key={rating}
            className={styles.button}
            type="button"
            disabled={submission.busy}
            onClick={() => rate(rating)}
          >
            {label}
          </button>
        ))}
      </div>
      {schedule && <p role="status">{reviewSummary(schedule.nextReviewOn, schedule.successCount)}</p>}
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
