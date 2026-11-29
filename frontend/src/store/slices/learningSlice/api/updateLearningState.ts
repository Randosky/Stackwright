import { createAsyncThunk } from "@reduxjs/toolkit";

import type { LearningState } from "../../../types";

import type { RootState } from "../../..";
import { mutation, requestJson } from "../../../api.client";

/** Сохраняет персональное состояние темы. */
export const updateLearningState = createAsyncThunk<LearningState, Omit<LearningState, "title">, { state: RootState }>(
  "learning/updateLearningState",
  (input, { getState, signal }) =>
    requestJson<LearningState>(
      `/api/topics/${input.topicId}/learning_state`,
      mutation(getState(), {
        method: "PATCH",
        signal,
        body: JSON.stringify({
          state: {
            status: input.status,
            theory_completed: input.theoryCompleted,
            practice_completed: input.practiceCompleted,
            bookmarked: input.bookmarked,
            note: input.note,
          },
        }),
      })
    )
);
