import { createAsyncThunk } from "@reduxjs/toolkit";

import type { Session } from "../../../types";

import type { RootState } from "../../..";
import { mutation, requestJson } from "../../../api.client";

/** Завершает текущий сеанс. */
export const logout = createAsyncThunk<Session, void, { state: RootState }>(
  "session/logout",
  (_, { getState, signal }) => requestJson<Session>("/api/session", mutation(getState(), { method: "DELETE", signal }))
);
