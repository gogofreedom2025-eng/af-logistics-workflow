import { NavLink, useLocation } from "react-router-dom";
import { shipmentDisplayStatus } from "../data/loadPlan";
import { useStore } from "../store/Store";
import { useDemoUser } from "../userContext";

function PlaneIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 13.2 21 4.5l-7.2 15.2-2.4-5.2L3 13.2z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

function InboxIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4.5 13.5 7 6.5h10l2.5 7v4H4.5z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M4.5 13.5h4.2l1.1 2h4.4l1.1-2h4.2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

function ReturnIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 7.5H5.5V5M5.7 7.3A7 7 0 1 1 5 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SideNav() {
  const { user } = useDemoUser();
  const { pathname } = useLocation();
  const { loadPlans } = useStore();

  if (user.id !== "jamie") {
    return null;
  }
  if (pathname.startsWith("/load-plans/")) {
    return null;
  }

  const shipments = loadPlans.filter((plan) => plan.id !== "form-preview" && (plan.shipmentName || plan.savedAt));
  const reviewCount = shipments.filter((plan) => shipmentDisplayStatus(plan) === "review").length;
  const submittedCount = shipments.filter((plan) => shipmentDisplayStatus(plan) === "submitted").length;
  const returnedCount = shipments.filter((plan) => shipmentDisplayStatus(plan) === "returned").length;

  return (
    <nav className="side-nav" aria-label="Traffic Management Office">
      <NavLink to="/tmo" end>
        <PlaneIcon />
        <span>Review queue</span>
        <span className="side-nav-count">{reviewCount}</span>
      </NavLink>
      <NavLink to="/tmo/submitted">
        <InboxIcon />
        <span>Awaiting Review</span>
        <span className="side-nav-count">{submittedCount}</span>
      </NavLink>
      <NavLink to="/tmo/changes">
        <ReturnIcon />
        <span>Changes Requested</span>
        <span className="side-nav-count">{returnedCount}</span>
      </NavLink>
    </nav>
  );
}
