import { useCallback } from "react";

import { Link } from "react-router";

import { learningText, personalText, statusLabels } from "./learning.config";

import type { LearningState } from "../../store/types";

import styles from "./Learning.module.scss";

import { useLoad } from "../../hooks/useLoad";
import { useAppDispatch, useAppSelector } from "../../store";
import { selectLearningStates } from "../../store/slices/learningSlice";
import { fetchLearningStates } from "../../store/slices/learningSlice/api/fetchLearningStates";

type PersonalSection = keyof typeof personalText;
const matches: Record<PersonalSection, (item: LearningState) => boolean> = {
  progress: item => item.status !== "not_started" || item.theoryCompleted || item.practiceCompleted,
  notes: item => item.note.trim().length > 0,
  bookmarks: item => item.bookmarked,
};

/** Показывает личные закладки, заметки или отмеченный прогресс. */
export const PersonalPage = ({ section }: { section: PersonalSection }) => {
  const dispatch = useAppDispatch();
  const personal = useAppSelector(selectLearningStates);
  const { data, error } = useLoad(useCallback(() => dispatch(fetchLearningStates()), [dispatch]));
  const group = personalText[section];
  const items = personal.filter(matches[section]);

  return (
    <div className={styles.content}>
      <h1>{group.title}</h1>
      {error && (
        <p
          className={styles.error}
          role="alert"
        >
          {error}
        </p>
      )}
      {!data && !error && <p role="status">{learningText.loading}</p>}
      {data && items.length === 0 && <p className={styles.muted}>{group.empty}</p>}
      {data && items.length > 0 && (
        <section
          className={styles.surface}
          aria-label={group.title}
        >
          <ul className={styles.personalList}>
            {items.map(item => (
              <li key={item.topicId}>
                <Link to={`/topics/${item.topicId}`}>{item.title}</Link>
                {section === "notes" && <p>{item.note}</p>}
                {section === "progress" && (
                  <p className={styles.muted}>
                    {[
                      statusLabels[item.status],
                      item.theoryCompleted && learningText.theory,
                      item.practiceCompleted && learningText.practice,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};
