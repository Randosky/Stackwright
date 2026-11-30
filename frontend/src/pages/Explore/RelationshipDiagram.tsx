import { useId, useState } from "react";

import shared from "./Explore.module.scss";
import styles from "./RelationshipDiagram.module.scss";

const geometry = {
  columns: 4,
  gapX: 65,
  gapY: 45,
  nodeWidth: 142,
  nodeHeight: 57,
  margin: 34,
  curve: 38,
};

type DiagramNode = { id: string; label: string };
type DiagramEdge = { from: string; to: string; label?: string };
type Point = { x: number; y: number };
type DiagramProps = {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  selected: string;
  select: (id: string) => void;
  label: string;
  directed?: boolean;
};

const scaleStep = 0.25;
const zoomRange = { minimum: 0.5, maximum: 1.75 };
const zoomLabels = { in: "Приблизить", out: "Отдалить", reset: "Исходный масштаб" };

const line = (start: Point, finish: Point) => {
  const { nodeWidth, nodeHeight, curve } = geometry;

  if (start.y === finish.y) {
    const left = start.x > finish.x;
    const x = start.x + (left ? 0 : nodeWidth);
    const endX = finish.x + (left ? nodeWidth : 0);
    const y = start.y + nodeHeight / 2;
    const controlY = start.y - curve;

    return `M ${x},${y} C ${x},${controlY} ${endX},${controlY} ${endX},${y}`;
  }

  const up = start.y > finish.y;
  const x = start.x + nodeWidth / 2;
  const endX = finish.x + nodeWidth / 2;
  const y = start.y + (up ? 0 : nodeHeight);
  const endY = finish.y + (up ? nodeHeight : 0);
  const middle = (y + endY) / 2;

  return `M ${x},${y} C ${x},${middle} ${endX},${middle} ${endX},${endY}`;
};

/** Рисует связи между компонентами и открывает карточку выбранного узла. */
export const RelationshipDiagram = ({ nodes, edges, select, selected, label, directed = true }: DiagramProps) => {
  const arrow = useId();
  const [scale, setScale] = useState(1);
  const { columns, gapX, gapY, nodeWidth, nodeHeight, margin } = geometry;
  const columnCount = Math.min(columns, nodes.length);
  const rows = Math.ceil(nodes.length / columns);
  const positioned = new Map(
    nodes.map((node, order) => [
      node.id,
      {
        x: margin + (order % columns) * (nodeWidth + gapX),
        y: margin + Math.floor(order / columns) * (nodeHeight + gapY),
      },
    ])
  );
  const width = columnCount * (nodeWidth + gapX) - gapX + margin * 2;
  const height = rows * (nodeHeight + gapY) - gapY + margin * 2;

  if (nodes.length === 0) return null;

  return (
    <div className={shared.stack}>
      <div className={shared.actions}>
        <button
          type="button"
          disabled={scale <= zoomRange.minimum}
          onClick={() => setScale(value => value - scaleStep)}
        >
          {zoomLabels.out}
        </button>
        <button
          type="button"
          disabled={scale >= zoomRange.maximum}
          onClick={() => setScale(value => value + scaleStep)}
        >
          {zoomLabels.in}
        </button>
        <button
          type="button"
          disabled={scale === 1}
          onClick={() => setScale(1)}
        >
          {zoomLabels.reset}
        </button>
      </div>
      <div className={styles.viewport}>
        <svg
          className={styles.diagram}
          width={width * scale}
          height={height * scale}
          viewBox={`0 0 ${width} ${height}`}
          aria-label={label}
        >
          <defs>
            <marker
              id={arrow}
              refX="8"
              refY="4"
              markerWidth="8"
              markerHeight="8"
              orient="auto"
            >
              <path
                className={styles.arrow}
                d="M 0 0 L 8 4 L 0 8 z"
              />
            </marker>
          </defs>
          {edges.map(edge => {
            const start = positioned.get(edge.from);
            const finish = positioned.get(edge.to);

            if (!start || !finish) return null;

            const active = edge.from === selected || edge.to === selected;
            const className = active ? `${styles.path} ${styles.activePath}` : styles.path;

            return (
              <path
                key={`${edge.from}-${edge.to}-${edge.label ?? ""}`}
                d={line(start, finish)}
                className={className}
                markerEnd={directed ? `url(#${arrow})` : undefined}
                aria-hidden="true"
              />
            );
          })}
          {nodes.map(node => {
            const point = positioned.get(node.id);

            if (!point) return null;

            return (
              <foreignObject
                key={node.id}
                x={point.x}
                y={point.y}
                width={nodeWidth}
                height={nodeHeight}
              >
                <button
                  type="button"
                  className={styles.node}
                  aria-label={node.label}
                  title={node.label}
                  aria-pressed={node.id === selected}
                  onClick={() => select(node.id)}
                >
                  <span className={styles.label}>{node.label}</span>
                </button>
              </foreignObject>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
