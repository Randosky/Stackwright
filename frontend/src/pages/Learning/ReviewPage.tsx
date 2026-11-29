import { useCallback, useState } from "react";

import { Link } from "react-router";

import { learningText } from "./learning.config";

import type { ReviewQueue, ReviewRating } from "../../store/types";

import styles from "./Learning.module.scss";

import { useLoad } from "../../hooks/useLoad";
import { useSubmit } from "../../hooks/useSubmit";
import { useAppDispatch } from "../../store";
import { fetchReviewQueue } from "../../store/slices/learningSlice/api/fetchReviewQueue";
import { submitReview } from "../../store/slices/learningSlice/api/submitReview";

const ratings: [ReviewRating, string][] = [
  ["forgot", learningText.forgot],
  ["hard", learningText.hard],
  ["remember", learningText.remember],
  ["confident", learningText.confident],
  ["postponed", learningText.postpone],
];

/** Показывает темы к повторению сегодня и отложенные. */
export const ReviewPage = () => {
  const [reloadKey, setReloadKey] = useState(0);

  return (
    <div className={styles.content}>
      <h1>{learningText.reviewPageTitle}</h1>
      <ReviewQueueView
        key={reloadKey}
        onRated={() => setReloadKey(value => value + 1)}
      />
    </div>
  );
};

const ReviewQueueView = ({ onRated }: { onRated: () => void }) => {
  const dispatch = useAppDispatch();
  const { data, error } = useLoad(useCallback(() => dispatch(fetchReviewQueue()), [dispatch]));

  return (
    <>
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
          <ReviewList
            title={learningText.reviewToday}
            items={data.due}
            onRated={onRated}
          />
          <ReviewList
            title={learningText.reviewLater}
            items={data.later}
            onRated={onRated}
          />
        </>
      )}
    </>
  );
};

const ReviewList = ({ title, items, onRated }: { title: string; items: ReviewQueue["due"]; onRated: () => void }) => {
  const dispatch = useAppDispatch();
  const submission = useSubmit();
  const rate = (topicId: number, rating: ReviewRating) => {
    void submission.run(async () => {
      await dispatch(submitReview({ topicId, rating })).unwrap();
      onRated();
    });
  };

  return (
    <section aria-labelledby={`review-${title}`}>
      <h2 id={`review-${title}`}>{title}</h2>
      {items.length === 0 && <p className={styles.muted}>{learningText.reviewEmpty}</p>}
      <ul className={styles.personalList}>
        {items.map(item => (
          <li key={item.topicId}>
            <Link to={`/topics/${item.topicId}`}>{item.title}</Link>
            <p>{item.nextReviewOn}</p>
            {item.prompts.map(prompt => (
              <p key={prompt.id}>{prompt.prompt}</p>
            ))}
            <div className={styles.actions}>
              {ratings.map(([rating, label]) => (
                <button
                  key={rating}
                  className={styles.button}
                  type="button"
                  disabled={submission.busy}
                  onClick={() => rate(item.topicId, rating)}
                >
                  {label}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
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
