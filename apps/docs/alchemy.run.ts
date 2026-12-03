import * as Alchemy from "alchemy"
import * as Cloudflare from "@alchemy.run/cloudflare"
import * as Effect from "effect/Effect"

export default Alchemy.Stack(
  "will-docs",
  { providers: Cloudflare.providers(), state: Cloudflare.state() },
  Effect.gen(function* () {
    const site = yield* Cloudflare.Website.StaticSite("Docs", {
      name: "will-docs",
      command: "pnpm run build",
      outdir: "dist",
      domain: "will.kndwin.dev",
      assets: { notFoundHandling: "404-page" },
      memo: { include: ["**/*"], lockfile: true }
    })
    return { url: site.url }
  })
)
