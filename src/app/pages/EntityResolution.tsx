import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Progress } from "../components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../components/ui/tabs";
import {
  GitMerge, Search, CheckCircle2, AlertCircle, Info, Sparkles,
  Database, ChevronDown, ChevronRight, Users, BarChart2
} from "lucide-react";
import { fragmentedRecords, entityResolutionStats, mockData, type FragmentedRecord } from "../data/mockData";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { C, TOOLTIP_STYLE, GRID_STYLE, AXIS_TICK, CARD, SECTION_LABEL, MONO } from "../lib/palette";

const SOURCE_COLORS: Record<string, string> = {
  NADRA: C.purple, FBR: C.blue, Excise: C.teal,
  Land_Registry: C.amber, WAPDA: "#2d9e7a", K_Electric: C.orange, SECP: "#e05c8a",
};

function levenshteinSimilarity(a: string, b: string): number {
  const la = a.toLowerCase(), lb = b.toLowerCase();
  const dp: number[][] = Array.from({ length: la.length + 1 }, (_, i) => [i, ...Array(lb.length).fill(0)]);
  for (let j = 0; j <= lb.length; j++) dp[0][j] = j;
  for (let i = 1; i <= la.length; i++)
    for (let j = 1; j <= lb.length; j++)
      dp[i][j] = la[i-1] === lb[j-1] ? dp[i-1][j-1] : 1 + Math.min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]);
  const mx = Math.max(la.length, lb.length);
  return mx === 0 ? 100 : Math.round((1 - dp[la.length][lb.length] / mx) * 100);
}

function soundex(s: string): string {
  const a = s.toUpperCase().split('');
  const codes: Record<string, string> = {B:'1',F:'1',P:'1',V:'1',C:'2',G:'2',J:'2',K:'2',Q:'2',S:'2',X:'2',Z:'2',D:'3',T:'3',L:'4',M:'5',N:'5',R:'6'};
  const first = a[0];
  const coded = a.map(c => codes[c]||'0').filter((c,i,ar)=>i===0||c!==ar[i-1]).filter(c=>c!=='0');
  return (first+coded.join('')).padEnd(4,'0').slice(0,4);
}

interface ResolvedGroup { resolvedId: string; records: FragmentedRecord[]; resolvedName: string; avgConfidence: number; }

