import "./device.css";
import "./outer.css";
import { BrowserRouter, HashRouter, Routes, Route } from "react-router-dom";
import Splash from "./pages/Splash";
import Dashboard from "./pages/Dashboard";
import EpisodePlayer from "./pages/EpisodePlayer";
import Collection from "./pages/Collection";
import CaseHistory from "./pages/CaseHistory";
import PreferencesPage from "./pages/PreferencesPage";
import { usePreferences } from "./storage/preferences";

const Router = import.meta.env.VITE_ROUTER_MODE === "hash" ? HashRouter : BrowserRouter;

function App() {
  const { reduceMotion } = usePreferences();
  return (
    <Router>
      <div data-reduce-motion={reduceMotion}>
        <Routes>
          <Route path="/" element={<Splash />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/episode/:episodeId" element={<EpisodePlayer />} />
          <Route path="/collection" element={<Collection />} />
          <Route path="/history" element={<CaseHistory />} />
          <Route path="/settings" element={<PreferencesPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
