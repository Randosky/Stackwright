import { createAsyncThunk } from "@reduxjs/toolkit";

import type { QuizResult } from "../../../types";

import { mutation, requestJson } from "../../../api.client";
import type { RootState } from "../../../index";

/**
 * Отправляет ответы теста и получает разбор.
 *
 * @param {{ topicId: number; answers: Record<string, string | string[]> }} input Ответы по идентификаторам вопросов.
 * @returns {Promise<QuizResult>} Число автоматических совпадений и объяснения.
 */
export const submitQuiz = createAsyncThunk<
  QuizResult,
  { topicId: number; answers: Record<string, string | string[]> },
  { state: RootState }
>("learning/submitQuiz", ({ topicId, answers }, { getState, signal }) =>
  requestJson<QuizResult>(
    `/api/topics/${topicId}/assessments`,
    mutation(getState(), { method: "POST", signal, body: JSON.stringify({ answers }) })
  )
);
