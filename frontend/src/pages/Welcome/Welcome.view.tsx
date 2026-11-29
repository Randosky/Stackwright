import styles from "./Welcome.module.scss";

import type { PlatformStatus } from "../../store/slices/welcomeSlice";

type WelcomeProps = { platformStatus: PlatformStatus; onRetry: () => void };

const labels = {
  context: "Практикум по фулстек-разработке",
  title: "От первого скрипта до своего приложения",
  description:
    "Разберись, как связаны интерфейс, сервер, база данных и инфраструктура. Применяй знания в своём проекте TaskFlow.",
  status: "Состояние платформы",
  retry: "Проверить снова",
};
const statusLabels = {
  idle: "Ожидает проверки",
  checking: "Проверяем подключение",
  ready: "Платформа подключена к базе данных",
  unavailable: "База данных недоступна",
  error: "Не удалось получить ответ платформы",
} satisfies Record<PlatformStatus, string>;

/** Отображает назначение Stackwright и состояние подключения. */
export const WelcomeView = ({ platformStatus, onRetry }: WelcomeProps) => (
  <div className={styles.welcome}>
    <section
      className={styles.hero}
      aria-labelledby="welcome-title"
    >
      <p className={styles.context}>{labels.context}</p>
      <h1 id="welcome-title">{labels.title}</h1>
      <p className={styles.description}>{labels.description}</p>
    </section>

    <section
      className={styles.status}
      aria-labelledby="platform-status-title"
    >
      <div>
        <h2 id="platform-status-title">{labels.status}</h2>
        <p
          role="status"
          className={styles.statusMessage}
        >
          <span
            className={styles.indicator}
            data-state={platformStatus}
            aria-hidden="true"
          />
          {statusLabels[platformStatus]}
        </p>
      </div>
      <button
        className={styles.button}
        type="button"
        id="platform-status-refresh"
        onClick={onRetry}
        disabled={platformStatus === "checking"}
      >
        {labels.retry}
      </button>
    </section>
  </div>
);
