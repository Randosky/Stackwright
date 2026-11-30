import { useState } from "react";

import { Link } from "react-router";

import { exploreLabels, groups } from "./explore.config";

import { exploreKinds } from "../../store/slices/exploreSlice/exploreSlice.types";
import type { ExploreItem, ExploreKind } from "../../store/slices/exploreSlice/exploreSlice.types";

import styles from "./Explore.module.scss";

import { RelationshipDiagram } from "./RelationshipDiagram";
import { useExplore } from "./useExplore";

const broadDepth = 3;
const levels = [1, 2, broadDepth];
const mapLimit = 16;
const all = "all";
const labels = {
  center: "Центр карты",
  filter: "Тип материала",
  all: "Все типы",
  lookup: "Найти узел по названию",
  depth: "Глубина связей",
  neighbors: "Связанные узлы",
  related: "Связано с",
  empty: "У этого узла нет соседей с выбранным фильтром.",
  limit: "Показана часть связей. Уточните тип материала или уменьшите глубину.",
};

const itemRoute = (item: ExploreItem) => `/explore/${item.kind}/${encodeURIComponent(item.slug)}`;
const matches = (item: ExploreItem, query: string) => {
  if (!query) return true;

  const aliases = "aliases" in item.data && Array.isArray(item.data.aliases) ? item.data.aliases : [];

  return [item.title, ...aliases].some(label => label.toLocaleLowerCase("ru").includes(query));
};

const makeAdjacency = (items: ExploreItem[]) => {
  const adjacency = new Map(items.map(item => [item.slug, new Set(item.related)]));

  for (const item of items) {
    for (const related of item.related) {
      adjacency.get(related)?.add(item.slug);
    }
  }

  return adjacency;
};

const collectNeighborhood = (source: string, depth: number, adjacency: Map<string, Set<string>>) => {
  const visited = new Set([source]);
  let frontier = [source];

  for (let distance = 0; distance < depth; distance += 1) {
    const candidates = new Set(frontier.flatMap(slug => [...(adjacency.get(slug) ?? [])]));

    frontier = [...candidates].filter(slug => adjacency.has(slug) && !visited.has(slug));
    frontier.forEach(slug => visited.add(slug));

    if (!frontier.length) break;
  }

  return [...visited];
};

const filterNodes = (
  items: ExploreItem[],
  slugs: string[],
  { selection, kind }: { selection: string; kind: ExploreKind | typeof all }
) =>
  slugs.flatMap(slug => {
    const match = items.find(item => item.slug === slug);

    return match && (slug === selection || kind === all || match.kind === kind) ? [match] : [];
  });

const graphEdges = (nodes: ExploreItem[]) => {
  const shown = new Set(nodes.map(item => item.slug));
  const links = new Map<string, { from: string; to: string }>();

  for (const node of nodes) {
    for (const destination of node.related) {
      if (shown.has(destination) && node.slug !== destination) {
        const key = [node.slug, destination].sort((left, right) => left.localeCompare(right)).join(":");

        links.set(key, { from: node.slug, to: destination });
      }
    }
  }

  return [...links.values()];
};

const GraphWorkspace = ({ items }: { items: ExploreItem[] }) => {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<ExploreKind | typeof all>(all);
  const [depth, setDepth] = useState(1);
  const [selected, select] = useState("");
  const first = items.find(item => item.kind === "term" && item.related.length > 0) ?? items[0];
  const current = items.find(item => item.slug === selected) ?? first;

  if (!current) return <p>{exploreLabels.noMaterials}</p>;

  const lookup = query.trim().toLocaleLowerCase("ru");
  const options = items.filter(item => item.slug === current.slug || matches(item, lookup));
  const adjacency = makeAdjacency(items);
  const neighborhood = collectNeighborhood(current.slug, depth, adjacency);
  const selectedNodes = filterNodes(items, neighborhood, { selection: current.slug, kind });
  const visible = selectedNodes.slice(0, mapLimit);
  const related = visible.filter(item => item.slug !== current.slug);
  const edges = graphEdges(visible);

  return (
    <>
      <section className={`${styles.panel} ${styles.stack}`}>
        <div className={styles.fields}>
          <label>
            {labels.lookup}
            <input
              type="search"
              value={query}
              onChange={event => setQuery(event.currentTarget.value)}
            />
          </label>
          <label>
            {labels.center}
            <select
              value={current.slug}
              onChange={event => select(event.currentTarget.value)}
            >
              {options.map(item => (
                <option
                  key={item.slug}
                  value={item.slug}
                >
                  {item.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            {labels.filter}
            <select
              value={kind}
              onChange={event => setKind(event.currentTarget.value as ExploreKind | typeof all)}
            >
              <option value={all}>{labels.all}</option>
              {exploreKinds.map(value => (
                <option
                  key={value}
                  value={value}
                >
                  {groups[value].title}
                </option>
              ))}
            </select>
          </label>
          <label>
            {labels.depth}
            <select
              value={depth}
              onChange={event => setDepth(Number(event.currentTarget.value))}
            >
              {levels.map(level => (
                <option
                  key={level}
                  value={level}
                >
                  {level}
                </option>
              ))}
            </select>
          </label>
        </div>
        {selectedNodes.length > mapLimit && <p className={styles.note}>{labels.limit}</p>}
        <RelationshipDiagram
          nodes={visible.map(item => ({ id: item.slug, label: item.title }))}
          edges={edges}
          select={select}
          selected={current.slug}
          label={exploreLabels.graph}
          directed={false}
        />
      </section>
      <section
        className={styles.panel}
        aria-live="polite"
      >
        <p className={styles.category}>{groups[current.kind].singular}</p>
        <h2 className={styles.panelTitle}>{current.title}</h2>
        <p>{current.summary}</p>
        <Link to={itemRoute(current)}>{exploreLabels.open}</Link>
      </section>
      <section className={styles.panel}>
        <h2 className={styles.panelTitle}>{labels.neighbors}</h2>
        {related.length === 0 && <p className={styles.muted}>{labels.empty}</p>}
        {related.length > 0 && (
          <ul className={styles.plainList}>
            {related.map(item => {
              const title = `${item.title} · ${groups[item.kind].singular}`;

              return (
                <li key={item.slug}>
                  <Link to={itemRoute(item)}>{title}</Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
};

/** Выводит связи выбранного понятия и исходные материалы карты знаний. */
export const KnowledgeGraph = () => {
  const { items, error } = useExplore();

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link to="/explore">{exploreLabels.back}</Link>
        <h1>{exploreLabels.graph}</h1>
        <p className={styles.description}>{exploreLabels.graphDescription}</p>
      </header>
      {error && (
        <p
          className={styles.error}
          role="alert"
        >
          {error}
        </p>
      )}
      {!items && !error && <p role="status">{exploreLabels.loading}</p>}
      {items && <GraphWorkspace items={items} />}
    </div>
  );
};
