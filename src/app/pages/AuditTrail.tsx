import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import {
  FileText, Download, AlertCircle, CheckCircle2, Car, Home, Zap, FileX,
  ChevronDown, ChevronRight, Brain, Shield, Users, Database, ArrowRight
} from "lucide-react";
import { mockData, riskLeaderboard, getDeviationBreakdown } from "../data/mockData";
import { Link } from "react-router";
import { C } from "../lib/palette";

const SEVERITY_DOT: Record<string, string> = {
  critical: C.critical,
  high:     C.high,
  medium:   C.medium,
  low:      C.low,
  info:     C.blue,
};

const SEVERITY_COLOR: Record<string, string> = {
  critical: C.critical,
  high:     C.high,
  medium:   C.medium,
  low:      C.low,
  info:     C.blue,
};

const SEVERITY_LABEL: Record<string, string> = {
  critical: "CRITICAL",
  high:     "HIGH",
  medium:   "MEDIUM",
  low:      "LOW",
  info:     "INFO",
};

const STEP_ICONS: Record<number, React.ElementType> = {
  1: Users, 2: FileText, 3: Car, 4: Home, 5: Zap, 6: Brain,
};

export function AuditTrail() {
  const [selectedCitizenId, setSelectedCitizenId] = useState("CTZ-00001");
  const [expandedStep, setExpandedStep] = useState<number | null>(null);
  const [reportGenerated, setReportGenerated] = useState(false);

  const breakdown = useMemo(() => getDeviationBreakdown(selectedCitizenId), [selectedCitizenId]);

  const topSuspects = riskLeaderboard.filter(c => c.riskLevel === "red" || c.riskLevel === "orange").slice(0, 20);

  const handleGenerateReport = () => {
    setReportGenerated(true);
    setTimeout(() => setReportGenerated(false), 3000);
  };

  const overallSeverity = breakdown
    ? breakdown.overallScore >= 75 ? "critical" : breakdown.overallScore >= 50 ? "high" : breakdown.overallScore >= 25 ? "medium" : "low"
    : "low";

  const severityStats = breakdown ? {
    critical: breakdown.auditSteps.filter(s => s.severity === "critical").length,
    high: breakdown.auditSteps.filter(s => s.severity === "high").length,
    medium: breakdown.auditSteps.filter(s => s.severity === "medium").length,
    low: breakdown.auditSteps.filter(s => s.severity === "low" || s.severity === "info").length,
  } : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-1">Explainable Audit Trail</h1>
          <p className="text-[#5e7799]">Step-by-step AI reasoning chain — fully traceable evidence for each risk flag</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={selectedCitizenId} onValueChange={id => { setSelectedCitizenId(id); setExpandedStep(null); }}>
            <SelectTrigger className="w-72" style={{ background: C.surface2, border: `1px solid ${C.border}`, color: C.text }}>
              <SelectValue placeholder="Select citizen…" />
            </SelectTrigger>
            <SelectContent style={{ background: C.surface, border: `1px solid ${C.border}` }} className="max-h-72">
              <SelectItem value="CTZ-00001" style={{ color: C.critical }}>⚠ Shahid Malik (CTZ-00001) — Demo</SelectItem>
              <SelectItem value="CTZ-00002">Muhammad Ali Khan (CTZ-00002)</SelectItem>
              <SelectItem value="CTZ-00003">Fatima Siddiqui (CTZ-00003)</SelectItem>
              {topSuspects.slice(3).map(c => (
                <SelectItem key={c.id} value={c.id}>{c.name} ({c.id}) — Score: {c.riskScore}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            onClick={handleGenerateReport}
            className={`${reportGenerated ? "bg-green-600 hover:bg-green-700" : "bg-blue-600 hover:bg-blue-700"} transition-colors`}
          >
            {reportGenerated ? <CheckCircle2 className="w-4 h-4 mr-2" /> : <Download className="w-4 h-4 mr-2" />}
            {reportGenerated ? "Report Ready!" : "Export Report"}
          </Button>
        </div>
      </div>

      {breakdown ? (
        <motion.div key={selectedCitizenId} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          {/* Case summary */}
          <Card style={{ background: C.surface, border: `1px solid ${C.border}`, borderLeft: `3px solid ${SEVERITY_COLOR[overallSeverity]}` }}>
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: C.surface2 }}>
                      <Users className="w-6 h-6" style={{ color: C.text }} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold" style={{ color: C.text }}>{breakdown.citizen.name}</h2>
                      <p className="text-sm" style={{ color: C.muted }}>{breakdown.citizen.cnic} • {breakdown.citizen.city}, {breakdown.citizen.province}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" className="text-xs" style={{ color: C.muted, borderColor: C.border }}>{breakdown.citizen.id}</Badge>
                    {!breakdown.citizen.isFiler && (
                      <Badge className="text-xs" style={{ background: "transparent", color: C.critical, border: `1px solid ${C.critical}55` }}>
                        <FileX className="w-3 h-3 mr-1" />Non-Filer
                      </Badge>
                    )}
                    {breakdown.citizen.occupation && (
                      <Badge variant="outline" className="text-xs" style={{ color: C.muted, borderColor: C.border }}>{breakdown.citizen.occupation}</Badge>
                    )}
                    {(breakdown.citizen.resolvedFromEntities?.length ?? 0) > 0 && (
                      <Badge className="text-xs" style={{ background: "transparent", color: C.purple, border: `1px solid ${C.purple}55` }}>
                        <Database className="w-3 h-3 mr-1" />Resolved from {breakdown.citizen.resolvedFromEntities!.length} sources
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 min-w-64">
                  <div className="text-center p-3 rounded-lg" style={{ background: C.surface2 }}>
                    <div className="text-4xl font-black" style={{ color: SEVERITY_COLOR[overallSeverity] }}>
                      {breakdown.overallScore.toFixed(0)}
                    </div>
                    <div className="text-xs" style={{ color: C.muted }}>Deviation Score</div>
                  </div>
                  <div className="space-y-1">
                    {severityStats && Object.entries(severityStats).map(([sev, count]) => (
                      <div key={sev} className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full" style={{ background: SEVERITY_DOT[sev] ?? C.muted }} />
                        <span className="text-xs capitalize" style={{ color: C.muted }}>{sev}:</span>
                        <span className="text-xs font-bold" style={{ color: C.text }}>{count}</span>
                      </div>
                    ))}
                  </div>
                  <div className="col-span-2 text-center p-2 rounded-lg" style={{ background: C.surface2 }}>
                    <div className="text-sm font-bold" style={{ color: C.amber }}>
                      PKR {((breakdown.totalAssetValue - breakdown.avgDeclaredIncome * 3) / 1000000).toFixed(1)}M
                    </div>
                    <div className="text-xs" style={{ color: C.muted }}>Estimated Tax Gap</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Audit chain */}
          <div className="relative space-y-4">
            {/* Vertical line */}
            <div className="absolute left-6 top-8 bottom-8 w-0.5 hidden md:block" style={{ background: C.border }} />

            {breakdown.auditSteps.map((step, idx) => {
              const sevColor = SEVERITY_COLOR[step.severity] ?? C.muted;
              const sevLabel = SEVERITY_LABEL[step.severity] ?? step.severity.toUpperCase();
              const Icon = STEP_ICONS[step.step] ?? CheckCircle2;
              const isExpanded = expandedStep === step.step;

              return (
                <motion.div
                  key={step.step}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.08 }}
                  className="relative md:pl-16"
                >
                  {/* Step circle */}
                  <div
                    className="absolute left-0 top-4 w-12 h-12 rounded-full flex items-center justify-center hidden md:flex"
                    style={{ border: `2px solid ${sevColor}`, background: C.surface2 }}
                  >
                    <Icon className="w-5 h-5" style={{ color: sevColor }} />
                  </div>

                  <Card style={{ background: C.surface, border: `1px solid ${C.border}`, borderLeft: `3px solid ${sevColor}` }}>
                    <button
                      className="w-full text-left p-4 flex items-start justify-between"
                      onClick={() => setExpandedStep(isExpanded ? null : step.step)}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 md:hidden"
                          style={{ background: C.surface2, color: sevColor }}
                        >
                          {step.step}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-sm font-semibold" style={{ color: C.text }}>Step {step.step}: {step.title}</span>
                            <Badge
                              className="text-xs px-1.5 py-0"
                              style={{ background: "transparent", color: sevColor, border: `1px solid ${sevColor}55` }}
                            >
                              {sevLabel}
                            </Badge>
                          </div>
                          <p className="text-sm pr-8" style={{ color: C.muted }}>{step.detail}</p>
                          <div className="flex items-center gap-1.5 mt-1.5">
                            <Database className="w-3 h-3" style={{ color: C.dim }} />
                            <span className="text-xs" style={{ color: C.dim }}>{step.source}</span>
                          </div>
                        </div>
                      </div>
                      {isExpanded
                        ? <ChevronDown className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: C.muted }} />
                        : <ChevronRight className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: C.muted }} />
                      }
                    </button>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-4 pt-3" style={{ borderTop: `1px solid ${C.border}` }}>
                            {step.step === 3 && breakdown.vehicles.length > 0 && (
                              <div className="space-y-2">
                                {breakdown.vehicles.map(v => (
                                  <div key={v.id} className="flex items-center justify-between p-2 rounded text-xs" style={{ background: C.surface2 }}>
                                    <span style={{ color: C.text }}>{v.make} {v.model} ({v.year}) — {v.engineCapacity}cc</span>
                                    <span className="font-bold" style={{ color: v.engineCapacity > 2000 ? C.critical : C.muted }}>PKR {(v.estimatedValue / 1000000).toFixed(1)}M</span>
                                  </div>
                                ))}
                              </div>
                            )}
                            {step.step === 4 && breakdown.properties.length > 0 && (
                              <div className="space-y-2">
                                {breakdown.properties.map(p => (
                                  <div key={p.id} className="flex items-center justify-between p-2 rounded text-xs" style={{ background: C.surface2 }}>
                                    <span style={{ color: C.text }}>{p.type.toUpperCase()} — {p.area} sq yds — {p.city}</span>
                                    <span className="font-bold" style={{ color: p.estimatedValue > 10000000 ? C.critical : C.muted }}>PKR {(p.estimatedValue / 1000000).toFixed(1)}M</span>
                                  </div>
                                ))}
                              </div>
                            )}
                            {step.step === 5 && breakdown.utilities.length > 0 && (
                              <div className="space-y-2">
                                {breakdown.utilities.map(u => (
                                  <div key={u.id} className="flex items-center justify-between p-2 rounded text-xs" style={{ background: C.surface2 }}>
                                    <span style={{ color: C.text }}>{u.type.toUpperCase()} — Meter: {u.meterNumber}</span>
                                    <span className="font-bold" style={{ color: u.monthlyAverage > 100000 ? C.critical : C.muted }}>
                                      Avg PKR {u.monthlyAverage.toLocaleString()}/mo
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                            {step.step === 2 && breakdown.taxReturns.length > 0 && (
                              <div className="space-y-2">
                                {breakdown.taxReturns.map(t => (
                                  <div key={t.id} className="flex items-center justify-between p-2 rounded text-xs" style={{ background: C.surface2 }}>
                                    <span style={{ color: C.text }}>Tax Year {t.year} — Filed: {t.filingDate}</span>
                                    <span className="font-bold" style={{ color: C.muted }}>PKR {t.declaredIncome.toLocaleString()}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                            {step.step === 6 && (
                              <div className="space-y-2">
                                {breakdown.factors.map(f => (
                                  <div key={f.factor} className="flex items-center justify-between p-2 rounded text-xs" style={{ background: C.surface2 }}>
                                    <span style={{ color: C.text }}>{f.factor} (weight {f.weight}%)</span>
                                    <span className="font-bold" style={{ color: f.status === "fail" ? C.critical : C.low }}>
                                      {f.score} pts → {Math.round(f.score * f.weight / 100)} weighted
                                    </span>
                                  </div>
                                ))}
                                <div className="flex items-center justify-between p-2 rounded text-xs mt-1" style={{ background: C.surface2, border: `1px solid ${C.critical}33` }}>
                                  <span className="font-semibold" style={{ color: C.critical }}>Total Deviation Score</span>
                                  <span className="font-black text-sm" style={{ color: C.critical }}>{breakdown.overallScore.toFixed(0)} / 100</span>
                                </div>
                              </div>
                            )}
                            {step.step === 1 && (breakdown.citizen.resolvedFromEntities?.length ?? 0) > 0 && (
                              <div className="space-y-1">
                                <p className="text-xs" style={{ color: C.muted }}>Fragmented source records merged:</p>
                                {breakdown.citizen.resolvedFromEntities!.map(eid => (
                                  <div key={eid} className="flex items-center gap-2 p-1.5 rounded text-xs" style={{ background: C.surface2, color: C.muted }}>
                                    <ArrowRight className="w-3 h-3" style={{ color: C.dim }} />
                                    Record ID: <span className="font-mono">{eid}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          {/* Final verdict */}
          <Card style={{ background: C.surface, border: `1px solid ${C.border}`, borderLeft: `3px solid ${SEVERITY_COLOR[overallSeverity]}` }}>
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-3">
                <Shield className="w-6 h-6" style={{ color: SEVERITY_COLOR[overallSeverity] }} />
                <h3 className="text-lg font-bold" style={{ color: C.text }}>AI Verdict & Recommended Action</h3>
              </div>
              <div className="text-sm font-semibold mb-2" style={{ color: SEVERITY_COLOR[overallSeverity] }}>
                {breakdown.overallScore >= 75
                  ? "🚨 MANDATORY AUDIT — Refer to FBR Enforcement Unit immediately"
                  : breakdown.overallScore >= 50
                  ? "⚠️ PRIORITY REVIEW — Schedule compliance notice within 30 days"
                  : "📋 MONITORING — Add to enhanced surveillance watchlist"}
              </div>
              <p className="text-sm leading-relaxed" style={{ color: C.muted }}>
                Based on cross-referencing {4 + (breakdown.citizen.resolvedFromEntities?.length ?? 0)} government databases, this entity has a deviation score of {breakdown.overallScore.toFixed(0)}/100.
                {!breakdown.citizen.isFiler && " The citizen is NOT registered on FBR's Active Taxpayers List (ATL)."}
                {" "}Total undeclared asset value estimated at PKR {(breakdown.totalAssetValue / 1000000).toFixed(1)}M.
                Estimated tax liability gap: PKR {((breakdown.totalAssetValue * 0.02) / 1000000).toFixed(2)}M.
              </p>
              <div className="flex gap-3 mt-4 flex-wrap">
                <Link to={`/citizen/${breakdown.citizen.id}`}>
                  <Button variant="outline" size="sm" className="text-xs" style={{ borderColor: C.border }}>View 360° Profile</Button>
                </Link>
                <Link to="/knowledge-graph">
                  <Button variant="outline" size="sm" className="text-xs" style={{ borderColor: C.border }}>View Knowledge Graph</Button>
                </Link>
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-xs" onClick={handleGenerateReport}>
                  <Download className="w-3.5 h-3.5 mr-1.5" /> Export Full Report
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ) : (
        <div className="flex items-center justify-center h-64" style={{ color: C.muted }}>
          <div className="text-center">
            <FileText className="w-12 h-12 mx-auto mb-3" style={{ color: C.dim }} />
            <p>Select a citizen to generate their audit trail</p>
          </div>
        </div>
      )}
    </div>
  );
}
