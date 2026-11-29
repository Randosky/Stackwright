import { createAsyncThunk } from "@reduxjs/toolkit";

import type { DraftInput, Topic, TopicInput } from "../../../types";

import type { RootState } from "../../..";
import { mutation, requestJson } from "../../../api.client";

/** Сохраняет черновик образовательного материала. */
export const createTopicDraft = createAsyncThunk<Topic, DraftInput<TopicInput>, { state: RootState }>(
  "admin/createTopicDraft",
  (input, { getState, signal }) =>
    requestJson<Topic>(
      "/api/admin/topics",
      mutation(getState(), {
        method: "POST",
        signal,
        body: JSON.stringify({ direction_id: input.directionId, topic: input.values }),
      })
    )
);
