import { createReducer } from "@reduxjs/toolkit";

import type { LearningState } from "../../types";

import type { RootState } from "../..";
import { logout } from "../sessionSlice/api/logout";

import { fetchLearningStates } from "./api/fetchLearningStates";
import { updateLearningState } from "./api/updateLearningState";

export const learningReducer = createReducer<LearningState[]>([], builder => {
  builder
    .addCase(fetchLearningStates.fulfilled, (_, { payload }) => payload)
    .addCase(updateLearningState.fulfilled, (states, { payload }) => [
      payload,
      ...states.filter(state => state.topicId !== payload.topicId),
    ])
    .addCase(logout.fulfilled, () => []);
});

/**
 * Возвращает сохранённые статусы, закладки и заметки текущего пользователя.
 *
 * @param {RootState} state Корневое состояние приложения.
 * @returns {LearningState[]} Данные слайса.
 */
export const selectLearningStates = (state: RootState) => state.learning;
