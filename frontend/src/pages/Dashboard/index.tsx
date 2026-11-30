import { useCallback } from "react";

import { Link } from "react-router";

import styles from "./Dashboard.module.scss";

import { useLoad } from "../../hooks/useLoad";
import { useAppDispatch, useAppSelector } from "../../store";
import { selectLearningStates } from "../../store/slices/learningSlice";
import { fetchLearningStates } from "../../store/slices/learningSlice/api/fetchLearningStates";
import { fetchRecommendations } from "../../store/slices/learningSlice/api/fetchRecommendations";
import { fetchReviewQueue } from "../../store/slices/learningSlice/api/fetchReviewQueue";

const labels = {
  title: "Мой план обучения",
  loading: "Загружаем прогресс",
  introduction: "Выбери дорожную карту и отмечай, что уже изучено и опробовано на практике.",
  catalog: "Открыть дорожные карты",
  continue: "Продолжить",
  theory: "Тем с изученной теорией",
  practice: "Тем с выполненной практикой",
  bookmarks: "Тем в закладках",
  recommendations: "Что дальше",
  review: "Повторить сегодня",
  explore: "Практикум и база знаний",
};

const practiceLinks = [
  {
    path: "/explore/simulation",
    title: "Симуляторы",
    detail: "Пройдите путь запроса и сравните, как система отвечает на сбой.",
  },
  { path: "/explore/lab", title: "Лаборатории", detail: "Найдите причину ошибки по логам и проверьте гипотезу." },
  { path: "/explore/graph", title: "Карта знаний", detail: "Проследите связи между понятиями и откройте примеры." },
  {
    path: "/sandbox",
    title: "Песочница JavaScript",
    detail: "Измените короткую программу и сразу посмотрите результат.",
  },
];

/** Показывает сводку обучения и недавнюю изучаемую тему пользователя. */
export const Dashboard = () => {
  const dispatch = useAppDispatch();
  const states = useAppSelector(selectLearningStates);
  const { data, error } = useLoad(useCallback(() => dispatch(fetchLearningStates()), [dispatch]));
  const recommendations = useLoad(useCallback(() => dispatch(fetchRecommendations()), [dispatch]));
  const reviews = useLoad(useCallback(() => dispatch(fetchReviewQueue()), [dispatch]));
  const recent = states.find(state => state.status !== "not_started");
  const metrics = [
    { label: labels.theory, count: states.filter(state => state.theoryCompleted).length },
    { label: labels.practice, count: states.filter(state => state.practiceCompleted).length },
    { label: labels.bookmarks, count: states.filter(state => state.bookmarked).length },
  ];

  return (
    <section className={styles.dashboard}>
      <h1>{labels.title}</h1>
      <p>{labels.introduction}</p>
      {error && <p role="alert">{error}</p>}
      {!data && !error && <p role="status">{labels.loading}</p>}
      {data && (
        <dl className={styles.metrics}>
          {metrics.map(metric => (
            <div
              key={metric.label}
              className={styles.metric}
            >
              <dt>{metric.label}</dt>
              <dd>{metric.count}</dd>
            </div>
          ))}
        </dl>
      )}
      <Link to="/catalog">{labels.catalog}</Link>
      {reviews.data && reviews.data.due.length > 0 && (
        <div className={styles.recent}>
          <h2>{labels.review}</h2>
          <Link to="/review">{reviews.data.due.length}</Link>
        </div>
      )}
      {recommendations.data && recommendations.data.length > 0 && (
        <div className={styles.recent}>
          <h2>{labels.recommendations}</h2>
          <ul>
            {recommendations.data.map(item => (
              <li key={`${item.code}-${item.topicId ?? item.milestoneSlug}`}>
                {item.topicId ? <Link to={`/topics/${item.topicId}`}>{item.text}</Link> : item.text}
              </li>
            ))}
          </ul>
        </div>
      )}
      {recent && (
        <div className={styles.recent}>
          <h2>{labels.continue}</h2>
          <Link to={`/topics/${recent.topicId}`}>{recent.title}</Link>
        </div>
      )}
      <section
        className={styles.practice}
        aria-labelledby="dashboard-practice"
      >
        <h2 id="dashboard-practice">{labels.explore}</h2>
        <ul className={styles.practiceGrid}>
          {practiceLinks.map(({ path, title, detail }) => (
            <li key={path}>
              <Link
                to={path}
                className={styles.practiceLink}
              >
                <strong>{title}</strong>
                <span>{detail}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </section>
  );
};
