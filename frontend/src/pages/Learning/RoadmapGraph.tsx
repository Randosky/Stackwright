import { useId, useRef, useState } from "react";

import { Link } from "react-router";

import { formatGraphTitle, graphDimensions, layoutGraph, makeEdgeLine } from "./graph.service";

import { edgeLabels, learningText, statusLabels } from "./learning.config";

import type { Edge, LearningState, TopicNode } from "../../store/types";

import styles from "./Learning.module.scss";

const minimumZoom = 0.35;
const maximumZoom = 2;
const zoomFactor = 1.25;
const markerSize = 8;
const baseZoom = 1;

type GraphProps = {
  topics: TopicNode[];
  edges: Edge[];
  states: Record<number, LearningState>;
};

/** Отображает ориентированный граф тем с переходами к материалам. */
export const RoadmapGraph = ({ topics, edges, states }: GraphProps) => {
  const labelId = useId();
  const markerId = useId();
  const viewport = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(baseZoom);
  const [focused, setFocused] = useState<number | null>(null);
  const { nodes, width, height } = layoutGraph(topics, edges);
  const { nodeWidth, nodeHeight, cornerRadius, titleX, titleY, statusY, lineSpacing } = graphDimensions;
  const scale = (value: number) => setZoom(Math.min(maximumZoom, Math.max(minimumZoom, value)));
  const fit = () => {
    const panelWidth = viewport.current?.clientWidth ?? width;

    scale(Math.min(baseZoom, panelWidth / width));
    viewport.current?.scrollTo(0, 0);
  };

  return (
    <div className={styles.stack}>
      <div className={styles.actions}>
        <button
          className={styles.button}
          type="button"
          onClick={() => scale(zoom / zoomFactor)}
          disabled={zoom <= minimumZoom}
        >
          {learningText.zoomOut}
        </button>
        <button
          className={styles.button}
          type="button"
          onClick={() => scale(zoom * zoomFactor)}
          disabled={zoom >= maximumZoom}
        >
          {learningText.zoomIn}
        </button>
        <button
          className={styles.button}
          type="button"
          onClick={fit}
        >
          {learningText.fit}
        </button>
      </div>
      <p className={styles.muted}>{learningText.scroll}</p>
      <div
        className={styles.viewport}
        ref={viewport}
        role="region"
        aria-label={learningText.viewport}
      >
        <svg
          className={styles.graph}
          width={width * zoom}
          height={height * zoom}
          viewBox={`0 0 ${width} ${height}`}
          aria-labelledby={labelId}
        >
          <title id={labelId}>{learningText.graph}</title>
          <defs>
            <marker
              id={markerId}
              markerWidth={markerSize}
              markerHeight={markerSize}
              refX={markerSize}
              refY={markerSize / 2}
              orient="auto"
            >
              <path
                className={styles.arrow}
                d="M 0 0 L 8 4 L 0 8 z"
              />
            </marker>
          </defs>
          {edges.map(edge => {
            const source = nodes.get(edge.from);
            const target = nodes.get(edge.to);

            if (!source || !target) return null;

            const coordinates = makeEdgeLine(source, target);
            const isFocused = focused === edge.from || focused === edge.to;
            const className = isFocused ? `${styles[edge.kind]} ${styles.edgeActive}` : styles[edge.kind];

            return (
              <line
                key={`${edge.from}-${edge.to}-${edge.kind}`}
                {...coordinates}
                className={className}
                markerEnd={`url(#${markerId})`}
              />
            );
          })}
          {Array.from(nodes.values(), ({ topic, x, y }) => {
            const status = states[topic.id]?.status ?? "not_started";
            const className = status === "mastered" ? `${styles.node} ${styles.nodeComplete}` : styles.node;
            const [firstLine, secondLine] = formatGraphTitle(topic.title);

            return (
              <Link
                key={topic.id}
                className={styles.graphLink}
                to={`/topics/${topic.id}`}
                aria-label={`${topic.title}, ${statusLabels[status]}`}
                onFocus={() => setFocused(topic.id)}
                onBlur={() => setFocused(null)}
                onMouseEnter={() => setFocused(topic.id)}
                onMouseLeave={() => setFocused(null)}
              >
                <g transform={`translate(${x} ${y})`}>
                  <title>{topic.title}</title>
                  <rect
                    width={nodeWidth}
                    height={nodeHeight}
                    rx={cornerRadius}
                    className={className}
                  />
                  <text
                    x={titleX}
                    y={titleY}
                    className={styles.nodeTitle}
                  >
                    <tspan>{firstLine}</tspan>
                    {secondLine && (
                      <tspan
                        x={titleX}
                        dy={lineSpacing}
                      >
                        {secondLine}
                      </tspan>
                    )}
                  </text>
                  <text
                    x={titleX}
                    y={statusY}
                    className={styles.nodeStatus}
                  >
                    {statusLabels[status]}
                  </text>
                </g>
              </Link>
            );
          })}
        </svg>
      </div>
      <ul className={styles.legend}>
        {Object.entries(edgeLabels).map(([kind, label]) => (
          <li key={kind}>
            <svg
              viewBox="0 0 30 12"
              aria-hidden="true"
            >
              <path
                d="M 0 6 H 30"
                className={styles[kind]}
              />
            </svg>
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
};
