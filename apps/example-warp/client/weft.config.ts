import * as WeftConfig from "@weft/cli/WeftConfig"

export default WeftConfig.make({
  paths: { ui: "src/platform/ui", themes: "src/platform/ui" },
  platforms: ["web"]
})
