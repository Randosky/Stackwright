import { createAsyncThunk } from "@reduxjs/toolkit";

import type { Milestone } from "../../../types";

import { mutation, requestJson } from "../../../api.client";
import type { RootState } from "../../../index";

/**
 * Открывает следующую подсказку контрольной точки.
 *
 * @param {string} slug Стабильный идентификатор точки.
 * @returns {Promise<Milestone>} Точка с новым уровнем подсказки.
 */
export const revealMilestoneHint = createAsyncThunk<Milestone, string, { state: RootState }>(
  "learning/revealMilestoneHint",
  (slug, { getState, signal }) =>
    requestJson<Milestone>(
      `/api/milestones/${slug}/hints`,
      mutation(getState(), { method: "POST", signal, body: "{}" })
    )
);
