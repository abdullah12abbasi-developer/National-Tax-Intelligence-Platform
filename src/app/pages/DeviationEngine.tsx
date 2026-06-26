import { useState, useMemo } from "react";
import { motion } from "motion/react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Progress } from "../components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import {
  Shield, TrendingUp, AlertTriangle, Search, Car, Home, Zap, FileText,
  Users, Brain, ArrowRight, CheckCircle2, XCircle
} from "lucide-react";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ReferenceLine
} from "recharts";
import { mockData, riskLeaderboard, getDeviationBreakdown } from "../data/mockData";
import { Link } from "react-router";
import { C, TOOLTIP_STYLE, GRID_STYLE, AXIS_TICK } from "../lib/palette";

const FACTOR_ICONS: Record<string, React.ElementType> = {
  "FileText": FileText, "TrendingUp": TrendingUp, "Car": Car, "Zap": Zap,
};

export function DeviationEngine() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterLevel, setFilterLevel] = useState<"all" | "red" | "orange" | "yellow" | "green">("all");
  const [sortBy, setSortBy] = useState<"risk" | "name">("risk");
  const [selectedCitizenId, setSelectedCitizenId] = useState("CTZ-00001");

  const breakdown = useMemo(() => getDeviationBreakdown(selectedCitizenId), [selectedCitizenId]);

  const filteredCitizens = useMemo(() => {
    let list = riskLeaderboard;
    if (filterLevel !== "all") list = list.filter(c => c.riskLevel === filterLevel);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(c => c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q) || c.city.toLowerCase().includes(q));
    }
    if (sortBy === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list.slice(0, 100);
  }, [filterLevel, searchQuery, sortBy]);

  const radarData = breakdown?.factors.map(f => ({
    subject: f.factor.split(" ")[0],
    score: f.score,
    max: 100
  })) ?? [];

  const peerData = useMemo(() => {
    if (!breakdown) return [];
    const { citizen } = breakdown;
    const peers = mockData.citizens.filter(c => c.city === citizen.city && c.id !== citizen.id);
    const avgPeer = peers.reduce((s, c) => s + c.riskScore, 0) / Math.max(peers.length, 1);
    const maxPeer = Math.max(...peers.map(c => c.riskScore));
    return [
      { name: "This Citizen", score: breakdown.overallScore },
      { name: `${citizen.city} Avg`, score: Math.round(avgPeer) },
      { name: `${citizen.city} Max`, score: Math.round(maxPeer) },
      { name: "National Avg", score: Math.round(riskLeaderboard.reduce((s, c) => s + c.riskScore, 0) / riskLeaderboard.length) },
    ];
  }, [breakdown]);

  const riskAccentColor = (level: string) =>
    level === "red" ? C.critical :
    level === "orange" ? C.high :
    level === "yellow" ? C.medium :
    C.low;

  const peerBarColor = (i: number) =>
    i === 0 ? C.critical : i === 1 ? C.blue : C.slate;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-1">AI Deviation Engine</h1>
        <p className="text-[#5e7799]">GNN-computed tax compliance deviation scoring across 5,000 citizens — select any entity to drill down</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: citizen table */}
        <div className="lg:col-span-2 space-y-3">
          {/* Filters */}
          <div className="flex gap-2 flex-wrap">
            <div className="relative flex-1 min-w-40">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#3a5070]" />
              <Input
                placeholder="Search citizen…"
                className="pl-8 h-8 text-sm"
                style={{ background: C.surface2, border: `1px solid ${C.border}`, color: C.text }}
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={filterLevel} onValueChange={v => setFilterLevel(v as any)}>
              <SelectTrigger className="w-28 h-8 text-xs" style={{ background: C.surface2, border: `1px solid ${C.border}`, color: C.text }}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent style={{ background: C.surface, border: `1px solid ${C.border}` }}>
                <SelectItem value="all">All Risk</SelectItem>
                <SelectItem value="red">🔴 Critical</SelectItem>
                <SelectItem value="orange">🟠 High</SelectItem>
                <SelectItem value="yellow">🟡 Medium</SelectItem>
                <SelectItem value="green">🟢 Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          <div className="max-h-[620px] overflow-y-auto space-y-1.5 pr-1">
            {filteredCitizens.map((citizen) => {
              const isSelected = citizen.id === selectedCitizenId;
              const accent = riskAccentColor(citizen.riskLevel);
              return (
                <button
                  key={citizen.id}
                  onClick={() => setSelectedCitizenId(citizen.id)}
                  className="w-full text-left p-3 rounded-lg transition-all"
                  style={{
                    background: C.surface,
                    border: `1px solid ${isSelected ? accent : C.border}`,
                    borderLeft: `3px solid ${isSelected ? accent : C.border}`,
                  }}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div>
                      <span className="text-sm font-medium" style={{ color: C.text }}>{citizen.name}</span>
                      {!citizen.isFiler && <span className="ml-2 text-xs" style={{ color: C.critical }}>NF</span>}
                    </div>
                    <Badge variant="outline" className="text-xs" style={{ color: accent, borderColor: accent + "66" }}>
                      {citizen.riskScore}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs" style={{ color: C.muted }}>{citizen.id} • {citizen.city}</span>
                    <div className="w-20 h-1.5 rounded-full overflow-hidden" style={{ background: C.border }}>
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${citizen.riskScore}%`, background: accent }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: breakdown detail */}
        <div className="lg:col-span-3 space-y-4">
          {breakdown ? (
            <motion.div key={selectedCitizenId} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              {/* Header */}
              <Card style={{ background: C.surface, border: `1px solid ${C.border}`, borderLeft: `3px solid ${riskAccentColor(breakdown.citizen.riskLevel)}` }}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="text-xl font-bold" style={{ color: C.text }}>{breakdown.citizen.name}</div>
                      <div className="text-sm" style={{ color: C.muted }}>{breakdown.citizen.cnic} • {breakdown.citizen.city}</div>
                      <div className="flex items-center gap-2 mt-2">
                        {breakdown.citizen.isFiler
                          ? <Badge className="text-xs" style={{ background: "transparent", color: C.low, border: `1px solid ${C.low}66` }}><CheckCircle2 className="w-3 h-3 mr-1" />ATL Filer</Badge>
                          : <Badge className="text-xs" style={{ background: "transparent", color: C.critical, border: `1px solid ${C.critical}66` }}><XCircle className="w-3 h-3 mr-1" />Non-Filer</Badge>
                        }
                        {breakdown.citizen.occupation && (
                          <Badge variant="outline" className="text-xs" style={{ color: C.muted, borderColor: C.border }}>{breakdown.citizen.occupation}</Badge>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-5xl font-black" style={{ color: riskAccentColor(breakdown.citizen.riskLevel) }}>
                        {breakdown.overallScore.toFixed(0)}
                      </div>
                      <div className="text-xs" style={{ color: C.muted }}>Deviation Score</div>
                      <Badge variant="outline" className="mt-1 text-xs" style={{ color: riskAccentColor(breakdown.citizen.riskLevel), borderColor: riskAccentColor(breakdown.citizen.riskLevel) + "66" }}>
                        {breakdown.citizen.riskLevel.toUpperCase()} RISK
                      </Badge>
                    </div>
                  </div>

                  {/* Asset summary */}
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="rounded-lg p-2" style={{ background: C.surface2 }}>
                      <div className="text-lg font-bold" style={{ color: C.text }}>PKR {(breakdown.totalAssetValue / 1000000).toFixed(1)}M</div>
                      <div className="text-xs" style={{ color: C.muted }}>Total Assets</div>
                    </div>
                    <div className="rounded-lg p-2" style={{ background: C.surface2 }}>
                      <div className="text-lg font-bold" style={{ color: C.text }}>
                        {breakdown.avgDeclaredIncome > 0 ? `PKR ${(breakdown.avgDeclaredIncome / 1000).toFixed(0)}K` : "PKR 0"}
                      </div>
                      <div className="text-xs" style={{ color: C.muted }}>Declared Income/yr</div>
                    </div>
                    <div className="rounded-lg p-2" style={{ background: C.surface2 }}>
                      <div className="text-lg font-bold" style={{ color: C.critical }}>
                        {breakdown.avgDeclaredIncome > 0 ? `${(breakdown.totalAssetValue / breakdown.avgDeclaredIncome).toFixed(0)}x` : "∞"}
                      </div>
                      <div className="text-xs" style={{ color: C.muted }}>Asset/Income Ratio</div>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-3">
                    <Link to={`/citizen/${breakdown.citizen.id}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full text-xs" style={{ borderColor: C.border }}>
                        <Users className="w-3.5 h-3.5 mr-1" /> View Full Profile
                      </Button>
                    </Link>
                    <Link to="/audit-trail" className="flex-1">
                      <Button size="sm" className="w-full text-xs bg-blue-600 hover:bg-blue-700">
                        <FileText className="w-3.5 h-3.5 mr-1" /> Generate Audit Trail
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              {/* Factor breakdown */}
              <Card style={{ background: C.surface, border: `1px solid ${C.border}` }}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2" style={{ color: "#c8d8ef" }}>
                    <Brain className="w-4 h-4" style={{ color: C.purple }} />
                    GNN Factor Breakdown
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {breakdown.factors.map((factor, i) => {
                    const Icon = FACTOR_ICONS[factor.icon] ?? AlertTriangle;
                    const isFail = factor.status === "fail";
                    return (
                      <motion.div
                        key={factor.factor}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.07 }}
                        className="p-3 rounded-lg"
                        style={{
                          background: C.surface2,
                          borderLeft: `3px solid ${isFail ? C.critical : C.low}`,
                          border: `1px solid ${C.border}`,
                        }}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Icon className="w-4 h-4" style={{ color: isFail ? C.critical : C.low }} />
                            <span className="text-sm font-medium" style={{ color: C.text }}>{factor.factor}</span>
                            <span className="text-xs" style={{ color: C.muted }}>({factor.weight}% weight)</span>
                          </div>
                          <div className="flex items-center gap-2">
                            {isFail
                              ? <XCircle className="w-4 h-4" style={{ color: C.critical }} />
                              : <CheckCircle2 className="w-4 h-4" style={{ color: C.low }} />
                            }
                            <span className="text-sm font-bold" style={{ color: isFail ? C.critical : C.low }}>{factor.score}</span>
                          </div>
                        </div>
                        <Progress value={factor.score} className="h-1.5 mb-1.5" />
                        <p className="text-xs" style={{ color: C.muted }}>{factor.explanation}</p>
                      </motion.div>
                    );
                  })}
                </CardContent>
              </Card>

              {/* Charts row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card style={{ background: C.surface, border: `1px solid ${C.border}` }}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs" style={{ color: "#c8d8ef" }}>Deviation Radar</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={180}>
                      <RadarChart data={radarData}>
                        <PolarGrid stroke={C.border} />
                        <PolarAngleAxis dataKey="subject" tick={AXIS_TICK} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9, fill: C.dim }} />
                        <Radar name="Score" dataKey="score" stroke={C.critical} fill={C.critical} fillOpacity={0.15} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card style={{ background: C.surface, border: `1px solid ${C.border}` }}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs" style={{ color: "#c8d8ef" }}>Peer Comparison</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={180}>
                      <BarChart data={peerData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid {...GRID_STYLE} />
                        <XAxis dataKey="name" tick={AXIS_TICK} />
                        <YAxis domain={[0, 100]} tick={AXIS_TICK} />
                        <Tooltip {...TOOLTIP_STYLE} />
                        <ReferenceLine y={75} stroke={C.critical} strokeDasharray="3 3" label={{ value: "Critical", position: "right", fill: C.critical, fontSize: 9 }} />
                        <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                          {peerData.map((entry, i) => (
                            <Cell key={i} fill={peerBarColor(i)} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          ) : (
            <div className="flex items-center justify-center h-64" style={{ color: C.muted }}>
              <div className="text-center">
                <Brain className="w-12 h-12 mx-auto mb-3" style={{ color: C.dim }} />
                <p>Select a citizen from the list</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
