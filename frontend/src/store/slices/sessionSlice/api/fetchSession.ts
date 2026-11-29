import { createAsyncThunk } from "@reduxjs/toolkit";

import type { Session } from "../../../types";

import { requestJson } from "../../../api.client";

/** Загружает аккаунт и CSRF-токен текущего сеанса. */
export const fetchSession = createAsyncThunk<Session, void>("session/fetchSession", (_, { signal }) =>
  requestJson<Session>("/api/session", { signal })
);
