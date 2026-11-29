import { createAsyncThunk } from "@reduxjs/toolkit";

import type { TaskflowProject } from "../../../types";

import { requestJson } from "../../../api.client";

/**
 * Загружает обзор TaskFlow и опубликованные контрольные точки.
 *
 * @returns {Promise<TaskflowProject>} Текст обзора и точки.
 */
export const fetchTaskflow = createAsyncThunk<TaskflowProject, void>("catalog/fetchTaskflow", (_, { signal }) =>
  requestJson<TaskflowProject>("/api/projects/taskflow", { signal })
);
