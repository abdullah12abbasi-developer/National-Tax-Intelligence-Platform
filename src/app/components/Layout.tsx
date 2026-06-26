import { useState, useEffect } from "react";
import { useNavigate, Outlet, Link, useLocation } from "react-router";
import { motion } from "motion/react";
import {
  LayoutDashboard, Network, Shield, FileText, MessageSquare,
  Map, BarChart3, Briefcase, ChevronDown, LogOut, GitMerge,
  AlertTriangle, Banknote,
} from "lucide-react";
import { cn } from "./ui/utils";
import { precomputed } from "../data/mockData";
import { ProfileDrawer } from "./ProfileDrawer";
import { C } from "../lib/palette";

const NAV = [
  { name: "Command Center",     href: "/",                  icon: LayoutDashboard },
  { name: "Entity Resolution",  href: "/entity-resolution", icon: GitMerge },
  { name: "Knowledge Graph",    href: "/knowledge-graph",   icon: Network },
  { name: "Deviation Engine",   href: "/deviation-engine",  icon: Shield },
  { name: "Audit Trail",        href: "/audit-trail",       icon: FileText },
  { name: "AI Copilot",         href: "/copilot",           icon: MessageSquare },
  { name: "Geo-Spatial Map",    href: "/geo-map",           icon: Map },
  { name: "Executive Insights", href: "/insights",          icon: BarChart3 },
  { name: "Revenue Pipeline",   href: "/revenue-pipeline",  icon: Banknote, highlight: true },
  { name: "Case Management",    href: "/cases",             icon: Briefcase },
];

export function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("fbr_token");
    if (!token) {
      navigate("/login", { replace: true });
    }
  }, [navigate]);

  if (!localStorage.getItem("fbr_token")) {
    return null;
  }

  const handleLogout = () => {
    localStorage.removeItem("fbr_token");
    navigate("/login", { replace: true });
  };

  const highRisk  = precomputed.highRiskCitizens.length;
  const nonFilers = precomputed.nonFilers.length;

  return (
    <div className="min-h-screen" style={{ background: C.surface, fontFamily: "'Inter', system-ui, sans-serif" }}>

      {/* Top header */}
      <header className="sticky top-0 z-50 flex items-center justify-between px-5 py-3 border-b"
        style={{ background: "#070e1e", borderColor: C.border }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: C.blue }}>
            <Shield className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-sm font-semibold tracking-wide" style={{ color: "#dce6f5" }}>FBR GRAPHAI</div>
            <div className="text-[10px]" style={{ color: C.muted }}>National Tax Intelligence · v2.0</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Live status pills */}
          <div className="hidden md:flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-2 py-1 rounded border text-[10px]"
              style={{ borderColor: `${C.critical}30`, color: C.critical }}>
              <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: C.critical }} />
              {highRisk} Critical
            </div>
            <div className="flex items-center gap-1.5 px-2 py-1 rounded border text-[10px]"
              style={{ borderColor: `${C.high}30`, color: C.high }}>
              {nonFilers.toLocaleString()} Non-Filers
            </div>
          </div>

          <div className="flex items-center gap-1.5 px-2 py-1 rounded border text-[10px]"
            style={{ borderColor: `${C.critical}40`, color: C.critical }}>
            <AlertTriangle className="w-3 h-3" />
            CLASSIFIED
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-xs font-medium" style={{ color: "#c8d8ef" }}>Ahmed Khan</div>
              <div className="text-[10px]" style={{ color: C.muted }}>FBR Intelligence Division</div>
            </div>
            <button
              onClick={() => setIsProfileOpen(true)}
              className="flex items-center gap-2 hover:opacity-80 transition-opacity ml-2"
            >
              <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs" style={{ background: "#744210", color: "#D69E2E" }}>
                AK
              </div>
              <ChevronDown size={14} style={{ color: C.muted }} />
            </button>
            <button
              onClick={handleLogout}
              className="ml-2 flex items-center justify-center w-8 h-8 rounded hover:bg-white/5 transition-colors text-red-400 hover:text-red-300"
              title="Logout"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        <ProfileDrawer isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />

        {/* Sidebar */}
        <aside className="w-52 flex-shrink-0 sticky top-[57px] min-h-[calc(100vh-57px)] border-r flex flex-col"
          style={{ background: "#070e1e", borderColor: C.border }}>
          <nav className="p-2.5 flex-1 space-y-0.5">
            {NAV.map(item => {
              const isActive = location.pathname === item.href ||
                (item.href !== "/" && location.pathname.startsWith(item.href));
              const Icon = item.icon;

              return (
                <Link key={item.name} to={item.href}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-md text-[11px] font-medium transition-all relative group"
                  style={{
                    color: isActive ? "#dce6f5" : item.highlight ? C.teal : C.muted,
                    background: isActive ? C.surface2 : "transparent",
                    borderLeft: isActive ? `2px solid ${C.blue}` : "2px solid transparent",
                  }}
                >
                  <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="truncate">{item.name}</span>
                  {item.highlight && !isActive && (
                    <span className="ml-auto text-[8px] px-1 rounded uppercase font-bold tracking-wide"
                      style={{ background: `${C.teal}20`, color: C.teal }}>new</span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* System status */}
          <div className="p-3 m-2.5 rounded-lg border" style={{ background: C.surface, borderColor: C.border }}>
            <div className="flex items-center gap-1.5 mb-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[9px] font-semibold tracking-widest uppercase" style={{ color: C.teal }}>System Live</span>
            </div>
            <div className="space-y-1.5">
              {[
                { label: "Citizens",    value: "5,000",                         color: C.blue },
                { label: "High Risk",   value: String(highRisk),                color: C.critical },
                { label: "Non-Filers",  value: nonFilers.toLocaleString(),      color: C.high },
                { label: "Graph Nodes", value: "28.4K",                         color: C.purple },
              ].map(s => (
                <div key={s.label} className="flex justify-between items-center">
                  <span className="text-[10px]" style={{ color: C.dim }}>{s.label}</span>
                  <span className="text-[10px] font-mono font-semibold" style={{ color: s.color }}>{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0 p-6" style={{ background: "#060d1a" }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
