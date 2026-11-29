import { useCallback, useState } from "react";

import { adminText, contentEntryLabel, publishedCount } from "./admin.config";

import styles from "./Admin.module.scss";

import { useLoad } from "../../hooks/useLoad";
import { useSubmit } from "../../hooks/useSubmit";
import { useAppDispatch } from "../../store";
import { exportContent } from "../../store/slices/adminSlice/api/exportContent";
import { fetchContentDiff } from "../../store/slices/adminSlice/api/fetchContentDiff";
import { importContent } from "../../store/slices/adminSlice/api/importContent";
import { publishImportedContent } from "../../store/slices/adminSlice/api/publishImportedContent";
import { resolveContentConflict } from "../../store/slices/adminSlice/api/resolveContentConflict";

const stateLabels: Record<string, string> = {
  new: adminText.contentNew,
  update: adminText.contentUpdate,
  unchanged: adminText.contentUnchanged,
  conflict: adminText.contentConflict,
  database_only: adminText.contentDatabaseOnly,
};

/** Сравнивает файлы content/ с базой и публикует импортированные черновики. */
export const AdminContentPage = () => {
  const dispatch = useAppDispatch();
  const submission = useSubmit();
  const [reloadKey, setReloadKey] = useState(0);
  const [published, setPublished] = useState<number>();
  const refresh = () => setReloadKey(value => value + 1);
  const run = (action: () => Promise<unknown>) => {
    void submission.run(async () => {
      await action();
      refresh();
    });
  };

  return (
    <div className={styles.page}>
      <h1>{adminText.contentTitle}</h1>
      <p className={styles.muted}>{adminText.contentIntro}</p>
      <div className={styles.actions}>
        <button
          className={styles.button}
          type="button"
          disabled={submission.busy}
          onClick={() => run(() => dispatch(importContent()).unwrap())}
        >
          {adminText.importContent}
        </button>
        <button
          className={styles.button}
          type="button"
          disabled={submission.busy}
          onClick={() => run(() => dispatch(exportContent()).unwrap())}
        >
          {adminText.exportContent}
        </button>
        <button
          className={styles.primary}
          type="button"
          disabled={submission.busy}
          onClick={() =>
            run(async () => {
              setPublished(await dispatch(publishImportedContent()).unwrap());
            })
          }
        >
          {adminText.publishImport}
        </button>
      </div>
      {published !== undefined && <p role="status">{publishedCount(published)}</p>}
      {submission.error && (
        <p
          className={styles.error}
          role="alert"
        >
          {submission.error}
        </p>
      )}
      <ContentDiff
        key={reloadKey}
        busy={submission.busy}
        onResolve={(kind, slug, choice) => run(() => dispatch(resolveContentConflict({ kind, slug, choice })).unwrap())}
      />
    </div>
  );
};

const ContentDiff = ({
  busy,
  onResolve,
}: {
  busy: boolean;
  onResolve: (kind: string, slug: string, choice: "file" | "database") => void;
}) => {
  const dispatch = useAppDispatch();
  const { data, error } = useLoad(useCallback(() => dispatch(fetchContentDiff()), [dispatch]));

  return (
    <>
      {error && (
        <p
          className={styles.error}
          role="alert"
        >
          {error}
        </p>
      )}
      {!data && !error && <p role="status">{adminText.loadingDiff}</p>}
      {data && (
        <ul className={styles.directions}>
          {data.entries.map(entry => (
            <li key={`${entry.kind}-${entry.slug}`}>
              <span>{contentEntryLabel(entry.kind, entry.slug, stateLabels[entry.state] ?? entry.state)}</span>
              {entry.state === "conflict" && (
                <span className={styles.actions}>
                  <button
                    className={styles.button}
                    type="button"
                    disabled={busy}
                    onClick={() => onResolve(entry.kind, entry.slug, "file")}
                  >
                    {adminText.useFile}
                  </button>
                  <button
                    className={styles.button}
                    type="button"
                    disabled={busy}
                    onClick={() => onResolve(entry.kind, entry.slug, "database")}
                  >
                    {adminText.keepDatabase}
                  </button>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
};
