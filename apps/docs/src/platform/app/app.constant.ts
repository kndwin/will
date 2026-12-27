export const siteUrl = "https://will.kndwin.dev"

export const siteTitle = "will · commands, events and reactions for Effect"

export const siteDescription =
  "Event sourcing for Effect that stays strongly consistent: modules write commands and events, events project only to tables, and reactions turn an event into new events."

export const relatedSites = [
  { name: "weft", href: "https://weft.kndwin.dev" },
  { name: "warp", href: "https://warp.kndwin.dev" },
  { name: "reed", href: "https://reed.kndwin.dev" },
  { name: "plan", href: "https://plan.kndwin.dev" }
]

export const notFoundTitle = "Not found · will"

export const notFoundDescription = "There's no page at this address."

export const redirects: ReadonlyArray<{ readonly from: string; readonly to: string }> = []
