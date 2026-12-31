import {defineConfig,devices} from "@playwright/test";
export default defineConfig({
  testDir:"./e2e",testMatch:"ios-compat.spec.ts",workers:1,retries:1,
  use:{...devices["iPhone 14"],browserName:"webkit",baseURL:"http://localhost:5173"},
  webServer:{command:"npm run dev",url:"http://localhost:5173",reuseExistingServer:!process.env.CI}
});
