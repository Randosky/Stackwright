import { createAsyncThunk } from "@reduxjs/toolkit";

import type { DraftInput, Roadmap, RoadmapInput } from "../../../types";

import type { RootState } from "../../..";
import { mutation, requestJson } from "../../../api.client";

/** Сохраняет черновик образовательного материала. */
export const createRoadmapDraft = createAsyncThunk<Roadmap, DraftInput<RoadmapInput>, { state: RootState }>(
  "admin/createRoadmapDraft",
  (input, { getState, signal }) =>
    requestJson<Roadmap>(
      "/api/admin/roadmaps",
      mutation(getState(), {
        method: "POST",
        signal,
        body: JSON.stringify({ direction_id: input.directionId, roadmap: input.values }),
      })
    )
);
