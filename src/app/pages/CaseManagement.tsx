import { useState } from "react";
import { motion } from "motion/react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Briefcase, Plus, Eye, CheckCircle, Clock, AlertCircle, TrendingUp } from "lucide-react";
import { mockData, Case } from "../data/mockData";
import { C } from "../lib/palette";

export function CaseManagement() {
  const [cases, setCases] = useState<Case[]>([
    {
      id: "CASE-00001",
      title: "High-Value Asset Investigation",
      citizenId: "CTZ-00001",
      citizenName: "Shahid Malik",
      status: "investigating",
      priority: "critical",
      assignedTo: "Officer Ahmed Khan",
      createdDate: "2024-06-01",
      estimatedRecovery: 25000000,
      notes: [
        "Initial assessment completed - multiple luxury vehicles detected",
        "Commercial property worth PKR 50M identified",
        "Non-filer status confirmed - no tax returns on record",
        "Field investigation scheduled for next week"
      ]
    },
    {
      id: "CASE-00002",
      title: "Multiple Property Holdings - Non-Filer",
      citizenId: "CTZ-00145",
      citizenName: "Ali Hassan",
      status: "open",
      priority: "high",
      assignedTo: "Officer Fatima Ahmed",
      createdDate: "2024-06-05",
      estimatedRecovery: 12000000,
      notes: [
        "3 properties registered under name",
        "No tax returns filed for last 5 years",
        "Awaiting property valuation report"
      ]
    },
    {
      id: "CASE-00003",
      title: "Electricity Consumption Anomaly",
      citizenId: "CTZ-00287",
      citizenName: "Muhammad Akram",
      status: "escalated",
      priority: "medium",
      assignedTo: "Officer Imran Siddiqui",
      createdDate: "2024-05-28",
      estimatedRecovery: 3500000,
      notes: [
        "Monthly electricity bill exceeds PKR 200K",
        "Residential address but commercial-level consumption",
        "Possible undeclared business activity",
        "Escalated to legal team for notice issuance"
      ]
    },
    {
      id: "CASE-00004",
      title: "Asset-Income Mismatch - Filer",
      citizenId: "CTZ-00421",
      citizenName: "Sara Khan",
      status: "closed",
      priority: "low",
      assignedTo: "Officer Zainab Ali",
      createdDate: "2024-05-15",
      estimatedRecovery: 8000000,
      notes: [
        "Investigation completed",
        "Additional tax assessment of PKR 2.1M issued",
        "Payment received in full",
        "Case closed successfully"
      ]
    }
  ]);

  const [newCaseOpen, setNewCaseOpen] = useState(false);
  const [selectedCase, setSelectedCase] = useState<Case | null>(null);

  const statusCounts = {
    open: cases.filter(c => c.status === "open").length,
    investigating: cases.filter(c => c.status === "investigating").length,
    escalated: cases.filter(c => c.status === "escalated").length,
    closed: cases.filter(c => c.status === "closed").length,
  };

  const totalRecovery = cases.reduce((sum, c) => sum + c.estimatedRecovery, 0);

  const getStatusIcon = (status: Case["status"]) => {
    switch (status) {
      case "open": return <Clock className="w-4 h-4" />;
      case "investigating": return <Eye className="w-4 h-4" />;
      case "escalated": return <AlertCircle className="w-4 h-4" />;
      case "closed": return <CheckCircle className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: Case["status"]) => {
    switch (status) {
      case "open": return "text-blue-400 border-blue-400";
      case "investigating": return "text-yellow-400 border-yellow-400";
      case "escalated": return "text-orange-400 border-orange-400";
      case "closed": return "text-green-400 border-green-400";
    }
  };

  const getPriorityColor = (priority: Case["priority"]) => {
    switch (priority) {
      case "critical": return "text-red-400 border-red-400";
      case "high": return "text-orange-400 border-orange-400";
      case "medium": return "text-yellow-400 border-yellow-400";
      case "low": return "text-blue-400 border-blue-400";
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Investigation Case Management</h1>
          <p className="text-[#5e7799]">Track and manage tax evasion investigation cases</p>
        </div>
        <Dialog open={newCaseOpen} onOpenChange={setNewCaseOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Create New Case
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-slate-900 border-slate-800 text-slate-100">
            <DialogHeader>
              <DialogTitle>Create New Investigation Case</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-[#5e7799] mb-2 block">Case Title</label>
                <Input className="bg-slate-800 border-[#162238]" placeholder="Enter case title" />
              </div>
              <div>
                <label className="text-sm text-[#5e7799] mb-2 block">Citizen ID</label>
                <Input className="bg-slate-800 border-[#162238]" placeholder="CTZ-XXXXX" />
              </div>
              <div>
                <label className="text-sm text-[#5e7799] mb-2 block">Priority</label>
                <Select>
                  <SelectTrigger className="bg-slate-800 border-[#162238]">
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-[#162238]">
                    <SelectItem value="critical">Critical</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm text-[#5e7799] mb-2 block">Assign To</label>
                <Input className="bg-slate-800 border-[#162238]" placeholder="Officer name" />
              </div>
              <div>
                <label className="text-sm text-[#5e7799] mb-2 block">Initial Notes</label>
                <Textarea className="bg-slate-800 border-[#162238]" placeholder="Case details..." />
              </div>
              <Button className="w-full bg-blue-600 hover:bg-blue-700">Create Case</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card style={{ background: C.surface, border: `1px solid ${C.border}` }}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-[#5e7799]">Total Cases</div>
                <div className="text-2xl font-bold text-slate-100">{cases.length}</div>
              </div>
              <Briefcase className="w-8 h-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card style={{ background: C.surface, border: `1px solid ${C.border}` }}>
          <CardContent className="p-4">
            <div className="text-sm text-[#5e7799]">Open</div>
            <div className="text-2xl font-bold text-blue-400">{statusCounts.open}</div>
          </CardContent>
        </Card>

        <Card style={{ background: C.surface, border: `1px solid ${C.border}` }}>
          <CardContent className="p-4">
            <div className="text-sm text-[#5e7799]">Investigating</div>
            <div className="text-2xl font-bold text-yellow-400">{statusCounts.investigating}</div>
          </CardContent>
        </Card>

        <Card style={{ background: C.surface, border: `1px solid ${C.border}` }}>
          <CardContent className="p-4">
            <div className="text-sm text-[#5e7799]">Escalated</div>
            <div className="text-2xl font-bold text-orange-400">{statusCounts.escalated}</div>
          </CardContent>
        </Card>

        <Card style={{ background: C.surface, border: `1px solid ${C.border}` }}>
          <CardContent className="p-4">
            <div className="text-sm text-[#5e7799]">Est. Recovery</div>
            <div className="text-2xl font-bold text-green-400">PKR {(totalRecovery / 1000000).toFixed(0)}M</div>
          </CardContent>
        </Card>
      </div>

      {/* Cases List */}
      <div className="space-y-4">
        {cases.map((caseItem, index) => (
          <motion.div
            key={caseItem.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="bg-slate-900 border-slate-800 hover:border-slate-700 transition-colors">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-xl font-bold text-slate-100">{caseItem.title}</h3>
                      <Badge variant="outline" className={getStatusColor(caseItem.status)}>
                        {getStatusIcon(caseItem.status)}
                        <span className="ml-1">{caseItem.status.toUpperCase()}</span>
                      </Badge>
                      <Badge variant="outline" className={getPriorityColor(caseItem.priority)}>
                        {caseItem.priority.toUpperCase()}
                      </Badge>
                    </div>
                    <div className="flex items-center space-x-6 text-sm text-[#5e7799]">
                      <span>Case ID: {caseItem.id}</span>
                      <span>Citizen: {caseItem.citizenName} ({caseItem.citizenId})</span>
                      <span>Created: {caseItem.createdDate}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-[#5e7799]">Est. Recovery</div>
                    <div className="text-2xl font-bold text-green-400">PKR {(caseItem.estimatedRecovery / 1000000).toFixed(1)}M</div>
                  </div>
                </div>

                <div className="mb-4">
                  <div className="text-sm font-medium text-[#5e7799] mb-2">Assigned To</div>
                  <div className="text-[#c8d8ef]">{caseItem.assignedTo}</div>
                </div>

                <div>
                  <div className="text-sm font-medium text-[#5e7799] mb-2">Investigation Notes ({caseItem.notes.length})</div>
                  <div className="space-y-2">
                    {caseItem.notes.slice(0, 2).map((note, idx) => (
                      <div key={idx} className="flex items-start space-x-2 text-sm text-slate-300">
                        <span className="text-blue-400 mt-0.5">•</span>
                        <span>{note}</span>
                      </div>
                    ))}
                    {caseItem.notes.length > 2 && (
                      <Button
                        variant="link"
                        size="sm"
                        className="text-blue-400 p-0 h-auto"
                        onClick={() => setSelectedCase(caseItem)}
                      >
                        View all {caseItem.notes.length} notes
                      </Button>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end space-x-2 mt-4 pt-4 border-t border-slate-800">
                  <Button variant="outline" size="sm">
                    View Citizen Profile
                  </Button>
                  <Button variant="outline" size="sm">
                    Add Note
                  </Button>
                  <Button variant="outline" size="sm">
                    Update Status
                  </Button>
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                    Generate Report
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Case Details Dialog */}
      {selectedCase && (
        <Dialog open={!!selectedCase} onOpenChange={() => setSelectedCase(null)}>
          <DialogContent className="bg-slate-900 border-slate-800 text-slate-100 max-w-2xl">
            <DialogHeader>
              <DialogTitle>{selectedCase.title}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-[#5e7799]">Case ID</div>
                  <div className="font-medium">{selectedCase.id}</div>
                </div>
                <div>
                  <div className="text-sm text-[#5e7799]">Status</div>
                  <Badge variant="outline" className={getStatusColor(selectedCase.status)}>
                    {selectedCase.status.toUpperCase()}
                  </Badge>
                </div>
                <div>
                  <div className="text-sm text-[#5e7799]">Citizen</div>
                  <div className="font-medium">{selectedCase.citizenName}</div>
                </div>
                <div>
                  <div className="text-sm text-[#5e7799]">Priority</div>
                  <Badge variant="outline" className={getPriorityColor(selectedCase.priority)}>
                    {selectedCase.priority.toUpperCase()}
                  </Badge>
                </div>
              </div>
              
              <div>
                <div className="text-sm font-medium text-[#5e7799] mb-2">All Investigation Notes</div>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {selectedCase.notes.map((note, idx) => (
                    <div key={idx} className="p-3 rounded-lg bg-slate-800/50 border border-[#162238]">
                      <div className="flex items-start space-x-2 text-sm text-slate-300">
                        <span className="text-blue-400 mt-0.5">•</span>
                        <span>{note}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
