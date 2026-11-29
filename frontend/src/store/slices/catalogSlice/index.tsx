import { createReducer } from "@reduxjs/toolkit";

import type { Catalog } from "../../types";

import { logout } from "../sessionSlice/api/logout";

import { fetchCatalog } from "./api/fetchCatalog";

type CatalogState = { data?: Catalog };
export const catalogReducer = createReducer<CatalogState>({}, builder => {
  builder
    .addCase(fetchCatalog.fulfilled, (_, { payload }) => ({ data: payload }))
    .addCase(logout.fulfilled, () => ({}));
});
