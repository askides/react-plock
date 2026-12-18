import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import { ReactPlock } from "./react-plock";
import { VirtualPlock } from "./virtual-plock";
import "./styles/index.css";

function App() {
  const [hash, setHash] = useState(window.location.hash);

  useEffect(() => {
    const onHashChange = () => {
      setHash(window.location.hash);
    };

    window.addEventListener("hashchange", onHashChange);

    return () => {
      window.removeEventListener("hashchange", onHashChange);
    };
  }, []);

  return hash === "#virtual" ? <VirtualPlock /> : <ReactPlock />;
}

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
