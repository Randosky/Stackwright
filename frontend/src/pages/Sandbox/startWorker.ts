import workerAsset from "./sandbox.worker?worker&url";

type WorkerExecution = { worker: Worker; stop: () => void };

/**
 * Запускает доверенный интерпретатор с учётом отдельного origin Vite.
 *
 * @returns {WorkerExecution} Worker и освобождение связанных ресурсов.
 */
export const startWorker = (): WorkerExecution => {
  const source = new URL(workerAsset, import.meta.url);

  if (source.origin === window.location.origin) {
    const worker = new Worker(source, { type: "module" });

    return { worker, stop: () => worker.terminate() };
  }

  // Междоменный модуль загружается с Vite, а точка входа Worker имеет origin страницы.
  const loader = new Blob([`import ${JSON.stringify(source.href)};`], { type: "text/javascript" });
  const url = URL.createObjectURL(loader);

  try {
    const worker = new Worker(url, { type: "module" });
    const stop = () => {
      worker.terminate();
      URL.revokeObjectURL(url);
    };

    return { worker, stop };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
};
