import * as Element from "@weft/engine-html-css/Element"
import { StackItemBaseRecipe, StackBaseRecipe } from "./stack.component.recipe.ts"

type Options = Omit<Element.StyledOptions<typeof StackBaseRecipe>, "direction">

export const Stack = Element.make(StackBaseRecipe)
export const StackItem = Element.make(StackItemBaseRecipe)

export const HStack = <E extends Element.Classable>(element: E, options: Options = {}): Element.Classed<E> =>
  Stack(element, { align: "center", ...options, direction: "row" })

export const VStack = <E extends Element.Classable>(element: E, options: Options = {}): Element.Classed<E> =>
  Stack(element, { ...options, direction: "column" })
