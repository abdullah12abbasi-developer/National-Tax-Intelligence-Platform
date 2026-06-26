import { useCallback, useState, useMemo, useEffect } from "react";
import {
  ReactFlow, Background, Controls, MiniMap, Node, Edge,
  useNodesState, useEdgesState, addEdge, Connection, MarkerType, Panel
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { C, RISK } from "../lib/palette";
import { Button } from "../components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Network, User, Car, Home, FileText, Zap, Building2, Users, AlertTriangle, Info } from "lucide-react";
import { mockData, companyNodes, riskLeaderboard, getProps, getVehs, getUtils, getTaxR } from "../data/mockData";

const NODE_COLORS = {
  person: "#3b82f6",
  vehicle: "#06b6d4",
  property: "#8b5cf6",
  tax_return: "#22c55e",
  utility: "#eab308",
  company: "#ec4899",
  family: "#f97316",
};

const NODE_ICONS: Record<string, React.ElementType> = {
  person: User, vehicle: Car, property: Home, tax_return: FileText,
  utility: Zap, company: Building2, family: Users,
};

function buildGraphForCitizen(citizenId: string) {
  const citizen = mockData.citizens.find(c => c.id === citizenId);
  if (!citizen) return { nodes: [], edges: [] };

  const properties = getProps(citizenId);
  const vehicles = getVehs(citizenId);
  const utilities = getUtils(citizenId);
  const taxReturns = getTaxR(citizenId);

  // Family members
  const familyIds = citizen.familyIds ?? [];
  const familyMembers = mockData.citizens.filter(c => familyIds.includes(c.id));

  // Companies where this citizen is a director
  const linkedCompanies = companyNodes.filter(c => c.directorIds.includes(citizenId));

  // Co-directors (people sharing companies with this citizen)
  const coDirectorIds = new Set<string>();
  linkedCompanies.forEach(comp => {
    comp.directorIds.filter(id => id !== citizenId).forEach(id => coDirectorIds.add(id));
  });
  const coDirectors = mockData.citizens.filter(c => coDirectorIds.has(c.id)).slice(0, 3);

  const nodes: Node[] = [];
  const edges: Edge[] = [];

  const cx = 500, cy = 350;

  // Center: main citizen
  const riskBorder = citizen.riskLevel === "red" ? "#ef4444" : citizen.riskLevel === "orange" ? "#f97316" : "#1e293b";
  nodes.push({
    id: citizenId,
    type: "default",
    position: { x: cx, y: cy },
    data: { label: citizen.name, type: "person", info: citizen },
    style: {
      background: NODE_COLORS.person, color: "#fff",
      border: `3px solid ${riskBorder}`, borderRadius: 14, padding: "10px 18px",
      fontSize: 13, fontWeight: "bold", cursor: "pointer",
      boxShadow: citizen.riskLevel === "red" ? "0 0 20px #ef444444" : "none",
    },
  });

  // Vehicles (top arc)
  vehicles.slice(0, 4).forEach((v, i) => {
    const angle = (-60 + i * 40) * (Math.PI / 180);
    const r = 220;
    const x = cx + r * Math.cos(angle);
    const y = cy - r * Math.abs(Math.sin(angle)) - 80;
    const isLux = v.engineCapacity > 2000;
    nodes.push({
      id: v.id, type: "default",
      position: { x, y },
      data: { label: `${v.make} ${v.model}\n${v.year}`, type: "vehicle", info: v },
      style: {
        background: NODE_COLORS.vehicle, color: "#fff",
        border: isLux ? "2px solid #ef4444" : "2px solid #1e293b",
        borderRadius: 10, padding: "6px 12px", fontSize: 11,
        boxShadow: isLux ? "0 0 12px #ef444433" : "none",
      },
    });
    edges.push({
      id: `e-${v.id}-${citizenId}`, source: citizenId, target: v.id,
      label: "owns", type: "smoothstep", animated: isLux,
      style: { stroke: isLux ? "#ef4444" : "#475569" },
      markerEnd: { type: MarkerType.ArrowClosed, color: isLux ? "#ef4444" : "#475569" },
    });
  });

  // Properties (right arc)
  properties.slice(0, 4).forEach((p, i) => {
    const angle = (30 + i * 35) * (Math.PI / 180);
    const r = 230;
    nodes.push({
      id: p.id, type: "default",
      position: { x: cx + r, y: cy - 100 + i * 120 },
      data: { label: `${p.type} · ${p.city}`, type: "property", info: p },
      style: {
        background: NODE_COLORS.property, color: "#fff",
        border: p.estimatedValue > 10000000 ? "2px solid #ef4444" : "2px solid #1e293b",
        borderRadius: 10, padding: "6px 12px", fontSize: 11,
      },
    });
    edges.push({
      id: `e-${p.id}-${citizenId}`, source: citizenId, target: p.id,
      label: "owns", type: "smoothstep",
      style: { stroke: "#6b21a8" },
      markerEnd: { type: MarkerType.ArrowClosed, color: "#6b21a8" },
    });
  });

  // Utilities (bottom left)
  utilities.slice(0, 3).forEach((u, i) => {
    const isHigh = u.monthlyAverage > 100000;
    nodes.push({
      id: u.id, type: "default",
      position: { x: cx - 280, y: cy + 80 + i * 90 },
      data: { label: `${u.type.toUpperCase()}\nPKR ${(u.monthlyAverage / 1000).toFixed(0)}K/mo`, type: "utility", info: u },
      style: {
        background: NODE_COLORS.utility, color: "#1e293b",
        border: isHigh ? "2px solid #ef4444" : "2px solid #1e293b",
        borderRadius: 10, padding: "6px 12px", fontSize: 11,
        boxShadow: isHigh ? "0 0 12px #ef444433" : "none",
      },
    });
    edges.push({
      id: `e-${u.id}-${citizenId}`, source: citizenId, target: u.id,
      label: "consumes", type: "smoothstep", animated: isHigh,
      style: { stroke: isHigh ? "#ef4444" : "#92400e" },
      markerEnd: { type: MarkerType.ArrowClosed, color: isHigh ? "#ef4444" : "#92400e" },
    });
  });

  // Tax returns (bottom right)
  taxReturns.slice(0, 3).forEach((t, i) => {
    nodes.push({
      id: t.id, type: "default",
      position: { x: cx + 280, y: cy + 100 + i * 90 },
      data: { label: `Tax ${t.year}\nPKR ${(t.declaredIncome / 1000).toFixed(0)}K`, type: "tax_return", info: t },
      style: {
        background: NODE_COLORS.tax_return, color: "#fff",
        border: "2px solid #1e293b", borderRadius: 10, padding: "6px 12px", fontSize: 11,
      },
    });
    edges.push({
      id: `e-${t.id}-${citizenId}`, source: citizenId, target: t.id,
      label: "filed", type: "smoothstep",
      style: { stroke: "#166534" },
      markerEnd: { type: MarkerType.ArrowClosed, color: "#166534" },
    });
  });

  if (taxReturns.length === 0) {
    nodes.push({
      id: "no-tax", type: "default",
      position: { x: cx + 280, y: cy + 100 },
      data: { label: "NO TAX RETURNS\nFiled", type: "tax_return" },
      style: {
        background: "#ef4444", color: "#fff",
        border: "2px solid #fca5a5", borderRadius: 10, padding: "8px 14px", fontSize: 11, fontWeight: "bold",
        boxShadow: "0 0 16px #ef444455",
      },
    });
    edges.push({
      id: `e-notax-${citizenId}`, source: citizenId, target: "no-tax",
      label: "should have filed", type: "smoothstep", animated: true,
      style: { stroke: "#ef4444" },
      markerEnd: { type: MarkerType.ArrowClosed, color: "#ef4444" },
    });
  }

  // Family members (upper left)
  familyMembers.slice(0, 3).forEach((fm, i) => {
    nodes.push({
      id: fm.id, type: "default",
      position: { x: cx - 300, y: cy - 150 + i * 110 },
      data: { label: fm.name, type: "family", info: fm },
      style: {
        background: NODE_COLORS.family, color: "#fff",
        border: "2px dashed #f97316", borderRadius: 10, padding: "6px 12px", fontSize: 11,
      },
    });
    edges.push({
      id: `e-fam-${fm.id}-${citizenId}`, source: citizenId, target: fm.id,
      label: "family", type: "smoothstep",
      style: { stroke: "#f97316", strokeDasharray: "5,3" },
      markerEnd: { type: MarkerType.ArrowClosed, color: "#f97316" },
    });
  });

  // Companies (upper right)
  linkedCompanies.slice(0, 2).forEach((comp, i) => {
    nodes.push({
      id: comp.id, type: "default",
      position: { x: cx + 200, y: cy - 220 - i * 100 },
      data: { label: comp.name, type: "company", info: comp },
      style: {
        background: NODE_COLORS.company, color: "#fff",
        border: !comp.taxFiled ? "2px solid #ef4444" : "2px solid #1e293b",
        borderRadius: 10, padding: "6px 14px", fontSize: 11,
        boxShadow: !comp.taxFiled ? "0 0 12px #ef444433" : "none",
      },
    });
    edges.push({
      id: `e-comp-${comp.id}-${citizenId}`, source: citizenId, target: comp.id,
      label: "director", type: "smoothstep", animated: !comp.taxFiled,
      style: { stroke: !comp.taxFiled ? "#ef4444" : "#9d174d" },
      markerEnd: { type: MarkerType.ArrowClosed, color: "#9d174d" },
    });
  });

  // Co-directors (below companies)
  coDirectors.forEach((cd, i) => {
    const compShared = linkedCompanies.find(c => c.directorIds.includes(cd.id));
    if (!compShared) return;
    nodes.push({
      id: `co-${cd.id}`, type: "default",
      position: { x: cx + 420, y: cy - 200 + i * 90 },
      data: { label: cd.name, type: "person", info: cd },
      style: {
        background: "#4b5563", color: "#fff",
        border: "2px dashed #9ca3af", borderRadius: 10, padding: "6px 12px", fontSize: 11,
      },
    });
    edges.push({
      id: `e-co-${cd.id}`, source: compShared.id, target: `co-${cd.id}`,
      label: "co-director", type: "smoothstep",
      style: { stroke: "#6b7280", strokeDasharray: "4,3" },
      markerEnd: { type: MarkerType.ArrowClosed, color: "#6b7280" },
    });
  });

  return { nodes, edges };
}

export function KnowledgeGraph() {
  const [selectedCitizenId, setSelectedCitizenId] = useState("CTZ-00001");
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [graphDepth, setGraphDepth] = useState<1 | 2>(1);

  const { nodes: initialNodes, edges: initialEdges } = useMemo(
    () => buildGraphForCitizen(selectedCitizenId),
    [selectedCitizenId]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  useEffect(() => {
    const { nodes: n, edges: e } = buildGraphForCitizen(selectedCitizenId);
    setNodes(n);
    setEdges(e);
    setSelectedNode(null);
  }, [selectedCitizenId]);

  const onConnect = useCallback((params: Connection) => setEdges(eds => addEdge(params, eds)), [setEdges]);
  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => setSelectedNode(node.data), []);

  const selectedCitizen = mockData.citizens.find(c => c.id === selectedCitizenId);
  const topSuspects = riskLeaderboard.slice(0, 20);

  const graphStats = {
    nodes: nodes.length,
    edges: edges.length,
    suspicious: edges.filter(e => e.animated).length,
    companies: nodes.filter(n => n.data?.type === "company").length,
    family: nodes.filter(n => n.data?.type === "family").length,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-1">Knowledge Graph Explorer</h1>
          <p className="text-sm" style={{ color: C.muted }}>Multi-hop relationship graph — entity, asset, utility, company, and family links</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={selectedCitizenId} onValueChange={setSelectedCitizenId}>
            <SelectTrigger className="w-64 border text-sm" style={{ background: C.surface2, borderColor: C.border, color: "#c8d8ef" }}>
              <SelectValue placeholder="Select citizen…" />
            </SelectTrigger>
            <SelectContent className="border" style={{ background: C.surface2, borderColor: C.border }} >
              <SelectItem value="CTZ-00001" className="text-red-400">⚠ Shahid Malik (CTZ-00001) — Demo</SelectItem>
              <SelectItem value="CTZ-00002">Muhammad Ali Khan (CTZ-00002)</SelectItem>
              <SelectItem value="CTZ-00003">Fatima Siddiqui (CTZ-00003)</SelectItem>
              {topSuspects.slice(3, 10).map(c => (
                <SelectItem key={c.id} value={c.id}>{c.name} ({c.id})</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { label: "Graph Nodes",     value: graphStats.nodes,     color: C.blue },
          { label: "Graph Edges",     value: graphStats.edges,     color: C.teal },
          { label: "Suspicious Links",value: graphStats.suspicious, color: C.critical },
          { label: "Company Links",   value: graphStats.companies, color: C.purple },
          { label: "Family Links",    value: graphStats.family,    color: C.orange },
        ].map(s => (
          <div key={s.label} className="p-4 rounded-lg border" style={{ background: C.surface, borderColor: C.border }}>
            <div className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</div>
            <div className="text-[11px] mt-0.5" style={{ color: C.muted }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Graph */}
        <Card className="lg:col-span-3" style={{ background: C.surface, border: `1px solid ${C.border}` }}>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Network className="w-5 h-5 text-blue-400" />
                <span className="text-base">
                  {selectedCitizen?.name ?? selectedCitizenId}
                  {selectedCitizen?.riskLevel === "red" && (
                    <Badge className="ml-2 bg-red-500/10 text-red-400 border-red-500/40 text-xs">HIGH RISK</Badge>
                  )}
                </span>
              </div>
              {selectedCitizen && (
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-slate-500">{selectedCitizen.occupation ?? "Unknown"}</span>
                  <span className="text-slate-600">•</span>
                  <span className="text-slate-500">{selectedCitizen.city}</span>
                  {!selectedCitizen.isFiler && (
                    <Badge variant="outline" className="text-red-400 border-red-500/40 text-xs">Non-Filer</Badge>
                  )}
                </div>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div style={{ height: 580, background: "#0a0f1e" }}>
              <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onNodeClick={onNodeClick}
                fitView
                attributionPosition="bottom-left"
              >
                <Background color={C.border} gap={20} size={1} />
                <Controls />
                <MiniMap
                  nodeColor={(node) => NODE_COLORS[node.data?.type as keyof typeof NODE_COLORS] ?? "#64748b"}
                  style={{ background: C.surface2, border: `1px solid ${C.border}` }}
                  maskColor="#060d1a99"
                />
                <Panel position="top-left" style={{ background: "#070e1eee", border: `1px solid ${C.border}` }} className="rounded-lg p-3 text-xs space-y-1.5 backdrop-blur-sm">
                  <div className="font-medium mb-2" style={{ color: C.muted }}>Legend</div>
                  {Object.entries(NODE_COLORS).map(([type, color]) => {
                    const Icon = NODE_ICONS[type] ?? User;
                    return (
                      <div key={type} className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded flex items-center justify-center flex-shrink-0" style={{ background: color }}>
                          <Icon className="w-3 h-3 text-white" />
                        </div>
                        <span className="capitalize" style={{ color: C.muted }}>{type.replace("_", " ")}</span>
                      </div>
                    );
                  })}
                  <div className="mt-2 pt-2" style={{ borderTop: `1px solid ${C.border}` }}>
                    <div className="flex items-center gap-2">
                      <div className="h-0.5 w-6 rounded animate-pulse" style={{ background: C.critical }} />
                      <span style={{ color: C.critical }}>Anomalous</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="h-0.5 w-6 rounded" style={{ background: C.orange }} />
                      <span style={{ color: C.orange }}>Family</span>
                    </div>
                  </div>
                </Panel>
              </ReactFlow>
            </div>
          </CardContent>
        </Card>

        {/* Side panel */}
        <div className="space-y-4">
          {/* Selected node info */}
          {selectedNode ? (
            <div className="p-4 rounded-lg border" style={{ background: C.surface, borderColor: C.border }}>
              <div className="flex items-center gap-2 mb-3">
                <Info className="w-3.5 h-3.5" style={{ color: C.teal }} />
                <span className="text-xs font-medium" style={{ color: "#c8d8ef" }}>Node Detail</span>
              </div>
              <div className="space-y-2">
                <div>
                  <div className="text-[10px] mb-0.5" style={{ color: C.dim }}>Type</div>
                  <span className="text-xs px-2 py-0.5 rounded border capitalize" style={{ color: C.blue, borderColor: `${C.blue}40` }}>{selectedNode.type?.replace("_", " ")}</span>
                </div>
                <div>
                  <div className="text-[10px] mb-0.5" style={{ color: C.dim }}>Label</div>
                  <div className="text-sm font-medium" style={{ color: "#c8d8ef" }}>{selectedNode.label}</div>
                </div>
                {selectedNode.info && Object.entries(selectedNode.info as Record<string, any>)
                  .filter(([k]) => ["estimatedValue","engineCapacity","monthlyAverage","year","declaredIncome","annualRevenue"].includes(k))
                  .map(([k, v]) => (
                    <div key={k}>
                      <div className="text-[10px] mb-0.5" style={{ color: C.dim }}>{k.replace(/([A-Z])/g," $1").trim()}</div>
                      <div className="text-xs font-mono" style={{ color: C.muted }}>
                        {["estimatedValue","monthlyAverage","declaredIncome","annualRevenue"].includes(k) ? `PKR ${(v as number).toLocaleString()}` : String(v)}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-lg border text-center" style={{ background: C.surface, borderColor: C.border }}>
              <Network className="w-7 h-7 mx-auto mb-1.5" style={{ color: C.dim }} />
              <p className="text-xs" style={{ color: C.muted }}>Click any node to inspect</p>
            </div>
          )}

          {/* GNN Score */}
          <div className="p-4 rounded-lg border" style={{ background: C.surface, borderColor: C.border, borderLeft: `2px solid ${C.critical}` }}>
            <div className="flex items-center gap-1.5 mb-2">
              <AlertTriangle className="w-3.5 h-3.5" style={{ color: C.critical }} />
              <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: C.muted }}>GNN Anomaly Score</span>
            </div>
            <div className="text-3xl font-bold mb-1" style={{ color: C.critical }}>
              {selectedCitizen?.riskScore ?? 0}
              <span className="text-xs font-normal ml-1" style={{ color: C.dim }}>/ 100</span>
            </div>
            <div className="h-1.5 rounded-full overflow-hidden mb-2" style={{ background: C.surface2 }}>
              <div className="h-full rounded-full transition-all duration-700"
                style={{ width: `${selectedCitizen?.riskScore ?? 0}%`, background: RISK[selectedCitizen?.riskLevel ?? "green"].color }} />
            </div>
            <p className="text-[10px]" style={{ color: C.dim }}>
              {nodes.length} nodes · {edges.length} edges · {graphStats.companies + 1} clusters
            </p>
          </div>

          {/* Actions */}
          <div className="p-4 rounded-lg border space-y-2" style={{ background: C.surface, borderColor: C.border }}>
            <div className="text-xs font-medium mb-2" style={{ color: C.muted }}>Graph Actions</div>
            <Button variant="outline" size="sm" className="w-full justify-start text-xs border h-7" style={{ borderColor: C.border }}
              onClick={() => setSelectedCitizenId("CTZ-00001")}>
              <AlertTriangle className="w-3 h-3 mr-2" style={{ color: C.critical }} />Load Demo Evader
            </Button>
            <Button variant="outline" size="sm" className="w-full justify-start text-xs border h-7" style={{ borderColor: C.border }}
              onClick={() => { const top = riskLeaderboard[0]; if (top) setSelectedCitizenId(top.id); }}>
              <Network className="w-3 h-3 mr-2" style={{ color: C.blue }} />Highest Risk Citizen
            </Button>
            {selectedCitizen?.familyIds && selectedCitizen.familyIds.length > 0 && (
              <Button variant="outline" size="sm" className="w-full justify-start text-xs border h-7" style={{ borderColor: C.border }}
                onClick={() => setSelectedCitizenId(selectedCitizen.familyIds![0])}>
                <Users className="w-3 h-3 mr-2" style={{ color: C.orange }} />Expand → Family
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
