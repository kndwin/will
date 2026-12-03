import { Match } from "effect"
import type { ClampStepInput, GetEdgeKeyInput, GetEdgePathInput } from "./step-diagram.schema.ts"

const round = (value: number) => Math.round(value * 100) / 100

export const getEdgePath = ({ from, to, shape }: GetEdgePathInput): string =>
  Match.value(shape).pipe(
    Match.when("elbow", () => {
      const middle = round((from.y + to.y) / 2)
      return `M ${from.x} ${from.y} V ${middle} H ${to.x} V ${to.y}`
    }),
    Match.when("arc", () => {
      const controlX = round(to.x + (to.x - from.x) * 0.5)
      const controlY = round(from.y + (to.y - from.y) * 0.35)
      return `M ${from.x} ${from.y} Q ${controlX} ${controlY} ${to.x} ${to.y}`
    }),
    Match.orElse(() => `M ${from.x} ${from.y} L ${to.x} ${to.y}`)
  )

export const getEdgeKey = ({ from, to }: GetEdgeKeyInput): string => `${from}->${to}`

export const getClampedStep = ({ step, count }: ClampStepInput): number => Math.min(Math.max(step, 0), count)
