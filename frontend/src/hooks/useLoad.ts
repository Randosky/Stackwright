import { useEffect, useState } from "react";

type Pending<T> = { unwrap: () => Promise<T>; abort: () => void };
type LoadResult<T> = { data: T; error?: never } | { data?: never; error: string };

const messageFrom = (error: unknown) =>
  error && typeof error === "object" && "message" in error && typeof error.message === "string"
    ? error.message
    : "Не удалось загрузить данные";

/**
 * Запускает запрос при открытии экрана и отменяет его при уходе.
 *
 * @param {() => Pending<T>} start Мемоизированный вызов dispatch для нужного thunk.
 * @returns {LoadResult<T> | { data?: never; error?: never }} Результат запроса.
 */
export const useLoad = <T>(start: () => Pending<T>): LoadResult<T> | { data?: never; error?: never } => {
  const [result, setResult] = useState<LoadResult<T>>();

  useEffect(() => {
    const pending = start();
    let active = true;

    const load = async () => {
      try {
        const data = await pending.unwrap();

        if (active) {
          setResult({ data });
        }
      } catch (error: unknown) {
        if (active) {
          setResult({ error: messageFrom(error) });
        }
      }
    };

    void load();

    return () => {
      active = false;
      pending.abort();
    };
  }, [start]);

  return result ?? {};
};
