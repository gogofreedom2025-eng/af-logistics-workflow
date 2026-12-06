import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { formatSavedAt } from "../data/loadPlan";
import { useStore } from "../store/Store";
import { PACKET_STEPS, stepPath } from "../types/loadPlan";
import { newId } from "../utils/format";

export function ShipmentPortal() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getLoadPlan, saveLoadPlan } = useStore();
  const plan = id ? getLoadPlan(id) : undefined;
  const [author, setAuthor] = useState("");
  const [text, setText] = useState("");
  const [note, setNote] = useState("");

  if (!plan) {
    return (
      <div className="page-wrap">
        <h1>Shipment not found</h1>
        <Link to="/">Back to shipments</Link>
      </div>
    );
  }

  const forms = plan.formSlugs
    .map((slug) => PACKET_STEPS.find((step) => step.slug === slug))
    .filter((step) => step !== undefined);
  const name = plan.shipmentName || plan.savedTitle || "Shipment";
  const status = plan.submittedAt ? "Submitted" : plan.returnedAt ? "Changes requested" : "In progress";
  const commentAuthor = author.trim();
  const commentText = text.trim();
  const canComment = Boolean(commentAuthor && commentText);
  const noteText = note.trim();
  const auditLabel = (kind: string) => (kind === "submitted" ? "Submitted" : kind === "note" ? "Note" : "Changes requested");

  return (
    <div className="page-wrap">
      <p className="page-kicker">Shipment</p>
      <h1>{name}</h1>
      <p>{plan.userName ? `User name: ${plan.userName}` : "No user name yet."}</p>
      <p className="saved-note">{status}</p>
      {forms.length === 0 ? (
        <p>No forms on this shipment yet.</p>
      ) : (
        <div className="form-catalog">
          {forms.map((form) => (
            <Link key={form.slug || "4080"} className="usa-button usa-button--outline catalog-form" to={stepPath(plan.id, form.slug)}>
              {form.title}
            </Link>
          ))}
        </div>
      )}
      {plan.submittedAt ? null : (
        <div className="shipment-actions">
          <Link className="usa-button usa-button--outline" to={`/shipments/${plan.id}/catalog`}>
            Add form
          </Link>
          <button
            type="button"
            className="usa-button submit-button"
            onClick={() => {
              const at = new Date().toISOString();
              saveLoadPlan({
                ...plan,
                status: "submitted",
                submittedAt: at,
                returnedAt: "",
                audit: [...plan.audit, { id: newId("audit"), kind: "submitted", author: plan.userName || "Unknown", text: "", at }],
              });
              navigate("/");
            }}
          >
            Submit
          </button>
        </div>
      )}
      <section className="shipment-comments">
        <h2>Audit log</h2>
        {plan.audit.length === 0 ? <p>No activity yet.</p> : null}
        {[...plan.audit]
          .sort((a, b) => a.at.localeCompare(b.at))
          .map((entry) => (
            <article className="shipment-comment" key={entry.id}>
              <div className="shipment-comment-meta">
                {auditLabel(entry.kind)} · {entry.author} · {formatSavedAt(entry.at)}
              </div>
              {entry.text ? <p>{entry.text}</p> : null}
            </article>
          ))}
        {plan.submittedAt ? (
          <form
            className="shipment-fields"
            onSubmit={(event) => {
              event.preventDefault();
              if (!canComment) return;
              const at = new Date().toISOString();
              saveLoadPlan({
                ...plan,
                status: "draft",
                submittedAt: "",
                returnedAt: at,
                audit: [...plan.audit, { id: newId("audit"), kind: "sent-back", author: commentAuthor, text: commentText, at }],
              });
              setText("");
            }}
          >
            <div>
              <label className="worksheet-label" htmlFor="comment-author">
                Name
                <span className="worksheet-unit"> (eventually autofilled through authentication)</span>
              </label>
              <input id="comment-author" className="usa-input" value={author} onChange={(event) => setAuthor(event.target.value)} />
            </div>
            <div>
              <label className="worksheet-label" htmlFor="comment-text">
                Note
              </label>
              <textarea id="comment-text" className="usa-textarea" rows={3} value={text} onChange={(event) => setText(event.target.value)} />
            </div>
            <div className="shipment-actions">
              <button type="submit" className="usa-button submit-button" disabled={!canComment}>
                Send back
              </button>
            </div>
          </form>
        ) : (
          <form
            className="shipment-fields"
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
            <div>
              <label className="worksheet-label" htmlFor="shipment-note">
                Note
              </label>
              <textarea id="shipment-note" className="usa-textarea" rows={3} value={note} onChange={(event) => setNote(event.target.value)} />
            </div>
            <div className="shipment-actions">
              <button type="submit" className="usa-button save-button" disabled={!noteText}>
                Add note
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
