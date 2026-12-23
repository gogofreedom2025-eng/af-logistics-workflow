import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.tsx";
import { StoreProvider } from "./store/Store.tsx";
import { applyTheme, readTheme } from "./theme.ts";
import { UserProvider } from "./userContext.tsx";
import "./styles/theme.css";

applyTheme(readTheme());

const base = import.meta.env.BASE_URL.replace(/\/$/, "");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter basename={base}>
      <StoreProvider>
        <UserProvider>
          <App />
        </UserProvider>
      </StoreProvider>
    </BrowserRouter>
  </StrictMode>,
);
