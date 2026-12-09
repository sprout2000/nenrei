import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import InstallPrompt from "./components/InstallPrompt";
import "./styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("#root が見つかりません");

createRoot(root).render(
  <StrictMode>
    <App />
    <InstallPrompt />
  </StrictMode>,
);
