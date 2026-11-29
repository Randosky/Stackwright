import { createAsyncThunk } from "@reduxjs/toolkit";

const unavailableStatus = 503;

/** Проверяет, может ли Rails выполнить запрос к PostgreSQL. */
export const checkPlatform = createAsyncThunk("welcome/checkPlatform", async (_: undefined, { signal }) => {
  const response = await fetch("/api/status", { cache: "no-store", headers: { Accept: "application/json" }, signal });
  const payload: unknown = await response.json();

  if (payload && typeof payload === "object" && "status" in payload) {
    if (response.ok && payload.status === "ready") {
      return "ready" as const;
    }

    if (response.status === unavailableStatus && payload.status === "unavailable") {
      return "unavailable" as const;
    }
  }

  throw new Error("Не удалось получить состояние платформы");
});
