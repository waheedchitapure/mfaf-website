import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { App } from "./App";
import "./index.css";
import "./lib/install";

// After a new version is published, an open tab may ask for a file that no longer exists: reload once.
window.addEventListener("vite:preloadError", (e) => {
  if (sessionStorage.getItem("mfaf-reloaded") === "1") return;
  sessionStorage.setItem("mfaf-reloaded", "1");
  e.preventDefault();
  location.reload();
});
window.addEventListener("load", () => setTimeout(() => sessionStorage.removeItem("mfaf-reloaded"), 10000));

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
