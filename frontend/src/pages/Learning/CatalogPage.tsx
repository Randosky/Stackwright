import { useCallback } from "react";

import { Link } from "react-router";

import { learningText } from "./learning.config";

import styles from "./Learning.module.scss";

import { useLoad } from "../../hooks/useLoad";
import { useAppDispatch, useAppSelector } from "../../store";
import { fetchCatalog } from "../../store/slices/catalogSlice/api/fetchCatalog";

/** Показывает направления обучения и опубликованные дорожные карты. */
export const CatalogPage = () => {
  const dispatch = useAppDispatch();
  const data = useAppSelector(state => state.catalog.data);
  const { error } = useLoad(useCallback(() => dispatch(fetchCatalog()), [dispatch]));

  return (
    <div className={styles.content}>
      <h1>{learningText.catalog}</h1>
      {error && (
        <p
          className={styles.error}
          role="alert"
        >
          {error}
        </p>
      )}
      {!data && !error && <p role="status">{learningText.loading}</p>}
      {data?.directions.length === 0 && <p className={styles.muted}>{learningText.emptyCatalog}</p>}
      {data?.directions.map(direction => {
        const roadmaps = data.roadmaps.filter(roadmap => roadmap.directionId === direction.id);

        return (
          <section
            className={styles.surface}
            key={direction.id}
            aria-labelledby={`direction-${direction.id}`}
          >
            <h2 id={`direction-${direction.id}`}>{direction.title}</h2>
            {direction.description && <p className={styles.muted}>{direction.description}</p>}
            {roadmaps.length === 0 && <p className={styles.muted}>{learningText.emptyDirection}</p>}
            {roadmaps.length > 0 && (
              <ul className={styles.cards}>
                {roadmaps.map(roadmap => (
                  <li key={roadmap.id}>
                    <div className={styles.card}>
                      <Link to={`/roadmaps/${roadmap.id}`}>{roadmap.title}</Link>
                      {roadmap.description && <p>{roadmap.description}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
};
