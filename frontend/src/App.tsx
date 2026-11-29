import { Route, Routes } from "react-router";
import Layout from "./components/Layout";
import HealthPage from "./pages/HealthPage";
import PlaceholderPage from "./pages/PlaceholderPage";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<PlaceholderPage title="Home" />} />
        <Route path="about" element={<PlaceholderPage title="About" />} />
        <Route path="blog" element={<PlaceholderPage title="Blog" />} />
        {/* Reachable by URL for checking the API, but not linked from the nav. */}
        <Route path="health" element={<HealthPage />} />
      </Route>
    </Routes>
  );
}
