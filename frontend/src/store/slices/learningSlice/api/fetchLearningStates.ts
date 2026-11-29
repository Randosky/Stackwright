import { createAsyncThunk } from "@reduxjs/toolkit";

import type { LearningState } from "../../../types";

import { requestJson } from "../../../api.client";

/** Загружает персональный прогресс, заметки и закладки. */
export const fetchLearningStates = createAsyncThunk<LearningState[], void>(
  "learning/fetchLearningStates",
  (_, { signal }) => requestJson<LearningState[]>("/api/learning_states", { signal })
);
