import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles/global.css";

const FONTS_URL =
  

"https://fonts.googleapis.com/css2?family=Bad+Script&family=Carattere&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,400;1,600&family=Corinthia:wght@400;700&family=JetBrains+Mono:wght@400&family=Lavishly+Yours&family=Marck+Script&family=Mea+Culpa&family=Monsieur+La+Doulaise&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Tangerine:wght@700&display=swap";    if (typeof document !== "undefined" && !document.getElementById("mina-intro-fonts")) {
  const link = document.createElement("link");
  link.id = "mina-intro-fonts";
  link.rel = "stylesheet";
  link.href = FONTS_URL;
  document.head.appendChild(link);
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);