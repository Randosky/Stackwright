import type { ExploreKind, SearchKind } from "../../store/slices/exploreSlice/exploreSlice.types";

export const exploreSearchInputId = "explore-search-input";

export const exploreLabels = {
  home: "Учебная лаборатория",
  introduction: "Проследите работу системы, разберите сбой и найдите связи между понятиями.",
  search: "Поиск",
  graph: "Карта знаний",
  graphDescription: "Выберите понятие и исследуйте его связи с другими материалами.",
  loading: "Загрузка материалов…",
  noMaterials: "В этом разделе пока нет опубликованных материалов.",
  notFound: "Опубликованный материал не найден.",
  related: "Связанные материалы",
  sources: "Источники",
  aliases: "Также встречается как ",
  open: "Открыть материал",
  back: "Учебная лаборатория",
};

export const groups: Record<ExploreKind, { title: string; singular: string; description: string }> = {
  simulation: {
    title: "Симуляторы",
    singular: "Симулятор",
    description: "Меняйте действия и наблюдайте, как меняется состояние системы.",
  },
  lab: {
    title: "Диагностика",
    singular: "Лабораторная работа",
    description: "Сопоставляйте симптомы с наблюдениями и проверяйте гипотезы.",
  },
  architecture: {
    title: "Архитектура",
    singular: "Архитектура",
    description: "Сравнивайте этапы развития системы и их компоненты.",
  },
  term: {
    title: "Энциклопедия",
    singular: "Термин",
    description: "Уточняйте технические понятия, сокращения и их связи.",
  },
  history: {
    title: "История технологий",
    singular: "История технологии",
    description: "Разберитесь, почему менялись инженерные подходы.",
  },
};

export const searchKindLabels: Record<SearchKind, string> = {
  topic: "Тема",
  roadmap: "Дорожная карта",
  direction: "Направление",
  milestone: "Этап TaskFlow",
  exercise: "Упражнение",
  note: "Заметка",
  bookmark: "Закладка",
  document: "Документация",
};
