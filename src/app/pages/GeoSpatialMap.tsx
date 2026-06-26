import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Map, MapPin, TrendingUp, Users, DollarSign, AlertTriangle, ArrowRight } from "lucide-react";
import { precomputed } from "../data/mockData";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Link } from "react-router";
import { C, TOOLTIP_STYLE, GRID_STYLE, AXIS_TICK } from "../lib/palette";

// Pakistan city positions mapped to a 560×680 SVG canvas
// Derived from lat/lon: x = (lon-60)/(80-60)*560, y = (37-lat)/(37-23)*680
const CITY_POSITIONS: Record<string, { x: number; y: number }> = {
  "Karachi":      { x: 196, y: 521 },
  "Lahore":       { x: 451, y: 240 },
  "Islamabad":    { x: 417, y: 173 },
  "Rawalpindi":   { x: 414, y: 181 },
  "Faisalabad":   { x: 418, y: 245 },
  "Multan":       { x: 371, y: 308 },
  "Peshawar":     { x: 374, y: 153 },
  "Quetta":       { x: 195, y: 304 },
  "Sialkot":      { x: 459, y: 208 },
  "Gujranwala":   { x: 447, y: 220 },
  "Hyderabad":    { x: 236, y: 498 },
  "Sukkur":       { x: 264, y: 388 },
  "Larkana":      { x: 233, y: 415 },
  "Mardan":       { x: 383, y: 152 },
  "Abbottabad":   { x: 420, y: 168 },
  "Sargodha":     { x: 410, y: 233 },
  "Bahawalpur":   { x: 393, y: 332 },
  "Sahiwal":      { x: 424, y: 270 },
  "Rahim Yar Khan": { x: 387, y: 358 },
  "Dera Ghazi Khan": { x: 349, y: 322 },
};

// Rough Pakistan SVG outline path (simplified polygon)
const PAKISTAN_PATH = "M 190 80 L 230 60 L 275 50 L 320 42 L 360 35 L 400 38 L 430 55 L 455 70 L 470 95 L 480 115 L 475 140 L 460 158 L 445 170 L 430 180 L 470 220 L 490 255 L 488 290 L 470 310 L 460 340 L 440 380 L 420 410 L 390 440 L 360 470 L 330 500 L 300 530 L 265 555 L 230 560 L 200 555 L 165 540 L 140 510 L 125 475 L 118 440 L 130 400 L 138 360 L 132 315 L 138 280 L 152 240 L 155 200 L 148 165 L 148 135 L 158 110 L 175 90 Z";

function riskColor(score: number) {
  if (score > 25) return C.critical;
  if (score > 15) return C.high;
  if (score > 8) return C.medium;
  return C.low;
}

function riskLabel(score: number) {
  if (score > 25) return "Critical";
  if (score > 15) return "High";
  if (score > 8) return "Medium";
  return "Low";
}

type CityData = typeof precomputed.cityStats[0] & { x: number; y: number };

