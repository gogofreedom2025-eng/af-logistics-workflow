import { useState } from "react";
import { Link } from "react-router-dom";
import { shipmentAssignee, shipmentDisplayStatus, shipmentStatusLabel, type ShipmentDisplayStatus } from "../data/loadPlan";
import { useStore } from "../store/Store";
import type { AirliftPacket } from "../types/loadPlan";
import { NewShipmentDialog } from "./NewShipment";

function shipmentName(plan: AirliftPacket): string {
  return plan.shipmentName || plan.savedTitle || "Shipment";
}

function lastUpdated(plan: AirliftPacket): string {
  if (shipmentDisplayStatus(plan) === "submitted") return plan.submittedAt;
  const times = [plan.updatedAt, plan.savedAt, plan.submittedAt, plan.returnedAt, ...plan.audit.map((entry) => entry.at)].filter(Boolean);
  return times.sort().at(-1) ?? "";
}

function formatUpdated(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "—";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

type ShipmentFilter = "all" | ShipmentDisplayStatus | "approved";

const FILTERS: { id: ShipmentFilter; label: string }[] = [
  { id: "all", label: "All shipments" },
  { id: "progress", label: "In Progress" },
  { id: "submitted", label: "Submitted" },
  { id: "review", label: "Under Review" },
  { id: "returned", label: "Changes Requested" },
  { id: "approved", label: "Approved" },
];

export function LoadPlanList() {
  const { loadPlans } = useStore();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<ShipmentFilter>("all");
  const [creating, setCreating] = useState(false);
  const shipments = loadPlans
    .filter((plan) => plan.id !== "form-preview" && (plan.shipmentName || plan.savedAt))
    .sort((a, b) => {
      const rank = (plan: AirliftPacket) => {
        const display = shipmentDisplayStatus(plan);
        if (display === "approved") return 2;
        if (display === "returned") return 1;
        return 0;
      };
      const byStatus = rank(a) - rank(b);
      if (byStatus !== 0) return byStatus;
      return lastUpdated(b).localeCompare(lastUpdated(a));
    });
  const needle = query.trim().toLowerCase();
  const visible = shipments.filter((plan) => {
    const matchesStatus = status === "all" || shipmentDisplayStatus(plan) === status;
    const haystack = `${shipmentName(plan)} ${plan.userName} ${shipmentAssignee(plan)}`.toLowerCase();
    return matchesStatus && (!needle || haystack.includes(needle));
  });
  const counts: Record<ShipmentFilter, number> = {
    all: shipments.length,
    progress: 0,
    submitted: 0,
    review: 0,
    returned: 0,
    approved: 0,
  };
  for (const plan of shipments) counts[shipmentDisplayStatus(plan)] += 1;

  return (
    <div className="page-wrap">
      <div className="shipment-list">
        <div className="shipment-list-head">
          <div>
            <h1>My shipments</h1>
            <p>Create, manage and track your shipments.</p>
          </div>
          <button type="button" className="shipment-new" onClick={() => setCreating(true)}>
            + New shipment
          </button>
        </div>

        <div className="shipment-list-card">
          <div className="shipment-filters" role="group" aria-label="Filter shipments">
            {FILTERS.map((filter) => (
              <button
                key={filter.id}
                type="button"
                className={status === filter.id ? "shipment-chip is-selected" : "shipment-chip"}
                aria-pressed={status === filter.id}
                onClick={() => setStatus(filter.id)}
              >
                <span className={`shipment-dot shipment-dot-${filter.id}`} />
                {filter.label}
                <span className="shipment-chip-count">{counts[filter.id]}</span>
              </button>
            ))}
          </div>
          <div className="shipment-list-tools">
            <div className="shipment-search-wrap">
              <label className="usa-sr-only" htmlFor="shipment-search">
                Search shipments
              </label>
              <input
                id="shipment-search"
                className="usa-input shipment-search"
                placeholder="Search shipments..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
          </div>

          {shipments.length === 0 ? (
            <p className="shipment-list-empty">No shipments yet.</p>
          ) : visible.length === 0 ? (
            <p className="shipment-list-empty">No shipments match.</p>
          ) : (
            <div className="usa-table-container--scrollable" tabIndex={0}>
              <table className="shipment-table">
                <caption className="usa-sr-only">Shipments</caption>
                <thead>
                  <tr>
                    <th scope="col">Shipment</th>
                    <th scope="col">Assigned to</th>
                    <th scope="col">Status</th>
                    <th scope="col">Last updated</th>
                    <th scope="col">
                      <span className="usa-sr-only">Open</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((plan) => {
                    const name = shipmentName(plan);
                    const person = shipmentAssignee(plan);
                    const planStatus = shipmentDisplayStatus(plan);
                    return (
                      <tr key={plan.id}>
                        <th scope="row">
                          <Link className="shipment-row-link" to={`/shipments/${plan.id}`}>
                            <span className="shipment-plane" aria-hidden="true">
                              <svg viewBox="0 0 24 24">
                                <path d="M3 13.2 21 4.5l-7.2 15.2-2.4-5.2L3 13.2z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                              </svg>
                            </span>
                            {name}
                          </Link>
                        </th>
                        <td>
                          <span className="shipment-person">
                            <span className="shipment-avatar" aria-hidden="true">
                              {initials(person)}
                            </span>
                            {person || "Unassigned"}
                          </span>
                        </td>
                        <td>
                          <span className={`shipment-pill shipment-pill-${planStatus}`}>{shipmentStatusLabel(planStatus)}</span>
                        </td>
                        <td>{formatUpdated(lastUpdated(plan))}</td>
                        <td>
                          <Link className="shipment-open" to={`/shipments/${plan.id}`} aria-label={`Open ${name}`}>
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                              <path d="M9 6.5 14.5 12 9 17.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <p className="shipment-list-count">
            Showing {visible.length} of {shipments.length} shipments
          </p>
        </div>
      </div>
      <NewShipmentDialog open={creating} onClose={() => setCreating(false)} />
    </div>
  );
}
