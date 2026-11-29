import { useState } from "react";
import type { FormEvent } from "react";

import { learningText, levelLabels } from "../Learning/learning.config";
import { adminText } from "./admin.config";

import type { Direction, DraftRecord, Level, Topic } from "../../store/types";

import styles from "./Admin.module.scss";

import { useSubmit } from "../../hooks/useSubmit";
import { useAppDispatch } from "../../store";
import { createTopicDraft } from "../../store/slices/adminSlice/api/createTopicDraft";
import { publishTopic } from "../../store/slices/adminSlice/api/publishTopic";
import { updateTopicDraft } from "../../store/slices/adminSlice/api/updateTopicDraft";

import { DraftActions, DraftHeader } from "./DraftFields";

const contentRows = 10;
const sourceRows = 4;
const contentLimit = 100000;

type TopicDraftProps = {
  directions: Direction[];
  record: DraftRecord<Topic> | undefined;
  refresh: () => Promise<unknown>;
  select: (id: number) => void;
};

/** Редактирует содержимое темы, сохраняет черновики и публикует редакции. */
export const TopicDraftForm = ({ directions, record, refresh, select }: TopicDraftProps) => {
  const dispatch = useAppDispatch();
  const { run, busy, error } = useSubmit();
  const [directionId, setDirection] = useState(record?.directionId ?? 0);
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);
  const revision = record?.draft ?? record?.published;
  const recordId = record?.id ?? null;
  const markChanged = () => {
    setDirty(true);
    setSaved(false);
  };
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const input = {
      id: recordId,
      directionId,
      values: {
        title: String(fields.get("title") ?? "").trim(),
        level: fields.get("level") as Level,
        body: String(fields.get("body") ?? ""),
        sources: String(fields.get("sources") ?? "")
          .split(/\r?\n/)
          .map(line => line.trim())
          .filter(Boolean),
      },
    };

    setSaved(false);
    void run(async () => {
      const request = recordId === null ? createTopicDraft(input) : updateTopicDraft(input);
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
      await dispatch(publishTopic(record.id)).unwrap();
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
        prefix="admin-topic"
        directions={directions}
        directionId={directionId}
        recordId={recordId}
        title={revision?.title ?? ""}
        setDirection={setDirection}
      />
      <label
        className={styles.field}
        htmlFor="admin-topic-level"
      >
        {learningText.levels}
        <select
          className={styles.control}
          id="admin-topic-level"
          name="level"
          defaultValue={revision?.level}
        >
          {Object.entries(levelLabels).map(([level, label]) => (
            <option
              key={level}
              value={level}
            >
              {label}
            </option>
          ))}
        </select>
      </label>
      <label
        className={styles.field}
        htmlFor="admin-topic-body"
      >
        {adminText.body}
        <textarea
          className={styles.control}
          id="admin-topic-body"
          name="body"
          rows={contentRows}
          maxLength={contentLimit}
          defaultValue={revision?.body ?? ""}
        />
      </label>
      <label
        className={styles.field}
        htmlFor="admin-topic-sources"
      >
        {adminText.sources}
        <textarea
          className={styles.control}
          id="admin-topic-sources"
          name="sources"
          rows={sourceRows}
          aria-describedby="admin-topic-source-hint"
          defaultValue={revision?.sources.join("\n") ?? ""}
        />
      </label>
      <p
        className={styles.muted}
        id="admin-topic-source-hint"
      >
        {adminText.sourceHint}
      </p>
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
