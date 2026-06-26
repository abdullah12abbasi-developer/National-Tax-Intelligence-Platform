import { createBrowserRouter } from "react-router";
import { CommandCenter } from "./pages/CommandCenter";
import { EntityResolution } from "./pages/EntityResolution";
import { CitizenProfile } from "./pages/CitizenProfile";
import { KnowledgeGraph } from "./pages/KnowledgeGraph";
import { DeviationEngine } from "./pages/DeviationEngine";
import { AuditTrail } from "./pages/AuditTrail";
import { InvestigatorCopilot } from "./pages/InvestigatorCopilot";
import { GeoSpatialMap } from "./pages/GeoSpatialMap";
import { ExecutiveInsights } from "./pages/ExecutiveInsights";
import { CaseManagement } from "./pages/CaseManagement";
import { RevenuePipeline } from "./pages/RevenuePipeline";
import { Layout } from "./components/Layout";
import { Login } from "./pages/Login";
import { ForgotPassword } from "./pages/ForgotPassword";

export const router = createBrowserRouter([
  { path: "/login", Component: Login },
  { path: "/forgot-password", Component: ForgotPassword },
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: CommandCenter },
      { path: "entity-resolution", Component: EntityResolution },
      { path: "citizen/:id", Component: CitizenProfile },
      { path: "knowledge-graph", Component: KnowledgeGraph },
      { path: "deviation-engine", Component: DeviationEngine },
      { path: "audit-trail", Component: AuditTrail },
      { path: "copilot", Component: InvestigatorCopilot },
      { path: "geo-map", Component: GeoSpatialMap },
      { path: "insights", Component: ExecutiveInsights },
      { path: "cases", Component: CaseManagement },
      { path: "revenue-pipeline", Component: RevenuePipeline },
    ],
  },
]);
