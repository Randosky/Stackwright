import { useState } from "react";

import { edgeLabels } from "../Learning/learning.config";
import { adminText } from "./admin.config";

import type { Edge, TopicNode } from "../../store/types";

import styles from "./Admin.module.scss";

type RoadmapEdgesProps = { topics: TopicNode[]; edges: Edge[]; change: (edges: Edge[]) => void };

const edgeKey = (edge: Edge) => `${edge.from}-${edge.to}-${edge.kind}`;

/** Позволяет добавлять и удалять типизированные связи между узлами карты. */
export const RoadmapEdges = ({ topics, edges, change }: RoadmapEdgesProps) => {
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(0);
  const [kind, setKind] = useState<Edge["kind"]>("required");
  const titles = new Map(topics.map(topic => [topic.id, topic.title]));
  const candidate = { from, to, kind };
  const describe = (edge: Edge) => `${titles.get(edge.from)} → ${titles.get(edge.to)} · ${edgeLabels[edge.kind]}`;
  const canAdd =
    from !== to && titles.has(from) && titles.has(to) && !edges.some(edge => edgeKey(edge) === edgeKey(candidate));

  return (
    <fieldset className={styles.fieldset}>
      <legend>{adminText.dependencies}</legend>
      {topics.length < 2 && <p className={styles.muted}>{adminText.emptyDependencies}</p>}
      {topics.length > 1 && (
        <div className={styles.edgeEditor}>
          <label
            className={styles.field}
            htmlFor="edge-from"
          >
            {adminText.dependencyFrom}
            <select
              className={styles.control}
              id="edge-from"
              value={titles.has(from) ? from : ""}
              onChange={event => setFrom(Number(event.currentTarget.value))}
            >
              <option value="">{adminText.chooseTopic}</option>
              {topics.map(topic => (
                <option
                  key={topic.id}
                  value={topic.id}
                >
                  {topic.title}
                </option>
              ))}
            </select>
          </label>
          <label
            className={styles.field}
            htmlFor="edge-to"
          >
            {adminText.dependencyTo}
            <select
              className={styles.control}
              id="edge-to"
              value={titles.has(to) ? to : ""}
              onChange={event => setTo(Number(event.currentTarget.value))}
            >
              <option value="">{adminText.chooseTopic}</option>
              {topics.map(topic => (
                <option
                  key={topic.id}
                  value={topic.id}
                >
                  {topic.title}
                </option>
              ))}
            </select>
          </label>
          <label
            className={styles.field}
            htmlFor="edge-kind"
          >
            {adminText.dependencyType}
            <select
              className={styles.control}
              id="edge-kind"
              value={kind}
              onChange={event => setKind(event.currentTarget.value as Edge["kind"])}
            >
              {Object.entries(edgeLabels).map(([value, label]) => (
                <option
                  key={value}
                  value={value}
                >
                  {label}
                </option>
              ))}
            </select>
          </label>
          <button
            className={styles.button}
            type="button"
            disabled={!canAdd}
            onClick={() => change([...edges, candidate])}
          >
            {adminText.addDependency}
          </button>
        </div>
      )}
      {edges.length > 0 && (
        <ul className={styles.edges}>
          {edges.map(edge => (
            <li key={edgeKey(edge)}>
              {describe(edge)}
              <button
                className={styles.button}
                type="button"
                onClick={() => change(edges.filter(item => edgeKey(item) !== edgeKey(edge)))}
              >
                {adminText.removeDependency}
              </button>
            </li>
          ))}
        </ul>
      )}
    </fieldset>
  );
};
