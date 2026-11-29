import { useCallback } from "react";

import { Link } from "react-router";

import { learningText } from "./learning.config";

import styles from "./Learning.module.scss";

import { useLoad } from "../../hooks/useLoad";
import { useAppDispatch } from "../../store";
import { fetchFullstackPath } from "../../store/slices/catalogSlice/api/fetchFullstackPath";

/** Показывает рекомендуемый маршрут и не блокирует остальные темы. */
export const FullstackPathPage = () => {
  const dispatch = useAppDispatch();
  const { data, error } = useLoad(useCallback(() => dispatch(fetchFullstackPath()), [dispatch]));

  return (
    <div className={styles.content}>
      <h1>{learningText.pathTitle}</h1>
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
          <p>{data.description}</p>
          <ol className={styles.personalList}>
            {data.topics.map(topic => (
              <li key={topic.id}>
                <Link to={`/topics/${topic.id}`}>{topic.title}</Link>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
};
