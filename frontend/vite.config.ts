import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const VITE_PORT = 5173;
const RAILS_PORT = "3000";

export default defineConfig(({ command }) => {
  const railsPort = process.env.RAILS_PUBLIC_PORT ?? RAILS_PORT;
  const allowedHosts = (process.env.APP_ALLOWED_HOSTS ?? "")
    .split(",")
    .map(host => host.trim())
    .filter(Boolean);
  const railsHosts = ["localhost", "127.0.0.1", "[::1]", ...allowedHosts];

  return {
    appType: "custom",
    base: command === "build" ? "/frontend/" : "/",
    plugins: [react()],
    server: {
      host: "0.0.0.0",
      port: VITE_PORT,
      strictPort: true,
      allowedHosts,
      cors: { origin: railsHosts.map(host => new URL(`http://${host}:${railsPort}`).origin) },
    },
  };
});
