import { createAsyncThunk } from "@reduxjs/toolkit";

import type { Exercise } from "../../../types";

import { mutation, requestJson } from "../../../api.client";
import type { RootState } from "../../../index";

/**
 * Сохраняет самопроверку критериев задания.
 *
 * @param {{ topicId: number; exerciseId: string; checks: Record<string, boolean> }} input Отмеченные критерии.
 * @returns {Promise<Exercise>} Задание с сохранёнными отметками.
 */
export const saveExerciseChecks = createAsyncThunk<
  Exercise,
  { topicId: number; exerciseId: string; checks: Record<string, boolean> },
  { state: RootState }
>("learning/saveExerciseChecks", ({ topicId, exerciseId, checks }, { getState, signal }) =>
  requestJson<Exercise>(
    `/api/topics/${topicId}/exercises/${exerciseId}/checks`,
    mutation(getState(), { method: "PATCH", signal, body: JSON.stringify({ checks }) })
  )
);
