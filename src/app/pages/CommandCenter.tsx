import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Progress } from "../components/ui/progress";
import {
  Users, AlertTriangle, TrendingUp, DollarSign, Shield, Database,
  Activity, MapPin, Brain, Network, ArrowRight, Zap, Clock
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import { mockData, riskLeaderboard, precomputed } from "../data/mockData";
import { C, TOOLTIP_STYLE, GRID_STYLE, AXIS_TICK, RISK } from "../lib/palette";
import { Link } from "react-router";

const LIVE_EVENTS = [
  { message: "CTZ-00001 (Shahid Malik) — Deviation score 97 — Mandatory audit triggered", severity: "critical" },
  { message: "Entity resolved: 5 fragmented records merged for Shahid Malik across 4 databases", severity: "info" },
  { message: "Non-filer cluster detected: 4 connected entities in Lahore DHA Phase 5", severity: "high" },
  { message: "Tax recovery initiated: PKR 2.5M — Case #00145 (Karachi Commercial)", severity: "success" },
  { message: "GNN anomaly: shared director link CTZ-00001 ↔ CTZ-00004 via shell company", severity: "high" },
  { message: "Entity resolution complete: 12 new records — Precision 98.7%", severity: "info" },
  { message: "Fatima Siddiqui (CTZ-00003) — PKR 2.4M declared vs PKR 85M in assets", severity: "warning" },
  { message: "Muhammad Ali Khan (CTZ-00002) — New case opened: Asset-Income mismatch", severity: "warning" },
];

const ACTIVITY_FEED = [
  { msg: "Mandatory audit triggered: Shahid Malik (CTZ-00001) — Score 97", time: "2m ago", sev: "critical" },
  { msg: "Entity resolved: 5 records merged across Excise + WAPDA + Land Registry", time: "14m ago", sev: "info" },
  { msg: "Case #00145 opened — PKR 2.5M recovery estimate", time: "38m ago", sev: "warning" },
  { msg: "Tax recovery: PKR 2.5M collected — Case #00139", time: "1h ago", sev: "success" },
  { msg: "GNN cluster: 4 connected non-filers detected in Lahore", time: "2h ago", sev: "high" },
];

export function CommandCenter() {
  const [tickerIdx, setTickerIdx] = useState(0);
  const [liveTime, setLiveTime] = useState(new Date().toLocaleTimeString());

  useEffect(() => {
    const i1 = setInterval(() => setTickerIdx(i => (i + 1) % LIVE_EVENTS.length), 4500);
    const i2 = setInterval(() => setLiveTime(new Date().toLocaleTimeString()), 1000);
    return () => { clearInterval(i1); clearInterval(i2); };
  }, []);

  const totalCitizens  = mockData.citizens.length;
  const totalRecords   = mockData.properties.length + mockData.vehicles.length + mockData.utilities.length + mockData.taxReturns.length;
  const highRisk       = precomputed.highRiskCitizens.length;
  const critical       = mockData.citizens.filter(c => c.riskLevel === "red").length;
  const nonFilers      = precomputed.nonFilers.length;
  const recovery       = precomputed.estimatedLeakage;

  // Province bar using precomputed cityStats grouped by province
  const provinceMap: Record<string, { highRisk: number; nonFilers: number; total: number }> = {};
  for (const c of mockData.citizens) {
    if (!provinceMap[c.province]) provinceMap[c.province] = { highRisk: 0, nonFilers: 0, total: 0 };
    provinceMap[c.province].total++;
    if (c.riskLevel === "red" || c.riskLevel === "orange") provinceMap[c.province].highRisk++;
    if (!c.isFiler) provinceMap[c.province].nonFilers++;
  }
  const provinceRisk = Object.entries(provinceMap).map(([prov, d]) => ({
    name: prov,
    highRisk: d.highRisk,
    nonFilers: d.nonFilers,
  })).sort((a, b) => b.highRisk - a.highRisk);

  const riskDist = [
    { name: "Critical", value: mockData.citizens.filter(c => c.riskLevel === "red").length,    color: C.critical },
    { name: "High",     value: mockData.citizens.filter(c => c.riskLevel === "orange").length, color: C.high },
    { name: "Medium",   value: mockData.citizens.filter(c => c.riskLevel === "yellow").length, color: C.medium },
    { name: "Low",      value: mockData.citizens.filter(c => c.riskLevel === "green").length,  color: C.low },
  ];

  const taxGapTrend = [
    { month: "Jan", gap: 45, recovered: 12 },
    { month: "Feb", gap: 48, recovered: 15 },
    { month: "Mar", gap: 52, recovered: 18 },
    { month: "Apr", gap: 49, recovered: 22 },
    { month: "May", gap: 55, recovered: 25 },
    { month: "Jun", gap: 58, recovered: 28 },
  ];

  const topRisk = riskLeaderboard.slice(0, 6);
  const currentEvent = LIVE_EVENTS[tickerIdx];

  const sevDot: Record<string, string> = {
    critical: "bg-red-500", high: "bg-orange-400", warning: "bg-amber-400",
    success: "bg-emerald-500", info: "bg-sky-500",
  };

  const kpis = [
    { label: "Total Citizens",  value: totalCitizens.toLocaleString(), icon: Users,         color: C.blue,     sub: "Resolved" },
    { label: "Linked Records",  value: totalRecords.toLocaleString(),   icon: Database,      color: C.teal,     sub: "Cross-DB" },
    { label: "High Risk",       value: highRisk,                        icon: AlertTriangle, color: C.high,     sub: "Monitor" },
    { label: "Critical",        value: critical,                        icon: Shield,        color: C.critical, sub: "Urgent" },
    { label: "Non-Filers",      value: nonFilers.toLocaleString(),      icon: Brain,         color: C.purple,   sub: "ATL gap" },
    { label: "Est. Recovery",   value: `PKR ${(recovery/1e6).toFixed(0)}M`, icon: DollarSign, color: C.teal,  sub: "~2% assets" },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-semibold mb-0.5">National Command Center</h1>
          <p className="text-sm" style={{ color: C.muted }}>Real-time tax intelligence — 5,000 citizens across 5 databases</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded border" style={{ borderColor: C.border, color: C.muted }}>
            <Clock className="w-3 h-3" />{liveTime}
          </div>
          <div className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded border border-emerald-900 text-emerald-500">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />Live
          </div>
          <Link to="/citizen/CTZ-00001">
            <Button size="sm" className="text-xs h-7 bg-red-900/60 hover:bg-red-900/80 border border-red-800 text-red-300">
              <AlertTriangle className="w-3 h-3 mr-1.5" />Demo: Shahid Malik
            </Button>
          </Link>
        </div>
      </div>

      {/* Live ticker */}
      <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg border" style={{ background: "#070e1e", borderColor: C.border }}>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
          <span className="text-[10px] font-semibold tracking-widest uppercase" style={{ color: C.muted }}>Live</span>
        </div>
        <div className="w-px h-3.5" style={{ background: C.border }} />
        <AnimatePresence mode="wait">
          <motion.div
            key={tickerIdx}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="flex items-center gap-2 min-w-0"
          >
            <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${sevDot[currentEvent.severity] ?? "bg-sky-500"}`} />
            <p className="text-xs truncate" style={{ color: "#a0b4cc" }}>{currentEvent.message}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map((k, i) => {
          const Icon = k.icon;
          return (
            <motion.div key={k.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <div className="p-4 rounded-lg border" style={{ background: C.surface, borderColor: C.border }}>
                <div className="flex items-center justify-between mb-2.5">
                  <Icon className="w-4 h-4" style={{ color: k.color }} />
                  <span className="text-[10px] font-medium tracking-wide" style={{ color: C.dim }}>{k.sub}</span>
                </div>
                <div className="text-2xl font-semibold" style={{ color: k.color }}>{k.value}</div>
                <div className="text-[11px] mt-0.5" style={{ color: C.muted }}>{k.label}</div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Charts grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Risk distribution */}
        <div className="p-5 rounded-lg border" style={{ background: C.surface, borderColor: C.border }}>
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-3.5 h-3.5" style={{ color: C.blue }} />
            <span className="text-sm font-medium">Risk Distribution</span>
            <span className="ml-auto text-[10px]" style={{ color: C.dim }}>5,000 citizens</span>
          </div>
          <div className="flex items-center gap-5">
            <ResponsiveContainer width="55%" height={160}>
              <PieChart>
                <Pie data={riskDist} cx="50%" cy="50%" innerRadius={48} outerRadius={70} dataKey="value" nameKey="name" strokeWidth={0}>
                  {riskDist.map((e, i) => <Cell key={`cell-${e.name}`} fill={e.color} opacity={0.85} />)}
                </Pie>
                <Tooltip {...TOOLTIP_STYLE} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 flex-1">
              {riskDist.map(d => (
                <div key={d.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                    <span className="text-xs" style={{ color: C.muted }}>{d.name}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-semibold" style={{ color: "#c8d8ef" }}>{d.value.toLocaleString()}</span>
                    <span className="text-[10px] ml-1" style={{ color: C.dim }}>({Math.round(d.value / totalCitizens * 100)}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Province risk & non-filer */}
        <div className="p-5 rounded-lg border" style={{ background: C.surface, borderColor: C.border }}>
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="w-3.5 h-3.5" style={{ color: C.teal }} />
            <span className="text-sm font-medium">Province — Risk &amp; Non-Filers</span>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={provinceRisk} margin={{ left: -20, right: 4, top: 0, bottom: 0 }}>
              <CartesianGrid key="grid" {...GRID_STYLE} />
              <XAxis key="xaxis" dataKey="name" tick={AXIS_TICK} />
              <YAxis key="yaxis" tick={AXIS_TICK} />
              <Tooltip key="tooltip" {...TOOLTIP_STYLE} />
              <Bar key="bar1" dataKey="highRisk"  name="High-Risk" fill={C.critical} radius={[3,3,0,0]} opacity={0.8} maxBarSize={20} />
              <Bar key="bar2" dataKey="nonFilers" name="Non-Filers" fill={C.blue}    radius={[3,3,0,0]} opacity={0.7} maxBarSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Tax gap vs recovery */}
        <div className="p-5 rounded-lg border" style={{ background: C.surface, borderColor: C.border }}>
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-3.5 h-3.5" style={{ color: C.teal }} />
            <span className="text-sm font-medium">Tax Gap vs Recovery (PKR M)</span>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={taxGapTrend} margin={{ left: -20, right: 4, top: 4, bottom: 0 }}>
              <defs key="defs">
                <linearGradient key="lg1" id="gGap" x1="0" y1="0" x2="0" y2="1">
                  <stop key="s1" offset="0%" stopColor={C.critical} stopOpacity={0.15} />
                  <stop key="s2" offset="100%" stopColor={C.critical} stopOpacity={0} />
                </linearGradient>
                <linearGradient key="lg2" id="gRec" x1="0" y1="0" x2="0" y2="1">
                  <stop key="s3" offset="0%" stopColor={C.teal} stopOpacity={0.15} />
                  <stop key="s4" offset="100%" stopColor={C.teal} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid key="grid" {...GRID_STYLE} />
              <XAxis key="xaxis" dataKey="month" tick={AXIS_TICK} />
              <YAxis key="yaxis" tick={AXIS_TICK} />
              <Tooltip key="tooltip" {...TOOLTIP_STYLE} />
              <Area key="area1" type="monotone" dataKey="gap"       name="Tax Gap"   stroke={C.critical} fill="url(#gGap)" strokeWidth={1.5} dot={false} />
              <Area key="area2" type="monotone" dataKey="recovered" name="Recovered" stroke={C.teal}     fill="url(#gRec)" strokeWidth={1.5} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Activity feed */}
        <div className="p-5 rounded-lg border" style={{ background: C.surface, borderColor: C.border }}>
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-3.5 h-3.5" style={{ color: C.purple }} />
            <span className="text-sm font-medium">Investigation Activity Feed</span>
          </div>
          <div className="space-y-2">
            {ACTIVITY_FEED.map((ev, i) => {
              const lineColor = ev.sev === "critical" ? C.critical : ev.sev === "high" || ev.sev === "warning" ? C.high : ev.sev === "success" ? C.low : C.blue;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="flex items-start gap-3 py-2 border-b last:border-b-0"
                  style={{ borderColor: C.border }}
                >
                  <div className="w-0.5 self-stretch rounded-full mt-0.5 flex-shrink-0" style={{ background: lineColor }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs leading-snug" style={{ color: "#a0b4cc" }}>{ev.msg}</p>
                    <p className="text-[10px] mt-0.5" style={{ color: C.dim }}>{ev.time}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top risk table */}
      <div className="rounded-lg border overflow-hidden" style={{ borderColor: C.border }}>
        <div className="flex items-center justify-between px-5 py-3.5 border-b" style={{ background: C.surface, borderColor: C.border }}>
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-3.5 h-3.5" style={{ color: C.critical }} />
            <span className="text-sm font-medium">Priority Audit Queue</span>
          </div>
          <Link to="/deviation-engine">
            <button className="flex items-center gap-1 text-xs" style={{ color: C.blue }}>
              View all <ArrowRight className="w-3 h-3" />
            </button>
          </Link>
        </div>
        <div style={{ background: "#070e1e" }}>
          {topRisk.map((c, i) => {
            const riskConf = RISK[c.riskLevel];
            return (
              <Link key={c.id} to={`/citizen/${c.id}`}>
                <div
                  className="flex items-center justify-between px-5 py-3 border-b last:border-b-0 group transition-colors"
                  style={{ borderColor: C.border }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#0d1a2e")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold w-5 text-center" style={{ color: C.dim }}>#{i + 1}</span>
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: C.surface2, color: "#8aa0c0" }}>
                      {c.name.charAt(0)}
                    </div>
                    <div>
                      <div className="text-sm font-medium" style={{ color: "#c8d8ef" }}>{c.name}</div>
                      <div className="text-[10px] font-mono" style={{ color: C.muted }}>{c.cnic} · {c.city}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {!c.isFiler && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded border" style={{ color: C.critical, borderColor: `${C.critical}40` }}>Non-Filer</span>
                    )}
                    <div className="text-right">
                      <div className="text-base font-bold" style={{ color: riskConf.color }}>{c.riskScore}</div>
                      <div className="text-[10px]" style={{ color: C.dim }}>score</div>
                    </div>
                    <div className="w-16 h-1 rounded-full overflow-hidden" style={{ background: C.surface2 }}>
                      <div className="h-full rounded-full transition-all" style={{ width: `${c.riskScore}%`, background: riskConf.color }} />
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: C.muted }} />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Quick navigation */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Entity Resolution", desc: "Fuzzy match & deduplication", to: "/entity-resolution", color: C.blue },
          { label: "Knowledge Graph",   desc: "Multi-hop relationship view",  to: "/knowledge-graph",  color: C.purple },
          { label: "Deviation Engine",  desc: "GNN-computed risk scores",     to: "/deviation-engine", color: C.critical },
          { label: "Revenue Pipeline",  desc: "Enforcement funnel & KPIs",    to: "/revenue-pipeline", color: C.teal },
        ].map(nav => (
          <Link key={nav.to} to={nav.to}>
            <div className="p-4 rounded-lg border group cursor-pointer transition-colors hover:border-[#1e2f48]"
              style={{ background: C.surface, borderColor: C.border }}>
              <div className="w-1.5 h-4 rounded-full mb-3" style={{ background: nav.color }} />
              <div className="text-sm font-medium mb-0.5" style={{ color: "#c8d8ef" }}>{nav.label}</div>
              <div className="text-[11px]" style={{ color: C.muted }}>{nav.desc}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
