import { createAsyncThunk } from "@reduxjs/toolkit";

import type { Recommendation } from "../../../types";

import { requestJson } from "../../../api.client";

/**
 * Загружает детерминированные рекомендации по прогрессу.
 *
 * @returns {Promise<Recommendation[]>} Причины и ссылки на следующие шаги.
 */
export const fetchRecommendations = createAsyncThunk<Recommendation[], void>(
  "learning/fetchRecommendations",
  async (_, { signal }) => {
    const payload = await requestJson<{ items: Recommendation[] }>("/api/recommendations", { signal });

    return payload.items;
  }
);
