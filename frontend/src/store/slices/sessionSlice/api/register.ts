import { createAsyncThunk } from "@reduxjs/toolkit";

import type { Registration, Session } from "../../../types";

import type { RootState } from "../../..";
import { mutation, requestJson } from "../../../api.client";

/** Регистрирует новый аккаунт ученика. */
export const register = createAsyncThunk<Session, Registration, { state: RootState }>(
  "session/register",
  (input, { getState, signal }) =>
    requestJson<Session>(
      "/api/register",
      mutation(getState(), { method: "POST", signal, body: JSON.stringify({ account: input }) })
    )
);
