import { createAsyncThunk } from "@reduxjs/toolkit";

import type { Topic } from "../../../types";

import { requestJson } from "../../../api.client";

/** Загружает опубликованную тему. */
export const fetchTopic = createAsyncThunk<Topic, number>("catalog/fetchTopic", (id, { signal }) =>
  requestJson<Topic>(`/api/topics/${id}`, { signal })
);
