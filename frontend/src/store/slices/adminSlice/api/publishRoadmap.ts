import { createAsyncThunk } from "@reduxjs/toolkit";

import type { Roadmap } from "../../../types";

import type { RootState } from "../../..";
import { mutation, requestJson } from "../../../api.client";

/** Публикует сохранённый черновик. */
export const publishRoadmap = createAsyncThunk<Roadmap, number, { state: RootState }>(
  "admin/publishRoadmap",
  (input, { getState, signal }) =>
    requestJson<Roadmap>(`/api/admin/roadmaps/${input}/publish`, mutation(getState(), { method: "POST", signal }))
);
