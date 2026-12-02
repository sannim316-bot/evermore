import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/space-grotesk";
import "./index.css";
import App from "./App.jsx";
import LinkSettingsBoundary from "./components/LinkSettingsBoundary.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <LinkSettingsBoundary render={() => <App />} />
  </StrictMode>
);
