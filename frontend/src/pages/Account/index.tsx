import type { FormEvent } from "react";

import { Link, Navigate } from "react-router";

import type { Account, Theme } from "../../store/types";

import styles from "./Account.module.scss";

import { useSubmit } from "../../hooks/useSubmit";
import { useAppDispatch, useAppSelector } from "../../store";
import { selectSession } from "../../store/slices/sessionSlice";
import { login } from "../../store/slices/sessionSlice/api/login";
import { register } from "../../store/slices/sessionSlice/api/register";
import { updateProfile } from "../../store/slices/sessionSlice/api/updateProfile";

const labels = {
  login: "Войти",
  register: "Создать аккаунт",
  loginPrompt: "Уже есть аккаунт?",
  registerPrompt: "Новый пользователь?",
  name: "Имя",
  email: "Электронная почта",
  password: "Пароль",
  passwordHelp: "Не менее 12 символов",
  profile: "Профиль",
  theme: "Тема интерфейса",
  system: "Системная",
  light: "Светлая",
  dark: "Тёмная",
  save: "Сохранить",
  student: "Ученик",
  admin: "Администратор",
};
const minimumPasswordLength = 12;

type AccountPageProps = { mode: "login" | "register" };

/** Показывает форму входа или регистрации. */
export const AccountPage = ({ mode }: AccountPageProps) => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(selectSession);
  const { run, error, busy } = useSubmit();
  const signingUp = mode === "register";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const credentials = { email: String(fields.get("email")), password: String(fields.get("password")) };

    void run(() => {
      if (signingUp) {
        return dispatch(register({ ...credentials, name: String(fields.get("name")) })).unwrap();
      }

      return dispatch(login(credentials)).unwrap();
    });
  };

  if (user) {
    return (
      <Navigate
        to="/catalog"
        replace
      />
    );
  }

  return (
    <section className={styles.panel}>
      <h1>{labels[mode]}</h1>
      <form
        className={styles.form}
        onSubmit={handleSubmit}
      >
        {signingUp && (
          <label>
            {labels.name}
            <input
              name="name"
              autoComplete="name"
              required
            />
          </label>
        )}
        <label>
          {labels.email}
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
          />
        </label>
        <label>
          {labels.password}
          <input
            name="password"
            type="password"
            autoComplete={signingUp ? "new-password" : "current-password"}
            minLength={signingUp ? minimumPasswordLength : undefined}
            required
          />
          {signingUp && <small>{labels.passwordHelp}</small>}
        </label>
        {error && <p role="alert">{error}</p>}
        <button
          type="submit"
          disabled={busy}
        >
          {labels[mode]}
        </button>
      </form>
      <p className={styles.switch}>
        {signingUp ? labels.loginPrompt : labels.registerPrompt}{" "}
        <Link to={signingUp ? "/login" : "/register"}>{labels[signingUp ? "login" : "register"]}</Link>
      </p>
    </section>
  );
};

type ProfilePageProps = { user: Account };

/** Позволяет изменить имя и тему текущего пользователя. */
export const ProfilePage = ({ user }: ProfilePageProps) => {
  const dispatch = useAppDispatch();
  const { run, error, busy } = useSubmit();

  const profileDetails = `${user.email} · ${labels[user.role]}`;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const theme = fields.get("theme");

    if (theme === "system" || theme === "light" || theme === "dark") {
      void run(() =>
        dispatch(updateProfile({ name: String(fields.get("name")), theme: theme satisfies Theme })).unwrap()
      );
    }
  };

  return (
    <section className={styles.panel}>
      <h1>{labels.profile}</h1>
      <p>{profileDetails}</p>
      <form
        className={styles.form}
        onSubmit={handleSubmit}
      >
        <label>
          {labels.name}
          <input
            name="name"
            defaultValue={user.name}
            required
          />
        </label>
        <label>
          {labels.theme}
          <select
            name="theme"
            defaultValue={user.theme}
          >
            <option value="system">{labels.system}</option>
            <option value="light">{labels.light}</option>
            <option value="dark">{labels.dark}</option>
          </select>
        </label>
        {error && <p role="alert">{error}</p>}
        <button
          type="submit"
          disabled={busy}
        >
          {labels.save}
        </button>
      </form>
    </section>
  );
};
