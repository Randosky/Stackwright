import { createAsyncThunk } from "@reduxjs/toolkit";

import { mutation, requestJson } from "../../../api.client";
import type { RootState } from "../../../index";

/**
 * Публикует черновики, пришедшие из файлов.
 *
 * @returns {Promise<number>} Число опубликованных редакций.
 */
export const publishImportedContent = createAsyncThunk<number, void, { state: RootState }>(
  "admin/publishImportedContent",
  async (_, { getState, signal }) => {
    const payload = await requestJson<{ published: number }>(
      "/api/admin/content/publish",
      mutation(getState(), { method: "POST", signal, body: "{}" })
    );

    return payload.published;
  }
);
