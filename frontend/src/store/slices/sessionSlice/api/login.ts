import { createAsyncThunk } from "@reduxjs/toolkit";

import type { Credentials, Session } from "../../../types";

import type { RootState } from "../../..";
import { mutation, requestJson } from "../../../api.client";

/** Входит в существующий аккаунт. */
export const login = createAsyncThunk<Session, Credentials, { state: RootState }>(
  "session/login",
  (input, { getState, signal }) =>
    requestJson<Session>(
      "/api/session",
      mutation(getState(), { method: "POST", signal, body: JSON.stringify({ account: input }) })
    )
);
