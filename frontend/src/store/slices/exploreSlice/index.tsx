import { createReducer } from "@reduxjs/toolkit";

import type { ExploreItem } from "./exploreSlice.types";

import type { RootState } from "../..";
import { logout } from "../sessionSlice/api/logout";

import { fetchExplore } from "./api/fetchExplore";

type ExploreState = { items?: ExploreItem[] };

export const exploreReducer = createReducer<ExploreState>({}, builder => {
  builder
    .addCase(fetchExplore.fulfilled, (_, { payload }) => ({ items: payload.items }))
    .addCase(logout.fulfilled, () => ({}));
});

/**
 * Возвращает доступные учебные эксперименты и справочные материалы.
 *
 * @param {RootState} state Состояние приложения.
 * @returns {ExploreItem[] | undefined} Последний успешно загруженный каталог.
 */
export const selectExploreItems = (state: RootState) => state.explore.items;
