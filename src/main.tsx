import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./app/App";
import { seedIfEmpty } from "./shared/storage/seed";
import "./styles/theme.css";
import "./index.css";

seedIfEmpty();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
