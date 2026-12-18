import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import { PlockDemo } from "./plock-demo";
import { PlockVirtualDemo } from "./plock-virtual-demo";
import "./styles/index.css";

function App() {
  const [hash, setHash] = useState(window.location.hash);

  useEffect(() => {
    const onHashChange = () => {
      setHash(window.location.hash);
      window.scrollTo(0, 0);
    };

    window.addEventListener("hashchange", onHashChange);

    return () => {
      window.removeEventListener("hashchange", onHashChange);
    };
  }, []);

  return hash === "#virtual" ? (
    <PlockVirtualDemo gridHref="#" virtualHref="#virtual" />
  ) : (
    <PlockDemo gridHref="#" virtualHref="#virtual" />
  );
}

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
