import { createAsyncThunk } from "@reduxjs/toolkit";

import type { Catalog } from "../../../types";

import { requestJson } from "../../../api.client";

/** Загружает каталог опубликованных дорожных карт. */
export const fetchCatalog = createAsyncThunk<Catalog, void>("catalog/fetchCatalog", (_, { signal }) =>
  requestJson<Catalog>("/api/catalog", { signal })
);
