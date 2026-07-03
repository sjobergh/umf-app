import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./app/App.tsx";
import { ChakraProvider } from "@chakra-ui/react";
import { system } from "./app/theme";
import { AuthPovider } from "./features/auth/AuthProvider";
import { ColorModeProvider } from "./features/theme/ColorModeProvider";
import { registerSW } from "virtual:pwa-register";
import { LocalizationProvider } from "./features/localization/LocalizationProvider";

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
        <LocalizationProvider>
          <AuthPovider>
            <App />
          </AuthPovider>
        </LocalizationProvider>
      </ColorModeProvider>
    </ChakraProvider>
  </StrictMode>,
);
