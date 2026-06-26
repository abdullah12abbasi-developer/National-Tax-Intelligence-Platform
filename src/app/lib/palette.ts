// Shared design tokens — single source of truth for all charts and UI colors.
// The guiding principle: color is data, not decoration.
// All structural chrome uses CSS variables; only data points get hue.

export const C = {
  // Chart / data series — muted, desaturated
  blue:    "#3b7dd8",
  teal:    "#2d9e7a",
  purple:  "#a26cf8",
  amber:   "#e8a838",
  red:     "#e05c5c",
  orange:  "#d97752",
  slate:   "#4a6080",

  // Risk levels — muted (not the raw Tailwind saturated versions)
  critical: "#c94040",   // red, readable but not aggressive
  high:     "#c4682a",   // orange-brown
  medium:   "#b8922a",   // amber
  low:      "#2a8a55",   // muted green

  // Surfaces (match theme.css)
  surface:  "#091322",
  surface2: "#0c1728",
  border:   "#162238",
  border2:  "#1e2f48",

  // Text
  text:     "#d8e3f4",
  muted:    "#5e7799",
  dim:      "#3a4f6a",
} as const;

// Chart tooltip style — used in every Recharts Tooltip
export const TOOLTIP_STYLE = {
  contentStyle: {
    background: "#0c1728",
    border: "1px solid #1e2f48",
    borderRadius: "6px",
    fontSize: 12,
    color: "#d8e3f4",
    boxShadow: "0 4px 16px rgba(0,0,0,0.4)",
  },
  labelStyle: { color: "#8aa0c0", marginBottom: 4 },
  itemStyle: { color: "#c8d8ef" },
} as const;

// Grid line style for Recharts CartesianGrid
export const GRID_STYLE = { stroke: "#162238", strokeDasharray: "3 3" };

// Axis tick style for Recharts XAxis / YAxis
export const AXIS_TICK = { fontSize: 10, fill: "#3a5070" } as const;

// Risk level → display config
export const RISK = {
  red:    { color: C.critical, label: "Critical", dot: "bg-red-500" },
  orange: { color: C.high,     label: "High",     dot: "bg-orange-500" },
  yellow: { color: C.medium,   label: "Medium",   dot: "bg-amber-500" },
  green:  { color: C.low,      label: "Low",      dot: "bg-emerald-600" },
} as const;

// Card surface classes — single standard, applied everywhere
export const CARD  = "bg-[#091322] border border-[#162238]";
export const CARD2 = "bg-[#0c1728] border border-[#1e2f48]";

// Section label class (small uppercase label above a block)
export const SECTION_LABEL = "text-[10px] font-medium tracking-widest uppercase text-[#3a5070]";

// Inline mono class for IDs / values
export const MONO = "font-mono text-xs text-[#5e7799]";
