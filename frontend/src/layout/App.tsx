import { Suspense, lazy, useEffect } from "react";

import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from "react-router";

import { exploreSearchInputId } from "../pages/Explore/explore.config";

import styles from "./App.module.scss";

import { useSubmit } from "../hooks/useSubmit";
import { AccountPage, ProfilePage } from "../pages/Account";
import { AdminContentPage, AdminDocumentPage, AdminPage } from "../pages/Admin";
import { Dashboard } from "../pages/Dashboard";
import {
  CatalogPage,
  FullstackPathPage,
  PersonalPage,
  ReviewPage,
  RoadmapPage,
  TaskFlowPage,
  TopicPage,
} from "../pages/Learning";
import { WelcomeContainer } from "../pages/Welcome/Welcome.container";
import { useAppDispatch, useAppSelector } from "../store";
import { selectSession } from "../store/slices/sessionSlice";
import { fetchSession } from "../store/slices/sessionSlice/api/fetchSession";
import { logout } from "../store/slices/sessionSlice/api/logout";

const ExploreRoutes = lazy(() => import("../pages/Explore"));
const SandboxPage = lazy(async () => ({ default: (await import("../pages/Sandbox")).SandboxPage }));

const labels = {
  home: "Stackwright",
  dashboard: "Главная",
  catalog: "Дорожные карты",
  path: "Путь во Fullstack",
  taskflow: "TaskFlow",
  review: "Повторение",
  explore: "Учебная лаборатория",
  sandbox: "Песочница",
  search: "Поиск",
  shortcut: "Ctrl / ⌘ K",
  progress: "Мой прогресс",
  notes: "Заметки",
  bookmarks: "Закладки",
  profile: "Профиль",
  admin: "Администрирование",
  content: "Контент",
  changelog: "Changelog",
  todo: "To-do",
  login: "Войти",
  register: "Создать аккаунт",
  logout: "Выйти",
  retry: "Повторить",
  loading: "Загрузка сеанса",
  loadingPage: "Загрузка страницы…",
};

const learningLinks = [
  ["/", labels.dashboard],
  ["/catalog", labels.catalog],
  ["/paths/fullstack", labels.path],
  ["/projects/taskflow", labels.taskflow],
  ["/review", labels.review],
  ["/explore", labels.explore],
  ["/sandbox", labels.sandbox],
  ["/progress", labels.progress],
  ["/notes", labels.notes],
  ["/bookmarks", labels.bookmarks],
  ["/profile", labels.profile],
] as const;

const adminLinks = [
  ["/admin", labels.admin],
  ["/admin/content", labels.content],
  ["/admin/changelog", labels.changelog],
  ["/admin/todo", labels.todo],
] as const;

