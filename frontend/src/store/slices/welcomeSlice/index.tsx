import { createReducer } from "@reduxjs/toolkit";

import type { RootState } from "../..";

import { checkPlatform } from "./api/platformStatus";

export type PlatformStatus = "idle" | "checking" | "ready" | "unavailable" | "error";

export const welcomeReducer = createReducer<PlatformStatus>("idle", builder => {
  builder
    .addCase(checkPlatform.pending, () => "checking")
    .addCase(checkPlatform.fulfilled, (_, { payload }) => payload)
    .addCase(checkPlatform.rejected, (status, { meta }) => (meta.aborted ? status : "error"));
});

/**
 * Возвращает результат проверки платформы для стартовой страницы.
 *
 * @param {RootState} state Корневое состояние приложения.
 * @returns {PlatformStatus} Данные слайса.
 */
export const selectPlatformStatus = (state: RootState) => state.welcome;
