import type * as Recipe from "@weft/design-system/Recipe"
import { getRecipeClasses } from "@weft/engine-html-css/Classes"
import type { Html } from "@effect/ui/html"
import type { Child } from "@effect/ui/View"
import { Match } from "effect"
import { CodeBlockWebRecipe } from "./code-block.component.recipe.web.ts"
import { CodeBlockDef } from "./code-block.define.ts"
import type { CodeBlockOptions, LineMark } from "./code-block.schema.ts"
import { update } from "./code-block.update.ts"
import { view } from "./code-block.view.ts"

export type CodeBlockProps = Recipe.Props<typeof CodeBlockWebRecipe>

const CodeBlockImpl = CodeBlockDef.make({ init: () => ({ copied: false, expanded: false, file: 0 }), update, view })

export const CodeBlock = <Msg>(h: Html.H<Msg>, options: CodeBlockOptions & CodeBlockProps): Child<Msg> => {
  const classes = getRecipeClasses({ recipe: CodeBlockWebRecipe, props: options })
  return CodeBlockImpl(h, {
    ...Match.value(options.key === undefined).pipe(
      Match.when(true, () => ({})),
      Match.orElse(() => ({ key: options.key }))
    ),
    props: {
      code: options.code,
      files: options.files,
      title: options.title,
      language: options.language,
      lineNumbers: options.lineNumbers,
      startLine: options.startLine,
      marks: options.marks as Record<string, LineMark> | undefined,
      wrap: options.wrap,
      copy: options.copy,
      collapsible: options.collapsible,
      extraClass: options.class,
      classes
    }
  }) as Child<Msg>
}
