import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.tsx";
import { ErrorBoundary } from "./ErrorBoundary.tsx";
import { applyLite } from "./lib/lite.ts";
import { followSystemTheme } from "./lib/theme.ts";
import "./index.css";

const root = document.getElementById("root");
if (!root) throw new Error("Root element #root is missing from index.html");

applyLite();
followSystemTheme();
// Asks the browser not to clear the progress when it runs low on space.
void navigator.storage?.persist?.().catch(() => false);

createRoot(root).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
);
