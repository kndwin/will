import { makePlugin } from "@weft/vite"
import { defineConfig } from "vite"

const api = process.env["WILL_API_URL"] ?? "http://127.0.0.1:3101"
const streams = process.env["WARP_STREAMS_URL"] ?? "http://127.0.0.1:4447"

export default defineConfig({
  plugins: [makePlugin()],
  server: {
    proxy: {
      "/api": { target: api, rewrite: (path) => path.replace(/^\/api/, "") },
      "/streams": { target: streams, rewrite: (path) => path.replace(/^\/streams/, "") }
    }
  }
})
