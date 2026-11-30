import Markdown from "react-markdown";
import { Link, useParams } from "react-router";

import { exploreLabels, groups } from "./explore.config";

import { exploreKinds } from "../../store/slices/exploreSlice/exploreSlice.types";
import type { ExploreItem } from "../../store/slices/exploreSlice/exploreSlice.types";

import styles from "./Explore.module.scss";

import { Architecture } from "./Architecture";
import { DebuggingLab } from "./DebuggingLab";
import { Simulation } from "./Simulation";
import { useExplore } from "./useExplore";

const allowedGroup = (value: string) => exploreKinds.find(kind => kind === value);
const entryPath = (item: ExploreItem) => `/explore/${item.kind}/${encodeURIComponent(item.slug)}`;

const MaterialCards = ({ items }: { items: ExploreItem[] }) => (
  <ul className={styles.cardGrid}>
    {items.map(item => (
      <li key={item.slug}>
        <Link
          className={styles.card}
          to={entryPath(item)}
        >
          <p className={styles.category}>{groups[item.kind].singular}</p>
          <h2>{item.title}</h2>
          <p className={styles.muted}>{item.summary}</p>
        </Link>
      </li>
    ))}
  </ul>
);

/** Даёт ученику обзор интерактивной практики и базы знаний. */
export const ExploreHome = () => {
  const { items, error } = useExplore();

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>{exploreLabels.home}</h1>
        <p className={styles.description}>{exploreLabels.introduction}</p>
        <div className={styles.actions}>
          <Link
            className={styles.primaryLink}
            to="/explore/graph"
          >
            {exploreLabels.graph}
          </Link>
          <Link to="/explore/search">{exploreLabels.search}</Link>
        </div>
      </header>
      <ul className={`${styles.cardGrid} ${styles.cards}`}>
        {exploreKinds.map(kind => (
          <li key={kind}>
            <Link
              className={`${styles.card} ${styles.groupCard}`}
              to={`/explore/${kind}`}
            >
              <h2>{groups[kind].title}</h2>
              <p className={styles.muted}>{groups[kind].description}</p>
            </Link>
          </li>
        ))}
      </ul>
      {error && (
        <p
          className={styles.error}
          role="alert"
        >
          {error}
        </p>
      )}
      {!items && !error && <p role="status">{exploreLabels.loading}</p>}
    </div>
  );
};

/** Показывает опубликованные материалы выбранного раздела. */
export const ExploreCollection = () => {
  const { kind = "" } = useParams();
  const { items, error } = useExplore();
  const group = allowedGroup(kind);

  if (!group) return <p role="alert">{exploreLabels.notFound}</p>;

  const filtered = items?.filter(item => item.kind === group);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link to="/explore">{exploreLabels.back}</Link>
        <h1>{groups[group].title}</h1>
        <p className={styles.description}>{groups[group].description}</p>
      </header>
      {error && (
        <p
          className={styles.error}
          role="alert"
        >
          {error}
        </p>
      )}
      {!filtered && !error && <p role="status">{exploreLabels.loading}</p>}
      {filtered?.length === 0 && <p>{exploreLabels.noMaterials}</p>}
      {Boolean(filtered?.length) && filtered && <MaterialCards items={filtered} />}
    </div>
  );
};

const ReferenceDetails = ({ item }: { item: Extract<ExploreItem, { kind: "term" | "history" }> }) => {
  const { aliases = [], sources = [], relatedTopics = [] } = item.data;

  return (
    <>
      {aliases.length > 0 && (
        <p className={styles.muted}>
          {exploreLabels.aliases}
          {aliases.join(", ")}
        </p>
      )}
      {relatedTopics.length > 0 && (
        <ul className={styles.plainList}>
          {relatedTopics
            .filter(path => /^\/topics\/\d+$/.test(path))
            .map(path => (
              <li key={path}>
                <Link to={path}>{exploreLabels.open}</Link>
              </li>
            ))}
        </ul>
      )}
      {sources.length > 0 && (
        <section className={styles.panel}>
          <h2 className={styles.panelTitle}>{exploreLabels.sources}</h2>
          <ul className={styles.plainList}>
            {sources
              .filter(url => /^https?:\/\//i.test(url))
              .map(url => (
                <li key={url}>
                  <a href={url}>{url}</a>
                </li>
              ))}
          </ul>
        </section>
      )}
    </>
  );
};

const Experience = ({ item }: { item: ExploreItem }) => {
  switch (item.kind) {
    case "simulation":
      return (
        <Simulation
          key={item.slug}
          slug={item.slug}
          data={item.data}
        />
      );

    case "lab":
      return (
        <DebuggingLab
          key={item.slug}
          slug={item.slug}
          data={item.data}
        />
      );

    case "architecture":
      return (
        <Architecture
          key={item.slug}
          data={item.data}
        />
      );

    case "term":

    case "history":
      return <ReferenceDetails item={item} />;
  }
};

const Detail = ({ item, items }: { item: ExploreItem; items: ExploreItem[] }) => {
  const related = items.filter(candidate => item.related.includes(candidate.slug));

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <nav
          className={styles.breadcrumb}
          aria-label="Расположение материала"
        >
          <Link to="/explore">{exploreLabels.back}</Link>
          <Link to={`/explore/${item.kind}`}>{groups[item.kind].title}</Link>
        </nav>
        <h1>{item.title}</h1>
        <p className={styles.description}>{item.summary}</p>
      </header>
      {item.body && (
        <article className={styles.prose}>
          <Markdown skipHtml>{item.body}</Markdown>
        </article>
      )}
      <Experience item={item} />
      {related.length > 0 && (
        <section className={styles.cardSection}>
          <h2>{exploreLabels.related}</h2>
          <MaterialCards items={related} />
        </section>
      )}
    </div>
  );
};

/** Открывает интерактивный материал или справочную статью по стабильному slug. */
export const ExploreDetail = () => {
  const { kind, slug } = useParams();
  const { items, error } = useExplore();

  if (!items) return error ? <p role="alert">{error}</p> : <p role="status">{exploreLabels.loading}</p>;

  const item = items.find(candidate => candidate.kind === kind && candidate.slug === slug);

  return item ? (
    <Detail
      item={item}
      items={items}
    />
  ) : (
    <p role="alert">{exploreLabels.notFound}</p>
  );
};
