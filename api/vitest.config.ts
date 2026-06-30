import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: [
      { find: /^@umf\/shared$/, replacement: path.resolve(__dirname, "../shared/src/index.ts") },
      { find: /^@umf\/shared\/auth$/, replacement: path.resolve(__dirname, "../shared/src/auth/index.ts") },
      { find: /^@umf\/shared\/events$/, replacement: path.resolve(__dirname, "../shared/src/events/index.ts") },
      { find: /^@umf\/shared\/users$/, replacement: path.resolve(__dirname, "../shared/src/users/index.ts") },
    ],
  },
  test: {
    environment: "node",
    fileParallelism: false,
    setupFiles: ["./src/test/setup.ts"],
  },
});
