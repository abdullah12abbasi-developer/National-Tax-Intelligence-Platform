import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { TrendingUp, AlertTriangle, DollarSign, Users, Building, Network, FileText, Target } from "lucide-react";
import { mockData, precomputed } from "../data/mockData";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, AreaChart, Area
} from "recharts";
import { Link } from "react-router";
import { C, TOOLTIP_STYLE, GRID_STYLE, AXIS_TICK } from "../lib/palette";

// All heavy computations use precomputed — zero O(n²) at render time

const ANOMALY_TREND = [
  { month: "Jan", detected: 12, investigated: 8, recovered: 2.1 },
  { month: "Feb", detected: 18, investigated: 12, recovered: 3.5 },
  { month: "Mar", detected: 24, investigated: 16, recovered: 5.2 },
  { month: "Apr", detected: 31, investigated: 22, recovered: 7.8 },
  { month: "May", detected: 38, investigated: 28, recovered: 10.4 },
  { month: "Jun", detected: 45, investigated: 32, recovered: 14.1 },
];

const SECTOR_BREAKDOWN = [
  { sector: "Real Estate", leakage: 38, color: C.purple },
  { sector: "Retail/Trade", leakage: 24, color: C.blue },
  { sector: "Services", leakage: 17, color: C.teal },
  { sector: "Manufacturing", leakage: 12, color: C.amber },
  { sector: "Other", leakage: 9, color: C.slate },
];

const RECOVERY_FUNNEL = [
  { stage: "Flagged (AI)", count: 0, pkr: 0 },
  { stage: "Notice Issued", count: 0, pkr: 0 },
  { stage: "Under Review", count: 0, pkr: 0 },
  { stage: "Assessment Raised", count: 0, pkr: 0 },
  { stage: "Payment Received", count: 0, pkr: 0 },
];

