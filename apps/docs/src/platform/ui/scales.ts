import { Schema } from "effect"
export const ToneSchema = Schema.Literals(["primary", "neutral", "danger", "ghost"])

export const ControlSizeSchema = Schema.Literals(["1", "2"])
export const AvatarSizeSchema = Schema.Literals(["1", "2", "3"])
export const ShapeSchema = Schema.Literals(["circle", "square"])
export const HueSchema = Schema.Literals(["blue", "green", "amber", "rose"])
export const DrawerSideSchema = Schema.Literals(["right", "left", "bottom"])
export const PopupSideSchema = Schema.Literals(["top", "bottom", "left", "right"])
export const OrientationSchema = Schema.Literals(["horizontal", "vertical"])
export const CodeToneSchema = Schema.Literals(["default", "destructive"])

export const SpaceSchema = Schema.Literals(["0", "1", "2", "3", "4", "6", "8", "12"])
export const DirectionSchema = Schema.Literals(["row", "column"])
export const AlignSchema = Schema.Literals(["start", "center", "end", "stretch", "baseline"])
export const JustifySchema = Schema.Literals(["start", "center", "end", "between"])
export const ColumnsSchema = Schema.Literals(["1", "2", "3", "4", "5", "auto"])
export const SpanSchema = Schema.Literals(["1", "2", "3", "4", "full"])
export const SurfaceSchema = Schema.Literals(["none", "base", "muted", "card"])
export const SideSchema = Schema.Literals(["start", "end"])
export const ShowSchema = Schema.Literals(["always", "narrow", "wide"])

export const TextSizeSchema = Schema.Literals(["1", "2", "3", "4", "5", "6"])
export const TextToneSchema = Schema.Literals(["default", "muted", "accent", "danger"])
export const TextWeightSchema = Schema.Literals(["regular", "medium", "semibold"])

export const WaterfallCellToneSchema = Schema.Literals(["ink", "kind", "muted", "green", "rose", "amber", "blue"])
export const WaterfallBarToneSchema = Schema.Literals(["ink", "queued", "green", "rose", "amber", "blue"])

export const DemoSplitRatioSchema = Schema.Literals(["code", "strip"])
export const DemoPaneSizeSchema = Schema.Literals(["auto", "tall", "short"])
export const DemoPanePadSchema = Schema.Literals(["3", "5", "strip"])
export const DemoFieldWidthSchema = Schema.Literals(["id", "grow", "total", "status", "receipt"])

export const TextMeasureSchema = Schema.Literals(["narrow", "wide"])
export const ContentColumnWidthSchema = Schema.Literals(["page", "wide"])
