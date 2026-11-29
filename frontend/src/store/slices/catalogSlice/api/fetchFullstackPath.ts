import { createAsyncThunk } from "@reduxjs/toolkit";

import type { MapDetail } from "../../../types";

import { requestJson } from "../../../api.client";

/**
 * Загружает опубликованный маршрут Fullstack.
 *
 * @returns {Promise<MapDetail>} Карта и краткие темы.
 */
export const fetchFullstackPath = createAsyncThunk<MapDetail, void>("catalog/fetchFullstackPath", (_, { signal }) =>
  requestJson<MapDetail>("/api/paths/fullstack", { signal })
);
