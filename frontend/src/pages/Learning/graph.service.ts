import type { Edge, TopicNode } from "../../store/types";

export const graphDimensions = {
  minimumWidth: 600,
  marginX: 36,
  marginY: 34,
  spacingX: 244,
  spacingY: 128,
  nodeWidth: 200,
  nodeHeight: 74,
  cornerRadius: 14,
  titleX: 14,
  titleY: 24,
  statusY: 55,
  titleLineLength: 25,
  lineSpacing: 16,
};

type PositionedNode = { topic: TopicNode; x: number; y: number };

/**
 * Раскладывает темы сверху вниз по обязательным зависимостям.
 *
 * @param {TopicNode[]} topics Темы в порядке, заданном дорожной картой.
 * @param {Edge[]} edges Связи между видимыми темами.
 * @returns {{ nodes: Map<number, PositionedNode>, width: number, height: number }} Геометрия узлов.
 */
export const layoutGraph = (topics: TopicNode[], edges: Edge[]) => {
  const ranks = new Map(topics.map(topic => [topic.id, 0]));
  const required = edges.filter(edge => edge.kind === "required");

  for (let pass = 0; pass < topics.length; pass += 1) {
    let hasChanges = false;

    for (const edge of required) {
      const nextRank = (ranks.get(edge.from) ?? 0) + 1;

      if (nextRank > (ranks.get(edge.to) ?? 0)) {
        ranks.set(edge.to, nextRank);
        hasChanges = true;
      }
    }

    if (!hasChanges) break;
  }

  const rows = new Map<number, TopicNode[]>();

  for (const topic of topics) {
    const rank = ranks.get(topic.id) ?? 0;
    const row = rows.get(rank) ?? [];

    row.push(topic);
    rows.set(rank, row);
  }

  const maxColumns = Math.max(1, ...Array.from(rows.values(), row => row.length));
  const { marginX, marginY, spacingX, spacingY, minimumWidth, nodeWidth, nodeHeight } = graphDimensions;
  const width = Math.max(minimumWidth, marginX * 2 + (maxColumns - 1) * spacingX + nodeWidth);
  const height = marginY * 2 + Math.max(0, ...rows.keys()) * spacingY + nodeHeight;
  const nodes = new Map<number, PositionedNode>();

  for (const [rank, row] of rows) {
    const rowWidth = (row.length - 1) * spacingX + nodeWidth;
    const start = (width - rowWidth) / 2;

    for (const [column, topic] of row.entries()) {
      nodes.set(topic.id, { topic, x: start + column * spacingX, y: marginY + rank * spacingY });
    }
  }

  return { nodes, width, height };
};

/**
 * Разделяет название узла на две строки для отображения в SVG.
 *
 * @param {string} title Название темы.
 * @returns {string[]} До двух строк подписи.
 */
export const formatGraphTitle = (title: string): string[] => {
  const limit = graphDimensions.titleLineLength;

  if (title.length <= limit) return [title];

  const space = title.lastIndexOf(" ", limit);
  const split = space > limit / 2 ? space : limit;
  const rest = title.slice(split).trim();
  const second = rest.length > limit ? `${rest.slice(0, limit - 1)}…` : rest;

  return [title.slice(0, split), second];
};

type Point = { x: number; y: number };
const edgeInset = 6;

/**
 * Строит линию между ближайшими сторонами узлов.
 *
 * @param {Point} source Координаты начала связи.
 * @param {Point} target Координаты конца связи.
 * @returns {{ x1: number, x2: number, y1: number, y2: number }} Координаты линии.
 */
export const makeEdgeLine = (source: Point, target: Point) => {
  const { nodeWidth, nodeHeight } = graphDimensions;

  if (target.y === source.y) {
    const right = target.x > source.x;

    return {
      x1: source.x + (right ? nodeWidth : 0),
      x2: target.x + (right ? -edgeInset : nodeWidth + edgeInset),
      y1: source.y + nodeHeight / 2,
      y2: target.y + nodeHeight / 2,
    };
  }

  const down = target.y > source.y;

  return {
    x1: source.x + nodeWidth / 2,
    x2: target.x + nodeWidth / 2,
    y1: source.y + (down ? nodeHeight : 0),
    y2: target.y + (down ? -edgeInset : nodeHeight + edgeInset),
  };
};
