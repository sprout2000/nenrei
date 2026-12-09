import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import InstallPrompt from "./components/InstallPrompt";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
    <InstallPrompt />
  </StrictMode>,
);
