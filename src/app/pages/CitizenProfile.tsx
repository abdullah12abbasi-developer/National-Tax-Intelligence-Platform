import { useParams, Link } from "react-router";
import { motion } from "motion/react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Button } from "../components/ui/button";
import {
  User, Car, Home, Zap, FileText, Users, Briefcase,
  AlertTriangle, Calendar, ArrowLeft, DollarSign,
  TrendingUp, Database, Network, CheckCircle2
} from "lucide-react";
import { mockData, companyNodes, getProps, getVehs, getUtils, getTaxR } from "../data/mockData";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { C, TOOLTIP_STYLE, GRID_STYLE, AXIS_TICK, RISK } from "../lib/palette";

const S = C; // alias for brevity

export function CitizenProfile() {
  const { id } = useParams();
  const citizen = mockData.citizens.find(c => c.id === id);

  if (!citizen) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 mx-auto mb-3" style={{ color: C.amber }} />
          <h2 className="text-xl font-semibold mb-1" style={{ color: C.text }}>Citizen Not Found</h2>
          <p className="text-sm mb-4" style={{ color: C.muted }}>The requested citizen profile does not exist.</p>
          <Link to="/"><Button size="sm">Return to Dashboard</Button></Link>
        </div>
      </div>
    );
  }

  const properties = getProps(citizen.id);
  const vehicles   = getVehs(citizen.id);
  const utilities  = getUtils(citizen.id);
  const taxReturns = getTaxR(citizen.id);
  const linkedCompanies = companyNodes.filter(c => c.directorIds.includes(citizen.id));
  const familyMembers   = mockData.citizens.filter(c => citizen.familyIds?.includes(c.id) ?? false);

  const totalAssetValue    = properties.reduce((s, p) => s + p.estimatedValue, 0) + vehicles.reduce((s, v) => s + v.estimatedValue, 0);
  const avgDeclaredIncome  = taxReturns.length > 0 ? taxReturns.reduce((s, t) => s + t.declaredIncome, 0) / taxReturns.length : 0;
  const assetIncomeRatio   = avgDeclaredIncome > 0 ? totalAssetValue / avgDeclaredIncome : Infinity;
  const riskConf           = RISK[citizen.riskLevel];

  const riskIndicators = [
    { label: "Non-Filer Status",         flagged: !citizen.isFiler,                                   severity: "high" },
    { label: "Luxury Vehicle Ownership", flagged: vehicles.some(v => v.engineCapacity > 2000),        severity: "medium" },
    { label: "Multiple Properties",      flagged: properties.length > 2,                              severity: "medium" },
    { label: "High Utility Consumption", flagged: utilities.some(u => u.monthlyAverage > 100000),     severity: "medium" },
    { label: "Asset-Income Mismatch",    flagged: assetIncomeRatio > 10,                              severity: "high" },
  ];

  const timeline = [
    { date: "2024-06-01", event: "Risk score elevated to CRITICAL", type: "alert" },
    { date: "2024-05-15", event: "New vehicle registered: Land Cruiser 4500cc", type: "asset" },
    { date: "2024-03-20", event: "Commercial property acquisition detected", type: "asset" },
    { date: "2023-12-10", event: "Tax return deadline missed — non-filer", type: "compliance" },
    { date: "2023-09-01", event: "Utility consumption spike — 350K/month", type: "activity" },
  ];

  const incomeVsAssetsData = taxReturns.slice(-4).map(tr => ({
    year: tr.year, income: tr.declaredIncome / 1e6, assets: totalAssetValue / 1e6,
  }));

  const panel = { background: C.surface, border: `1px solid ${C.border}` };
  const row   = { background: C.surface2, border: `1px solid ${C.border}` };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <Link to="/"><Button variant="outline" size="sm" className="h-7 text-xs border" style={{ borderColor: C.border }}><ArrowLeft className="w-3 h-3 mr-1.5" />Back</Button></Link>
          <div>
            <h1 className="text-2xl font-semibold">{citizen.name}</h1>
            <p className="text-xs font-mono" style={{ color: C.muted }}>{citizen.cnic} · {citizen.id}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs px-2.5 py-1 rounded border font-medium"
            style={{ color: riskConf.color, borderColor: `${riskConf.color}50` }}>
            {riskConf.label.toUpperCase()} RISK
          </span>
          <Link to="/revenue-pipeline">
            <Button size="sm" className="h-7 text-xs" style={{ background: C.blue }}>Create Case</Button>
          </Link>
        </div>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Risk Score",       value: citizen.riskScore,                                              color: riskConf.color, icon: AlertTriangle, bar: true },
          { label: "Total Assets",     value: `PKR ${(totalAssetValue / 1e6).toFixed(1)}M`,                  color: C.blue,         icon: TrendingUp },
          { label: "Declared Income",  value: avgDeclaredIncome > 0 ? `PKR ${(avgDeclaredIncome/1000).toFixed(0)}K` : "PKR 0", color: C.teal, icon: DollarSign },
          { label: "Filing Status",    value: citizen.isFiler ? "Filer" : "Non-Filer",                        color: citizen.isFiler ? C.teal : C.critical, icon: FileText },
        ].map(k => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="p-4 rounded-lg border" style={panel}>
              <div className="flex items-center justify-between mb-2">
                <Icon className="w-4 h-4" style={{ color: k.color }} />
                <span className="text-[10px]" style={{ color: C.dim }}>{k.label}</span>
              </div>
              <div className="text-xl font-bold" style={{ color: k.color }}>{k.value}</div>
              {k.bar && (
                <div className="mt-2 h-1 rounded-full overflow-hidden" style={{ background: C.surface2 }}>
                  <div className="h-full rounded-full" style={{ width: `${citizen.riskScore}%`, background: k.color }} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Tabs */}
      <Tabs defaultValue="identity" className="space-y-4">
        <TabsList className="border h-8 gap-0" style={{ background: C.surface, borderColor: C.border }}>
          {["identity", "assets", "tax", "utilities", "risk", "connections", "timeline"].map(t => (
            <TabsTrigger key={t} value={t} className="text-[11px] h-7 capitalize">{t}</TabsTrigger>
          ))}
        </TabsList>

        {/* Identity */}
        <TabsContent value="identity">
          <div className="p-5 rounded-lg border" style={panel}>
            <div className="flex items-center gap-2 mb-4">
              <User className="w-3.5 h-3.5" style={{ color: C.blue }} />
              <span className="text-sm font-medium">Personal Information</span>
            </div>
            <div className="grid grid-cols-2 gap-x-8 gap-y-4">
              {[
                { label: "Full Name",      value: citizen.name },
                { label: "Father's Name",  value: citizen.fatherName },
                { label: "CNIC",           value: citizen.cnic },
                { label: "Date of Birth",  value: citizen.dateOfBirth },
                { label: "Address",        value: citizen.address },
                { label: "City / Province",value: `${citizen.city}, ${citizen.province}` },
                { label: "Email",          value: citizen.email },
                { label: "Occupation",     value: citizen.occupation ?? "—" },
              ].map(row => (
                <div key={row.label}>
                  <div className="text-[10px] uppercase tracking-wider mb-0.5" style={{ color: C.dim }}>{row.label}</div>
                  <div className="text-sm" style={{ color: "#c8d8ef" }}>{row.value}</div>
                </div>
              ))}
              {citizen.phone.length > 0 && (
                <div className="col-span-2">
                  <div className="text-[10px] uppercase tracking-wider mb-0.5" style={{ color: C.dim }}>Phone Numbers</div>
                  <div className="flex gap-3">
                    {citizen.phone.map((p, i) => <span key={i} className="text-sm font-mono" style={{ color: "#c8d8ef" }}>{p}</span>)}
                  </div>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        {/* Assets */}
        <TabsContent value="assets">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Vehicles */}
            <div className="rounded-lg border overflow-hidden" style={{ borderColor: C.border }}>
              <div className="px-4 py-3 border-b flex items-center gap-2" style={{ background: C.surface, borderColor: C.border }}>
                <Car className="w-3.5 h-3.5" style={{ color: C.teal }} />
                <span className="text-sm font-medium">Vehicles ({vehicles.length})</span>
              </div>
              <div className="divide-y" style={{ background: "#070e1e" }}>
                {vehicles.length > 0 ? vehicles.map(v => (
                  <div key={v.id} className="px-4 py-3 flex items-center justify-between">
                    <div>
                      <div className="text-sm" style={{ color: "#c8d8ef" }}>{v.make} {v.model}</div>
                      <div className="text-[10px] font-mono mt-0.5" style={{ color: C.muted }}>{v.year} · {v.engineCapacity}cc · {v.registrationNumber}</div>
                    </div>
                    <div className="text-right">
                      {v.engineCapacity > 2000 && <div className="text-[9px] mb-0.5" style={{ color: C.high }}>LUXURY</div>}
                      <div className="text-sm font-bold" style={{ color: C.teal }}>PKR {(v.estimatedValue/1e6).toFixed(1)}M</div>
                    </div>
                  </div>
                )) : (
                  <div className="py-6 text-center text-sm" style={{ color: C.dim }}>No vehicles registered</div>
                )}
              </div>
            </div>
            {/* Properties */}
            <div className="rounded-lg border overflow-hidden" style={{ borderColor: C.border }}>
              <div className="px-4 py-3 border-b flex items-center gap-2" style={{ background: C.surface, borderColor: C.border }}>
                <Home className="w-3.5 h-3.5" style={{ color: C.purple }} />
                <span className="text-sm font-medium">Properties ({properties.length})</span>
              </div>
              <div className="divide-y" style={{ background: "#070e1e" }}>
                {properties.length > 0 ? properties.map(p => (
                  <div key={p.id} className="px-4 py-3 flex items-center justify-between">
                    <div>
                      <div className="text-sm" style={{ color: "#c8d8ef" }}>{p.type.toUpperCase()}</div>
                      <div className="text-[10px] mt-0.5" style={{ color: C.muted }}>{p.address}</div>
                      <div className="text-[10px]" style={{ color: C.dim }}>{p.area} sq yds · {p.registrationDate}</div>
                    </div>
                    <div className="text-sm font-bold" style={{ color: p.estimatedValue > 10e6 ? C.critical : C.teal }}>
                      PKR {(p.estimatedValue/1e6).toFixed(1)}M
                    </div>
                  </div>
                )) : (
                  <div className="py-6 text-center text-sm" style={{ color: C.dim }}>No properties registered</div>
                )}
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Tax History */}
        <TabsContent value="tax">
          <div className="p-5 rounded-lg border" style={panel}>
            <div className="flex items-center gap-2 mb-4">
              <FileText className="w-3.5 h-3.5" style={{ color: C.teal }} />
              <span className="text-sm font-medium">Tax Returns</span>
            </div>
            {taxReturns.length > 0 ? (
              <>
                <div className="space-y-2 mb-5">
                  {[...taxReturns].sort((a, b) => b.year - a.year).map(tr => (
                    <div key={tr.id} className="flex items-center justify-between px-4 py-2.5 rounded-lg border" style={{ background: "#070e1e", borderColor: C.border }}>
                      <div>
                        <span className="text-sm font-medium" style={{ color: "#c8d8ef" }}>Tax Year {tr.year}</span>
                        <span className="text-[10px] ml-3" style={{ color: C.dim }}>Filed: {tr.filingDate}</span>
                      </div>
                      <span className="text-sm font-bold" style={{ color: C.teal }}>PKR {(tr.declaredIncome/1000).toFixed(0)}K</span>
                    </div>
                  ))}
                </div>
                {incomeVsAssetsData.length > 0 && (
                  <div>
                    <div className="text-xs mb-3" style={{ color: C.muted }}>Income vs Asset Value (PKR Millions)</div>
                    <ResponsiveContainer width="100%" height={180}>
                      <BarChart data={incomeVsAssetsData} margin={{ left: -20, right: 5 }}>
                        <CartesianGrid {...GRID_STYLE} />
                        <XAxis dataKey="year" tick={AXIS_TICK} />
                        <YAxis tick={AXIS_TICK} />
                        <Tooltip {...TOOLTIP_STYLE} />
                        <Bar dataKey="income" name="Income" fill={C.teal} radius={[3,3,0,0]} opacity={0.8} />
                        <Bar dataKey="assets" name="Assets" fill={C.critical} radius={[3,3,0,0]} opacity={0.6} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </>
            ) : (
              <div className="py-8 text-center">
                <AlertTriangle className="w-10 h-10 mx-auto mb-2" style={{ color: C.critical }} />
                <div className="text-sm font-medium" style={{ color: C.critical }}>No Tax Returns Filed</div>
                <div className="text-xs mt-1" style={{ color: C.muted }}>Non-filer — not on FBR Active Taxpayers List</div>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Utilities */}
        <TabsContent value="utilities">
          <div className="rounded-lg border overflow-hidden" style={{ borderColor: C.border }}>
            <div className="px-4 py-3 border-b flex items-center gap-2" style={{ background: C.surface, borderColor: C.border }}>
              <Zap className="w-3.5 h-3.5" style={{ color: C.amber }} />
              <span className="text-sm font-medium">Utility Consumption</span>
            </div>
            <div className="divide-y" style={{ background: "#070e1e" }}>
              {utilities.map(u => (
                <div key={u.id} className="px-5 py-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="text-sm font-medium uppercase" style={{ color: "#c8d8ef" }}>{u.type}</div>
                      <div className="text-[10px] font-mono mt-0.5" style={{ color: C.muted }}>Meter: {u.meterNumber}</div>
                    </div>
                    {u.monthlyAverage > 100000 && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded border" style={{ color: C.critical, borderColor: `${C.critical}40` }}>HIGH</span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-[10px] mb-0.5" style={{ color: C.dim }}>Monthly Average</div>
                      <div className="text-base font-bold" style={{ color: u.monthlyAverage > 100000 ? C.critical : C.amber }}>
                        PKR {u.monthlyAverage.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] mb-0.5" style={{ color: C.dim }}>Peak</div>
                      <div className="text-base font-bold" style={{ color: C.high }}>PKR {u.peakConsumption.toLocaleString()}</div>
                    </div>
                  </div>
                </div>
              ))}
              {utilities.length === 0 && <div className="py-6 text-center text-sm" style={{ color: C.dim }}>No utility records</div>}
            </div>
          </div>
        </TabsContent>

        {/* Risk */}
        <TabsContent value="risk">
          <div className="space-y-4">
            <div className="rounded-lg border overflow-hidden" style={{ borderColor: C.border }}>
              <div className="px-4 py-3 border-b flex items-center gap-2" style={{ background: C.surface, borderColor: C.border }}>
                <AlertTriangle className="w-3.5 h-3.5" style={{ color: C.critical }} />
                <span className="text-sm font-medium">Risk Indicators</span>
              </div>
              <div className="divide-y" style={{ background: "#070e1e" }}>
                {riskIndicators.map((ind, i) => {
                  const lineColor = ind.flagged ? (ind.severity === "high" ? C.critical : C.high) : C.low;
                  return (
                    <div key={i} className="flex items-center gap-3 px-4 py-3">
                      <div className="w-0.5 h-8 rounded-full flex-shrink-0" style={{ background: lineColor }} />
                      <span className="flex-1 text-sm" style={{ color: "#a0b4cc" }}>{ind.label}</span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded border"
                        style={{ color: lineColor, borderColor: `${lineColor}40` }}>
                        {ind.flagged ? "FLAGGED" : "CLEAR"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-5 rounded-lg border" style={panel}>
              <div className="text-xs mb-3" style={{ color: C.muted }}>Asset to Income Analysis</div>
              <div className="space-y-2">
                {[
                  { label: "Total Asset Value",     value: `PKR ${(totalAssetValue/1e6).toFixed(1)}M`, color: C.blue },
                  { label: "Avg Declared Income",   value: avgDeclaredIncome > 0 ? `PKR ${(avgDeclaredIncome/1000).toFixed(0)}K/yr` : "PKR 0", color: C.teal },
                  { label: "Asset / Income Ratio",  value: assetIncomeRatio === Infinity ? "∞" : `${assetIncomeRatio.toFixed(1)}x`, color: assetIncomeRatio > 10 ? C.critical : C.low },
                ].map(row => (
                  <div key={row.label} className="flex items-center justify-between px-4 py-2.5 rounded border"
                    style={{ background: "#070e1e", borderColor: C.border }}>
                    <span className="text-sm" style={{ color: C.muted }}>{row.label}</span>
                    <span className="text-base font-bold" style={{ color: row.color }}>{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Connections */}
        <TabsContent value="connections">
          <div className="space-y-4">
            {(citizen.resolvedFromEntities?.length ?? 0) > 0 && (
              <div className="p-5 rounded-lg border" style={panel}>
                <div className="flex items-center gap-2 mb-3">
                  <Database className="w-3.5 h-3.5" style={{ color: C.purple }} />
                  <span className="text-sm font-medium">Resolved from {citizen.resolvedFromEntities!.length} Source Records</span>
                </div>
                <div className="space-y-1.5">
                  {citizen.resolvedFromEntities!.map(eid => (
                    <div key={eid} className="flex items-center gap-2 px-3 py-2 rounded border text-xs font-mono"
                      style={{ background: "#070e1e", borderColor: C.border, color: C.muted }}>{eid}</div>
                  ))}
                </div>
                <Link to="/entity-resolution" className="block mt-3">
                  <Button variant="outline" size="sm" className="w-full h-7 text-xs border" style={{ borderColor: C.border }}>
                    View Entity Resolution Workbench
                  </Button>
                </Link>
              </div>
            )}

            {linkedCompanies.length > 0 && (
              <div className="rounded-lg border overflow-hidden" style={{ borderColor: C.border }}>
                <div className="px-4 py-3 border-b flex items-center gap-2" style={{ background: C.surface, borderColor: C.border }}>
                  <Briefcase className="w-3.5 h-3.5" style={{ color: C.purple }} />
                  <span className="text-sm font-medium">Company Directorships ({linkedCompanies.length})</span>
                </div>
                <div className="divide-y" style={{ background: "#070e1e" }}>
                  {linkedCompanies.map(comp => (
                    <div key={comp.id} className="px-4 py-3 flex items-start justify-between" style={{ borderLeft: !comp.taxFiled ? `2px solid ${C.critical}` : `2px solid ${C.border}` }}>
                      <div>
                        <div className="text-sm font-medium" style={{ color: "#c8d8ef" }}>{comp.name}</div>
                        <div className="text-[10px] mt-0.5" style={{ color: C.muted }}>{comp.registrationNo} · {comp.type.replace("_"," ").toUpperCase()} · {comp.city}</div>
                        {comp.annualRevenue && <div className="text-[10px] mt-0.5" style={{ color: C.dim }}>Revenue: PKR {(comp.annualRevenue/1e6).toFixed(0)}M</div>}
                      </div>
                      <span className="text-[10px] px-1.5 py-0.5 rounded border" style={{ color: !comp.taxFiled ? C.critical : C.teal, borderColor: `${(!comp.taxFiled ? C.critical : C.teal)}40` }}>
                        {!comp.taxFiled ? "No Tax Filed" : "Tax Filed"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {familyMembers.length > 0 && (
              <div className="rounded-lg border overflow-hidden" style={{ borderColor: C.border }}>
                <div className="px-4 py-3 border-b flex items-center gap-2" style={{ background: C.surface, borderColor: C.border }}>
                  <Users className="w-3.5 h-3.5" style={{ color: C.orange }} />
                  <span className="text-sm font-medium">Family / Associated ({familyMembers.length})</span>
                </div>
                <div className="divide-y" style={{ background: "#070e1e" }}>
                  {familyMembers.map(fm => (
                    <Link key={fm.id} to={`/citizen/${fm.id}`}>
                      <div className="px-4 py-3 flex items-center justify-between group hover:bg-[#0d1a2e] transition-colors">
                        <div>
                          <div className="text-sm" style={{ color: "#c8d8ef" }}>{fm.name}</div>
                          <div className="text-[10px] font-mono" style={{ color: C.muted }}>{fm.id} · {fm.city}</div>
                        </div>
                        <span className="text-xs font-bold" style={{ color: RISK[fm.riskLevel].color }}>Score: {fm.riskScore}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {linkedCompanies.length === 0 && familyMembers.length === 0 && (citizen.resolvedFromEntities?.length ?? 0) === 0 && (
              <div className="py-12 text-center">
                <Network className="w-10 h-10 mx-auto mb-2" style={{ color: C.dim }} />
                <p className="text-sm" style={{ color: C.muted }}>No company or family connections found</p>
                <Link to="/knowledge-graph" className="block mt-3">
                  <Button variant="outline" size="sm" className="h-7 text-xs border" style={{ borderColor: C.border }}>View Knowledge Graph</Button>
                </Link>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Timeline */}
        <TabsContent value="timeline">
          <div className="rounded-lg border overflow-hidden" style={{ borderColor: C.border }}>
            <div className="px-4 py-3 border-b flex items-center gap-2" style={{ background: C.surface, borderColor: C.border }}>
              <Calendar className="w-3.5 h-3.5" style={{ color: C.purple }} />
              <span className="text-sm font-medium">Activity Timeline</span>
            </div>
            <div className="p-4 space-y-2" style={{ background: "#070e1e" }}>
              {timeline.map((item, i) => {
                const lineColor = item.type === "alert" ? C.critical : item.type === "asset" ? C.blue : item.type === "compliance" ? C.high : C.teal;
                return (
                  <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}
                    className="flex items-start gap-3 py-2 border-b last:border-b-0" style={{ borderColor: C.border }}>
                    <div className="w-0.5 self-stretch rounded-full flex-shrink-0" style={{ background: lineColor }} />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-sm" style={{ color: "#a0b4cc" }}>{item.event}</span>
                        <span className="text-[10px] font-mono ml-3" style={{ color: C.dim }}>{item.date}</span>
                      </div>
                      <span className="text-[9px] uppercase tracking-wider" style={{ color: lineColor }}>{item.type}</span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
