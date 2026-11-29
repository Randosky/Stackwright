import { createAsyncThunk } from "@reduxjs/toolkit";

import type { ReviewQueue } from "../../../types";

import { requestJson } from "../../../api.client";

/**
 * Загружает темы, которые пора повторить, и отложенные.
 *
 * @returns {Promise<ReviewQueue>} Две очереди повторения.
 */
export const fetchReviewQueue = createAsyncThunk<ReviewQueue, void>("learning/fetchReviewQueue", (_, { signal }) =>
  requestJson<ReviewQueue>("/api/reviews", { signal })
);
