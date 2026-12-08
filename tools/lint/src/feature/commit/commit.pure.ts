import { Array, Match, String } from "effect"
import type { PushInputSchema } from "./commit.schema.ts"

const isZeroSha = ({ sha }: { readonly sha: string }) => /^0*$/.test(sha)

export const getPushRanges = ({ input }: typeof PushInputSchema.Type): ReadonlyArray<ReadonlyArray<string>> =>
  Array.flatMap(
    Array.filter(String.split(input, "\n"), (line) => line.trim() !== ""),
    (line: string): ReadonlyArray<ReadonlyArray<string>> => {
      const [, localSha = "", , remoteSha = ""] = String.split(line.trim(), " ")
      return Match.value({ deleted: isZeroSha({ sha: localSha }), created: isZeroSha({ sha: remoteSha }) }).pipe(
        Match.when({ deleted: true }, () => []),
        Match.when({ created: true }, () => [[localSha, "--not", "--remotes"]]),
        Match.orElse(() => [[`${remoteSha}..${localSha}`]])
      )
    }
  )
