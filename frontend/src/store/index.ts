import { configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";

import { adminReducer } from "./slices/adminSlice";
import { catalogReducer } from "./slices/catalogSlice";
import { exploreReducer } from "./slices/exploreSlice";
import { learningReducer } from "./slices/learningSlice";
import { sessionReducer } from "./slices/sessionSlice";
import { welcomeReducer } from "./slices/welcomeSlice";

export const store = configureStore({
  reducer: {
    welcome: welcomeReducer,
    session: sessionReducer,
    catalog: catalogReducer,
    learning: learningReducer,
    explore: exploreReducer,
    admin: adminReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export const useAppDispatch = useDispatch.withTypes<typeof store.dispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
