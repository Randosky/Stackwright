import { createAsyncThunk } from "@reduxjs/toolkit";

import type { ContentDiff } from "../../../types";

import { mutation, requestJson } from "../../../api.client";
import type { RootState } from "../../../index";

/**
 * Записывает опубликованные и черновые материалы обратно в content/.
 *
 * @returns {Promise<ContentDiff>} Состояние после экспорта.
 */
export const exportContent = createAsyncThunk<ContentDiff, void, { state: RootState }>(
  "admin/exportContent",
  (_, { getState, signal }) =>
    requestJson<ContentDiff>("/api/admin/content/export", mutation(getState(), { method: "POST", signal, body: "{}" }))
);
