import "./device.css";
import "./outer.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Splash from "./pages/Splash";
import Dashboard from "./pages/Dashboard";
import EpisodePlayer from "./pages/EpisodePlayer";
import Collection from "./pages/Collection";
import CaseHistory from "./pages/CaseHistory";
import PreferencesPage from "./pages/PreferencesPage";
import { usePreferences } from "./storage/preferences";

function App() {
  const { reduceMotion } = usePreferences();
  return (
    <BrowserRouter>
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
    </BrowserRouter>
  );
}

export default App;
