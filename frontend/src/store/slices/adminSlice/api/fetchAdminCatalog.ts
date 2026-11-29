import { createAsyncThunk } from "@reduxjs/toolkit";

import type { AdminCatalog } from "../../../types";

import { requestJson } from "../../../api.client";

/** Загружает направления, карты и редакции тем для администратора. */
export const fetchAdminCatalog = createAsyncThunk<AdminCatalog, void>("admin/fetchAdminCatalog", (_, { signal }) =>
  requestJson<AdminCatalog>("/api/admin/catalog", { signal })
);
