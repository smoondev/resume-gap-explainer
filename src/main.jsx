import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import ResumeGapExplainer from "./ResumeGapExplainer.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ResumeGapExplainer />
  </StrictMode>
);
