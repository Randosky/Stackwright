export const exploreKinds = ["simulation", "lab", "architecture", "term", "history"] as const;
export type ExploreKind = (typeof exploreKinds)[number];

export type SimulationAction = { label: string; target: string };
export type SimulationState = {
  id: string;
  title: string;
  detail: string;
  values: Record<string, string>;
  actions: SimulationAction[];
};
export type SimulationData = { initial: string; states: SimulationState[] };

export type LabData = {
  symptoms: string[];
  expected: string;
  evidence: { title: string; body: string }[];
  hints: string[];
  choices: { label: string; feedback: string; correct: boolean }[];
};

export type ArchitectureNode = { id: string; label: string; detail: string };
export type ArchitectureEdge = { from: string; to: string; label: string };
export type ArchitectureStage = {
  title: string;
  reason: string;
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
};
export type ReferenceData = { aliases?: string[]; sources?: string[]; relatedTopics?: string[] };

type ExploreData = {
  simulation: SimulationData;
  lab: LabData;
  architecture: { stages: ArchitectureStage[] };
  term: ReferenceData;
  history: ReferenceData;
};

type Entry = { slug: string; title: string; summary: string; body: string; related: string[] };

export type ExploreItem = {
  [Kind in ExploreKind]: Entry & { kind: Kind; data: ExploreData[Kind] };
}[ExploreKind];

export type SearchKind =
  "topic" | "roadmap" | "direction" | "milestone" | "exercise" | "note" | "bookmark" | "document";
export type SearchItem =
  ExploreItem | (Entry & { kind: SearchKind; data: { href: string; level?: string; status?: string; match?: string } });
