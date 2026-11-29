import { createReducer } from "@reduxjs/toolkit";

import type { AdminCatalog } from "../../types";

import { logout } from "../sessionSlice/api/logout";

import { fetchAdminCatalog } from "./api/fetchAdminCatalog";

type AdminState = { data?: AdminCatalog };
export const adminReducer = createReducer<AdminState>({}, builder => {
  builder
    .addCase(fetchAdminCatalog.fulfilled, (_, { payload }) => ({ data: payload }))
    .addCase(logout.fulfilled, () => ({}));
});
