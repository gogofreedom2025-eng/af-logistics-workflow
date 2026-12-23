import { useEffect, useRef, type ReactNode } from "react";
import { Link, Navigate, Route, Routes, useLocation, useParams } from "react-router-dom";
import { AppHeader } from "./components/AppHeader";
import { ClassificationBanner } from "./components/ClassificationBanner";
import { SideNav } from "./components/SideNav";
import { AircraftLoadPlanForm } from "./pages/AircraftLoadPlan";
import { AirliftStep } from "./pages/AirliftStep";
import { Form1384 } from "./pages/Form1384";
import { Form1385 } from "./pages/Form1385";
import { Form1387 } from "./pages/Form1387";
import { Form13872 } from "./pages/Form13872";
import { Form1750 } from "./pages/Form1750";
import { Form2133 } from "./pages/Form2133";
import { Form2768 } from "./pages/Form2768";
import { Form2775 } from "./pages/Form2775";
import { Form2776 } from "./pages/Form2776";
import { Form4080 } from "./pages/Form4080";
import { FormCatalog } from "./pages/FormCatalog";
import { FORM_PREVIEW_ID } from "./data/loadPlan";
import { useStore } from "./store/Store";
import { Home } from "./pages/Home";
import { Profile } from "./pages/Profile";
import { Tmo } from "./pages/Tmo";
import { TmoChanges } from "./pages/TmoChanges";
import { TmoSubmitted } from "./pages/TmoSubmitted";
import { useDemoUser } from "./userContext";
import { LoadPlanList } from "./pages/LoadPlanList";
import { SavedData } from "./pages/SavedData";
import { ShipmentPortal } from "./pages/ShipmentPortal";

function ShipmentsRoute() {
  const { user } = useDemoUser();
  if (user.id === "jamie") return <Navigate to="/tmo" replace />;
  return <LoadPlanList />;
}

function TmoRoute({ children }: { children: ReactNode }) {
  const { user } = useDemoUser();
  if (user.id !== "jamie") return <Navigate to="/shipments" replace />;
  return children;
}

function Legacy4080Redirect() {
  const { id } = useParams();
  return <Navigate to={id ? `/load-plans/${id}` : "/"} replace />;
}

function lockSubmittedControls(root: HTMLElement) {
  root.querySelectorAll("input, textarea, select").forEach((node) => {
    if (node instanceof HTMLSelectElement) {
      node.disabled = true;
      return;
    }
    if (node instanceof HTMLInputElement && (node.type === "checkbox" || node.type === "radio" || node.type === "file")) {
      node.disabled = true;
      return;
    }
    if (node instanceof HTMLInputElement || node instanceof HTMLTextAreaElement) node.readOnly = true;
  });
  root.querySelectorAll("button").forEach((button) => {
    if (button.closest(".stepper-section, .stepper-nav")) return;
    button.disabled = true;
    button.hidden = true;
  });
}

