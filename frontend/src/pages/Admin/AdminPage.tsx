import { useCallback, useState } from "react";

import { adminText } from "./admin.config";

import type { AdminCatalog, DraftRecord, Roadmap, Topic } from "../../store/types";

import styles from "./Admin.module.scss";

import { useLoad } from "../../hooks/useLoad";
import { useAppDispatch, useAppSelector } from "../../store";
import { fetchAdminCatalog } from "../../store/slices/adminSlice/api/fetchAdminCatalog";

import { DirectionForm } from "./DirectionForm";
import { RoadmapDraftForm } from "./RoadmapDraftForm";
import { TopicDraftForm } from "./TopicDraftForm";

const draftOption = ({ draft, published }: DraftRecord<Roadmap | Topic>) => {
  if (draft) return `${draft.title} · ${adminText.draft} ${draft.number}`;

  return published && `${published.title} · ${adminText.published} ${published.number}`;
};

type EditorProps = { catalog: AdminCatalog; refresh: () => Promise<unknown> };

const AdminEditors = ({ catalog, refresh }: EditorProps) => {
  const [topicId, setTopicId] = useState(0);
  const [roadmapId, setRoadmapId] = useState(0);
  const topic = catalog.topics.find(record => record.id === topicId);
  const roadmap = catalog.roadmaps.find(record => record.id === roadmapId);

  return (
    <div className={styles.columns}>
      <section
        className={styles.surface}
        aria-labelledby="admin-topics"
      >
        <div className={styles.stack}>
          <h2 id="admin-topics">{adminText.topics}</h2>
          <label
            className={styles.field}
            htmlFor="choose-topic-editor"
          >
            {adminText.edit}
            <select
              className={styles.control}
              id="choose-topic-editor"
              value={topicId}
              onChange={event => setTopicId(Number(event.currentTarget.value))}
            >
              <option value={0}>{adminText.newTopic}</option>
              {catalog.topics.map(item => (
                <option
                  value={item.id}
                  key={item.id}
                >
                  {draftOption(item)}
                </option>
              ))}
            </select>
          </label>
          <TopicDraftForm
            key={topicId}
            directions={catalog.directions}
            record={topic}
            refresh={refresh}
            select={setTopicId}
          />
        </div>
      </section>
      <section
        className={styles.surface}
        aria-labelledby="admin-roadmaps"
      >
        <div className={styles.stack}>
          <h2 id="admin-roadmaps">{adminText.roadmaps}</h2>
          <label
            className={styles.field}
            htmlFor="choose-roadmap-editor"
          >
            {adminText.edit}
            <select
              className={styles.control}
              id="choose-roadmap-editor"
              value={roadmapId}
              onChange={event => setRoadmapId(Number(event.currentTarget.value))}
            >
              <option value={0}>{adminText.newRoadmap}</option>
              {catalog.roadmaps.map(item => (
                <option
                  value={item.id}
                  key={item.id}
                >
                  {draftOption(item)}
                </option>
              ))}
            </select>
          </label>
          <RoadmapDraftForm
            key={roadmapId}
            catalog={catalog}
            record={roadmap}
            refresh={refresh}
            select={setRoadmapId}
          />
        </div>
      </section>
    </div>
  );
};

/** Управляет каталогом учебных материалов. */
export const AdminPage = () => {
  const dispatch = useAppDispatch();
  const catalog = useAppSelector(state => state.admin.data);
  const load = useCallback(() => dispatch(fetchAdminCatalog()), [dispatch]);
  const { error } = useLoad(load);
  const refresh = () => load().unwrap();

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>{adminText.title}</h1>
        <p>{adminText.description}</p>
      </header>
      {error && (
        <p
          className={styles.error}
          role="alert"
        >
          {error}
        </p>
      )}
      {!catalog && !error && <p role="status">{adminText.loading}</p>}
      {catalog && (
        <>
          <DirectionForm
            directions={catalog.directions}
            refresh={refresh}
          />
          {catalog.directions.length === 0 && <p className={styles.muted}>{adminText.emptyDirections}</p>}
          {catalog.directions.length > 0 && (
            <AdminEditors
              catalog={catalog}
              refresh={refresh}
            />
          )}
        </>
      )}
    </div>
  );
};
