import { useState } from "react";
import { X, Shield, Lock, Smartphone, Bell, History, Server, LogOut, Check } from "lucide-react";
import { toast } from "sonner";
import { C } from "../lib/palette";

type Tab = "PERSONAL" | "SECURITY" | "NOTIFICATIONS" | "SESSIONS";

interface ProfileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ProfileDrawer({ isOpen, onClose }: ProfileDrawerProps) {
  const [activeTab, setActiveTab] = useState<Tab>("PERSONAL");

  // Mock Form States
  const [personalInfo, setPersonalInfo] = useState({
    name: "Ahmed Khan",
    officerId: "ahmed.khan",
    division: "FBR HQ",
    email: "ahmed.khan@fbr.gov.pk",
    phone: "+92 300 1234567"
  });

  const [security, setSecurity] = useState({
    currentPass: "",
    newPass: "",
    confirmPass: "",
    mfaEnabled: true
  });

  const [notifications, setNotifications] = useState({
    critical: true,
    caseUpdates: true,
    systemReports: false,
    weekly: false
  });

  const [sessions, setSessions] = useState([
    { id: "1", device: "Chrome / macOS", ip: "192.168.1.100", loc: "Islamabad, PK", active: "Just now", status: "Active" },
    { id: "2", device: "Safari / iOS", ip: "10.0.0.55", loc: "Lahore, PK", active: "2 hours ago", status: "Inactive" }
  ]);

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-50 transition-opacity" onClick={onClose} />
      
