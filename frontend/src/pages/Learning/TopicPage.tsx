import { useCallback } from "react";

import Markdown from "react-markdown";
import { Link, useParams } from "react-router";

import { learningText, levelLabels } from "./learning.config";

import styles from "./Learning.module.scss";

import { useFragmentTarget } from "../../hooks/useFragmentTarget";
import { useLoad } from "../../hooks/useLoad";
import { useAppDispatch, useAppSelector } from "../../store";
import { fetchTopic } from "../../store/slices/catalogSlice/api/fetchTopic";
import { selectLearningStates } from "../../store/slices/learningSlice";
import { fetchLearningStates } from "../../store/slices/learningSlice/api/fetchLearningStates";

import { TopicStateForm } from "./TopicStateForm";
import { TopicStudy } from "./TopicStudy";

const TopicContent = ({ id }: { id: number }) => {
  const dispatch = useAppDispatch();
  const personal = useAppSelector(selectLearningStates);
  const { data: topic, error } = useLoad(useCallback(() => dispatch(fetchTopic(id)), [dispatch, id]));
  const progress = useLoad(useCallback(() => dispatch(fetchLearningStates()), [dispatch]));

  useFragmentTarget(Boolean(topic));

  if (error)
    return (
      <p
        className={styles.error}
        role="alert"
      >
        {error}
      </p>
    );

  if (!topic) return <p role="status">{learningText.loading}</p>;

  const levelAndRevision = `${levelLabels[topic.level]} · ${learningText.version} ${topic.number}`;

  return (
    <>
      <div className={styles.titleBlock}>
        <h1>{topic.title}</h1>
        <p className={styles.muted}>{levelAndRevision}</p>
      </div>
      <div className={styles.topicLayout}>
        <div className={styles.stack}>
          {topic.missingPrerequisites.length > 0 && (
            <aside
              className={styles.notice}
              aria-labelledby="missing-prerequisites"
            >
              <h2 id="missing-prerequisites">{learningText.missingPrerequisites}</h2>
              <ul>
                {topic.missingPrerequisites.map(item => (
                  <li key={item.slug}>
                    <Link to={`/topics/${item.topicId}`}>{item.title}</Link>
                  </li>
                ))}
              </ul>
            </aside>
          )}
          <article className={`${styles.surface} ${styles.prose}`}>
            <Markdown skipHtml>{topic.body}</Markdown>
          </article>
          <TopicStudy
            topicId={topic.id}
            exercises={topic.exercises}
            questions={topic.questions}
            prompts={topic.reviewPrompts}
          />
          <section
            className={styles.surface}
            aria-labelledby="topic-sources"
          >
            <h2 id="topic-sources">{learningText.sources}</h2>
            <ul className={styles.sources}>
              {topic.sourceDetails.map(source => (
                <li key={source.url}>
                  <a href={source.url}>{source.title || source.url}</a>
                  {source.description && <p className={styles.muted}>{source.description}</p>}
                </li>
              ))}
            </ul>
          </section>
        </div>
        {progress.error && (
          <p
            className={styles.error}
            role="alert"
          >
            {progress.error}
          </p>
        )}
        {!progress.data && !progress.error && <p role="status">{learningText.loading}</p>}
        {progress.data && (
          <TopicStateForm
            topicId={topic.id}
            existing={personal.find(item => item.topicId === id)}
          />
        )}
      </div>
    </>
  );
};

/** Открывает опубликованную редакцию темы и персональный прогресс по ней. */
export const TopicPage = () => {
  const id = Number(useParams().id);
  const valid = Number.isSafeInteger(id) && id > 0;

  return (
    <div className={styles.content}>
      <Link to="/catalog">{learningText.catalogBack}</Link>
      {valid ? (
        <TopicContent
          key={id}
          id={id}
        />
      ) : (
        <p role="alert">{learningText.invalid}</p>
      )}
    </div>
  );
};
