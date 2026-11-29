import { createAsyncThunk } from "@reduxjs/toolkit";

import type { ContentDiff } from "../../../types";

import { requestJson } from "../../../api.client";

/**
 * Загружает различия файлов контента и базы.
 *
 * @returns {Promise<ContentDiff>} Записи сравнения.
 */
export const fetchContentDiff = createAsyncThunk<ContentDiff, void>("admin/fetchContentDiff", (_, { signal }) =>
  requestJson<ContentDiff>("/api/admin/content/diff", { signal })
);
