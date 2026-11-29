import { useCallback } from "react";

import Markdown from "react-markdown";
import { Link } from "react-router";

import { adminText } from "./admin.config";

import type { AdminDocument } from "../../store/types";

import styles from "./Admin.module.scss";

import { useLoad } from "../../hooks/useLoad";
import { useAppDispatch } from "../../store";
import { fetchAdminDocument } from "../../store/slices/adminSlice/api/fetchAdminDocument";

const documentTitles: Record<AdminDocument, string> = { changelog: adminText.changeLog, todo: adminText.todo };

/** Отображает один из закрытых проектных документов. */
export const AdminDocumentPage = ({ document }: { document: AdminDocument }) => {
  const dispatch = useAppDispatch();
  const { data, error } = useLoad(useCallback(() => dispatch(fetchAdminDocument(document)), [dispatch, document]));

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link to="/admin">{adminText.back}</Link>
        <h1>{documentTitles[document]}</h1>
      </header>
      {error && (
        <p
          className={styles.error}
          role="alert"
        >
          {error}
        </p>
      )}
      {!data && !error && <p role="status">{adminText.loading}</p>}
      {data && (
        <article className={`${styles.surface} ${styles.document}`}>
          <Markdown
            skipHtml
            components={{ h1: "h2" }}
          >
            {data.body}
          </Markdown>
        </article>
      )}
    </div>
  );
};
