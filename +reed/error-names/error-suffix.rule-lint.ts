import * as RuleLint from "@kndwin/reed/RuleLint"

const errorBases = ["TaggedError", "TaggedErrorClass", "ErrorClass", "Error"]

const isErrorBase = (node: any): boolean => {
  if (node === null || node === undefined) {
    return false
  }
  if (node.type === "CallExpression") {
    return isErrorBase(node.callee)
  }
  if (node.type === "MemberExpression") {
    return node.property.type === "Identifier" && errorBases.includes(node.property.name)
  }
  return false
}

const hasOtherTag = (superClass: any, name: string): boolean => {
  if (superClass.type !== "CallExpression") {
    return false
  }
  const tag = superClass.arguments[0]
  return tag !== undefined && tag.type === "Literal" && typeof tag.value === "string" && tag.value !== name
}

export const ErrorSuffixLint = RuleLint.make({
  id: "error-suffix",
  message:
    'An error class is named for the one thing that went wrong and ends in Error, and its tag is the class\'s name: `class InvoiceNotOpenError extends Schema.TaggedError<InvoiceNotOpenError>()("InvoiceNotOpenError", …)`.',
  check: ({ report }) => ({
    ClassDeclaration: (node) => {
      const id = node.id
      if (id === null || id === undefined || !isErrorBase(node.superClass)) {
        return
      }
      if (!id.name.endsWith("Error") || hasOtherTag(node.superClass, id.name)) {
        report(id)
      }
    }
  })
})
