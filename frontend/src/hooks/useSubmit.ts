import { useRef, useState } from "react";

/**
 * Блокирует повторную отправку формы и показывает ошибки запроса.
 *
 * @returns {object} Функция отправки, ожидание и сообщение об ошибке.
 */
export const useSubmit = () => {
  const submitting = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (submit: () => Promise<unknown>) => {
    if (submitting.current) {
      return;
    }

    submitting.current = true;
    setBusy(true);
    setError("");

    try {
      await submit();
    } catch (failure: unknown) {
      const message =
        failure && typeof failure === "object" && "message" in failure && typeof failure.message === "string"
          ? failure.message
          : "Не удалось сохранить изменения";

      setError(message);
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  return { run, error, busy };
};
