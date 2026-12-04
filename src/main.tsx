import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { initGridShortcut } from "./lib/grid";
import { initRangeFill } from "./lib/rangeFill";
import { initRiso } from "./lib/riso";
import "./components/kit/IconButton.css";
import "./styles/base.css";
import "./styles/site.css";
import "./styles/pages.css";

initRiso();
initRangeFill();
initGridShortcut();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
