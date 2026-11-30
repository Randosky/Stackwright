import { useCallback, useEffect, useRef } from "react";
import type { FormEvent, ReactNode } from "react";

import { Link, useSearchParams } from "react-router";

import { levelLabels, statusLabels } from "../Learning/learning.config";
import { exploreSearchInputId, groups, searchKindLabels } from "./explore.config";

import type { SearchItem } from "../../store/slices/exploreSlice/exploreSlice.types";

import styles from "./Explore.module.scss";

import { useLoad } from "../../hooks/useLoad";
import { useAppDispatch } from "../../store";
import { searchExplore } from "../../store/slices/exploreSlice/api/searchExplore";

const queryLimit = 120;
const termsLimit = 12;

const labels = {
  title: "Поиск по платформе",
  query: "Запрос",
  placeholder: "Название, аббревиатура или слово из заметки",
  submit: "Найти",
  loading: "Ищем материалы…",
  empty: "По этому запросу ничего не найдено.",
  introduction: "Ищите темы, симуляторы, термины, этапы TaskFlow, свои заметки и закладки.",
};

const approvedSections = [
  "catalog",
  "paths/fullstack",
  "projects/taskflow",
  "topics/\\d+",
  "roadmaps/\\d+",
  "admin/(?:content|todo|changelog)",
];
const approvedPath = new RegExp(`^/(?:${approvedSections.join("|")})(?:#[a-z\\d_-]+)?$`, "i");
const itemLink = (item: SearchItem) => {
  if ("href" in item.data) {
    return approvedPath.test(item.data.href) ? item.data.href : null;
  }

  return `/explore/${item.kind}/${encodeURIComponent(item.slug)}`;
};

const kindLabel = (kind: SearchItem["kind"]) => {
  if (Object.hasOwn(groups, kind)) return groups[kind as keyof typeof groups].singular;

  return searchKindLabels[kind as keyof typeof searchKindLabels];
};

const matchPattern = (query: string) => {
  const terms = query.split(/\s+/u).filter(Boolean).slice(0, termsLimit);
  const escaped = terms.map(term => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));

  return new RegExp(escaped.join("|"), "giu");
};

const Highlight = ({ value, query }: { value: string; query: string }) => {
  const fragments: ReactNode[] = [];
  let cursor = 0;

  for (const match of value.matchAll(matchPattern(query))) {
    const { index } = match;
    const [matched] = match;

    if (!matched) continue;

    fragments.push(value.slice(cursor, index), <mark key={index}>{matched}</mark>);
    cursor = index + matched.length;
  }

  return (
    <>
      {fragments}
      {value.slice(cursor)}
    </>
  );
};

const resultContext = (item: SearchItem) => {
  if ("match" in item.data && typeof item.data.match === "string" && item.data.match) return item.data.match;

  return item.summary;
};

const resultLevel = (item: SearchItem) => {
  if ("level" in item.data && typeof item.data.level === "string") {
    return levelLabels[item.data.level as keyof typeof levelLabels];
  }

  return undefined;
};

const resultStatus = (item: SearchItem) => {
  if ("status" in item.data && typeof item.data.status === "string") {
    return statusLabels[item.data.status as keyof typeof statusLabels];
  }

  return undefined;
};

const SearchResults = ({ query }: { query: string }) => {
  const dispatch = useAppDispatch();
  const { data, error } = useLoad(useCallback(() => dispatch(searchExplore(query)), [dispatch, query]));

  if (error)
    return (
      <p
        className={styles.error}
        role="alert"
      >
        {error}
      </p>
    );

  if (!data) return <p role="status">{labels.loading}</p>;

  if (data.items.length === 0) return <p role="status">{labels.empty}</p>;

  return (
    <ul className={styles.results}>
      {data.items.map(item => {
        const href = itemLink(item);
        const context = resultContext(item);
        const level = resultLevel(item);
        const status = resultStatus(item);

        return (
          <li
            className={`${styles.panel} ${styles.result}`}
            key={`${item.kind}-${item.slug}`}
          >
            <div className={styles.metadata}>
              <span>{kindLabel(item.kind)}</span>
              {level && <span>{level}</span>}
              {status && <span>{status}</span>}
            </div>
            <h2 className={styles.panelTitle}>
              {href ? (
                <Link to={href}>
                  <Highlight
                    value={item.title}
                    query={query}
                  />
                </Link>
              ) : (
                <Highlight
                  value={item.title}
                  query={query}
                />
              )}
            </h2>
            {context && (
              <p>
                <Highlight
                  value={context}
                  query={query}
                />
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
};

/** Показывает глобальный поиск с доступными по правам результатами. */
export const ExploreSearch = () => {
  const [params, setParams] = useSearchParams();
  const input = useRef<HTMLInputElement>(null);
  const query = params.get("q")?.trim().slice(0, queryLimit) ?? "";

  useEffect(() => {
    input.current?.focus();
  }, [query]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = input.current?.value.trim() ?? "";

    setParams(next ? { q: next } : {});
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>{labels.title}</h1>
        <p className={styles.description}>{labels.introduction}</p>
      </header>
      <form
        className={styles.searchForm}
        role="search"
        onSubmit={submit}
      >
        <label htmlFor={exploreSearchInputId}>
          {labels.query}
          <input
            key={query}
            ref={input}
            id={exploreSearchInputId}
            type="search"
            defaultValue={query}
            maxLength={queryLimit}
            placeholder={labels.placeholder}
          />
        </label>
        <button
          type="submit"
          className={styles.primary}
        >
          {labels.submit}
        </button>
      </form>
      {query && (
        <SearchResults
          key={query}
          query={query}
        />
      )}
    </div>
  );
};
