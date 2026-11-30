import { useState } from "react";

import type { ArchitectureEdge, ArchitectureStage } from "../../store/slices/exploreSlice/exploreSlice.types";

import styles from "./Architecture.module.scss";
import shared from "./Explore.module.scss";

import { RelationshipDiagram } from "./RelationshipDiagram";

const labels = {
  title: "Этапы архитектуры",
  current: "Этап для просмотра",
  component: "Компонент",
  diagram: "Схема компонентов",
  connections: "Связи компонента",
  compare: "Сравнение этапов",
  from: "Было",
  to: "Стало",
  added: "Добавленные компоненты",
  removed: "Удалённые компоненты",
  changed: "Компоненты с изменённой ролью",
  newEdges: "Новые связи",
  removedEdges: "Удалённые связи",
  empty: "Нет изменений",
};

const edgeKey = (edge: ArchitectureEdge) => `${edge.from}:${edge.to}:${edge.label}`;
const describeEdge = (stage: ArchitectureStage, edge: ArchitectureEdge) => {
  const title = (id: string) => stage.nodes.find(node => node.id === id)?.label ?? id;

  return `${title(edge.from)} → ${title(edge.to)} · ${edge.label}`;
};

const ChangeList = ({ title, values }: { title: string; values: string[] }) => (
  <div>
    <h3>{title}</h3>
    {values.length === 0 && <p className={shared.muted}>{labels.empty}</p>}
    {values.length > 0 && (
      <ul className={shared.plainList}>
        {[...new Set(values)].map(value => (
          <li key={value}>{value}</li>
        ))}
      </ul>
    )}
  </div>
);

const StageOptions = ({ stages }: { stages: ArchitectureStage[] }) => (
  <>
    {stages.map((stage, order) => (
      <option
        key={stage.title}
        value={order}
      >
        {stage.title}
      </option>
    ))}
  </>
);

const Comparison = ({ stages }: { stages: ArchitectureStage[] }) => {
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(1);
  const earlier = stages[from];
  const later = stages[to];

  if (!earlier || !later) return null;

  const earlierById = new Map(earlier.nodes.map(node => [node.id, node]));
  const laterById = new Map(later.nodes.map(node => [node.id, node]));
  const earlierEdges = new Set(earlier.edges.map(edgeKey));
  const laterEdges = new Set(later.edges.map(edgeKey));
  const added = later.nodes.filter(node => !earlierById.has(node.id)).map(node => node.label);
  const removed = earlier.nodes.filter(node => !laterById.has(node.id)).map(node => node.label);
  const changed = later.nodes
    .filter(node => {
      const previous = earlierById.get(node.id);

      return previous && (previous.label !== node.label || previous.detail !== node.detail);
    })
    .map(node => node.label);
  const newEdges = later.edges.filter(edge => !earlierEdges.has(edgeKey(edge))).map(edge => describeEdge(later, edge));
  const removedEdges = earlier.edges
    .filter(edge => !laterEdges.has(edgeKey(edge)))
    .map(edge => describeEdge(earlier, edge));

  return (
    <section className={`${shared.panel} ${shared.stack}`}>
      <h2 className={shared.panelTitle}>{labels.compare}</h2>
      <div className={shared.fields}>
        <label>
          {labels.from}
          <select
            value={from}
            onChange={event => setFrom(Number(event.currentTarget.value))}
          >
            <StageOptions stages={stages} />
          </select>
        </label>
        <label>
          {labels.to}
          <select
            value={to}
            onChange={event => setTo(Number(event.currentTarget.value))}
          >
            <StageOptions stages={stages} />
          </select>
        </label>
      </div>
      <p className={shared.note}>{later.reason}</p>
      <div className={styles.changes}>
        <ChangeList
          title={labels.added}
          values={added}
        />
        <ChangeList
          title={labels.removed}
          values={removed}
        />
        <ChangeList
          title={labels.changed}
          values={changed}
        />
        <ChangeList
          title={labels.newEdges}
          values={newEdges}
        />
        <ChangeList
          title={labels.removedEdges}
          values={removedEdges}
        />
      </div>
    </section>
  );
};

/** Выводит схему выбранного этапа и сравнение архитектурных изменений. */
export const Architecture = ({ data }: { data: { stages: ArchitectureStage[] } }) => {
  const { stages } = data;
  const [selectedStage, setStage] = useState(0);
  const [selectedNode, setNode] = useState("");
  const stage = stages[selectedStage];

  if (!stage) return null;

  const node = stage.nodes.find(item => item.id === selectedNode) ?? stage.nodes[0];
  const connections = stage.edges.filter(edge => edge.from === node?.id || edge.to === node?.id);

  return (
    <div className={shared.stack}>
      <section className={`${shared.panel} ${shared.stack}`}>
        <div className={styles.selection}>
          <h2 className={shared.panelTitle}>{labels.title}</h2>
          <label>
            {labels.current}
            <select
              value={selectedStage}
              onChange={event => setStage(Number(event.currentTarget.value))}
            >
              <StageOptions stages={stages} />
            </select>
          </label>
        </div>
        <p className={shared.note}>{stage.reason}</p>
        <RelationshipDiagram
          nodes={stage.nodes}
          edges={stage.edges}
          select={setNode}
          selected={node?.id ?? ""}
          label={labels.diagram}
        />
        {node && (
          <div
            className={styles.columnGrid}
            aria-live="polite"
          >
            <div>
              <p className={shared.category}>{labels.component}</p>
              <h3 className={shared.panelTitle}>{node.label}</h3>
              <p>{node.detail}</p>
            </div>
            {connections.length > 0 && (
              <div>
                <h3 className={shared.panelTitle}>{labels.connections}</h3>
                <ul className={shared.plainList}>
                  {connections.map(edge => (
                    <li key={edgeKey(edge)}>{describeEdge(stage, edge)}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>
      {stages.length > 1 && <Comparison stages={stages} />}
    </div>
  );
};
