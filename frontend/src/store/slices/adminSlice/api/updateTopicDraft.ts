import { createAsyncThunk } from "@reduxjs/toolkit";

import type { DraftInput, Topic, TopicInput } from "../../../types";

import type { RootState } from "../../..";
import { mutation, requestJson } from "../../../api.client";

/** Сохраняет черновик образовательного материала. */
export const updateTopicDraft = createAsyncThunk<Topic, DraftInput<TopicInput>, { state: RootState }>(
  "admin/updateTopicDraft",
  (input, { getState, signal }) =>
    requestJson<Topic>(
      `/api/admin/topics/${input.id}`,
      mutation(getState(), {
        method: "PATCH",
        signal,
        body: JSON.stringify({ direction_id: input.directionId, topic: input.values }),
      })
    )
);
