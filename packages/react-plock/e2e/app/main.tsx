import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { scenarios } from "./scenarios";

// Each test opens /?scenario=<name> and gets one Masonry grid to check.
const name = new URLSearchParams(window.location.search).get("scenario") ?? "";
const Scenario = scenarios[name];

createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>{Scenario ? <Scenario /> : <p>Unknown scenario: {name}</p>}</StrictMode>,
);
