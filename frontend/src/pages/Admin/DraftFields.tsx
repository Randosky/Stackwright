import type { ReactNode } from "react";

import { adminText } from "./admin.config";

import type { Direction } from "../../store/types";

import styles from "./Admin.module.scss";

const titleLimit = 120;
const summaryLimit = 2000;
const summaryRows = 3;

type DraftHeaderProps = {
  prefix: string;
  directions: Direction[];
  directionId: number;
  recordId: number | null;
  title: string;
  setDirection: (id: number) => void;
};

/** Общие поля черновиков темы и дорожной карты. */
export const DraftHeader = ({ prefix, directions, directionId, recordId, title, setDirection }: DraftHeaderProps) => (
  <>
    <label
      className={styles.field}
      htmlFor={`${prefix}-direction`}
    >
      {adminText.direction}
      <select
        id={`${prefix}-direction`}
        className={styles.control}
        value={directionId || ""}
        onChange={event => setDirection(Number(event.currentTarget.value))}
        disabled={recordId !== null}
        required
      >
        <option value="">{adminText.selectDirection}</option>
        {directions.map(direction => (
          <option
            value={direction.id}
            key={direction.id}
          >
            {direction.title}
          </option>
        ))}
      </select>
    </label>
    <label
      className={styles.field}
      htmlFor={`${prefix}-title`}
    >
      {adminText.name}
      <input
        className={styles.control}
        id={`${prefix}-title`}
        name="title"
        maxLength={titleLimit}
        defaultValue={title}
        required
      />
    </label>
  </>
);

/** Поле краткого описания карты. */
export const RoadmapDescription = ({ description }: { description: string }) => (
  <label
    className={styles.field}
    htmlFor="roadmap-description"
  >
    {adminText.summary}
    <textarea
      className={styles.control}
      id="roadmap-description"
      name="description"
      rows={summaryRows}
      maxLength={summaryLimit}
      defaultValue={description}
    />
  </label>
);

type DraftActionsProps = {
  busy: boolean;
  canPublish: boolean;
  saved: boolean;
  publish: () => void;
  children?: ReactNode;
};

/** Действия сохранения и публикации черновика. */
export const DraftActions = ({ busy, canPublish, saved, publish, children }: DraftActionsProps) => (
  <div className={styles.actions}>
    <button
      className={`${styles.button} ${styles.primary}`}
      type="submit"
      disabled={busy}
    >
      {busy ? adminText.saving : adminText.saveDraft}
    </button>
    <button
      className={styles.button}
      type="button"
      disabled={!canPublish || busy}
      onClick={publish}
    >
      {adminText.publish}
    </button>
    {saved && <span role="status">{adminText.saved}</span>}
    {children}
  </div>
);
