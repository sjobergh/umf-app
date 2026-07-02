import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./app/App.tsx";
import { ChakraProvider } from "@chakra-ui/react";
import { system } from "./app/theme";
import { AuthPovider } from "./features/auth/AuthProvider";
import { ColorModeProvider } from "./features/theme/ColorModeProvider";
import { registerSW } from "virtual:pwa-register";

registerSW({ immediate: true });

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.addEventListener("message", (event) => {
    if (event.data?.type === "UMF_NAVIGATE" && typeof event.data.url === "string") {
      window.location.assign(event.data.url);
    }
  });
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ChakraProvider value={system}>
      <ColorModeProvider>
        <AuthPovider>
          <App />
        </AuthPovider>
      </ColorModeProvider>
    </ChakraProvider>
  </StrictMode>,
);
