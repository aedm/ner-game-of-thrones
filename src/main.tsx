import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { initFirebase } from "./lib/firebase";
import { FirebaseProvider } from "./lib/context";
import "./styles.css";

const firebase = initFirebase();

const root = document.getElementById("root");
if (!root) {
  throw new Error("Root element not found");
}

createRoot(root).render(
  <StrictMode>
    <FirebaseProvider value={firebase}>
      <App />
    </FirebaseProvider>
  </StrictMode>
);
