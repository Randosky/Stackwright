import { createAsyncThunk } from "@reduxjs/toolkit";

import type { Exercise } from "../../../types";

import { mutation, requestJson } from "../../../api.client";
import type { RootState } from "../../../index";

/**
 * Открывает следующую подсказку задания.
 *
 * @param {{ topicId: number; exerciseId: string }} input Тема и задание.
 * @returns {Promise<Exercise>} Задание с новым уровнем подсказки.
 */
export const revealHint = createAsyncThunk<Exercise, { topicId: number; exerciseId: string }, { state: RootState }>(
  "learning/revealHint",
  ({ topicId, exerciseId }, { getState, signal }) =>
    requestJson<Exercise>(
      `/api/topics/${topicId}/exercises/${exerciseId}/hints`,
      mutation(getState(), { method: "POST", signal, body: "{}" })
    )
);
