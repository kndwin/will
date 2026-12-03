import * as RuleLint from "@kndwin/reed/RuleLint"

const exempt = /\.(schema\.ts|test\.tsx?|test-d\.ts|d\.ts)$/

const builtins = new Set(["Readonly", "ReadonlyArray", "Array", "Record", "Partial"])

const isFunctionMember = (member: any): boolean =>
  member.type === "TSMethodSignature" ||
  member.type === "TSCallSignatureDeclaration" ||
  member.typeAnnotation?.typeAnnotation?.type === "TSFunctionType"

const isTypeLevel = (type: any): boolean => {
  switch (type?.type) {
    case "TSTypeReference": {
      const params = type.typeArguments?.params ?? []
      return params.length > 0 && (!builtins.has(type.typeName?.name ?? "") || params.some(isTypeLevel))
    }
    case "TSArrayType":
      return isTypeLevel(type.elementType)
    case "TSUnionType":
      return type.types.some(isTypeLevel)
    case "TSTypeOperator":
      return isTypeLevel(type.typeAnnotation)
    case "TSIndexedAccessType":
    case "TSTypeQuery":
    case "TSConditionalType":
    case "TSMappedType":
      return true
    default:
      return false
  }
}

const isTypeLevelMember = (member: any): boolean =>
  member.computed === true || isTypeLevel(member.typeAnnotation?.typeAnnotation)

const isDataShape = (members: ReadonlyArray<any>): boolean =>
  members.length > 0 && !members.some(isFunctionMember) && !members.some(isTypeLevelMember)

export const NoPlainShapesLint = RuleLint.make({
  id: "no-plain-shapes",
  message: "Data shapes are Schemas: declare a Schema in a *.schema.ts and use `typeof X.Type`.",
  check: ({ filename, report }) => {
    if (exempt.test(filename) || !/(^|\/)src\//.test(filename)) {
      return {}
    }
    const check = (node: any, members: ReadonlyArray<any>) => {
      if (!node.typeParameters && isDataShape(members)) {
        report(node)
      }
    }
    return {
      TSInterfaceDeclaration: (node) => {
        if ((node.extends ?? []).length === 0) {
          check(node, node.body?.body ?? [])
        }
      },
      TSTypeAliasDeclaration: (node) => {
        if (node.typeAnnotation?.type === "TSTypeLiteral") {
          check(node, node.typeAnnotation.members ?? [])
        }
      }
    }
  }
})
