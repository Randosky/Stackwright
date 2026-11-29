import { createAsyncThunk } from "@reduxjs/toolkit";

import type { ContentDiff } from "../../../types";

import { mutation, requestJson } from "../../../api.client";
import type { RootState } from "../../../index";

/**
 * Импортирует файлы content/ как черновики.
 *
 * @returns {Promise<ContentDiff>} Состояние после импорта.
 */
export const importContent = createAsyncThunk<ContentDiff, void, { state: RootState }>(
  "admin/importContent",
  (_, { getState, signal }) =>
    requestJson<ContentDiff>("/api/admin/content/import", mutation(getState(), { method: "POST", signal, body: "{}" }))
);
