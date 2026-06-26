import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import {
  DollarSign, TrendingUp, CheckCircle2, Clock, AlertTriangle,
  FileText, Send, Scale, Banknote, ArrowRight, Users, Target,
  ChevronRight, ChevronDown, BarChart2, RefreshCw
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Cell, AreaChart, Area, Legend
} from "recharts";
import { riskLeaderboard, getProps, getVehs } from "../data/mockData";
import { Link } from "react-router";
import { C, TOOLTIP_STYLE, GRID_STYLE, AXIS_TICK } from "../lib/palette";

// ---- Pipeline stage definitions ----
const STAGES = [
  { id: "flagged",    label: "AI Flagged",         icon: AlertTriangle,  color: C.critical, short: "Flagged" },
  { id: "notice",    label: "Notice Issued",        icon: Send,           color: C.high,     short: "Notice" },
  { id: "review",    label: "Under Review",         icon: Clock,          color: C.medium,   short: "Review" },
  { id: "assessed",  label: "Assessment Raised",    icon: Scale,          color: C.purple,   short: "Assessed" },
  { id: "collected", label: "Payment Collected",    icon: Banknote,       color: C.low,      short: "Collected" },
];

interface PipelineCase {
  id: string;
  citizenId: string;
  name: string;
  city: string;
  riskScore: number;
  estimatedTax: number; // PKR
  stage: string;
  priority: "critical" | "high" | "medium";
  assignedTo: string;
  daysInStage: number;
  lastAction: string;
  isFiler: boolean;
}

function buildPipelineCases(): PipelineCase[] {
  const officers = ["Ayesha Tariq", "Bilal Farooqi", "Nadia Hussain", "Kamran Sheikh", "Sana Rehman"];
  const actions = ["Notice sent via IRIS", "Taxpayer responded", "Documents submitted", "Field verification done", "Payment plan agreed"];

  const stageIds = STAGES.map(s => s.id);
  const highRisk = riskLeaderboard.filter(c => c.riskLevel === "red" || c.riskLevel === "orange").slice(0, 80);

  return highRisk.map((citizen, i) => {
    const assets = getProps(citizen.id).reduce((s, p) => s + p.estimatedValue, 0)
                 + getVehs(citizen.id).reduce((s, v) => s + v.estimatedValue, 0);
    const estimatedTax = Math.round(assets * 0.02 + (citizen.isFiler ? 0 : 200000));
    // Distribute across stages: 40 flagged, 18 notice, 12 review, 7 assessed, 3 collected
    const stageWeights = [40, 18, 12, 7, 3];
    let cumulative = 0;
    const rand = (i * 37 + 11) % 80;
    let stageIdx = 0;
    for (let s = 0; s < stageWeights.length; s++) {
      cumulative += stageWeights[s];
      if (rand < cumulative) { stageIdx = s; break; }
    }

    return {
      id: `CASE-${String(i + 1).padStart(4, "0")}`,
      citizenId: citizen.id,
      name: citizen.name,
      city: citizen.city,
      riskScore: citizen.riskScore,
      estimatedTax,
      stage: stageIds[stageIdx],
      priority: citizen.riskScore >= 90 ? "critical" : citizen.riskScore >= 75 ? "high" : "medium",
      assignedTo: officers[i % officers.length],
      daysInStage: ((i * 13 + 7) % 45) + 1,
      lastAction: actions[i % actions.length],
      isFiler: citizen.isFiler,
    };
  });
}

const ALL_CASES = buildPipelineCases();

const MONTHLY_RECOVERY = [
  { month: "Jan", target: 45, actual: 32, cases: 8 },
  { month: "Feb", target: 50, actual: 41, cases: 11 },
  { month: "Mar", target: 55, actual: 58, cases: 14 },
  { month: "Apr", target: 60, actual: 52, cases: 12 },
  { month: "May", target: 65, actual: 71, cases: 18 },
  { month: "Jun", target: 70, actual: 63, cases: 15 },
];

