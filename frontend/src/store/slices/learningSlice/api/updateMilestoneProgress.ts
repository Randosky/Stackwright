import { createAsyncThunk } from "@reduxjs/toolkit";

import type { Milestone, MilestoneProgress } from "../../../types";

import { mutation, requestJson } from "../../../api.client";
import type { RootState } from "../../../index";

/**
 * Сохраняет отметку контрольной точки и ссылку на свой репозиторий.
 *
 * @param {{ slug: string; progress: MilestoneProgress }} input Состояние точки.
 * @returns {Promise<Milestone>} Обновлённая контрольная точка.
 */
export const updateMilestoneProgress = createAsyncThunk<
  Milestone,
  { slug: string; progress: MilestoneProgress },
  { state: RootState }
>("learning/updateMilestoneProgress", ({ slug, progress }, { getState, signal }) =>
  requestJson<Milestone>(
    `/api/milestones/${slug}/progress`,
    mutation(getState(), {
      method: "PATCH",
      signal,
      body: JSON.stringify({
        progress: {
          status: progress.status,
          git_url: progress.gitUrl,
          git_ref: progress.gitRef,
          checklist_checks: progress.checklistChecks,
        },
      }),
    })
  )
);
