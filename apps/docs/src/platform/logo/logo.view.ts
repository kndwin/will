import type { Html } from "@effect/ui/html"

const eventsPath = "M14 16C21 16 21 7 28 7M14 16C21 16 21 25 28 25"
const commandPath = "M4 16H14"

export const Logo = <Msg>(h: Html.H<Msg>, size: number) =>
  h.svg
    .attr("viewBox", "0 0 32 32")
    .attr("width", String(size))
    .attr("height", String(size))
    .attr("fill", "none")
    .attr("stroke-width", "3.2")
    .attr("stroke-linecap", "round")
    .attr("aria-hidden", "true")
    .children(
      h.path.attr("d", eventsPath).attr("stroke", "var(--gray-9)"),
      h.path.attr("d", commandPath).attr("stroke", "var(--gray-12)")
    )
