import { createAsyncThunk } from "@reduxjs/toolkit";

import type { MapDetail } from "../../../types";

import { requestJson } from "../../../api.client";

/** Загружает опубликованную дорожную карту. */
export const fetchRoadmap = createAsyncThunk<MapDetail, number>("catalog/fetchRoadmap", (id, { signal }) =>
  requestJson<MapDetail>(`/api/catalog/${id}`, { signal })
);