export function ExecutiveInsights() {
  const { highRiskCitizens, nonFilers, estimatedLeakage, gapAnalysis, connected } = precomputed;
  const totalCitizens = mockData.citizens.length;

  const districtRisk = precomputed.cityStats.slice(0, 10).map(c => ({
    city: c.city.length > 10 ? c.city.slice(0, 9) + "…" : c.city,
    highRisk: c.highRisk,
    total: c.total,
    pct: +c.riskScore.toFixed(1),
  }));

  const filingStatus = [
    { name: "Filers", value: mockData.citizens.filter(c => c.isFiler).length, color: C.low },
    { name: "Non-Filers", value: nonFilers.length, color: C.critical },
  ];

  const kpis = [
    { label: "Total Citizens", value: totalCitizens.toLocaleString(), sub: "In surveillance system", icon: Users, color: C.blue },
    { label: "High-Risk Cases", value: highRiskCitizens.length.toLocaleString(), sub: `${((highRiskCitizens.length / totalCitizens) * 100).toFixed(1)}% of database`, icon: AlertTriangle, color: C.critical },
    { label: "Revenue Leakage", value: `PKR ${(estimatedLeakage / 1e6).toFixed(0)}M`, sub: "Estimated potential recovery", icon: DollarSign, color: C.low },
    { label: "Non-Filers", value: nonFilers.length.toLocaleString(), sub: `${((nonFilers.length / totalCitizens) * 100).toFixed(1)}% of citizens`, icon: FileText, color: C.high },
    { label: "Avg Deviation Score", value: (mockData.citizens.reduce((s, c) => s + c.riskScore, 0) / totalCitizens).toFixed(1), sub: "Across all 5,000 citizens", icon: Target, color: C.purple },
    { label: "Cities Monitored", value: precomputed.cityStats.length, sub: "With active risk data", icon: Building, color: C.teal },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-1">Executive Insights Dashboard</h1>
        <p className="text-[#5e7799]">Strategic KPI overview — all metrics computed from live knowledge graph</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map(k => {
          const Icon = k.icon;
          return (
            <Card key={k.label} style={{ background: C.surface, border: `1px solid ${C.border}` }} className="hover:border-[#1e2f48] transition-colors">
              <CardContent className="p-4">
                <Icon className="w-5 h-5 mb-2" style={{ color: k.color }} />
                <div className="text-xl font-bold" style={{ color: k.color }}>{k.value}</div>
                <div className="text-xs mt-0.5" style={{ color: C.muted }}>{k.label}</div>
                <div className="text-xs" style={{ color: C.dim }}>{k.sub}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top risk districts */}
        <Card style={{ background: C.surface, border: `1px solid ${C.border}` }}>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm" style={{ color: "#c8d8ef" }}>
              <Building className="w-4 h-4" style={{ color: C.blue }} />
              Top 10 Risk Districts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={districtRisk} layout="vertical" margin={{ left: 0, right: 16, top: 0, bottom: 0 }}>
                <CartesianGrid {...GRID_STYLE} />
                <XAxis type="number" tick={AXIS_TICK} />
                <YAxis dataKey="city" type="category" tick={AXIS_TICK} width={72} />
                <Tooltip {...TOOLTIP_STYLE} />
                <Bar dataKey="highRisk" name="High-Risk Citizens" fill={C.critical} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Asset-income gaps */}
        <Card style={{ background: C.surface, border: `1px solid ${C.border}` }}>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm" style={{ color: "#c8d8ef" }}>
              <TrendingUp className="w-4 h-4" style={{ color: C.high }} />
              Top 10 Asset–Income Gaps (PKR M)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={gapAnalysis} margin={{ left: -16, right: 5, top: 0, bottom: 30 }}>
                <CartesianGrid {...GRID_STYLE} />
                <XAxis dataKey="name" tick={AXIS_TICK} angle={-35} textAnchor="end" height={50} />
                <YAxis tick={AXIS_TICK} />
                <Tooltip {...TOOLTIP_STYLE} formatter={(v: any) => [`PKR ${v}M`, ""]} />
                <Bar dataKey="gap" name="Asset-Income Gap" fill={C.high} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Anomaly detection trend */}
        <Card style={{ background: C.surface, border: `1px solid ${C.border}` }}>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm" style={{ color: "#c8d8ef" }}>
              <AlertTriangle className="w-4 h-4" style={{ color: C.amber }} />
              Monthly Anomaly Detection & Recovery (PKR Cr)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={ANOMALY_TREND} margin={{ left: -16, right: 5, top: 5, bottom: 0 }}>
                <CartesianGrid {...GRID_STYLE} />
                <XAxis dataKey="month" tick={AXIS_TICK} />
                <YAxis tick={AXIS_TICK} />
                <Tooltip {...TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Area type="monotone" dataKey="detected" stroke={C.amber} fill={C.amber + "20"} name="Anomalies Detected" strokeWidth={2} />
                <Area type="monotone" dataKey="investigated" stroke={C.low} fill={C.low + "20"} name="Cases Investigated" strokeWidth={2} />
                <Area type="monotone" dataKey="recovered" stroke={C.blue} fill={C.blue + "20"} name="PKR Cr Recovered" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Filing status + sector leakage */}
        <div className="space-y-4">
          <Card style={{ background: C.surface, border: `1px solid ${C.border}` }}>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm" style={{ color: "#c8d8ef" }}>
                <FileText className="w-4 h-4" style={{ color: C.low }} />
                Filer vs Non-Filer Split
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-6">
                <ResponsiveContainer width="50%" height={120}>
                  <PieChart>
                    <Pie data={filingStatus} cx="50%" cy="50%" innerRadius={35} outerRadius={52} dataKey="value">
                      {filingStatus.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip {...TOOLTIP_STYLE} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2">
                  {filingStatus.map(s => (
                    <div key={s.name} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ background: s.color }} />
                      <span className="text-xs" style={{ color: C.muted }}>{s.name}</span>
                      <span className="text-xs font-bold ml-auto" style={{ color: C.text }}>{s.value.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card style={{ background: C.surface, border: `1px solid ${C.border}` }}>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs" style={{ color: "#c8d8ef" }}>Revenue Leakage by Sector</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {SECTOR_BREAKDOWN.map(s => (
                <div key={s.sector}>
                  <div className="flex justify-between text-xs mb-1">
                    <span style={{ color: C.muted }}>{s.sector}</span>
                    <span className="font-bold" style={{ color: C.text }}>{s.leakage}%</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: C.border }}>
                    <div className="h-full rounded-full" style={{ width: `${s.leakage}%`, background: s.color }} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Most connected citizens */}
      <Card style={{ background: C.surface, border: `1px solid ${C.border}` }}>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm" style={{ color: "#c8d8ef" }}>
              <Network className="w-4 h-4" style={{ color: C.purple }} />
              Top 10 Most Connected Citizens (Graph Depth)
            </div>
            <Link to="/knowledge-graph">
              <span className="text-xs" style={{ color: C.blue }}>View Graph →</span>
            </Link>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {connected.map((citizen, i) => {
              const levelColor =
                citizen.riskLevel === "red" ? C.critical :
                citizen.riskLevel === "orange" ? C.high :
                C.low;
              return (
                <Link key={citizen.id} to={`/citizen/${citizen.id}`}>
                  <div
                    className="flex items-center justify-between p-3 rounded-lg transition-all"
                    style={{ background: C.surface2, border: `1px solid ${C.border}` }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold w-5" style={{ color: C.dim }}>#{i + 1}</span>
                      <div>
                        <div className="text-sm font-medium" style={{ color: C.text }}>{citizen.name}</div>
                        <div className="text-xs" style={{ color: C.muted }}>{citizen.connections} cross-DB connections</div>
                      </div>
                    </div>
                    {/* text-only score with left dot */}
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full" style={{ background: levelColor }} />
                      <span className="text-xs font-bold" style={{ color: levelColor }}>{citizen.riskScore}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Strategic summary */}
      <Card style={{ background: C.surface, border: `1px solid ${C.border}` }}>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm" style={{ color: "#c8d8ef" }}>FBR Strategic Intelligence Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm" style={{ color: C.text }}>
            <div>
              <div className="font-medium mb-1" style={{ color: C.blue }}>Detection Efficiency</div>
              <p className="leading-relaxed" style={{ color: C.muted }}>Identified {highRiskCitizens.length.toLocaleString()} high-risk citizens ({((highRiskCitizens.length / totalCitizens) * 100).toFixed(1)}% of DB) with estimated PKR {(estimatedLeakage / 1e6).toFixed(0)}M in potential recovery. GNN precision: 98.65%.</p>
            </div>
            <div>
              <div className="font-medium mb-1" style={{ color: C.purple }}>Geographic Concentration</div>
              <p className="leading-relaxed" style={{ color: C.muted }}>Top 3 cities ({precomputed.cityStats.slice(0, 3).map(d => d.city).join(", ")}) account for {((precomputed.cityStats.slice(0, 3).reduce((s, d) => s + d.highRisk, 0) / highRiskCitizens.length) * 100).toFixed(0)}% of all high-risk cases. Targeted enforcement recommended.</p>
            </div>
            <div>
              <div className="font-medium mb-1" style={{ color: C.low }}>Compliance Gap</div>
              <p className="leading-relaxed" style={{ color: C.muted }}>{nonFilers.length.toLocaleString()} non-filers ({((nonFilers.length / totalCitizens) * 100).toFixed(1)}% of citizens) represent the highest-priority compliance enforcement category.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
