import * as RuleFileKind from "@kndwin/reed/RuleFileKind"

export const SubscriptionFileKind = RuleFileKind.make({
  suffix: ".subscription.ts",
  exports: { all: /^subscriptions$/, expected: "subscriptions" }
})
