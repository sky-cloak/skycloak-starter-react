import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { AuthProvider, createUserManager } from "./auth";
import { loadConfig } from "./config";

const root = createRoot(document.getElementById("root") as HTMLElement);

try {
  const manager = createUserManager(loadConfig());
  root.render(
    <StrictMode>
      <AuthProvider manager={manager}>
        <App />
      </AuthProvider>
    </StrictMode>,
  );
} catch (e) {
  root.render(<p role="alert">{e instanceof Error ? e.message : String(e)}</p>);
}