export function RevenuePipeline() {
  const [selectedStage, setSelectedStage] = useState<string | null>(null);
  const [selectedCase, setSelectedCase] = useState<PipelineCase | null>(null);
  const [movingCase, setMovingCase] = useState<string | null>(null);

  const stageStats = useMemo(() => {
    return STAGES.map(stage => {
      const cases = ALL_CASES.filter(c => c.stage === stage.id);
      return {
        ...stage,
        count: cases.length,
        totalPKR: cases.reduce((s, c) => s + c.estimatedTax, 0),
        cases,
        critical: cases.filter(c => c.priority === "critical").length,
        avgDays: cases.length > 0 ? Math.round(cases.reduce((s, c) => s + c.daysInStage, 0) / cases.length) : 0,
      };
    });
  }, []);

  const displayedCases = useMemo(() => {
    if (selectedStage) return ALL_CASES.filter(c => c.stage === selectedStage).slice(0, 25);
    return ALL_CASES.slice(0, 30);
  }, [selectedStage]);

  const totalPipeline = stageStats.reduce((s, st) => s + st.totalPKR, 0);
  const totalCollected = stageStats.find(s => s.id === "collected")?.totalPKR ?? 0;
  const totalCases = ALL_CASES.length;

  const funnelData = stageStats.map(s => ({ value: s.count, name: s.short, fill: s.color }));

  const handleAdvanceStage = (kase: PipelineCase) => {
    const stageIds = STAGES.map(s => s.id);
    const idx = stageIds.indexOf(kase.stage);
    if (idx < stageIds.length - 1) {
      setMovingCase(kase.id);
      setTimeout(() => {
        kase.stage = stageIds[idx + 1];
        kase.daysInStage = 0;
        setMovingCase(null);
        setSelectedCase({ ...kase });
      }, 800);
    }
  };

  const priorityColor = (p: string) =>
    p === "critical" ? C.critical : p === "high" ? C.high : C.medium;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-1">Revenue Recovery Pipeline</h1>
          <p className="text-[#5e7799]">End-to-end tax enforcement funnel — from AI flag to payment collection</p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" className="text-xs" style={{ borderColor: C.border }}>
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Sync IRIS
          </Button>
          <Button size="sm" className="bg-green-600 hover:bg-green-700 text-xs">
            <FileText className="w-3.5 h-3.5 mr-1.5" /> Export Report
          </Button>
        </div>
      </div>

      {/* Top KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Pipeline Value", value: `PKR ${(totalPipeline / 1e6).toFixed(0)}M`, sub: "Across all stages", color: C.blue, icon: DollarSign },
          { label: "Collected (MTD)", value: `PKR ${(totalCollected / 1e6).toFixed(1)}M`, sub: "Payment stage", color: C.low, icon: Banknote },
          { label: "Active Cases", value: totalCases, sub: `${stageStats.find(s => s.id === "flagged")?.count} newly flagged`, color: C.critical, icon: AlertTriangle },
          { label: "Collection Rate", value: `${((totalCollected / totalPipeline) * 100).toFixed(1)}%`, sub: "Of total pipeline", color: C.purple, icon: Target },
        ].map(k => {
          const Icon = k.icon;
          return (
            <Card key={k.label} style={{ background: C.surface, border: `1px solid ${C.border}` }}>
              <CardContent className="p-4">
                <Icon className="w-4 h-4 mb-1" style={{ color: k.color }} />
                <div className="text-xl font-bold" style={{ color: k.color }}>{k.value}</div>
                <div className="text-xs" style={{ color: C.muted }}>{k.label}</div>
                <div className="text-xs" style={{ color: C.dim }}>{k.sub}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Stage pipeline cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        {stageStats.map((stage, i) => {
          const Icon = stage.icon;
          const isSelected = selectedStage === stage.id;
          return (
            <motion.button
              key={stage.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedStage(isSelected ? null : stage.id)}
              className="text-left p-4 rounded-xl transition-all relative overflow-hidden"
              style={{
                background: C.surface,
                border: `1px solid ${isSelected ? stage.color + "66" : C.border}`,
                borderLeft: `3px solid ${stage.color}`,
              }}
            >
              {/* Progress bar at bottom */}
              <div className="absolute bottom-0 left-0 h-1 rounded-b" style={{ width: `${(stage.count / stageStats[0].count) * 100}%`, background: stage.color }} />

              <div className="flex items-center justify-between mb-2">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: stage.color + "22" }}>
                  <Icon className="w-4 h-4" style={{ color: stage.color }} />
                </div>
                {i < 4 && <ArrowRight className="w-3.5 h-3.5" style={{ color: C.dim }} />}
              </div>
              <div className="text-xs mb-0.5" style={{ color: C.muted }}>{stage.label}</div>
              <div className="text-2xl font-bold" style={{ color: stage.color }}>{stage.count}</div>
              <div className="text-xs" style={{ color: C.muted }}>cases</div>
              <div className="text-xs font-medium mt-1" style={{ color: C.text }}>PKR {(stage.totalPKR / 1e6).toFixed(1)}M</div>
              {stage.critical > 0 && (
                <div className="text-xs mt-0.5" style={{ color: C.critical }}>{stage.critical} critical</div>
              )}
              <div className="text-xs mt-0.5" style={{ color: C.dim }}>Avg {stage.avgDays} days</div>
            </motion.button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cases list */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium" style={{ color: C.text }}>
              {selectedStage ? `${stageStats.find(s => s.id === selectedStage)?.label} Cases` : "All Active Cases"}
            </h3>
            <div className="flex gap-2">
              {selectedStage && (
                <Button size="sm" variant="outline" className="text-xs h-7" style={{ borderColor: C.border }} onClick={() => setSelectedStage(null)}>
                  Show All
                </Button>
              )}
            </div>
          </div>

          <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
            <AnimatePresence>
              {displayedCases.map(kase => {
                const stageInfo = STAGES.find(s => s.id === kase.stage);
                const StageIcon = stageInfo?.icon ?? CheckCircle2;
                const isMoving = movingCase === kase.id;
                const isSelected = selectedCase?.id === kase.id;

                return (
                  <motion.div
                    key={kase.id}
                    layout
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: isMoving ? 0.5 : 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    onClick={() => setSelectedCase(isSelected ? null : kase)}
                    className="p-3 rounded-lg cursor-pointer transition-all"
                    style={{
                      background: isSelected ? C.surface2 : C.surface,
                      border: `1px solid ${isSelected ? (stageInfo?.color ?? C.border) + "55" : C.border}`,
                      borderLeft: `3px solid ${stageInfo?.color ?? C.border}`,
                    }}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded flex items-center justify-center" style={{ background: (stageInfo?.color ?? C.muted) + "22" }}>
                          <StageIcon className="w-3 h-3" style={{ color: stageInfo?.color ?? C.muted }} />
                        </div>
                        <span className="text-sm font-medium" style={{ color: C.text }}>{kase.name}</span>
                        <span className="text-xs" style={{ color: C.dim }}>{kase.id}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {/* slim text-only priority pill */}
                        <span className="flex items-center gap-1 text-xs font-medium" style={{ color: priorityColor(kase.priority) }}>
                          <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: priorityColor(kase.priority) }} />
                          {kase.priority.toUpperCase()}
                        </span>
                        <span className="text-sm font-bold" style={{ color: C.low }}>PKR {(kase.estimatedTax / 1e6).toFixed(1)}M</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs" style={{ color: C.muted }}>
                      <span>{kase.city} • Score: {kase.riskScore} • {kase.assignedTo}</span>
                      <span style={{ color: kase.daysInStage > 30 ? C.critical : C.muted }}>{kase.daysInStage}d in stage</span>
                    </div>

                    {/* Expanded detail */}
                    <AnimatePresence>
                      {isSelected && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden mt-2 pt-2"
                          style={{ borderTop: `1px solid ${C.border}` }}
                        >
                          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs mb-3">
                            <div><span style={{ color: C.muted }}>Case ID:</span> <span className="font-mono" style={{ color: C.text }}>{kase.id}</span></div>
                            <div><span style={{ color: C.muted }}>Citizen:</span> <span className="font-mono" style={{ color: C.text }}>{kase.citizenId}</span></div>
                            <div><span style={{ color: C.muted }}>Last Action:</span> <span style={{ color: C.text }}>{kase.lastAction}</span></div>
                            <div><span style={{ color: C.muted }}>Status:</span> <span style={{ color: C.text }}>{stageInfo?.label}</span></div>
                          </div>
                          <div className="flex gap-2 flex-wrap">
                            <Link to={`/citizen/${kase.citizenId}`}>
                              <Button size="sm" variant="outline" className="text-xs h-7" style={{ borderColor: C.border }}>View Profile</Button>
                            </Link>
                            <Link to="/audit-trail">
                              <Button size="sm" variant="outline" className="text-xs h-7" style={{ borderColor: C.border }}>Audit Trail</Button>
                            </Link>
                            {kase.stage !== "collected" && (
                              <Button
                                size="sm"
                                className="text-xs h-7 bg-blue-600 hover:bg-blue-700"
                                onClick={e => { e.stopPropagation(); handleAdvanceStage(kase); }}
                              >
                                Advance Stage <ArrowRight className="w-3 h-3 ml-1" />
                              </Button>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>

        {/* Right side: charts */}
        <div className="space-y-4">
          {/* Funnel */}
          <Card style={{ background: C.surface, border: `1px solid ${C.border}` }}>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs flex items-center gap-1.5" style={{ color: "#c8d8ef" }}>
                <BarChart2 className="w-3.5 h-3.5" style={{ color: C.blue }} />
                Recovery Funnel
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={funnelData} layout="vertical" margin={{ left: 0, right: 10 }}>
                  <XAxis type="number" tick={AXIS_TICK} />
                  <YAxis dataKey="name" type="category" tick={AXIS_TICK} width={60} />
                  <Tooltip {...TOOLTIP_STYLE} />
                  <Bar dataKey="value" name="Cases" radius={[0, 4, 4, 0]}>
                    {funnelData.map((entry, i) => (
                      <Cell key={i} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Monthly recovery trend */}
          <Card style={{ background: C.surface, border: `1px solid ${C.border}` }}>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs" style={{ color: "#c8d8ef" }}>Monthly Recovery (PKR Cr)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={160}>
                <AreaChart data={MONTHLY_RECOVERY} margin={{ left: -20, right: 5, top: 5, bottom: 0 }}>
                  <CartesianGrid {...GRID_STYLE} />
                  <XAxis dataKey="month" tick={AXIS_TICK} />
                  <YAxis tick={AXIS_TICK} />
                  <Tooltip {...TOOLTIP_STYLE} />
                  <Area type="monotone" dataKey="target" stroke={C.border2} fill={C.border2 + "40"} strokeDasharray="4 3" name="Target" strokeWidth={1.5} />
                  <Area type="monotone" dataKey="actual" stroke={C.low} fill={C.low + "20"} name="Actual" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Stage value summary */}
          <Card style={{ background: C.surface, border: `1px solid ${C.border}` }}>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs" style={{ color: "#c8d8ef" }}>Value per Stage</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {stageStats.map(stage => (
                <div key={stage.id}>
                  <div className="flex justify-between text-xs mb-0.5">
                    <span style={{ color: C.muted }}>{stage.short}</span>
                    <span className="font-bold" style={{ color: stage.color }}>PKR {(stage.totalPKR / 1e6).toFixed(1)}M</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: C.border }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(stage.totalPKR / totalPipeline) * 100}%` }}
                      transition={{ duration: 0.8, delay: 0.1 }}
                      className="h-full rounded-full"
                      style={{ background: stage.color }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Quick actions */}
          <Card style={{ background: C.surface, border: `1px solid ${C.border}` }}>
            <CardContent className="p-4 space-y-2">
              <div className="text-xs uppercase tracking-wider mb-3" style={{ color: C.muted }}>Quick Actions</div>
              <Link to="/deviation-engine">
                <Button variant="outline" size="sm" className="w-full justify-start text-xs mb-1.5" style={{ borderColor: C.border }}>
                  <AlertTriangle className="w-3.5 h-3.5 mr-2" style={{ color: C.critical }} /> Add New Flagged Cases
                </Button>
              </Link>
              <Link to="/audit-trail">
                <Button variant="outline" size="sm" className="w-full justify-start text-xs" style={{ borderColor: C.border }}>
                  <FileText className="w-3.5 h-3.5 mr-2" style={{ color: C.blue }} /> Generate Batch Reports
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
