import { useState } from "react";
import { Link } from "react-router-dom";
import { shipmentAssignee, shipmentDisplayStatus, shipmentStatusLabel } from "../data/loadPlan";
import { useStore } from "../store/Store";
import type { AirliftPacket } from "../types/loadPlan";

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

export function TmoSubmitted() {
  const { loadPlans } = useStore();
  const [query, setQuery] = useState("");
  const shipments = loadPlans
    .filter((plan) => plan.id !== "form-preview" && (plan.shipmentName || plan.savedAt) && shipmentDisplayStatus(plan) === "submitted")
    .sort((a, b) => lastUpdated(b).localeCompare(lastUpdated(a)));
  const needle = query.trim().toLowerCase();
  const visible = shipments.filter((plan) => {
    const haystack = `${shipmentName(plan)} ${plan.userName} ${shipmentAssignee(plan)}`.toLowerCase();
    return !needle || haystack.includes(needle);
  });

  return (
    <div className="page-wrap">
      <div className="shipment-list">
        <div className="shipment-list-head">
          <div>
            <h1>Awaiting Review</h1>
            <p>Shipments waiting for Traffic Management Office pickup.</p>
          </div>
        </div>

        <div className="shipment-list-card">
          <div className="shipment-list-tools">
            <div className="shipment-search-wrap">
              <label className="usa-sr-only" htmlFor="submitted-search">
                Search shipments
              </label>
              <input
                id="submitted-search"
                className="usa-input shipment-search"
                placeholder="Search shipments..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
          </div>

          {shipments.length === 0 ? (
            <p className="shipment-list-empty">No submitted shipments.</p>
          ) : visible.length === 0 ? (
            <p className="shipment-list-empty">No shipments match.</p>
          ) : (
            <div className="usa-table-container--scrollable" tabIndex={0}>
              <table className="shipment-table">
                <caption className="usa-sr-only">Awaiting Review</caption>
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
    </div>
  );
}
