import { createAsyncThunk } from "@reduxjs/toolkit";

import type { SearchItem } from "../exploreSlice.types";

import { requestJson } from "../../../api.client";

/**
 * Ищет по образовательным материалам и личным данным текущего ученика.
 *
 * @param {string} query Текст запроса.
 * @returns {Promise<{ items: SearchItem[] }>} Результаты поиска.
 */
export const searchExplore = createAsyncThunk<{ items: SearchItem[] }, string>(
  "explore/searchExplore",
  (query, { signal }) =>
    requestJson<{ items: SearchItem[] }>(`/api/explore/search?${new URLSearchParams({ q: query })}`, { signal })
);
