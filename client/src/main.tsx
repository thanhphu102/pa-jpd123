import React from "react";
import ReactDOM from "react-dom/client";
import { DisplayPage } from "./pages/DisplayPage";
import { HostPage } from "./pages/HostPage";
import { TeamPage } from "./pages/TeamPage";
import "./styles/app.css";

function App() {
  if (location.pathname.startsWith("/host")) return <HostPage />;
  if (location.pathname.startsWith("/display")) return <DisplayPage />;
  return <TeamPage />;
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
