import { StrictMode } from "react";

import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router";

import "./theme.scss";

import { App } from "./layout/App";
import { store } from "./store";

const root = document.getElementById("root");

if (!root) {
  throw new Error("Не найден корневой элемент React");
}

createRoot(root).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>
);
