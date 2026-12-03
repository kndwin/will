import { globSync, readFileSync } from "node:fs"

const version = process.argv[2]
const manifests = globSync("packages/**/package.json", { exclude: (path) => path.includes("node_modules") })
const mismatched = manifests
  .map((path) => ({ path, version: JSON.parse(readFileSync(path, "utf8")).version }))
  .filter((manifest) => manifest.version !== version)

for (const manifest of mismatched) {
  console.error(`${manifest.path} is ${manifest.version}, but the tag is v${version}`)
}
if (mismatched.length > 0) {
  console.error("Set every package's version to the tag's before tagging.")
  process.exit(1)
}
console.log(`${manifests.length} packages at ${version}`)
