import { useCallback } from "react";

import { useLoad } from "../../hooks/useLoad";
import { useAppDispatch, useAppSelector } from "../../store";
import { selectExploreItems } from "../../store/slices/exploreSlice";
import { fetchExplore } from "../../store/slices/exploreSlice/api/fetchExplore";

/**
 * Подключает страницы каталога к общему источнику материалов.
 *
 * @returns {{ items?: ExploreItem[], error?: string }} Сохранённые материалы и ошибка обновления.
 */
export const useExplore = () => {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectExploreItems);
  const { error } = useLoad(useCallback(() => dispatch(fetchExplore()), [dispatch]));

  return { items, error };
};