function SubmittedFormLock({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { getLoadPlan } = useStore();
  const ref = useRef<HTMLDivElement>(null);
  const match = pathname.match(/^\/load-plans\/([^/]+)/);
  const id = match?.[1];
  const plan = id && id !== FORM_PREVIEW_ID ? getLoadPlan(id) : undefined;
  const locked = Boolean(plan?.submittedAt);

  useEffect(() => {
    const root = ref.current;
    if (!root || !locked) return;
    const blockEdit = (event: Event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      if (target.closest(".stepper-section, .stepper-nav, .shipment-back, a")) return;
      const copyable = target instanceof HTMLTextAreaElement || (target instanceof HTMLInputElement && !["checkbox", "radio", "file", "button", "submit", "reset", "date", "datetime-local", "time", "month", "week", "color", "range"].includes(target.type));
      if (copyable && (event.type === "click" || event.type === "keydown")) return;
      if (event instanceof KeyboardEvent && ["Tab", "Escape", "Home", "End", "PageUp", "PageDown"].includes(event.key)) return;
      if (event instanceof KeyboardEvent && event.key.startsWith("Arrow")) return;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement || target instanceof HTMLButtonElement) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    lockSubmittedControls(root);
    const observer = new MutationObserver(() => lockSubmittedControls(root));
    observer.observe(root, { childList: true, subtree: true });
    root.addEventListener("beforeinput", blockEdit, true);
    root.addEventListener("change", blockEdit, true);
    root.addEventListener("keydown", blockEdit, true);
    root.addEventListener("click", blockEdit, true);
    return () => {
      observer.disconnect();
      root.removeEventListener("beforeinput", blockEdit, true);
      root.removeEventListener("change", blockEdit, true);
      root.removeEventListener("keydown", blockEdit, true);
      root.removeEventListener("click", blockEdit, true);
    };
  }, [locked, pathname]);

  return (
    <div ref={ref} className={locked ? "form-readonly" : undefined}>
      {children}
    </div>
  );
}

function ShipmentBackLink() {
  const { pathname } = useLocation();
  const match = pathname.match(/^\/load-plans\/([^/]+)/);
  if (!match) return null;
  if (match[1] === "form-preview") {
    return (
      <p className="shipment-back">
        <Link to="/form-catalog">← Back to form catalog</Link>
      </p>
    );
  }
  return (
    <p className="shipment-back">
      <Link to={`/shipments/${match[1]}`}>← Back to shipment</Link>
    </p>
  );
}

export default function App() {
  return (
    <div className="app-shell">
      <a className="usa-skipnav" href="#main-content">
        Skip to main content
      </a>
      <ClassificationBanner />
      <AppHeader />
      <main id="main-content">
        <div className="app-body">
        <SideNav />
        <div className="app-content">
        <SubmittedFormLock>
        <ShipmentBackLink />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/load-plans" element={<Navigate to="/shipments" replace />} />
          <Route path="/shipments" element={<ShipmentsRoute />} />
          <Route path="/tmo" element={<TmoRoute><Tmo /></TmoRoute>} />
          <Route path="/tmo/submitted" element={<TmoRoute><TmoSubmitted /></TmoRoute>} />
          <Route path="/tmo/changes" element={<TmoRoute><TmoChanges /></TmoRoute>} />
          <Route path="/saved-data" element={<SavedData />} />
          <Route path="/form-catalog" element={<FormCatalog />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/shipments/new" element={<Navigate to="/shipments" replace />} />
          <Route path="/shipments/:id" element={<ShipmentPortal />} />
          <Route path="/load-plans/:id" element={<Form4080 />} />
          <Route path="/load-plans/:id/4080-stepper" element={<Legacy4080Redirect />} />
          <Route path="/load-plans/:id/tcmd" element={<Form1384 />} />
          <Route path="/load-plans/:id/cargo-manifests" element={<Form1385 />} />
          <Route path="/load-plans/:id/military-shipment-label" element={<Form1387 />} />
          <Route path="/load-plans/:id/special-services-label" element={<Form13872 />} />
          <Route path="/load-plans/:id/c17-load-plan" element={<AircraftLoadPlanForm variant="c17" />} />
          <Route path="/load-plans/:id/c130-load-plan" element={<AircraftLoadPlanForm variant="c130" />} />
          <Route path="/load-plans/:id/joint-airlift-inspection" element={<Form2133 />} />
          <Route path="/load-plans/:id/air-passenger-cargo-request" element={<Form2768 />} />
          <Route path="/load-plans/:id/pallet-identifier" element={<Form2775 />} />
          <Route path="/load-plans/:id/dangerous-cargo-load-list" element={<Form2776 />} />
          <Route path="/load-plans/:id/packing-list" element={<Form1750 />} />
          <Route path="/load-plans/:id/:step" element={<AirliftStep />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </SubmittedFormLock>
        </div>
        </div>
      </main>
      <ClassificationBanner />
    </div>
  );
}
