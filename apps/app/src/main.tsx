import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { App } from "./App";
import "./index.css";

// Restore a deep link that the static host bounced through 404.html.
const bounced = sessionStorage.getItem("mfaf-path");
if (bounced) {
  sessionStorage.removeItem("mfaf-path");
  history.replaceState(null, "", bounced);
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
