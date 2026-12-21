import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  timeout: 20000,
  use: { baseURL: "http://127.0.0.1:3410", screenshot: "only-on-failure" },
  expect: { timeout: 5000 },
});
