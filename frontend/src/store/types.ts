export type Role = "student" | "admin";
export type Theme = "system" | "light" | "dark";
export type Account = { id: number; name: string; email: string; role: Role; theme: Theme };
export type Session = { user: Account | null; csrfToken: string };
export type Credentials = { email: string; password: string };
export type Registration = Credentials & { name: string };

export type Direction = { id: number; title: string; description: string };
export type Level = "fundamentals" | "practical" | "internals" | "engineering";
export type Edge = { from: number; to: number; kind: "required" | "recommended" | "related" };
export type TopicNode = { id: number; slug?: string; title: string; level: Level };
export type SourceDetail = {
  url: string;
  title: string;
  description: string;
  kind: string;
  language: string;
  checkedOn: string;
};
export type AcceptanceItem = { id: string; text: string };
export type ExerciseHint = { level: number; body: string };
export type Exercise = {
  id: string;
  goal: string;
  requirements: string[];
  context: string;
  constraints: string[];
  acceptance: AcceptanceItem[];
  hintCount: number;
  openedLevel: number;
  hints: ExerciseHint[];
  reference: string | null;
  checks: Record<string, boolean>;
};
export type QuizChoice = { id: string; text: string };
export type QuizQuestion = { id: string; kind: string; prompt: string; choices: QuizChoice[] };
export type QuizItem = { id: string; correct: boolean | null; explanation: string; relatedTopicSlugs: string[] };
export type QuizResult = { autoCorrect: number; autoTotal: number; items: QuizItem[] };
export type ReviewPrompt = { id: string; kind: string; prompt: string };
export type PrerequisiteLink = { slug: string; title: string; topicId: number };
export type Topic = TopicNode & {
  slug: string;
  body: string;
  sources: string[];
  sourceDetails: SourceDetail[];
  prerequisites: string[];
  missingPrerequisites: PrerequisiteLink[];
  exercises: Exercise[];
  questions: QuizQuestion[];
  reviewPrompts: ReviewPrompt[];
  number: number;
  publishedAt: string | null;
};
export type Roadmap = {
  id: number;
  slug: string;
  title: string;
  description: string;
  topicIds: number[];
  edges: Edge[];
  number: number;
  publishedAt: string | null;
};
export type Catalog = { directions: Direction[]; roadmaps: (Roadmap & { directionId: number })[] };
export type MapDetail = Roadmap & { topics: TopicNode[] };
export type ProgressStatus =
  "not_started" | "in_progress" | "theory_completed" | "practice_completed" | "mastered" | "needs_review";
export type LearningState = {
  topicId: number;
  title: string;
  status: ProgressStatus;
  theoryCompleted: boolean;
  practiceCompleted: boolean;
  bookmarked: boolean;
  note: string;
  reviewRequested?: boolean;
};
export type ReviewRating = "forgot" | "hard" | "remember" | "confident" | "postponed";
export type ReviewSchedule = {
  topicId: number;
  nextReviewOn: string;
  intervalDays: number;
  lastRating: ReviewRating | null;
  successCount: number;
  failureCount: number;
};
export type ReviewQueueItem = {
  topicId: number;
  title: string;
  nextReviewOn: string;
  lastRating: ReviewRating | null;
  prompts: ReviewPrompt[];
};
export type ReviewQueue = { due: ReviewQueueItem[]; later: ReviewQueueItem[] };
export type Recommendation = {
  code: string;
  text: string;
  topicId: number | null;
  title: string | null;
  milestoneSlug: string | null;
};
export type MilestoneProgress = {
  status: "not_started" | "in_progress" | "done";
  gitUrl: string;
  gitRef: string;
  checklistChecks: Record<string, boolean>;
};
export type Milestone = {
  slug: string;
  title: string;
  description: string;
  requirements: string;
  acceptance: AcceptanceItem[];
  testingNotes: string;
  checklist: AcceptanceItem[];
  knowledge: string[];
  hints: ExerciseHint[];
  hintCount: number;
  openedLevel: number;
  reference: string | null;
  progress: MilestoneProgress;
};
export type TaskflowProject = { overview: string; milestones: Milestone[] };
export type ContentEntry = { kind: string; slug: string; state: string; fields: string[] };
export type ContentDiff = { entries: ContentEntry[] };

export type DraftRecord<T> = { id: number; directionId: number; draft: T | null; published: T | null };
export type AdminCatalog = { directions: Direction[]; topics: DraftRecord<Topic>[]; roadmaps: DraftRecord<Roadmap>[] };
export type TopicInput = Pick<Topic, "title" | "level" | "body" | "sources">;
export type RoadmapInput = { title: string; description: string; topic_ids: number[]; edges: Edge[] };
export type DraftInput<T> = { id: number | null; directionId: number; values: T };
export type AdminDocument = "changelog" | "todo";