      <div 
        className="fixed top-0 right-0 w-[320px] h-screen z-50 flex flex-col shadow-2xl transition-transform transform translate-x-0 overflow-y-auto"
        style={{ background: "#161B22", borderLeft: "1px solid rgba(255,255,255,0.08)" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[rgba(255,255,255,0.08)] sticky top-0 bg-[#161B22] z-10">
          <h2 className="text-white font-medium text-sm tracking-wide">Profile Settings</h2>
          <button onClick={onClose} className="text-[#8899aa] hover:text-white transition-colors p-1">
            <X size={18} />
          </button>
        </div>

        {/* Profile Card */}
        <div className="p-6 flex flex-col items-center border-b border-[rgba(255,255,255,0.08)]">
          <div className="w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold mb-3 shadow-lg" style={{ background: "#744210", color: "#D69E2E" }}>
            AK
          </div>
          <h3 className="text-white font-medium text-lg">Ahmed Khan</h3>
          <p className="text-[#8899aa] text-xs mb-2">Senior Intelligence Officer</p>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-medium" style={{ borderColor: `${C.blue}40`, color: C.blue, background: `${C.blue}10` }}>
            <Shield size={10} /> FBR Intelligence Division
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[rgba(255,255,255,0.08)] overflow-x-auto sticky top-[57px] bg-[#161B22] z-10">
          {[
            { id: "PERSONAL", label: "Personal Info" },
            { id: "SECURITY", label: "Security" },
            { id: "NOTIFICATIONS", label: "Notifications" },
            { id: "SESSIONS", label: "Sessions" }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as Tab)}
              className="flex-1 min-w-[80px] py-3 text-[11px] font-medium tracking-wide transition-colors relative whitespace-nowrap px-2"
              style={{ color: activeTab === t.id ? "white" : "#8899aa" }}
            >
              {t.label}
              {activeTab === t.id && (
                <div className="absolute bottom-0 left-0 w-full h-[2px]" style={{ background: "#E53E3E" }} />
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-5 flex-1">
          {activeTab === "PERSONAL" && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] text-[#8899aa]">Full Name</label>
                <input 
                  type="text" 
                  value={personalInfo.name}
                  onChange={e => setPersonalInfo({...personalInfo, name: e.target.value})}
                  className="w-full h-9 rounded bg-[#0D1117] border border-[rgba(255,255,255,0.08)] px-3 text-sm text-white focus:border-[#E53E3E] outline-none"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] text-[#8899aa]">Officer ID <span className="text-red-500/50">(Read-only)</span></label>
                <input 
                  type="text" 
                  readOnly
                  value={personalInfo.officerId}
                  className="w-full h-9 rounded bg-[#0D1117]/50 border border-[rgba(255,255,255,0.04)] px-3 text-sm text-[#8899aa] outline-none cursor-not-allowed"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] text-[#8899aa]">Division</label>
                <select 
                  value={personalInfo.division}
                  onChange={e => setPersonalInfo({...personalInfo, division: e.target.value})}
                  className="w-full h-9 rounded bg-[#0D1117] border border-[rgba(255,255,255,0.08)] px-3 text-sm text-white focus:border-[#E53E3E] outline-none appearance-none"
                >
                  <option>FBR HQ</option>
                  <option>Karachi</option>
                  <option>Lahore</option>
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] text-[#8899aa]">Email</label>
                <input 
                  type="email" 
                  value={personalInfo.email}
                  onChange={e => setPersonalInfo({...personalInfo, email: e.target.value})}
                  className="w-full h-9 rounded bg-[#0D1117] border border-[rgba(255,255,255,0.08)] px-3 text-sm text-white focus:border-[#E53E3E] outline-none"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] text-[#8899aa]">Phone</label>
                <input 
                  type="text" 
                  value={personalInfo.phone}
                  onChange={e => setPersonalInfo({...personalInfo, phone: e.target.value})}
                  className="w-full h-9 rounded bg-[#0D1117] border border-[rgba(255,255,255,0.08)] px-3 text-sm text-white focus:border-[#E53E3E] outline-none"
                />
              </div>
              <button 
                onClick={() => toast.success("Profile updated successfully")}
                className="mt-2 w-full h-9 rounded bg-[#E53E3E] text-white text-xs font-medium hover:bg-[#C53030] transition-colors"
              >
                Save Changes
              </button>
            </div>
          )}

          {activeTab === "SECURITY" && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-4">
                <h4 className="text-xs font-semibold text-[#8899aa] uppercase tracking-wider flex items-center gap-1.5">
                  <Lock size={12} /> Change Password
                </h4>
                <input type="password" placeholder="Current Password" value={security.currentPass} onChange={e => setSecurity({...security, currentPass: e.target.value})} className="w-full h-9 rounded bg-[#0D1117] border border-[rgba(255,255,255,0.08)] px-3 text-sm text-white outline-none" />
                <input type="password" placeholder="New Password" value={security.newPass} onChange={e => setSecurity({...security, newPass: e.target.value})} className="w-full h-9 rounded bg-[#0D1117] border border-[rgba(255,255,255,0.08)] px-3 text-sm text-white outline-none" />
                <input type="password" placeholder="Confirm Password" value={security.confirmPass} onChange={e => setSecurity({...security, confirmPass: e.target.value})} className="w-full h-9 rounded bg-[#0D1117] border border-[rgba(255,255,255,0.08)] px-3 text-sm text-white outline-none" />
                <button onClick={() => toast.success("Password updated")} className="w-full h-9 rounded bg-[#0D1117] border border-[rgba(255,255,255,0.08)] text-white text-xs font-medium hover:bg-[#1a202c] transition-colors">
                  Update Password
                </button>
              </div>

              <div className="h-px bg-[rgba(255,255,255,0.08)] w-full" />

              <div className="flex flex-col gap-3">
                <h4 className="text-xs font-semibold text-[#8899aa] uppercase tracking-wider flex items-center gap-1.5">
                  <Smartphone size={12} /> Multi-Factor Auth
                </h4>
                <div className="flex items-center justify-between p-3 rounded bg-[#0D1117] border border-[rgba(255,255,255,0.08)]">
                  <div>
                    <div className="text-xs text-white mb-0.5">Two-Step Verification</div>
                    <div className="text-[10px] text-[#8899aa]">Require OTP on new devices</div>
                  </div>
                  <button 
                    onClick={() => {
                      setSecurity({...security, mfaEnabled: !security.mfaEnabled});
                      toast(security.mfaEnabled ? "MFA Disabled" : "MFA Enabled");
                    }}
                    className={`w-10 h-5 rounded-full relative transition-colors ${security.mfaEnabled ? "bg-green-500" : "bg-gray-600"}`}
                  >
                    <div className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${security.mfaEnabled ? "translate-x-5" : "translate-x-0"}`} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "NOTIFICATIONS" && (
            <div className="flex flex-col gap-4">
              <h4 className="text-xs font-semibold text-[#8899aa] uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <Bell size={12} /> Alert Preferences
              </h4>
              {[
                { key: "critical", label: "Critical Alerts", desc: "High risk targets, severe deviations" },
                { key: "caseUpdates", label: "Case Updates", desc: "Status changes, new evidence" },
                { key: "systemReports", label: "System Reports", desc: "Daily ingestion summaries" },
                { key: "weekly", label: "Weekly Summary", desc: "Overall performance metrics" },
              ].map(item => (
                <div key={item.key} className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-white">{item.label}</div>
                    <div className="text-[10px] text-[#556677]">{item.desc}</div>
                  </div>
                  <button 
                    onClick={() => setNotifications({...notifications, [item.key]: !notifications[item.key as keyof typeof notifications]})}
                    className={`w-8 h-4 rounded-full relative transition-colors ${notifications[item.key as keyof typeof notifications] ? "bg-[#E53E3E]" : "bg-gray-700"}`}
                  >
                    <div className={`absolute top-[2px] left-[2px] w-3 h-3 rounded-full bg-white transition-transform ${notifications[item.key as keyof typeof notifications] ? "translate-x-4" : "translate-x-0"}`} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === "SESSIONS" && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-semibold text-[#8899aa] uppercase tracking-wider flex items-center gap-1.5">
                  <History size={12} /> Active Sessions
                </h4>
                <button 
                  onClick={() => { setSessions([]); toast("All other sessions revoked"); }}
                  className="text-[10px] text-[#E53E3E] hover:underline"
                >
                  Revoke All
                </button>
              </div>

              <div className="flex flex-col gap-3">
                {sessions.map(s => (
                  <div key={s.id} className="p-3 rounded bg-[#0D1117] border border-[rgba(255,255,255,0.08)] flex flex-col gap-2">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                        <Server size={14} className={s.status === "Active" ? "text-green-500" : "text-[#556677]"} />
                        <div>
                          <div className="text-xs text-white">{s.device}</div>
                          <div className="text-[10px] text-[#556677]">{s.ip} · {s.loc}</div>
                        </div>
                      </div>
                      {s.status === "Active" && <span className="text-[9px] bg-green-500/10 text-green-500 px-1.5 py-0.5 rounded border border-green-500/20">Current</span>}
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-[rgba(255,255,255,0.04)]">
                      <div className="text-[10px] text-[#8899aa]">Last: {s.active}</div>
                      {s.status !== "Active" && (
                        <button 
                          onClick={() => {
                            setSessions(sessions.filter(x => x.id !== s.id));
                            toast("Session revoked");
                          }}
                          className="text-[10px] text-[#E53E3E] flex items-center gap-1 hover:text-white transition-colors"
                        >
                          <LogOut size={10} /> Revoke
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {sessions.length === 0 && (
                  <div className="text-xs text-[#556677] text-center py-4">No active sessions</div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
