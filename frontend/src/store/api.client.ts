import type { RootState } from "./index";

/**
 * Заголовки и обработка ошибок для JSON API Rails.
 *
 * @param {string} path Относительный URL API.
 * @param {RequestInit} options Параметры Fetch.
 * @returns {Promise<T>} Данные успешного ответа.
 */
export const requestJson = async <T>(path: string, options: RequestInit): Promise<T> => {
  const headers = new Headers(options.headers);

  headers.set("Accept", "application/json");
  const response = await fetch(path, { ...options, cache: "no-store", headers });
  const payload: unknown = await response.json();

  if (!response.ok) {
    const message =
      payload && typeof payload === "object" && "error" in payload && typeof payload.error === "string"
        ? payload.error
        : "Не удалось выполнить запрос";

    throw new Error(message);
  }

  return payload as T;
};

/**
 * Подготавливает параметры изменяющего запросa к Rails.
 *
 * @param {RootState} state Состояние сеанса с CSRF-токеном.
 * @param {RequestInit} options Метод, сигнал и необязательное JSON-тело.
 * @returns {RequestInit} Параметры с заголовками JSON и CSRF.
 */
export const mutation = (state: RootState, options: RequestInit): RequestInit => {
  const token = state.session.csrfToken;

  if (!token) {
    throw new Error("Сеанс ещё загружается. Повторите действие.");
  }

  return { ...options, headers: { "Content-Type": "application/json", "X-CSRF-Token": token } };
};
