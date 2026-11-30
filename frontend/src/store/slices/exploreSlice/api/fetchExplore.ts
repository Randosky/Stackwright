import { createAsyncThunk } from "@reduxjs/toolkit";

import type { ExploreItem } from "../exploreSlice.types";

import { requestJson } from "../../../api.client";

/**
 * Загружает доступные материалы учебных разделов.
 *
 * @returns {Promise<{ items: ExploreItem[] }>} Опубликованные материалы.
 */
export const fetchExplore = createAsyncThunk<{ items: ExploreItem[] }, void>("explore/fetchExplore", (_, { signal }) =>
  requestJson<{ items: ExploreItem[] }>("/api/explore", { signal })
);
