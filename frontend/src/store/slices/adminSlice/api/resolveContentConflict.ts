import { createAsyncThunk } from "@reduxjs/toolkit";

import type { ContentDiff } from "../../../types";

import { mutation, requestJson } from "../../../api.client";
import type { RootState } from "../../../index";

/**
 * Разрешает конфликт редакции файлом или базой.
 *
 * @param {{ kind: string; slug: string; choice: "file" | "database" }} input Сторона, которую нужно оставить.
 * @returns {Promise<ContentDiff>} Состояние после разрешения.
 */
export const resolveContentConflict = createAsyncThunk<
  ContentDiff,
  { kind: string; slug: string; choice: "file" | "database" },
  { state: RootState }
>("admin/resolveContentConflict", (resolution, { getState, signal }) =>
  requestJson<ContentDiff>(
    "/api/admin/content/resolve",
    mutation(getState(), { method: "POST", signal, body: JSON.stringify({ resolution }) })
  )
);
