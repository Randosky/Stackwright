import type { Edge, LearningState, Level, ProgressStatus } from "../../store/types";

export const levelLabels: Record<Level, string> = {
  fundamentals: "Основы",
  practical: "Применение",
  internals: "Внутреннее устройство",
  engineering: "Инженерные решения",
};

export const statusLabels: Record<ProgressStatus, string> = {
  not_started: "Не начато",
  in_progress: "В процессе",
  theory_completed: "Теория пройдена",
  practice_completed: "Практика пройдена",
  mastered: "Освоено",
  needs_review: "На повторение",
};

export const edgeLabels: Record<Edge["kind"], string> = {
  required: "Обязательная связь",
  recommended: "Рекомендуемая связь",
  related: "Связанные темы",
};

export const defaultLearningState: Omit<LearningState, "topicId" | "title"> = {
  status: "not_started",
  theoryCompleted: false,
  practiceCompleted: false,
  bookmarked: false,
  note: "",
};

export const learningText = {
  loading: "Загружаем…",
  catalog: "Дорожные карты",
  emptyCatalog: "Опубликованных карт пока нет.",
  emptyDirection: "В этом направлении пока нет опубликованных карт.",
  emptyProgress: "Отмечайте этапы изучения на странице темы. Здесь появится ваш прогресс.",
  emptyNotes: "Добавьте заметку на странице темы. Она появится здесь.",
  emptyBookmarks: "Добавьте тему в закладки, чтобы вернуться к ней позже.",
  catalogBack: "К дорожным картам",
  levels: "Глубина изучения",
  allLevels: "Все уровни",
  search: "Поиск по темам",
  searchPlaceholder: "Название темы",
  filtered: "Нет тем, подходящих под фильтры.",
  zoomIn: "Приблизить",
  zoomOut: "Отдалить",
  fit: "Вписать граф",
  scroll: "Прокручивайте область, чтобы перемещаться по карте. Узлы открывают страницы тем.",
  list: "Темы списком",
  graph: "Граф тем",
  viewport: "Область дорожной карты",
  prerequisites: "Предварительные темы",
  sources: "Источники",
  stateTitle: "Моё обучение",
  theory: "Теория пройдена",
  practice: "Практика пройдена",
  bookmark: "Добавить в закладки",
  note: "Личная заметка",
  status: "Статус",
  save: "Сохранить",
  saving: "Сохраняем…",
  saved: "Сохранено",
  invalid: "Страница не найдена.",
  version: "Редакция",
  practiceTitle: "Практическое задание",
  hint: "Следующая подсказка",
  reference: "Эталонное решение",
  quizTitle: "Проверка",
  quizSubmit: "Проверить ответы",
  reviewTitle: "Повторение",
  missingPrerequisites: "Перед этой темой полезно изучить",
  reviewRequested: "Материал заметно обновлён. Имеет смысл пройти его ещё раз.",
  pathTitle: "Путь во Fullstack",
  taskflowTitle: "TaskFlow",
  reviewPageTitle: "Повторение",
  reviewToday: "Сегодня",
  reviewLater: "Отложено",
  reviewEmpty: "Список пуст.",
  milestoneStatus: "Статус",
  milestoneNotStarted: "Не начато",
  milestoneInProgress: "В работе",
  milestoneDone: "Сделано",
  repositoryUrl: "URL репозитория",
  repositoryRef: "Коммит, тег или ветка",
  forgot: "Не помню",
  hard: "Сложно",
  remember: "Помню",
  confident: "Уверенно знаю",
  postpone: "Отложить",
  selfCheck: "Оцените самостоятельно",
  matched: "Совпало",
  missed: "Не совпало",
};

export const maxHintLevel = 6;

export const quizSummary = (correct: number, total: number) => `Автоматически совпало ${correct} из ${total}.`;

export const reviewSummary = (date: string, successCount: number) =>
  `Следующее повторение ${date}. Успешных повторений: ${successCount}.`;

export const personalText = {
  progress: { title: "Мой прогресс", empty: learningText.emptyProgress },
  notes: { title: "Мои заметки", empty: learningText.emptyNotes },
  bookmarks: { title: "Закладки", empty: learningText.emptyBookmarks },
};
