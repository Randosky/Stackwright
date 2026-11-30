import { Route, Routes } from "react-router";

import { ExploreCollection, ExploreDetail, ExploreHome } from "./ExplorePages";
import { ExploreSearch } from "./ExploreSearch";
import { KnowledgeGraph } from "./KnowledgeGraph";

/** Маршруты лаборатории, справочных материалов и глобального поиска. */
const ExploreRoutes = () => (
  <Routes>
    <Route
      index
      element={<ExploreHome />}
    />
    <Route
      path="search"
      element={<ExploreSearch />}
    />
    <Route
      path="graph"
      element={<KnowledgeGraph />}
    />
    <Route
      path=":kind"
      element={<ExploreCollection />}
    />
    <Route
      path=":kind/:slug"
      element={<ExploreDetail />}
    />
  </Routes>
);

export default ExploreRoutes;
