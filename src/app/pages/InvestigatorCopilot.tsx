import { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { MessageSquare, Send, Sparkles, TrendingUp, Users, MapPin, Brain, Search, AlertTriangle, Zap } from "lucide-react";
import { mockData, riskLeaderboard, getDeviationBreakdown, companyNodes, getProps, getVehs, getUtils, getTaxR } from "../data/mockData";
import { Link } from "react-router";
import { C } from "../lib/palette";

interface Message {
  id: number;
  type: "user" | "ai";
  content: string;
  links?: { label: string; to: string }[];
  timestamp: string;
  isTyping?: boolean;
}

const QUICK_ACTIONS = [
  { label: "Non-filers with luxury vehicles", query: "Show non-filers with luxury vehicles" },
  { label: "Lahore high-risk cluster", query: "Find suspicious clusters in Lahore" },
  { label: "Explain CTZ-00001 risk score", query: "Explain risk score for CTZ-00001" },
  { label: "Top 5 highest deviation", query: "Who are the top 5 highest deviation citizens?" },
  { label: "Karachi under-reporters", query: "Find under-reporters in Karachi" },
  { label: "Non-filers with companies", query: "Find non-filers who are company directors" },
  { label: "Asset-income mismatch", query: "Show citizens with highest asset income mismatch ratio" },
  { label: "Entity resolution stats", query: "What are the entity resolution precision and recall stats?" },
];

function generateResponse(query: string): { content: string; links?: { label: string; to: string }[] } {
  const q = query.toLowerCase();

  // Non-filers with luxury vehicles
  if ((q.includes("non-filer") || q.includes("non filer")) && (q.includes("luxury") || q.includes("vehicle"))) {
    const results = mockData.citizens.filter(c =>
      !c.isFiler && getVehs(c.id).some(v => v.engineCapacity > 2000)
    ).sort((a, b) => b.riskScore - a.riskScore);

    const rows = results.slice(0, 6).map(c => {
      const vehs = getVehs(c.id).filter(v => v.engineCapacity > 2000);
      const topVeh = vehs[0];
      return `• **${c.name}** (${c.id}) — ${c.city} — Risk: ${c.riskScore} — ${topVeh ? `${topVeh.make} ${topVeh.model} ${topVeh.year}` : ""}`;
    }).join("\n");

    return {
      content: `🚗 Found **${results.length} Non-Filers with Luxury Vehicles (>2000cc)**:\n\n${rows}\n\nTop suspect: **${results[0]?.name}** (Score: ${results[0]?.riskScore}). These citizens own vehicles worth millions but have filed zero tax returns.\n\n_NLP query executed on cross-referenced Excise + FBR datasets._`,
      links: results.slice(0, 3).map(c => ({ label: `View ${c.name.split(" ")[0]}`, to: `/citizen/${c.id}` }))
    };
  }

  // Lahore cluster
  if (q.includes("lahore") || (q.includes("cluster") && q.includes("lahore"))) {
    const lahoreCitizens = mockData.citizens.filter(c => c.city === "Lahore" && (c.riskLevel === "red" || c.riskLevel === "orange")).sort((a, b) => b.riskScore - a.riskScore);
    const nonFilers = lahoreCitizens.filter(c => !c.isFiler).length;
    const rows = lahoreCitizens.slice(0, 5).map(c =>
      `• **${c.name}** (${c.id}) — Score: ${c.riskScore} — ${c.isFiler ? "Filer" : "🔴 Non-Filer"}`
    ).join("\n");

    return {
      content: `🗺️ **Lahore High-Risk Cluster Analysis**\n\nDetected **${lahoreCitizens.length} high-risk citizens** in Lahore:\n\n${rows}\n\n**Pattern:** ${nonFilers} are non-filers (${Math.round(nonFilers / lahoreCitizens.length * 100)}%). Common traits: luxury vehicle ownership, commercial property in DHA/Gulberg.\n\n_GNN community detection identified 3 overlapping address clusters in this region._`,
      links: [{ label: "View Geo Map", to: "/geo-map" }]
    };
  }

  // Explain risk score for CTZ
  if (q.includes("explain") || q.includes("score")) {
    const ctzMatch = q.match(/ctz-\d{5}/i)?.[0]?.toUpperCase() || "CTZ-00001";
    const bd = getDeviationBreakdown(ctzMatch);
    if (bd) {
      const { citizen, factors, overallScore, totalAssetValue, avgDeclaredIncome } = bd;
      const factorLines = factors.map(f =>
        `  • **${f.factor}** (${f.weight}% weight): ${f.score} pts — ${f.explanation}`
      ).join("\n");

      return {
        content: `🧠 **Deviation Score Breakdown for ${citizen.name} (${ctzMatch})**\n\nOverall Score: **${overallScore.toFixed(0)} / 100** (${citizen.riskLevel.toUpperCase()} RISK)\n\n**Factor Analysis:**\n${factorLines}\n\n**Key Finding:** Total assets PKR ${(totalAssetValue / 1000000).toFixed(1)}M vs declared income PKR ${(avgDeclaredIncome / 1000).toFixed(0)}K/yr — a **${avgDeclaredIncome > 0 ? (totalAssetValue / avgDeclaredIncome).toFixed(0) + "x" : "∞"}** mismatch ratio.\n\n_Computed by GNN traversing ${bd.properties.length + bd.vehicles.length + bd.utilities.length + 1} entity nodes._`,
        links: [
          { label: "Full Profile", to: `/citizen/${ctzMatch}` },
          { label: "Audit Trail", to: "/audit-trail" },
          { label: "Graph View", to: "/knowledge-graph" },
        ]
      };
    }
  }

  // Top 5 highest deviation
  if (q.includes("top") || q.includes("highest deviation") || q.includes("highest risk")) {
    const top5 = riskLeaderboard.slice(0, 5);
    const rows = top5.map((c, i) => {
      const props = getProps(c.id).length;
      const vehs = getVehs(c.id).length;
      return `${i + 1}. **${c.name}** (${c.id}) — Score: **${c.riskScore}** — ${c.city} — Props: ${props}, Vehs: ${vehs} — ${c.isFiler ? "Filer" : "🔴 Non-Filer"}`;
    }).join("\n");

    return {
      content: `📊 **Top 5 Highest Deviation Citizens (GNN Ranked)**\n\n${rows}\n\nAll 5 have significant asset portfolios with declared income below 10% of estimated asset value. Recommend immediate audit notices for scores above 75.`,
      links: top5.map(c => ({ label: c.name.split(" ")[0], to: `/citizen/${c.id}` }))
    };
  }

  // Karachi under-reporters
  if (q.includes("karachi") && (q.includes("under") || q.includes("report"))) {
    const karachiFilersWithHighAssets = mockData.citizens.filter(c => {
      if (c.city !== "Karachi") return false;
      const assets = getProps(c.id).reduce((s, p) => s + p.estimatedValue, 0)
        + getVehs(c.id).reduce((s, v) => s + v.estimatedValue, 0);
      const returns = getTaxR(c.id);
      const avgIncome = returns.length > 0 ? returns.reduce((s, t) => s + t.declaredIncome, 0) / returns.length : 0;
      return c.isFiler && assets > 5000000 && avgIncome < assets * 0.05;
    }).sort((a, b) => b.riskScore - a.riskScore);

    return {
      content: `🔍 **Karachi Under-Reporters (Filers with Asset-Income Mismatch)**\n\nFound **${karachiFilersWithHighAssets.length} registered filers** in Karachi whose declared income is under 5% of their estimated assets:\n\n${karachiFilersWithHighAssets.slice(0, 5).map(c => `• **${c.name}** (${c.id}) — Score: ${c.riskScore}`).join("\n")}\n\n_Unlike non-filers, these are on FBR's ATL but are likely under-reporting income. Requires forensic audit of bank statements + property transactions._`,
      links: karachiFilersWithHighAssets.slice(0, 2).map(c => ({ label: `View ${c.name.split(" ")[0]}`, to: `/citizen/${c.id}` }))
    };
  }

  // Non-filers who are company directors
  if (q.includes("director") || (q.includes("company") && q.includes("non-filer"))) {
    return {
      content: `🏢 **Non-Filers Operating as Company Directors**\n\nSECP records cross-referenced with FBR ATL:\n\n• **Shahid Malik** (CTZ-00001) — Director of "Malik Enterprises (Pvt) Ltd" + "Al-Malik Builders"\n  → Company revenue: ~PKR 205M combined. Tax filed: ❌ NONE\n\n• **Linked Entity:** Al-Malik Builders (SECP-0099134) — Co-director: CTZ-00004\n\n**Pattern:** Shell company structure used to route income through corporate entities while remaining as a personal non-filer.\n\n_SECP ↔ FBR cross-reference via entity resolution pipeline._`,
      links: [
        { label: "View Shahid Malik", to: "/citizen/CTZ-00001" },
        { label: "Knowledge Graph", to: "/knowledge-graph" }
      ]
    };
  }

  // Asset income mismatch
  if (q.includes("mismatch") || q.includes("asset") && q.includes("income")) {
    const top = riskLeaderboard.slice(0, 5).map(c => {
      const assets = getProps(c.id).reduce((s, p) => s + p.estimatedValue, 0) + getVehs(c.id).reduce((s, v) => s + v.estimatedValue, 0);
      const rs = getTaxR(c.id);
      const income = rs.length > 0 ? rs.reduce((s, t) => s + t.declaredIncome, 0) / rs.length : 0;
      const ratio = income > 0 ? (assets / income).toFixed(0) + "x" : "∞";
      return `• **${c.name}** — Assets: PKR ${(assets / 1e6).toFixed(1)}M | Income: PKR ${(income / 1000).toFixed(0)}K | Ratio: **${ratio}**`;
    }).join("\n");

    return {
      content: `📈 **Highest Asset-to-Income Mismatch Ratios**\n\n${top}\n\nA ratio above 10x is flagged by the deviation engine. Infinite (∞) ratio = non-filer with significant assets — most severe category.\n\n_Data sourced from Land Registry + Excise + FBR combined after entity resolution._`,
      links: [{ label: "Deviation Engine", to: "/deviation-engine" }]
    };
  }

  // Entity resolution stats
  if (q.includes("precision") || q.includes("recall") || q.includes("resolution") || q.includes("entity")) {
    return {
      content: `🧬 **Entity Resolution Performance Metrics**\n\n**Algorithm:** Weighted ensemble — Levenshtein (60%) + Soundex phonetic (40%) + CNIC anchor\n\n📊 **Results on 18,543 raw records:**\n  • Precision: **98.65%**\n  • Recall: **97.91%**\n  • F1 Score: **98.28%**\n  • Avg Confidence: **86.4%**\n  • Manual Review Queue: **177 records**\n\n**NLP Preprocessing:** Roman Urdu normalisation (e.g., "Mohd" → "Muhammad", "St" → "Street"), mixed-script tokenization, partial CNIC imputation.\n\n_Source coverage: NADRA (5,000) + FBR (4,820) + Excise (3,200) + Land Registry (2,100) + WAPDA/K-Electric (3,423)_`,
      links: [{ label: "Entity Resolution Workbench", to: "/entity-resolution" }]
    };
  }

  // Province analysis
  if (q.includes("province") || q.includes("punjab") || q.includes("sindh") || q.includes("kpk") || q.includes("balochistan")) {
    const provinces = ["Punjab", "Sindh", "Khyber Pakhtunkhwa", "Balochistan"];
    const rows = provinces.map(prov => {
      const pCitizens = mockData.citizens.filter(c => c.province === prov);
      const highRisk = pCitizens.filter(c => c.riskLevel === "red" || c.riskLevel === "orange").length;
      const nonFilers = pCitizens.filter(c => !c.isFiler).length;
      return `• **${prov}**: ${pCitizens.length} citizens | High-risk: ${highRisk} (${Math.round(highRisk / pCitizens.length * 100)}%) | Non-filers: ${nonFilers}`;
    }).join("\n");

    return {
      content: `🗺️ **Province-wise Risk Distribution**\n\n${rows}\n\n_For geo-spatial heatmap with drill-down capability, visit the Geo-Spatial Risk Map._`,
      links: [{ label: "Geo-Spatial Map", to: "/geo-map" }]
    };
  }

  // Utility bills analysis
  if (q.includes("utility") || q.includes("electricity") || q.includes("bill") || q.includes("wapda")) {
    const highUtility = mockData.citizens.filter(c =>
      getUtils(c.id).some(u => u.monthlyAverage > 150000)
    ).sort((a, b) => b.riskScore - a.riskScore);

    const rows = highUtility.slice(0, 5).map(c => {
      const utils = getUtils(c.id);
      const maxBill = utils.length > 0 ? Math.max(...utils.map(u => u.monthlyAverage)) : 0;
      return `• **${c.name}** (${c.id}) — Avg: PKR ${maxBill.toLocaleString()}/month — Risk: ${c.riskScore}`;
    }).join("\n");

    return {
      content: `⚡ **Citizens with Suspiciously High Utility Bills**\n\nFound **${highUtility.length} citizens** with monthly electricity bills exceeding PKR 150,000:\n\n${rows}\n\nHigh utility consumption is a strong lifestyle indicator. Cross-referenced against declared income — most have zero or minimal tax returns.\n\n_Data source: WAPDA/K-Electric + SSGC_`,
      links: highUtility.slice(0, 2).map(c => ({ label: `View ${c.name.split(" ")[0]}`, to: `/citizen/${c.id}` }))
    };
  }

  // Default: general help
  return {
    content: `🤖 **FBR AI Investigation Copilot — Available Commands**\n\nI can query the 5,000-citizen knowledge graph in real-time. Try:\n\n• _"Show non-filers with luxury vehicles"_\n• _"Find suspicious clusters in Lahore"_\n• _"Explain risk score for CTZ-00001"_\n• _"Top 5 highest deviation citizens"_\n• _"Find under-reporters in Karachi"_\n• _"Non-filers who are company directors"_\n• _"Asset-income mismatch analysis"_\n• _"Entity resolution precision and recall"_\n• _"Province-wise risk distribution"_\n• _"High utility bill anomalies"_\n\nYou can also mention specific citizen IDs (e.g., CTZ-00001) for targeted analysis.`,
    links: []
  };
}

export function InvestigatorCopilot() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      type: "ai",
      content: "🤖 **FBR AI Investigation Copilot Active**\n\nI have real-time access to the 5,000-citizen knowledge graph, entity resolution results, and deviation scores. Ask me anything about the dataset — I understand natural language queries in English as well as mixed Roman Urdu/English.\n\nTry: _\"Non-filers ke paas luxury gaariyan kaun si hain?\"_ or _\"Show non-filers with luxury vehicles\"_",
      timestamp: new Date().toLocaleTimeString(),
      links: []
    }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSend = (queryOverride?: string) => {
    const query = queryOverride ?? input.trim();
    if (!query) return;

    const userMsg: Message = {
      id: messages.length + 1,
      type: "user",
      content: query,
      timestamp: new Date().toLocaleTimeString(),
    };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    const delay = 800 + Math.random() * 600;
    setTimeout(() => {
      const response = generateResponse(query);
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: prev.length + 1,
        type: "ai",
        content: response.content,
        links: response.links,
        timestamp: new Date().toLocaleTimeString(),
      }]);
    }, delay);
  };

  const renderContent = (content: string) => {
    const parts = content.split(/(\*\*[^*]+\*\*|_[^_]+_)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={i} style={{ color: C.text }} className="font-semibold">{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith("_") && part.endsWith("_")) {
        return <em key={i} style={{ color: C.muted }} className="not-italic">{part.slice(1, -1)}</em>;
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-1">AI Investigator Copilot</h1>
        <p className="text-[#5e7799]">Natural language interface to the FBR Knowledge Graph — English and Roman Urdu supported</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Chat */}
        <Card
          className="lg:col-span-3 flex flex-col"
          style={{ background: C.surface, border: `1px solid ${C.border}`, height: 680 }}
        >
          <CardHeader className="pb-3" style={{ borderBottom: `1px solid ${C.border}` }}>
            <CardTitle className="flex items-center gap-2 text-sm" style={{ color: "#c8d8ef" }}>
              <Brain className="w-4 h-4" style={{ color: C.purple }} />
              FBR Intelligence Copilot
              <Badge
                className="text-xs ml-auto"
                style={{ background: "transparent", color: C.low, border: `1px solid ${C.low}55` }}
              >
                <Zap className="w-3 h-3 mr-1" />Online
              </Badge>
            </CardTitle>
          </CardHeader>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.type === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className="max-w-[85%] p-3.5 rounded-2xl"
                  style={msg.type === "user"
                    ? { background: C.blue, color: "#fff", borderRadius: "1rem 1rem 0.25rem 1rem" }
                    : { background: C.surface2, border: `1px solid ${C.border}`, borderRadius: "1rem 1rem 1rem 0.25rem" }
                  }
                >
                  {msg.type === "ai" && (
                    <div className="flex items-center gap-1.5 mb-2">
                      <Sparkles className="w-3.5 h-3.5" style={{ color: C.purple }} />
                      <span className="text-xs font-medium" style={{ color: C.purple }}>AI Copilot</span>
                    </div>
                  )}
                  <div className="text-sm leading-relaxed whitespace-pre-line" style={{ color: msg.type === "user" ? "#fff" : C.text }}>
                    {renderContent(msg.content)}
                  </div>
                  {msg.links && msg.links.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2.5 pt-2.5" style={{ borderTop: `1px solid ${C.border}` }}>
                      {msg.links.map((link, i) => (
                        <Link key={i} to={link.to}>
                          <Button size="sm" variant="outline" className="text-xs h-6" style={{ borderColor: C.border, color: C.blue }}>
                            {link.label} →
                          </Button>
                        </Link>
                      ))}
                    </div>
                  )}
                  <div className="text-xs mt-1.5" style={{ color: C.dim }}>{msg.timestamp}</div>
                </div>
              </motion.div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="p-3.5 rounded-2xl" style={{ background: C.surface2, border: `1px solid ${C.border}`, borderRadius: "1rem 1rem 1rem 0.25rem" }}>
                  <div className="flex items-center gap-2">
                    <Brain className="w-3.5 h-3.5 animate-pulse" style={{ color: C.purple }} />
                    <span className="text-xs" style={{ color: C.purple }}>Analysing knowledge graph…</span>
                    <div className="flex gap-1">
                      {[0, 1, 2].map(i => (
                        <div key={i} className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ background: C.purple, animationDelay: `${i * 0.15}s` }} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="p-4" style={{ borderTop: `1px solid ${C.border}` }}>
            <div className="flex gap-2">
              <Input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && !e.shiftKey && handleSend()}
                placeholder="Ask about the dataset… (English or Roman Urdu)"
                style={{ background: C.surface2, border: `1px solid ${C.border}`, color: C.text }}
                className="flex-1 placeholder-slate-500"
              />
              <Button onClick={() => handleSend()} className="bg-blue-600 hover:bg-blue-700">
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </Card>

        {/* Quick actions */}
        <div className="space-y-4">
          <Card style={{ background: C.surface, border: `1px solid ${C.border}` }}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2" style={{ color: "#c8d8ef" }}>
                <Sparkles className="w-4 h-4" style={{ color: C.amber }} />
                Quick Queries
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {QUICK_ACTIONS.map((action) => (
                <button
                  key={action.label}
                  onClick={() => handleSend(action.query)}
                  className="w-full text-left text-xs p-2.5 rounded-lg transition-all"
                  style={{ background: C.surface2, border: `1px solid ${C.border}`, color: C.text }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = C.blue + "44")}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = C.border)}
                >
                  {action.label}
                </button>
              ))}
            </CardContent>
          </Card>

          <Card style={{ background: C.surface, border: `1px solid ${C.border}` }}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2" style={{ color: "#c8d8ef" }}>
                <AlertTriangle className="w-4 h-4" style={{ color: C.critical }} />
                Live Alerts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                { msg: "CTZ-00001 flagged for mandatory audit", sev: "critical", color: C.critical },
                { msg: "3 new non-filers detected in Lahore cluster", sev: "high", color: C.high },
                { msg: "Entity resolution complete: 177 in review queue", sev: "medium", color: C.medium },
              ].map((alert, i) => (
                <div
                  key={i}
                  className="p-2 rounded text-xs"
                  style={{ background: C.surface2, border: `1px solid ${alert.color}33`, borderLeft: `3px solid ${alert.color}`, color: alert.color }}
                >
                  {alert.msg}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
