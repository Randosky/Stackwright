import { createReducer } from "@reduxjs/toolkit";

import type { Session } from "../../types";

import type { RootState } from "../..";

import { fetchSession } from "./api/fetchSession";
import { login } from "./api/login";
import { logout } from "./api/logout";
import { register } from "./api/register";
import { updateProfile } from "./api/updateProfile";

type SessionState = Partial<Session> & { ready: boolean; error?: string };

export const sessionReducer = createReducer<SessionState>({ ready: false }, builder => {
  builder
    .addCase(fetchSession.pending, state => {
      state.error = undefined;
    })
    .addCase(fetchSession.fulfilled, (_, { payload }) => ({ ...payload, ready: true }))
    .addCase(fetchSession.rejected, (state, { error, meta }) => {
      if (!meta.aborted) {
        state.error = error.message;
      }
    })
    .addCase(login.fulfilled, (_, { payload }) => ({ ...payload, ready: true }))
    .addCase(register.fulfilled, (_, { payload }) => ({ ...payload, ready: true }))
    .addCase(logout.fulfilled, (_, { payload }) => ({ ...payload, ready: true }))
    .addCase(updateProfile.fulfilled, (state, { payload }) => {
      state.user = payload;
    });
});

/**
 * Возвращает текущий аккаунт и состояние инициализации сеанса.
 *
 * @param {RootState} state Корневое состояние приложения.
 * @returns {SessionState} Данные слайса.
 */
export const selectSession = (state: RootState) => state.session;
