import { useState } from "react";
import type { FormEvent } from "react";

import { adminText } from "./admin.config";

import type { AdminCatalog, DraftRecord, Edge, Roadmap } from "../../store/types";

import styles from "./Admin.module.scss";

import { useSubmit } from "../../hooks/useSubmit";
import { useAppDispatch } from "../../store";
import { createRoadmapDraft } from "../../store/slices/adminSlice/api/createRoadmapDraft";
import { publishRoadmap } from "../../store/slices/adminSlice/api/publishRoadmap";
import { updateRoadmapDraft } from "../../store/slices/adminSlice/api/updateRoadmapDraft";

import { DraftActions, DraftHeader, RoadmapDescription } from "./DraftFields";
import { RoadmapEdges } from "./RoadmapEdges";

type RoadmapDraftProps = {
  catalog: AdminCatalog;
  record: DraftRecord<Roadmap> | undefined;
  refresh: () => Promise<unknown>;
  select: (id: number) => void;
};

/** Редактирует содержимое карты, её темы и образовательные зависимости. */
export const RoadmapDraftForm = ({ catalog, record, refresh, select }: RoadmapDraftProps) => {
  const dispatch = useAppDispatch();
  const { run, busy, error } = useSubmit();
  const revision = record?.draft ?? record?.published;
  const recordId = record?.id ?? null;
  const [directionId, setDirection] = useState(record?.directionId ?? 0);
  const [topicIds, setTopicIds] = useState(revision?.topicIds ?? []);
  const [edges, setEdges] = useState(revision?.edges ?? []);
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);
  const available = catalog.topics.flatMap(topic =>
    topic.directionId === directionId && topic.published ? [topic.published] : []
  );
  const included = available.filter(topic => topicIds.includes(topic.id));

  const markChanged = () => {
    setDirty(true);
    setSaved(false);
  };
  const changeDirection = (id: number) => {
    setDirection(id);
    setTopicIds([]);
    setEdges([]);
  };
  const toggleTopic = (id: number, checked: boolean) => {
    setTopicIds(checked ? [...topicIds, id] : topicIds.filter(topicId => topicId !== id));

    if (!checked) {
      setEdges(edges.filter(edge => edge.from !== id && edge.to !== id));
    }
  };
  const changeEdges = (nextEdges: Edge[]) => {
    setEdges(nextEdges);
    markChanged();
  };
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const input = {
      id: recordId,
      directionId,
      values: {
        title: String(fields.get("title") ?? "").trim(),
        description: String(fields.get("description") ?? "").trim(),
        topic_ids: topicIds,
        edges,
      },
    };

    setSaved(false);
    void run(async () => {
      const request = recordId === null ? createRoadmapDraft(input) : updateRoadmapDraft(input);
      const draft = await dispatch(request).unwrap();

      await refresh();
      select(draft.id);
      setDirty(false);
      setSaved(true);
    });
  };
  const publish = () => {
    if (!record) return;

    void run(async () => {
      await dispatch(publishRoadmap(record.id)).unwrap();
      await refresh();
      setSaved(true);
    });
  };

  return (
    <form
      className={styles.stack}
      onSubmit={save}
      onChange={markChanged}
    >
      <DraftHeader
        prefix="admin-roadmap"
        directions={catalog.directions}
        directionId={directionId}
        recordId={recordId}
        title={revision?.title ?? ""}
        setDirection={changeDirection}
      />
      <RoadmapDescription description={revision?.description ?? ""} />
      <fieldset className={styles.fieldset}>
        <legend>{adminText.includeTopics}</legend>
        {available.length === 0 && <p className={styles.muted}>{adminText.emptyTopics}</p>}
        <div className={styles.checks}>
          {available.map(topic => (
            <label
              key={topic.id}
              htmlFor={`admin-roadmap-node-${topic.id}`}
            >
              <input
                id={`admin-roadmap-node-${topic.id}`}
                type="checkbox"
                checked={topicIds.includes(topic.id)}
                onChange={event => toggleTopic(topic.id, event.currentTarget.checked)}
              />
              {topic.title}
            </label>
          ))}
        </div>
      </fieldset>
      <RoadmapEdges
        topics={included}
        edges={edges}
        change={changeEdges}
      />
      {error && (
        <p
          className={styles.error}
          role="alert"
        >
          {error}
        </p>
      )}
      <DraftActions
        busy={busy}
        canPublish={Boolean(record?.draft) && !dirty}
        saved={saved}
        publish={publish}
      />
    </form>
  );
};