export function GeoSpatialMap() {
  const [selectedCity, setSelectedCity] = useState<CityData | null>(null);
  const [hoverCity, setHoverCity] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<"risk" | "nonfilers" | "assets">("risk");

  const cityData = useMemo<CityData[]>(() => {
    return precomputed.cityStats
      .filter(c => CITY_POSITIONS[c.city])
      .map(c => ({ ...c, ...CITY_POSITIONS[c.city] }));
  }, []);

  const topCities = cityData.slice(0, 8);

  const maxVal = useMemo(() => {
    if (filterMode === "risk") return Math.max(...cityData.map(c => c.riskScore));
    if (filterMode === "nonfilers") return Math.max(...cityData.map(c => c.nonFilers));
    return Math.max(...cityData.map(c => c.totalAssets));
  }, [cityData, filterMode]);

  const getValue = (c: CityData) => {
    if (filterMode === "risk") return c.riskScore;
    if (filterMode === "nonfilers") return c.nonFilers;
    return c.totalAssets / 1e6;
  };

  const getRadius = (c: CityData) => {
    const v = getValue(c);
    return Math.max(7, Math.min(28, (v / maxVal) * 28));
  };

  const barData = topCities.map(c => ({
    name: c.city.length > 10 ? c.city.slice(0, 9) + "…" : c.city,
    value: filterMode === "risk" ? +c.riskScore.toFixed(1) : filterMode === "nonfilers" ? c.nonFilers : +(c.totalAssets / 1e6).toFixed(0),
    color: riskColor(c.riskScore),
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-1">Geo-Spatial Risk Map</h1>
          <p className="text-[#5e7799]">Pakistan city-level tax risk heatmap — {cityData.length} cities with active data</p>
        </div>
        <div className="flex gap-2">
          {(["risk", "nonfilers", "assets"] as const).map(m => (
            <Button
              key={m}
              size="sm"
              variant={filterMode === m ? "default" : "outline"}
              onClick={() => setFilterMode(m)}
              className={filterMode === m ? "bg-blue-600 text-xs" : "text-xs"}
              style={filterMode !== m ? { borderColor: C.border } : undefined}
            >
              {m === "risk" ? "Risk Score" : m === "nonfilers" ? "Non-Filers" : "Assets (PKR M)"}
            </Button>
          ))}
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Cities Monitored", value: cityData.length, color: C.blue, icon: Map },
          { label: "Highest Risk City", value: topCities[0]?.city ?? "—", color: C.critical, icon: AlertTriangle },
          { label: "Top Risk Score", value: `${topCities[0]?.riskScore.toFixed(1)}%`, color: C.high, icon: TrendingUp },
          { label: "Total Non-Filers", value: precomputed.nonFilers.length.toLocaleString(), color: C.purple, icon: Users },
        ].map(s => {
          const Icon = s.icon;
          return (
            <Card key={s.label} style={{ background: C.surface, border: `1px solid ${C.border}` }}>
              <CardContent className="p-4">
                <Icon className="w-4 h-4 mb-1" style={{ color: s.color }} />
                <div className="text-xl font-bold" style={{ color: s.color }}>{s.value}</div>
                <div className="text-xs" style={{ color: C.muted }}>{s.label}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* SVG Map */}
        <Card style={{ background: C.surface, border: `1px solid ${C.border}` }} className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm" style={{ color: "#c8d8ef" }}>
              <Map className="w-4 h-4" style={{ color: C.blue }} />
              Pakistan Risk Heatmap — Click a city to inspect
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative" style={{ background: "#0a0f1e", borderRadius: 8, overflow: "hidden" }}>
              <svg viewBox="0 0 560 620" className="w-full" style={{ maxHeight: 540 }}>
                {/* Grid lines */}
                {[0,1,2,3,4,5,6].map(i => (
                  <line key={`h${i}`} x1={0} y1={i*100} x2={560} y2={i*100} stroke={C.border} strokeWidth={0.5} />
                ))}
                {[0,1,2,3,4,5].map(i => (
                  <line key={`v${i}`} x1={i*112} y1={0} x2={i*112} y2={620} stroke={C.border} strokeWidth={0.5} />
                ))}

                {/* Pakistan outline */}
                <path
                  d={PAKISTAN_PATH}
                  fill="#0f1e35"
                  stroke="#1e4a7a"
                  strokeWidth={1.5}
                  strokeLinejoin="round"
                />

                {/* Province labels (approximate) */}
                {[
                  { name: "PUNJAB", x: 430, y: 290 },
                  { name: "SINDH", x: 240, y: 480 },
                  { name: "KPK", x: 390, y: 155 },
                  { name: "BALOCHISTAN", x: 190, y: 400 },
                ].map(p => (
                  <text key={p.name} x={p.x} y={p.y} textAnchor="middle" fill="#1e4a7a" fontSize={9} fontWeight="bold" letterSpacing={1.5}>
                    {p.name}
                  </text>
                ))}

                {/* City circles */}
                {cityData.map(city => {
                  const r = getRadius(city);
                  const color = riskColor(city.riskScore);
                  const isHovered = hoverCity === city.city;
                  const isSelected = selectedCity?.city === city.city;

                  return (
                    <g key={city.city} style={{ cursor: "pointer" }}
                      onClick={() => setSelectedCity(isSelected ? null : city)}
                      onMouseEnter={() => setHoverCity(city.city)}
                      onMouseLeave={() => setHoverCity(null)}
                    >
                      {/* Glow ring for critical */}
                      {city.riskScore > 20 && (
                        <circle cx={city.x} cy={city.y} r={r + 6} fill={color} opacity={0.12} />
                      )}
                      <circle
                        cx={city.x} cy={city.y} r={r}
                        fill={color} opacity={isHovered || isSelected ? 0.9 : 0.65}
                        stroke={isSelected ? "#fff" : color}
                        strokeWidth={isSelected ? 2 : 0.5}
                      />
                      {/* City label */}
                      {(r > 12 || isHovered) && (
                        <text
                          x={city.x} y={city.y + r + 10}
                          textAnchor="middle" fill="#cbd5e1" fontSize={9}
                          style={{ pointerEvents: "none" }}
                        >
                          {city.city}
                        </text>
                      )}
                      {/* Value label inside */}
                      {r > 10 && (
                        <text
                          x={city.x} y={city.y + 3}
                          textAnchor="middle" fill="#fff" fontSize={8} fontWeight="bold"
                          style={{ pointerEvents: "none" }}
                        >
                          {filterMode === "risk" ? city.riskScore.toFixed(0) + "%" : filterMode === "nonfilers" ? city.nonFilers : (city.totalAssets / 1e6).toFixed(0) + "M"}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Hover tooltip */}
                {hoverCity && !selectedCity && (() => {
                  const c = cityData.find(x => x.city === hoverCity);
                  if (!c) return null;
                  const tx = c.x > 350 ? c.x - 130 : c.x + 10;
                  const ty = c.y < 80 ? c.y + 10 : c.y - 70;
                  return (
                    <g>
                      <rect x={tx} y={ty} width={120} height={62} rx={6} fill={C.surface2} stroke={C.border2} strokeWidth={1} />
                      <text x={tx+8} y={ty+14} fill={C.text} fontSize={10} fontWeight="bold">{c.city}</text>
                      <text x={tx+8} y={ty+27} fill={C.muted} fontSize={9}>Risk: {c.riskScore.toFixed(1)}%  ({riskLabel(c.riskScore)})</text>
                      <text x={tx+8} y={ty+39} fill={C.muted} fontSize={9}>High-risk: {c.highRisk} / {c.total}</text>
                      <text x={tx+8} y={ty+51} fill={C.muted} fontSize={9}>Non-Filers: {c.nonFilers}</text>
                    </g>
                  );
                })()}
              </svg>

              {/* Legend */}
              <div className="absolute bottom-3 left-3 flex gap-3">
                {[
                  { label: "Critical (>25%)", color: C.critical },
                  { label: "High (15-25%)", color: C.high },
                  { label: "Medium (8-15%)", color: C.medium },
                  { label: "Low (<8%)", color: C.low },
                ].map(l => (
                  <div key={l.label} className="flex items-center gap-1">
                    <div className="w-3 h-3 rounded-full" style={{ background: l.color, opacity: 0.8 }} />
                    <span className="text-xs" style={{ color: C.muted }}>{l.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Right panel */}
        <div className="space-y-4">
          {/* City detail on click */}
          <AnimatePresence>
            {selectedCity ? (
              <motion.div key="selected" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <Card style={{ background: C.surface, border: `1px solid ${C.border}`, borderLeft: `3px solid ${riskColor(selectedCity.riskScore)}` }}>
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center justify-between text-sm" style={{ color: "#c8d8ef" }}>
                      <span className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" style={{ color: C.critical }} />
                        {selectedCity.city}
                      </span>
                      {/* slim text-only pill */}
                      <span className="flex items-center gap-1 text-xs font-medium" style={{ color: riskColor(selectedCity.riskScore) }}>
                        <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: riskColor(selectedCity.riskScore) }} />
                        {riskLabel(selectedCity.riskScore)}
                      </span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    {[
                      { label: "Total Citizens", value: selectedCity.total, color: C.text },
                      { label: "High Risk", value: selectedCity.highRisk, color: C.critical },
                      { label: "Non-Filers", value: selectedCity.nonFilers, color: C.high },
                      { label: "Est. Assets", value: `PKR ${(selectedCity.totalAssets / 1e6).toFixed(0)}M`, color: C.low },
                      { label: "Risk Rate", value: `${selectedCity.riskScore.toFixed(1)}%`, color: C.critical },
                    ].map(row => (
                      <div key={row.label} className="flex justify-between pb-1" style={{ borderBottom: `1px solid ${C.border}` }}>
                        <span style={{ color: C.muted }}>{row.label}</span>
                        <span className="font-semibold" style={{ color: row.color }}>{row.value}</span>
                      </div>
                    ))}
                    <Link to="/deviation-engine" className="block mt-2">
                      <Button size="sm" variant="outline" className="w-full text-xs" style={{ borderColor: C.border }}>
                        Investigate Citizens <ArrowRight className="w-3 h-3 ml-1" />
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </motion.div>
            ) : (
              <Card style={{ background: C.surface, border: `1px solid ${C.border}` }}>
                <CardContent className="p-4 text-center text-sm" style={{ color: C.muted }}>
                  <MapPin className="w-8 h-8 mx-auto mb-2" style={{ color: C.dim }} />
                  Click a city bubble to inspect details
                </CardContent>
              </Card>
            )}
          </AnimatePresence>

          {/* Top cities ranking */}
          <Card style={{ background: C.surface, border: `1px solid ${C.border}` }}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm" style={{ color: "#c8d8ef" }}>Top Risk Cities</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {topCities.slice(0, 6).map((city, i) => {
                const isSelected = selectedCity?.city === city.city;
                return (
                  <button
                    key={city.city}
                    onClick={() => setSelectedCity(isSelected ? null : city)}
                    className="w-full flex items-center justify-between p-2 rounded-lg transition-all text-left"
                    style={{
                      background: isSelected ? C.surface2 : "transparent",
                      border: `1px solid ${isSelected ? riskColor(city.riskScore) + "66" : "transparent"}`,
                      borderLeft: isSelected ? `3px solid ${riskColor(city.riskScore)}` : "3px solid transparent",
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xs w-4" style={{ color: C.dim }}>#{i + 1}</span>
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: riskColor(city.riskScore) }} />
                      <span className="text-sm" style={{ color: C.text }}>{city.city}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs" style={{ color: C.muted }}>{city.highRisk} flagged</span>
                      <span className="text-xs font-bold" style={{ color: riskColor(city.riskScore) }}>{city.riskScore.toFixed(1)}%</span>
                    </div>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          {/* Bar chart */}
          <Card style={{ background: C.surface, border: `1px solid ${C.border}` }}>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs" style={{ color: "#c8d8ef" }}>City Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={barData} layout="vertical" margin={{ left: 10, right: 10, top: 0, bottom: 0 }}>
                  <XAxis type="number" tick={AXIS_TICK} />
                  <YAxis dataKey="name" type="category" tick={AXIS_TICK} width={70} />
                  <Tooltip {...TOOLTIP_STYLE} />
                  <Bar dataKey="value" radius={[0, 3, 3, 0]}>
                    {barData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
