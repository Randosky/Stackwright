import { useCallback, useState } from "react";

import { Link, useParams } from "react-router";

import { learningText, levelLabels, statusLabels } from "./learning.config";

import type { Level } from "../../store/types";

import styles from "./Learning.module.scss";

import { useLoad } from "../../hooks/useLoad";
import { useAppDispatch, useAppSelector } from "../../store";
import { fetchRoadmap } from "../../store/slices/catalogSlice/api/fetchRoadmap";
import { selectLearningStates } from "../../store/slices/learningSlice";
import { fetchLearningStates } from "../../store/slices/learningSlice/api/fetchLearningStates";

import { RoadmapGraph } from "./RoadmapGraph";

const all = "all";
const completedLabel = "Освоено тем";

const RoadmapContent = ({ id }: { id: number }) => {
  const dispatch = useAppDispatch();
  const personal = useAppSelector(selectLearningStates);
  const { data, error } = useLoad(useCallback(() => dispatch(fetchRoadmap(id)), [dispatch, id]));
  const progress = useLoad(useCallback(() => dispatch(fetchLearningStates()), [dispatch]));
  const [level, setLevel] = useState<Level | typeof all>(all);
  const [query, setQuery] = useState("");

  if (error)
    return (
      <p
        className={styles.error}
        role="alert"
      >
        {error}
      </p>
    );

  if (!data) return <p role="status">{learningText.loading}</p>;

  const states = Object.fromEntries(personal.map(item => [item.topicId, item]));
  const topicMap = new Map(data.topics.map(topic => [topic.id, topic]));
  const ordered = data.topicIds.flatMap(topicId => {
    const topic = topicMap.get(topicId);

    return topic ? [topic] : [];
  });
  const normalQuery = query.trim().toLocaleLowerCase("ru");
  const visible = ordered.filter(
    topic => (level === all || topic.level === level) && topic.title.toLocaleLowerCase("ru").includes(normalQuery)
  );
  const visibleIds = new Set(visible.map(topic => topic.id));
  const edges = data.edges.filter(edge => visibleIds.has(edge.from) && visibleIds.has(edge.to));
  const completed = ordered.filter(topic => states[topic.id]?.status === "mastered").length;
  const completedSummary = `${completedLabel}: ${completed} / ${ordered.length}`;
  const describe = (topic: (typeof visible)[number]) =>
    `${levelLabels[topic.level]} · ${statusLabels[states[topic.id]?.status ?? "not_started"]}`;

  return (
    <>
      <div className={styles.titleBlock}>
        <h1>{data.title}</h1>
        {data.description && <p className={styles.muted}>{data.description}</p>}
        <p className={styles.muted}>{completedSummary}</p>
      </div>
      {progress.error && (
        <p
          className={styles.error}
          role="alert"
        >
          {progress.error}
        </p>
      )}
      <section
        className={styles.stack}
        aria-label={learningText.graph}
      >
        <div className={styles.filters}>
          <label
            className={styles.field}
            htmlFor="roadmap-level"
          >
            {learningText.levels}
            <select
              className={styles.control}
              id="roadmap-level"
              value={level}
              onChange={event => setLevel(event.currentTarget.value as Level | typeof all)}
            >
              <option value={all}>{learningText.allLevels}</option>
              {Object.entries(levelLabels).map(([value, label]) => (
                <option
                  key={value}
                  value={value}
                >
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label
            className={styles.field}
            htmlFor="roadmap-search"
          >
            {learningText.search}
            <input
              className={styles.control}
              type="search"
              id="roadmap-search"
              value={query}
              onChange={event => setQuery(event.currentTarget.value)}
              placeholder={learningText.searchPlaceholder}
            />
          </label>
        </div>
        {visible.length === 0 && <p className={styles.muted}>{learningText.filtered}</p>}
        {visible.length > 0 && (
          <RoadmapGraph
            topics={visible}
            edges={edges}
            states={states}
          />
        )}
      </section>
      {visible.length > 0 && (
        <details className={styles.surface}>
          <summary>{learningText.list}</summary>
          <ul className={styles.alternativeList}>
            {visible.map(topic => (
              <li key={topic.id}>
                <Link to={`/topics/${topic.id}`}>{topic.title}</Link>
                <p className={styles.muted}>{describe(topic)}</p>
              </li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
};

/** Показывает карту, фильтры и прогресс изучения её тем. */
export const RoadmapPage = () => {
  const id = Number(useParams().id);
  const valid = Number.isSafeInteger(id) && id > 0;

  return (
    <div className={styles.content}>
      <Link to="/catalog">{learningText.catalogBack}</Link>
      {valid ? (
        <RoadmapContent
          key={id}
          id={id}
        />
      ) : (
        <p role="alert">{learningText.invalid}</p>
      )}
    </div>
  );
};