export function EntityResolution() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGroup, setSelectedGroup] = useState<ResolvedGroup | null>(null);
  const [showAlgorithm, setShowAlgorithm] = useState(false);
  const [activeTab, setActiveTab] = useState("groups");

  const resolvedGroups: ResolvedGroup[] = useMemo(() => {
    const grouped: Record<string, FragmentedRecord[]> = {};
    fragmentedRecords.filter(r => r.resolvedToId).forEach(r => {
      const k = r.resolvedToId!;
      if (!grouped[k]) grouped[k] = [];
      grouped[k].push(r);
    });
    return Object.entries(grouped).map(([id, recs]) => ({
      resolvedId: id,
      records: recs,
      resolvedName: mockData.citizens.find(c => c.id === id)?.name ?? id,
      avgConfidence: Math.round(recs.reduce((s,r) => s + (r.confidence ?? 0), 0) / recs.length),
    }));
  }, []);

  const unresolvedRecords = fragmentedRecords.filter(r => !r.resolvedToId);

  const filteredGroups = useMemo(() => {
    if (!searchQuery.trim()) return resolvedGroups;
    const q = searchQuery.toLowerCase();
    return resolvedGroups.filter(g =>
      g.resolvedName.toLowerCase().includes(q) || g.resolvedId.toLowerCase().includes(q) ||
      g.records.some(r => r.rawName.toLowerCase().includes(q))
    );
  }, [resolvedGroups, searchQuery]);

  const algorithmScores = useMemo(() => {
    if (!selectedGroup || selectedGroup.records.length < 2) return [];
    const base = selectedGroup.records[0].rawName;
    return selectedGroup.records.slice(1).map(r => ({
      name: r.rawName,
      levenshtein: levenshteinSimilarity(base, r.rawName),
      soundex: soundex(base) === soundex(r.rawName) ? 100 : 0,
      combined: Math.round(levenshteinSimilarity(base, r.rawName) * 0.6 + (soundex(base) === soundex(r.rawName) ? 100 : 30) * 0.4),
    }));
  }, [selectedGroup]);

  const confColor = (v: number) => v >= 90 ? C.teal : v >= 75 ? C.amber : C.critical;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold mb-0.5">Entity Resolution Workbench</h1>
        <p className="text-sm" style={{ color: C.muted }}>Unsupervised fuzzy matching across 5 siloed government databases</p>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: "Raw Records",     value: entityResolutionStats.totalRawRecords.toLocaleString(), color: C.blue },
          { label: "Resolved",        value: entityResolutionStats.totalResolvedEntities.toLocaleString(), color: C.teal },
          { label: "Precision",       value: `${entityResolutionStats.precision}%`, color: C.blue },
          { label: "Recall",          value: `${entityResolutionStats.recall}%`, color: C.purple },
          { label: "F1 Score",        value: `${entityResolutionStats.f1Score}%`, color: C.teal },
          { label: "Review Queue",    value: entityResolutionStats.manualReviewQueue, color: C.amber },
        ].map(s => (
          <div key={s.label} className="p-4 rounded-lg border" style={{ background: C.surface, borderColor: C.border }}>
            <div className="text-xl font-semibold" style={{ color: s.color }}>{s.value}</div>
            <div className="text-[11px] mt-0.5" style={{ color: C.muted }}>{s.label}</div>
          </div>
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="border h-8" style={{ background: C.surface, borderColor: C.border }}>
          <TabsTrigger value="groups" className="text-xs h-7">Resolved ({resolvedGroups.length})</TabsTrigger>
          <TabsTrigger value="unresolved" className="text-xs h-7">Review ({unresolvedRecords.length})</TabsTrigger>
          <TabsTrigger value="metrics" className="text-xs h-7">Precision / Recall</TabsTrigger>
          <TabsTrigger value="sources" className="text-xs h-7">Sources</TabsTrigger>
        </TabsList>

        {/* Resolved groups */}
        <TabsContent value="groups" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
            <div className="lg:col-span-2 space-y-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: C.muted }} />
                <Input placeholder="Search name or ID…" className="pl-9 h-8 text-xs border" style={{ background: C.surface2, borderColor: C.border }} value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
              </div>
              <div className="space-y-1.5 max-h-[560px] overflow-y-auto pr-1">
                {filteredGroups.map(group => (
                  <button key={group.resolvedId} onClick={() => setSelectedGroup(group)}
                    className="w-full text-left p-3 rounded-lg border transition-all"
                    style={{
                      background: selectedGroup?.resolvedId === group.resolvedId ? "#0f1e35" : C.surface,
                      borderColor: selectedGroup?.resolvedId === group.resolvedId ? C.blue : C.border,
                    }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium" style={{ color: "#c8d8ef" }}>{group.resolvedName}</span>
                      <span className="text-xs font-bold" style={{ color: confColor(group.avgConfidence) }}>{group.avgConfidence}%</span>
                    </div>
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <span className="text-[10px] font-mono" style={{ color: C.muted }}>{group.resolvedId}</span>
                      <span style={{ color: C.dim }}>·</span>
                      <span className="text-[10px]" style={{ color: C.dim }}>{group.records.length} records</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {group.records.map(r => (
                        <span key={r.id} className="text-[10px] px-1.5 py-0.5 rounded border" style={{ color: SOURCE_COLORS[r.source] ?? C.muted, borderColor: `${SOURCE_COLORS[r.source] ?? C.border}40` }}>
                          {r.source.replace("_", " ")}
                        </span>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-3 space-y-4">
              {selectedGroup ? (
                <motion.div key={selectedGroup.resolvedId} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                  {/* Header */}
                  <div className="p-4 rounded-lg border" style={{ background: C.surface, borderColor: C.border }}>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <CheckCircle2 className="w-4 h-4" style={{ color: C.teal }} />
                          <span className="font-semibold" style={{ color: "#dce6f5" }}>{selectedGroup.resolvedName}</span>
                        </div>
                        <span className="text-[10px] font-mono" style={{ color: C.muted }}>{selectedGroup.resolvedId}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold" style={{ color: confColor(selectedGroup.avgConfidence) }}>{selectedGroup.avgConfidence}%</div>
                        <div className="text-[10px]" style={{ color: C.dim }}>avg confidence</div>
                      </div>
                    </div>
                    <div className="h-1 rounded-full overflow-hidden" style={{ background: C.surface2 }}>
                      <div className="h-full rounded-full" style={{ width: `${selectedGroup.avgConfidence}%`, background: confColor(selectedGroup.avgConfidence) }} />
                    </div>
                    <p className="text-xs mt-2" style={{ color: C.muted }}>{selectedGroup.records.length} fragmented source records merged into one canonical identity</p>
                  </div>

                  {/* Records */}
                  <div className="rounded-lg border overflow-hidden" style={{ borderColor: C.border }}>
                    <div className="px-4 py-2.5 border-b flex items-center gap-2" style={{ background: C.surface, borderColor: C.border }}>
                      <Database className="w-3.5 h-3.5" style={{ color: C.blue }} />
                      <span className="text-xs font-medium">Source Records</span>
                    </div>
                    <div className="divide-y" style={{ background: "#070e1e", borderColor: C.border }}>
                      {selectedGroup.records.map((rec, i) => (
                        <motion.div key={rec.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.06 }}
                          className="px-4 py-3 flex items-center justify-between">
                          <div>
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className="text-[10px] px-1.5 py-0.5 rounded border" style={{ color: SOURCE_COLORS[rec.source] ?? C.muted, borderColor: `${SOURCE_COLORS[rec.source] ?? C.border}40` }}>
                                {rec.source.replace("_"," ")}
                              </span>
                              <span className="text-sm" style={{ color: "#c8d8ef" }}>{rec.rawName}</span>
                            </div>
                            <span className="text-[10px] font-mono" style={{ color: C.dim }}>{rec.rawCnic} · {rec.sourceId}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-14 h-1 rounded-full overflow-hidden" style={{ background: C.surface2 }}>
                              <div className="h-full rounded-full" style={{ width: `${rec.confidence}%`, background: confColor(rec.confidence ?? 0) }} />
                            </div>
                            <span className="text-xs font-bold w-8 text-right" style={{ color: confColor(rec.confidence ?? 0) }}>{rec.confidence}%</span>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Algorithm toggle */}
                  {algorithmScores.length > 0 && (
                    <div className="rounded-lg border overflow-hidden" style={{ borderColor: C.border }}>
                      <button className="w-full flex items-center justify-between px-4 py-3" style={{ background: C.surface }}
                        onClick={() => setShowAlgorithm(v => !v)}>
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-3.5 h-3.5" style={{ color: C.purple }} />
                          <span className="text-xs font-medium">Algorithm Scores (vs. base name)</span>
                        </div>
                        {showAlgorithm ? <ChevronDown className="w-4 h-4" style={{ color: C.muted }} /> : <ChevronRight className="w-4 h-4" style={{ color: C.muted }} />}
                      </button>
                      <AnimatePresence>
                        {showAlgorithm && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                            <div className="p-4" style={{ background: "#070e1e" }}>
                              <ResponsiveContainer width="100%" height={140}>
                                <BarChart data={algorithmScores} margin={{ top: 0, right: 8, left: -20, bottom: 0 }}>
                                  <CartesianGrid {...GRID_STYLE} />
                                  <XAxis dataKey="name" tick={{ ...AXIS_TICK, fontSize: 9 }} />
                                  <YAxis domain={[0,100]} tick={AXIS_TICK} />
                                  <Tooltip {...TOOLTIP_STYLE} />
                                  <Bar dataKey="levenshtein" name="Levenshtein" fill={C.blue}   radius={[3,3,0,0]} maxBarSize={16} />
                                  <Bar dataKey="soundex"     name="Soundex"     fill={C.purple} radius={[3,3,0,0]} maxBarSize={16} />
                                  <Bar dataKey="combined"    name="Combined"    fill={C.teal}   radius={[3,3,0,0]} maxBarSize={16} />
                                </BarChart>
                              </ResponsiveContainer>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </motion.div>
              ) : (
                <div className="flex flex-col items-center justify-center h-56 rounded-lg border" style={{ background: C.surface, borderColor: C.border }}>
                  <GitMerge className="w-10 h-10 mb-2" style={{ color: C.dim }} />
                  <p className="text-sm" style={{ color: C.muted }}>Select a group to inspect</p>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        {/* Unresolved */}
        <TabsContent value="unresolved" className="mt-4">
          <div className="rounded-lg border overflow-hidden" style={{ borderColor: C.border }}>
            <div className="px-5 py-3 border-b" style={{ background: C.surface, borderColor: C.border }}>
              <span className="text-sm font-medium" style={{ color: C.amber }}>Ambiguous Records — Manual Review Required</span>
              <p className="text-xs mt-0.5" style={{ color: C.muted }}>Confidence below 55% threshold — insufficient overlapping identifiers</p>
            </div>
            <div className="divide-y" style={{ background: "#070e1e" }}>
              {unresolvedRecords.map(rec => (
                <div key={rec.id} className="px-5 py-3.5 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-[10px] px-1.5 py-0.5 rounded border" style={{ color: SOURCE_COLORS[rec.source] ?? C.muted, borderColor: `${SOURCE_COLORS[rec.source] ?? C.border}40` }}>
                        {rec.source.replace("_"," ")}
                      </span>
                      <span className="text-sm" style={{ color: "#c8d8ef" }}>{rec.rawName}</span>
                    </div>
                    <span className="text-[10px] font-mono" style={{ color: C.dim }}>{rec.rawCnic} · {rec.sourceId}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold" style={{ color: C.amber }}>Conf: {rec.confidence}%</span>
                    <div className="flex gap-1.5">
                      <Button size="sm" variant="outline" className="text-[10px] h-6 border px-2" style={{ borderColor: `${C.teal}40`, color: C.teal }}>Approve</Button>
                      <Button size="sm" variant="outline" className="text-[10px] h-6 border px-2" style={{ borderColor: `${C.critical}40`, color: C.critical }}>Reject</Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Metrics */}
        <TabsContent value="metrics" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="p-5 rounded-lg border space-y-4" style={{ background: C.surface, borderColor: C.border }}>
              <span className="text-sm font-medium">Evaluation Metrics</span>
              {[
                { label: "Precision", value: entityResolutionStats.precision, color: C.blue, desc: "Of all matched pairs, how many correct?" },
                { label: "Recall",    value: entityResolutionStats.recall,    color: C.purple, desc: "Of all true matches, how many found?" },
                { label: "F1 Score",  value: entityResolutionStats.f1Score,   color: C.teal, desc: "Harmonic mean of Precision & Recall" },
                { label: "Avg Confidence", value: entityResolutionStats.avgConfidence, color: C.amber, desc: "Mean confidence across resolved pairs" },
              ].map(m => (
                <div key={m.label}>
                  <div className="flex justify-between items-baseline mb-1">
                    <div>
                      <span className="text-xs font-medium" style={{ color: "#c8d8ef" }}>{m.label}</span>
                      <p className="text-[10px]" style={{ color: C.dim }}>{m.desc}</p>
                    </div>
                    <span className="text-lg font-bold" style={{ color: m.color }}>{m.value}%</span>
                  </div>
                  <div className="h-1 rounded-full overflow-hidden" style={{ background: C.surface2 }}>
                    <div className="h-full rounded-full" style={{ width: `${m.value}%`, background: m.color }} />
                  </div>
                </div>
              ))}
              <div className="grid grid-cols-3 gap-3 pt-3 border-t" style={{ borderColor: C.border }}>
                {[
                  { label: "True Pos.", value: entityResolutionStats.truePositives.toLocaleString(), color: C.teal },
                  { label: "False Pos.", value: entityResolutionStats.falsePositives, color: C.critical },
                  { label: "False Neg.", value: entityResolutionStats.falseNegatives, color: C.amber },
                ].map(s => (
                  <div key={s.label} className="text-center">
                    <div className="text-base font-bold" style={{ color: s.color }}>{s.value}</div>
                    <div className="text-[10px]" style={{ color: C.dim }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-lg border space-y-2.5" style={{ background: C.surface, borderColor: C.border }}>
              <span className="text-sm font-medium block mb-3">NLP Matching Pipeline</span>
              {[
                { step: "1", title: "Tokenize & Normalize",  badge: "NLP", color: C.purple, desc: "Strip diacritics, expand Roman Urdu abbreviations (Mohd→Muhammad)." },
                { step: "2", title: "CNIC Fuzzy Anchor",    badge: "Rule", color: C.blue,  desc: "Use partial CNIC as primary anchor — masked digits incur zero penalty when other signals align." },
                { step: "3", title: "Levenshtein Distance", badge: "ML",   color: C.teal,  desc: "Edit-distance ratio on normalized names. Threshold: 0.72." },
                { step: "4", title: "Soundex Phonetic",     badge: "NLP",  color: C.purple, desc: "Handles Roman Urdu transliterations — Ali/Ali, Hussain/Hussayn." },
                { step: "5", title: "Address Overlap",      badge: "NLP",  color: C.purple, desc: "Jaccard similarity on tokenized address blocks." },
                { step: "6", title: "Weighted Ensemble",    badge: "GNN",  color: C.teal,  desc: "CNIC 40% + Name 30% + Address 20% + Phone 10%. ≥0.75 → auto-merge." },
              ].map(item => (
                <div key={item.step} className="flex gap-3 p-2.5 rounded-lg border" style={{ background: "#070e1e", borderColor: C.border }}>
                  <div className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0" style={{ background: `${item.color}20`, color: item.color }}>{item.step}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="text-xs font-medium" style={{ color: "#c8d8ef" }}>{item.title}</span>
                      <span className="text-[9px] px-1 rounded border" style={{ color: item.color, borderColor: `${item.color}40` }}>{item.badge}</span>
                    </div>
                    <p className="text-[10px] leading-relaxed" style={{ color: C.dim }}>{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Sources */}
        <TabsContent value="sources" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="p-5 rounded-lg border" style={{ background: C.surface, borderColor: C.border }}>
              <span className="text-sm font-medium block mb-4">Records by Source</span>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={entityResolutionStats.sourceBreakdown} layout="vertical" margin={{ left: 0, right: 12 }}>
                  <CartesianGrid {...GRID_STYLE} />
                  <XAxis type="number" tick={AXIS_TICK} />
                  <YAxis dataKey="source" type="category" tick={{ ...AXIS_TICK, fontSize: 10 }} width={110} />
                  <Tooltip {...TOOLTIP_STYLE} />
                  <Bar dataKey="records" name="Total" radius={[0,3,3,0]}>
                    {entityResolutionStats.sourceBreakdown.map((e,i) => <Cell key={i} fill={e.color} opacity={0.7} />)}
                  </Bar>
                  <Bar dataKey="resolved" name="Resolved" fill={C.teal} radius={[0,3,3,0]} opacity={0.85} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="p-5 rounded-lg border" style={{ background: C.surface, borderColor: C.border }}>
              <span className="text-sm font-medium block mb-4">Resolution Rate by Source</span>
              <div className="space-y-3">
                {entityResolutionStats.sourceBreakdown.map(src => {
                  const rate = Math.round((src.resolved / src.records) * 100);
                  return (
                    <div key={src.source}>
                      <div className="flex justify-between text-xs mb-1">
                        <span style={{ color: "#a0b4cc" }}>{src.source}</span>
                        <span className="font-mono" style={{ color: C.muted }}>{src.resolved.toLocaleString()} / {src.records.toLocaleString()} ({rate}%)</span>
                      </div>
                      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: C.surface2 }}>
                        <motion.div initial={{ width: 0 }} animate={{ width: `${rate}%` }} transition={{ duration: 0.8 }}
                          className="h-full rounded-full" style={{ background: src.color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
