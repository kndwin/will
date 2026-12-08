import * as Kit from "@weft/design-system/Kit"

const CodeBlockDescriptor = Kit.make({
  name: "CodeBlock",
  parts: {
    root: { states: {} },
    header: { states: {} },
    title: { states: {} },
    tabs: { states: {} },
    tab: { states: { selected: "[aria-selected=true]" } },
    copy: { states: { copied: "[data-copied]", floating: "[data-floating]" } },
    content: { states: { wrap: "[data-wrap]", collapsed: "[data-collapsed]" } },
    scroll: { states: {} },
    viewport: { states: {} },
    scrollbar: {
      states: { scrolling: "[data-scrolling]", hovering: "[data-hovering]", vertical: "[data-orientation=vertical]" }
    },
    thumb: { states: { vertical: "[data-orientation=vertical]" } },
    expand: { states: {} },
    expandButton: { states: {} },
    line: {
      states: { added: "[data-mark=added]", removed: "[data-mark=removed]", highlighted: "[data-mark=highlighted]" }
    },
    lineNumber: { states: {} },
    token: {
      states: {
        comment: "[data-token=comment]",
        string: "[data-token=string]",
        keyword: "[data-token=keyword]",
        number: "[data-token=number]",
        type: "[data-token=type]",
        call: "[data-token=call]"
      }
    }
  },
  vars: {},
  pseudo: ["hover", "focusVisible"]
})
export interface CodeBlockParts extends Kit.Type<typeof CodeBlockDescriptor> {}
export const CodeBlockParts: CodeBlockParts = CodeBlockDescriptor
