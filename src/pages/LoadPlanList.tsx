import { Link } from "react-router-dom";
import { formatSavedAt } from "../data/loadPlan";
import { useStore } from "../store/Store";
import type { AirliftPacket } from "../types/loadPlan";

function shipmentName(plan: AirliftPacket): string {
  return plan.shipmentName || plan.savedTitle || "Shipment";
}

export function LoadPlanList() {
  const { loadPlans } = useStore();
  const shipments = loadPlans
    .filter((plan) => plan.shipmentName || plan.savedAt)
    .sort((a, b) => (b.updatedAt || b.savedAt).localeCompare(a.updatedAt || a.savedAt));

  return (
    <div className="page-wrap">
      <p className="page-kicker">COMPASS</p>
      <h1>Shipments</h1>
      <p>Start a shipment, add the forms it needs, and submit it from the shipment page.</p>
      <p>
        <Link className="usa-button save-button" to="/shipments/new">
          Submit new shipment
        </Link>
      </p>
      {shipments.length === 0 ? (
        <p>No shipments yet.</p>
      ) : (
        <div className="usa-table-container--scrollable" tabIndex={0}>
          <table className="usa-table usa-table--bordered queue-table">
            <caption>Shipments</caption>
            <thead>
              <tr>
                <th scope="col">Shipment</th>
                <th scope="col">User</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {shipments.map((plan) => (
                <tr key={plan.id}>
                  <th scope="row">
                    <Link to={`/shipments/${plan.id}`}>{shipmentName(plan)}</Link>
                  </th>
                  <td>{plan.userName || "—"}</td>
                  <td>
                    {plan.submittedAt
                      ? `Submitted ${formatSavedAt(plan.submittedAt)}`
                      : plan.returnedAt
                        ? "Changes requested"
                        : "In progress"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
