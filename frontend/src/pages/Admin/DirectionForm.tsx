import { useState } from "react";
import type { FormEvent } from "react";

import { adminText } from "./admin.config";

import type { Direction } from "../../store/types";

import styles from "./Admin.module.scss";

import { useSubmit } from "../../hooks/useSubmit";
import { useAppDispatch } from "../../store";
import { createDirection } from "../../store/slices/adminSlice/api/createDirection";

const titleLimit = 120;
const summaryRows = 3;
const summaryLimit = 2000;

type DirectionFormProps = { directions: Direction[]; refresh: () => Promise<unknown> };

/** Создаёт и показывает образовательные направления. */
export const DirectionForm = ({ directions, refresh }: DirectionFormProps) => {
  const dispatch = useAppDispatch();
  const { run, error, busy } = useSubmit();
  const [saved, setSaved] = useState(false);
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);

    setSaved(false);
    void run(async () => {
      await dispatch(
        createDirection({
          title: String(fields.get("title") ?? "").trim(),
          description: String(fields.get("description") ?? "").trim(),
        })
      ).unwrap();
      form.reset();
      await refresh();
      setSaved(true);
    });
  };

  return (
    <section
      className={styles.surface}
      aria-labelledby="admin-directions"
    >
      <h2 id="admin-directions">{adminText.directions}</h2>
      <form
        className={styles.stack}
        onSubmit={save}
        onChange={() => setSaved(false)}
      >
        <label
          className={styles.field}
          htmlFor="direction-title"
        >
          {adminText.name}
          <input
            className={styles.control}
            id="direction-title"
            name="title"
            maxLength={titleLimit}
            required
          />
        </label>
        <label
          className={styles.field}
          htmlFor="direction-summary"
        >
          {adminText.summary}
          <textarea
            className={styles.control}
            id="direction-summary"
            name="description"
            rows={summaryRows}
            maxLength={summaryLimit}
          />
        </label>
        {error && (
          <p
            className={styles.error}
            role="alert"
          >
            {error}
          </p>
        )}
        <div className={styles.actions}>
          <button
            className={`${styles.button} ${styles.primary}`}
            type="submit"
            disabled={busy}
          >
            {busy ? adminText.saving : adminText.addDirection}
          </button>
          {saved && <span role="status">{adminText.saved}</span>}
        </div>
        {directions.length > 0 && (
          <ul className={styles.directions}>
            {directions.map(direction => (
              <li key={direction.id}>{direction.title}</li>
            ))}
          </ul>
        )}
      </form>
    </section>
  );
};
