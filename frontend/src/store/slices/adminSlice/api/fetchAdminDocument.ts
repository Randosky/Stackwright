import { createAsyncThunk } from "@reduxjs/toolkit";

import type { AdminDocument } from "../../../types";

import { requestJson } from "../../../api.client";

/** Загружает доступный администратору проектный документ. */
export const fetchAdminDocument = createAsyncThunk<{ body: string }, AdminDocument>(
  "admin/fetchAdminDocument",
  (document, { signal }) => requestJson<{ body: string }>(`/api/admin/documents/${document}`, { signal })
);
