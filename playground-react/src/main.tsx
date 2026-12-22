import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@veydeck/tokens/index.css";
import "@veydeck/react/style.css";
import "./index.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
