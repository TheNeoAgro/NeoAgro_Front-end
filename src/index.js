import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import AppTheme from "./components/AppTheme";
import { AuthProvider } from "./hooks/useAuth";
import { PageTitleProvider } from "./components/usePageTitle";
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AppTheme>
      <AuthProvider>
        <PageTitleProvider>
          <App />
        </PageTitleProvider>
      </AuthProvider>
    </AppTheme>
  </React.StrictMode>,
);
if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/service-worker.js")
      .catch((error) => console.warn("PWA indisponível:", error));
  });
}
