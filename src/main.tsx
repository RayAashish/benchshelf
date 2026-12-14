import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/tokens.css";
import { App } from "./App";
import { applyTheme, getSavedThemeMode } from "./core/theme";

// Apply initial theme synchronously before first render to prevent flash
applyTheme(getSavedThemeMode());

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