/** Собирает навигацию образовательной платформы и маршруты по ролям. */
export const App = () => {
  const dispatch = useAppDispatch();
  const { user, ready, error } = useAppSelector(selectSession);
  const submission = useSubmit();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const authenticated = Boolean(user);

  useEffect(() => {
    const request = dispatch(fetchSession());

    return () => request.abort();
  }, [dispatch]);

  useEffect(() => {
    document.documentElement.dataset.theme = user?.theme ?? "system";
  }, [user?.theme]);

  useEffect(() => {
    if (!authenticated) return;

    const searchShortcut = (event: KeyboardEvent) => {
      const matches =
        (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === "k";

      if (!matches) return;

      event.preventDefault();

      if (pathname === "/explore/search") {
        document.getElementById(exploreSearchInputId)?.focus();
      } else {
        void navigate("/explore/search");
      }
    };

    window.addEventListener("keydown", searchShortcut);

    return () => window.removeEventListener("keydown", searchShortcut);
  }, [authenticated, navigate, pathname]);

  const leave = () => {
    void submission.run(() => dispatch(logout()).unwrap());
  };

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <Link
          to="/"
          className={styles.wordmark}
        >
          {labels.home}
        </Link>
        {ready && !user && (
          <nav aria-label="Аккаунт">
            <Link to="/login">{labels.login}</Link>
            <Link to="/register">{labels.register}</Link>
          </nav>
        )}
        {user && (
          <div className={styles.headerActions}>
            <Link
              className={styles.searchLink}
              to="/explore/search"
              aria-keyshortcuts="Control+K Meta+K"
            >
              {labels.search}
              <kbd aria-hidden="true">{labels.shortcut}</kbd>
            </Link>
            <button
              type="button"
              disabled={submission.busy}
              onClick={leave}
            >
              {labels.logout}
            </button>
          </div>
        )}
      </header>
      {submission.error && (
        <p
          role="alert"
          className={styles.notice}
        >
          {submission.error}
        </p>
      )}
      <div className={user ? styles.workspace : undefined}>
        {user && (
          <aside className={styles.sidebar}>
            <nav aria-label="Разделы Stackwright">
              {learningLinks.map(([path, label]) => (
                <NavLink
                  key={path}
                  to={path}
                >
                  {label}
                </NavLink>
              ))}
              {user.role === "admin" &&
                adminLinks.map(([path, label]) => (
                  <NavLink
                    key={path}
                    to={path}
                    end
                  >
                    {label}
                  </NavLink>
                ))}
            </nav>
          </aside>
        )}
        <main className={styles.main}>
          {!ready &&
            (error ? (
              <section className={styles.notice}>
                <p role="alert">{error}</p>
                <button
                  type="button"
                  onClick={() => void dispatch(fetchSession())}
                >
                  {labels.retry}
                </button>
              </section>
            ) : (
              <p role="status">{labels.loading}</p>
            ))}
          {ready && (
            <Suspense fallback={<p role="status">{labels.loadingPage}</p>}>
              <Routes>
                <Route
                  path="/"
                  element={user ? <Dashboard /> : <WelcomeContainer />}
                />
                <Route
                  path="/login"
                  element={
                    <AccountPage
                      key="login"
                      mode="login"
                    />
                  }
                />
                <Route
                  path="/register"
                  element={
                    <AccountPage
                      key="register"
                      mode="register"
                    />
                  }
                />
                {user && (
                  <>
                    <Route
                      path="/catalog"
                      element={<CatalogPage />}
                    />
                    <Route
                      path="/paths/fullstack"
                      element={<FullstackPathPage />}
                    />
                    <Route
                      path="/projects/taskflow"
                      element={<TaskFlowPage />}
                    />
                    <Route
                      path="/explore/*"
                      element={<ExploreRoutes />}
                    />
                    <Route
                      path="/sandbox"
                      element={<SandboxPage />}
                    />
                    <Route
                      path="/review"
                      element={<ReviewPage />}
                    />
                    <Route
                      path="/roadmaps/:id"
                      element={<RoadmapPage />}
                    />
                    <Route
                      path="/topics/:id"
                      element={<TopicPage />}
                    />
                    <Route
                      path="/progress"
                      element={<PersonalPage section="progress" />}
                    />
                    <Route
                      path="/notes"
                      element={<PersonalPage section="notes" />}
                    />
                    <Route
                      path="/bookmarks"
                      element={<PersonalPage section="bookmarks" />}
                    />
                    <Route
                      path="/profile"
                      element={
                        <ProfilePage
                          key={user.id}
                          user={user}
                        />
                      }
                    />
                  </>
                )}
                {user?.role === "admin" && (
                  <>
                    <Route
                      path="/admin"
                      element={<AdminPage />}
                    />
                    <Route
                      path="/admin/content"
                      element={<AdminContentPage />}
                    />
                    <Route
                      path="/admin/changelog"
                      element={
                        <AdminDocumentPage
                          key="changelog"
                          document="changelog"
                        />
                      }
                    />
                    <Route
                      path="/admin/todo"
                      element={
                        <AdminDocumentPage
                          key="todo"
                          document="todo"
                        />
                      }
                    />
                  </>
                )}
                <Route
                  path="*"
                  element={
                    <Navigate
                      to={user ? "/catalog" : "/login"}
                      replace
                    />
                  }
                />
              </Routes>
            </Suspense>
          )}
        </main>
      </div>
    </div>
  );
};
