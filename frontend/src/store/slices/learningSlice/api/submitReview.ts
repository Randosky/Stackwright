import { createAsyncThunk } from "@reduxjs/toolkit";

import type { ReviewRating, ReviewSchedule } from "../../../types";

import { mutation, requestJson } from "../../../api.client";
import type { RootState } from "../../../index";

/**
 * Записывает самооценку и сдвигает дату повторения.
 *
 * @param {{ topicId: number; rating: ReviewRating }} input Оценка понимания темы.
 * @returns {Promise<ReviewSchedule>} Новый интервал повторения.
 */
export const submitReview = createAsyncThunk<
  ReviewSchedule,
  { topicId: number; rating: ReviewRating },
  { state: RootState }
>("learning/submitReview", ({ topicId, rating }, { getState, signal }) =>
  requestJson<ReviewSchedule>(
    `/api/topics/${topicId}/review`,
    mutation(getState(), { method: "POST", signal, body: JSON.stringify({ review: { rating } }) })
  )
);
