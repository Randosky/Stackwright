import { createAsyncThunk } from "@reduxjs/toolkit";

import type { Direction } from "../../../types";

import type { RootState } from "../../..";
import { mutation, requestJson } from "../../../api.client";

/** Создаёт образовательное направление. */
export const createDirection = createAsyncThunk<Direction, Omit<Direction, "id">, { state: RootState }>(
  "admin/createDirection",
  (input, { getState, signal }) =>
    requestJson<Direction>(
      "/api/admin/directions",
      mutation(getState(), { method: "POST", signal, body: JSON.stringify({ direction: input }) })
    )
);
