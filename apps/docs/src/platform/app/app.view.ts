import { Head } from "@effect/ui"
import { type Html, HtmlHead } from "@effect/ui/html"
import { Array, Match, Option } from "effect"
import { CallStacksPage } from "../../feature/call-stacks/call-stacks.view.ts"
import { CommandsPage } from "../../feature/commands/commands.view.ts"
import { DesignNotesPage } from "../../feature/design-notes/design-notes.view.ts"
import { EventsPage } from "../../feature/events/events.view.ts"
import { GetStartedPage } from "../../feature/get-started/get-started.view.ts"
import { GlossaryPage } from "../../feature/glossary/glossary.view.ts"
import { IntroductionPage } from "../../feature/introduction/introduction.view.ts"
import type { InvoiceDemo } from "../../feature/introduction/invoice-demo.component.ts"
import { ModulesPage } from "../../feature/modules/modules.view.ts"
import { ProjectionsPage } from "../../feature/projections/projections.view.ts"
import { ReactionsPage } from "../../feature/reactions/reactions.view.ts"
import { getMode } from "../look/look.pure.ts"
import { Logo } from "../logo/logo.view.ts"
import { Button, ButtonLink } from "../ui/button.ts"
import { Layout, LayoutContent, LayoutHeader, LayoutPanel, LayoutSlot } from "../ui/layout.ts"
import { Section } from "../ui/section.ts"
import { HStack, VStack } from "../ui/stack.ts"
import { Text } from "../ui/text.ts"
import type { AppDef } from "./app.component.ts"
import { getPages } from "./app.pure.ts"
import { getMarkdownPath, getRouteTitle } from "../markdown/markdown.pure.ts"
import { relatedSites } from "./app.constant.ts"
import { AppRoute } from "./app.route.ts"
import { AppMessageSchema, type AppModelSchema } from "./app.schema.ts"

const repository = "https://github.com/kndwin/will"

type Page = ReturnType<typeof getPages>[number]

const areas = ["Guide", "Reference"]

const getPage = (model: typeof AppModelSchema.Type) =>
  getPages({ search: model.route.search }).find((page) => page.tag === model.route._tag)

const getArea = (model: typeof AppModelSchema.Type) =>
  Match.value(getPage(model)).pipe(
    Match.when(undefined, () => "Guide"),
    Match.orElse((page) => page.area)
  )

const getAreaPages = (model: typeof AppModelSchema.Type, area: string) =>
  getPages({ search: model.route.search }).filter((page) => page.area === area)

const getModelMode = (model: typeof AppModelSchema.Type) =>
  getMode({ chosen: model.route.search.mode, system: model.system })

const getCurrent = (current: boolean) =>
  Match.value(current).pipe(
    Match.when(true, () => "page"),
    Match.orElse(() => undefined)
  )

const PageLink = <Msg>(h: Html.H<Msg>, page: Page, text: string, current: boolean, fill: boolean) =>
  ButtonLink(h.a.attr("href", AppRoute.print(page.route)).attr("aria-current", getCurrent(current)), {
    tone: "ghost",
    size: "1",
    fill
  }).children(text)

const AreaTabs = <Msg>(h: Html.H<Msg>, model: typeof AppModelSchema.Type) =>
  HStack(h.nav, { gap: "1", wrap: true })
    .attr("aria-label", "Areas")
    .children(...areas.map((area) => PageLink(h, getAreaPages(model, area)[0]!, area, area === getArea(model), false)))

const Header = (
  h: Html.H<typeof AppMessageSchema.Type>,
  model: typeof AppModelSchema.Type,
  onMode: typeof AppMessageSchema.Type,
  onMenu: typeof AppMessageSchema.Type
) =>
  LayoutHeader(h.header).children(
    HStack(h.div, { gap: "2", align: "center" }).children(
      LayoutSlot(h.div, { show: "narrow" }).children(
        Button(h, {
          size: "1",
          tone: "ghost",
          onPress: onMenu,
          label: Match.value(model.menu).pipe(
            Match.when(true, () => "Close menu"),
            Match.orElse(() => "Open menu")
          ),
          children: Match.value(model.menu).pipe(
            Match.when(true, () => "✕"),
            Match.orElse(() => "☰")
          )
        })
      ),
      ButtonLink(h.a.attr("href", AppRoute.print(AppRoute.Introduction({ search: model.route.search }))), {
        tone: "ghost"
      }).children(Logo(h, 20), Text(h.span, { weight: "semibold" }).children("will")),
      LayoutSlot(h.div, { show: "wide" }).children(AreaTabs(h, model))
    ),
    HStack(h.div, { gap: "2", align: "center", justify: "end" }).children(
      Button(h, {
        size: "1",
        onPress: onMode,
        label: Match.value(getModelMode(model)).pipe(
          Match.when("light", () => "Dark mode"),
          Match.orElse(() => "Light mode")
        ),
        children: Match.value(getModelMode(model)).pipe(
          Match.when("light", () => "☾"),
          Match.orElse(() => "☀")
        )
      }),
      LayoutSlot(h.div, { show: "wide" }).children(
        Text(h.a, { size: "2", tone: "muted" }).attr("href", repository).attr("target", "_blank").children("GitHub")
      )
    )
  )

