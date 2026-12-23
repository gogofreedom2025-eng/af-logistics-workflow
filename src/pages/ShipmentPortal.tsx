import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { shipmentAssignee, shipmentDisplayStatus, shipmentStatusLabel } from "../data/loadPlan";
import { useStore } from "../store/Store";
import { useDemoUser } from "../userContext";
import { PACKET_STEPS, stepPath, type ShipmentAuditEntry } from "../types/loadPlan";
import { newId } from "../utils/format";

function formatActivityAt(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

function activityLabel(entry: ShipmentAuditEntry): string {
  if (entry.kind === "submitted") return "Submitted";
  if (entry.kind === "note") return "Note added";
  if (entry.kind === "saved") return "Form saved";
  if (entry.kind === "picked-up") return entry.text.includes("Aerial Port") ? "Assigned to" : "Picked up for review";
  if (entry.kind === "approved") return "Approved and sent to Aerial Port";
  return "Changes Requested";
}

function ActivityIcon({ kind }: { kind: ShipmentAuditEntry["kind"] }) {
  if (kind === "note") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    );
  }
  if (kind === "submitted" || kind === "approved") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M8.2 12.2 10.8 14.8 15.8 9.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === "picked-up") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="8" r="3" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M6.5 18.5c.8-2.6 2.8-4 5.5-4s4.7 1.4 5.5 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 4.5h7.2L18 8.2V19.5H7z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M14 4.8V8.4h3.4M9.2 12.2h5.6M9.2 15.4h5.6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function ShipmentPortal() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getLoadPlan, saveLoadPlan } = useStore();
  const { user } = useDemoUser();
  const plan = id ? getLoadPlan(id) : undefined;
  const [note, setNote] = useState("");
  let listPath = user.homePath;
  let listLabel = "My shipments";
  if (user.id === "jamie") {
    listPath = "/tmo";
    listLabel = "Review queue";
    if (plan && shipmentDisplayStatus(plan) === "submitted") {
      listPath = "/tmo/submitted";
      listLabel = "Awaiting Review";
    }
    if (plan && shipmentDisplayStatus(plan) === "returned") {
      listPath = "/tmo/changes";
      listLabel = "Changes Requested";
    }
  }

  if (!plan) {
    return (
      <div className="page-wrap">
        <h1>Shipment not found</h1>
        <Link to={listPath}>Back to {listLabel.toLowerCase()}</Link>
      </div>
    );
  }

  const forms = plan.formSlugs
    .map((slug) => PACKET_STEPS.find((step) => step.slug === slug))
    .filter((step) => step !== undefined);
  const name = plan.shipmentName || plan.savedTitle || "Shipment";
  const statusKey = shipmentDisplayStatus(plan);
  const status = shipmentStatusLabel(statusKey);
  const assignee = shipmentAssignee(plan);
  const noteText = note.trim();
  const activity = [...plan.audit].sort((a, b) => b.at.localeCompare(a.at));

  return (
    <div className="page-wrap">
      <div className="movement">
        <p className="movement-crumb">
          <Link to={listPath}>← {listLabel}</Link>
          <span aria-hidden="true"> / </span>
          Movement details
        </p>
        <div className="movement-head">
          <h1>{name}</h1>
          <div className="movement-meta">
            <span className={`movement-status movement-status-${statusKey}`}>{status}</span>
            <span>{assignee ? `Assigned to ${assignee}` : "Unassigned"}</span>
          </div>
        </div>

        <section className="movement-card">
          <h2>Movement documents</h2>
          {forms.length === 0 ? <p className="movement-empty">No documents yet.</p> : null}
          <div className="movement-docs">
            {forms.map((form) => (
              <div className="movement-doc" key={form.slug || "4080"}>
                <span className="movement-doc-icon" aria-hidden="true">
                  <ActivityIcon kind="saved" />
                </span>
                <div>
                  <div className="movement-doc-title">{form.title}</div>
                  <div className="movement-doc-sub">{form.short}</div>
                </div>
                <Link className="movement-edit" to={stepPath(plan.id, form.slug)}>
                  {plan.submittedAt ? (
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M2.5 12S6 6.8 12 6.8 21.5 12 21.5 12 18 17.2 12 17.2 2.5 12 2.5 12z" fill="none" stroke="currentColor" strokeWidth="1.6" />
                      <circle cx="12" cy="12" r="2.3" fill="none" stroke="currentColor" strokeWidth="1.6" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M4 16.8V20h3.2L18.4 8.8 15.2 5.6 4 16.8z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                      <path d="M13.6 7.2 16.8 10.4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                    </svg>
                  )}
                  {plan.submittedAt ? "View form" : "Edit form"}
                </Link>
              </div>
            ))}
          </div>
        </section>

        <div className={plan.submittedAt ? "movement-split movement-split-single" : "movement-split"}>
          <section className="movement-card">
            <h2>Activity history</h2>
            {activity.length === 0 ? <p className="movement-empty">No activity yet.</p> : null}
            <ol className="movement-timeline">
              {activity.map((entry) => (
                <li className="movement-event" key={entry.id}>
                  <span className={`movement-event-icon movement-event-${entry.kind}`} aria-hidden="true">
                    <ActivityIcon kind={entry.kind} />
                  </span>
                  <div>
                    <div className="movement-event-title">{activityLabel(entry)}</div>
                    <div className="movement-event-meta">
                      {entry.author} · {formatActivityAt(entry.at)}
                    </div>
                    {entry.text ? <p className="movement-event-text">{entry.text}</p> : null}
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {plan.submittedAt ? null : (
            <form
              className="movement-card"
              onSubmit={(event) => {
                event.preventDefault();
                if (!noteText) return;
                const at = new Date().toISOString();
                saveLoadPlan({
                  ...plan,
                  audit: [...plan.audit, { id: newId("audit"), kind: "note", author: plan.userName || "Unknown", text: noteText, at }],
                });
                setNote("");
              }}
            >
              <h2>Add a note</h2>
              <p className="movement-help">Record updates or additional information about this movement.</p>
              <label className="usa-sr-only" htmlFor="shipment-note">
                Note
              </label>
              <textarea
                id="shipment-note"
                className="usa-textarea movement-note"
                rows={4}
                placeholder="Enter your note..."
                value={note}
                onChange={(event) => setNote(event.target.value)}
              />
              <div className="movement-note-actions">
                <button type="submit" className="movement-add">
                  + Add note
                </button>
              </div>
            </form>
          )}
        </div>

        {plan.submittedAt ? null : (
          <button
            type="button"
            className="movement-submit"
            onClick={() => {
              const at = new Date().toISOString();
              saveLoadPlan({
                ...plan,
                status: "submitted",
                submittedAt: at,
                returnedAt: "",
                audit: [...plan.audit, { id: newId("audit"), kind: "submitted", author: plan.userName || "Unknown", text: "", at }],
              });
              navigate("/shipments");
            }}
          >
            Submit for review
          </button>
        )}

        {user.id === "jamie" && statusKey === "submitted" ? (
          <button
            type="button"
            className="movement-assign"
            onClick={() => {
              const at = new Date().toISOString();
              saveLoadPlan({
                ...plan,
                updatedAt: at,
                audit: [
                  ...plan.audit,
                  {
                    id: newId("audit"),
                    kind: "picked-up",
                    author: user.name,
                    text: "Service Validator, Traffic Management Office",
                    at,
                  },
                ],
              });
            }}
          >
            Assign to Me
          </button>
        ) : null}
      </div>
    </div>
  );
}
