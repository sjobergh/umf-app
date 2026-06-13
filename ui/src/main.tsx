import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./app/App.tsx";
import { ChakraProvider } from "@chakra-ui/react";
import { system } from "./app/theme";
import { AuthPovider } from "./features/auth/AuthProvider";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ChakraProvider value={system}>
      <AuthPovider>
        <App />
      </AuthPovider>
    </ChakraProvider>
  </StrictMode>,
);
