import { useEffect } from "react";

import { useLocation } from "react-router";

/**
 * Перемещает фокус к результату поиска после загрузки страницы.
 *
 * @param {boolean} ready Данные страницы уже отображены.
 * @returns {void}
 */
export const useFragmentTarget = (ready: boolean) => {
  const { hash } = useLocation();

  useEffect(() => {
    if (!ready || !hash) return;

    const target = document.getElementById(hash.slice(1));

    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "start" });
  }, [hash, ready]);
};