const Sidebar = (h: Html.H<typeof AppMessageSchema.Type>, model: typeof AppModelSchema.Type) => {
  const pages = getAreaPages(model, getArea(model))
  return Section(h.div, { gap: "6", pad: "6" }).children(
    LayoutSlot(h.div, { show: "narrow" }).children(AreaTabs(h, model)),
    ...[...new Set(pages.map((page) => page.group))].map((group) =>
      VStack(h.div, { gap: "1" }).children(
        Text(h.div, { size: "1", weight: "semibold", tone: "muted", caps: true }).children(group),
        ...pages
          .filter((page) => page.group === group)
          .map((page) => PageLink(h, page, page.title, page.tag === model.route._tag, true))
      )
    ),
    VStack(h.div, { gap: "1" }).children(
      Text(h.div, { size: "1", weight: "semibold", tone: "muted", caps: true }).children("Related"),
      ...relatedSites.map((site) =>
        ButtonLink(h.a.attr("href", site.href), { tone: "ghost", size: "1", fill: true }).children(site.name)
      )
    )
  )
}

const Pager = <Msg>(h: Html.H<Msg>, model: typeof AppModelSchema.Type) => {
  const pages = getAreaPages(model, getArea(model))
  const index = pages.findIndex((page) => page.tag === model.route._tag)
  const link = (at: number, label: (page: Page) => string) =>
    Option.match(Array.get(pages, at), {
      onNone: () => h.span,
      onSome: (page) => PageLink(h, page, label(page), false, false)
    })
  return Match.value(index === -1 || model.route._tag === "Introduction").pipe(
    Match.when(true, () => h.span),
    Match.orElse(() =>
      HStack(h.nav, { justify: "between", gap: "3" })
        .attr("aria-label", "Next and previous")
        .children(
          link(index - 1, (page) => `← ${page.title}`),
          link(index + 1, (page) => `${page.title} →`)
        )
    )
  )
}

const PageBar = <Msg>(h: Html.H<Msg>, model: typeof AppModelSchema.Type, page: Page, onCopy: Msg) =>
  HStack(h.div, { justify: "between", align: "center", gap: "2", wrap: true }).children(
    Text(h.div, { size: "2", tone: "muted", weight: "medium" }).children(page.group),
    HStack(h.div, { gap: "2", align: "center" }).children(
      Button(h, {
        size: "1",
        onPress: onCopy,
        label: "Copy this page as Markdown",
        children: Match.value(model.copied).pipe(
          Match.when(true, () => "Copied"),
          Match.orElse(() => "Copy page")
        )
      }),
      ButtonLink(h.a.attr("href", getMarkdownPath({ route: model.route })).attr("target", "_top"), {
        tone: "ghost",
        size: "1"
      }).children("Markdown")
    )
  )

interface Parts {
  readonly InvoiceDemo: typeof InvoiceDemo
}

const PageContent = <Msg>(h: Html.H<Msg>, model: typeof AppModelSchema.Type, onCopy: Msg, parts: Parts) =>
  Match.value(getPage(model)).pipe(
    Match.when({ tag: "Introduction" }, () => Body(h, model, parts)),
    Match.when(undefined, () => Body(h, model, parts)),
    Match.orElse((page) => VStack(h.div, { gap: "2" }).children(PageBar(h, model, page, onCopy), Body(h, model, parts)))
  )

const Body = <Msg>(h: Html.H<Msg>, model: typeof AppModelSchema.Type, parts: Parts) => {
  const search = model.route.search
  return Match.value(model.route).pipe(
    Match.tagsExhaustive({
      Introduction: () =>
        IntroductionPage(
          h,
          {
            getStarted: AppRoute.print(AppRoute.GetStarted({ search })),
            callStacks: AppRoute.print(AppRoute.CallStacks({ search }))
          },
          parts.InvoiceDemo(h, { key: "invoice-demo", props: {} })
        ),
      GetStarted: () => GetStartedPage(h),
      Commands: () => CommandsPage(h),
      Events: () => EventsPage(h),
      Projections: () => ProjectionsPage(h),
      Reactions: () => ReactionsPage(h),
      Modules: () => ModulesPage(h),
      CallStacks: () => CallStacksPage(h),
      Glossary: () => GlossaryPage(h),
      DesignNotes: () => DesignNotesPage(h),
      NotFound: () =>
        VStack(h.div, { gap: "4" }).children(
          Text(h.h1, { size: "6", weight: "semibold" }).children("Not found"),
          Text(h.p, { size: "4", tone: "muted" }).children("There's no page at this address."),
          PageLink(h, getPages({ search: model.route.search })[0]!, "Back to the introduction", false, false)
        )
    })
  )
}

export const view = (def: typeof AppDef, parts: Parts) =>
  def.view((h, model) =>
    Layout(h.div)
      .attr("data-theme", "brand")
      .attr("data-mode", getModelMode(model))
      .children(
        Header(h, model, AppMessageSchema.PressedMode(), AppMessageSchema.PressedMenu()),
        LayoutPanel(h.nav, { side: "start", flush: true, drawer: true, collapse: !model.menu })
          .attr("aria-label", "Pages")
          .children(Sidebar(h, model)),
        LayoutContent(h.main)
          .attr(
            "style",
            Match.value(model.route._tag).pipe(
              Match.when("Introduction", () => "max-width: none;"),
              Match.orElse(() => undefined)
            )
          )
          .children(
            VStack(h.div, { gap: "8" })
              .attr(
                "style",
                Match.value(model.route._tag).pipe(
                  Match.when("Introduction", () => "max-width: 76rem; margin: 0 auto;"),
                  Match.orElse(() => "max-width: 52rem;")
                )
              )
              .children(PageContent(h, model, AppMessageSchema.PressedCopyPage(), parts), Pager(h, model))
          )
      )
  )

export const head = (_def: typeof AppDef) => (input: { readonly model: typeof AppModelSchema.Type }) => [
  HtmlHead.meta({ name: "color-scheme", content: getModelMode(input.model) }),
  HtmlHead.htmlData(
    "data-menu",
    Match.value(input.model.menu).pipe(
      Match.when(true, () => "open"),
      Match.orElse(() => "closed")
    )
  ),
  Head.title(getRouteTitle({ route: input.model.route }))
]
