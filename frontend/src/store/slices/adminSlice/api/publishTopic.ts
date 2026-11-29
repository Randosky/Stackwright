import { createAsyncThunk } from "@reduxjs/toolkit";

import type { Topic } from "../../../types";

import type { RootState } from "../../..";
import { mutation, requestJson } from "../../../api.client";

/** Публикует сохранённый черновик. */
export const publishTopic = createAsyncThunk<Topic, number, { state: RootState }>(
  "admin/publishTopic",
  (input, { getState, signal }) =>
    requestJson<Topic>(`/api/admin/topics/${input}/publish`, mutation(getState(), { method: "POST", signal }))
);
