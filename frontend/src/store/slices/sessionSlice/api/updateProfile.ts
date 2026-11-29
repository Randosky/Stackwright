import { createAsyncThunk } from "@reduxjs/toolkit";

import type { Account } from "../../../types";

import type { RootState } from "../../..";
import { mutation, requestJson } from "../../../api.client";

/** Сохраняет имя и тему профиля. */
export const updateProfile = createAsyncThunk<Account, Pick<Account, "name" | "theme">, { state: RootState }>(
  "session/updateProfile",
  (input, { getState, signal }) =>
    requestJson<Account>(
      "/api/profile",
      mutation(getState(), { method: "PATCH", signal, body: JSON.stringify({ profile: input }) })
    )
);
