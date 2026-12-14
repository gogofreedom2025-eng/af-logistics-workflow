import { useParams } from "react-router-dom";
import { FORM_PREVIEW_ID, shipmentDisplayStatus, shipmentStatusLabel } from "../data/loadPlan";
import { useStore } from "../store/Store";

export function FormBanner({ title, form, note }: { title: string; form: string; note?: string }) {
  const { id } = useParams();
  const { getLoadPlan } = useStore();
  const plan = id && id !== FORM_PREVIEW_ID ? getLoadPlan(id) : undefined;
  const locked = Boolean(plan?.submittedAt);
  const statusKey = plan ? shipmentDisplayStatus(plan) : undefined;
  const shipmentName = plan?.shipmentName || plan?.savedTitle;

  return (
    <div className="form-banner">
      <div className="form-header">
        <div className="form-header-main">
          <span className="form-header-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M7 3.5h7.2L18 7.2V20.5H7z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
              <path d="M14 3.8V7.5h3.5M9.2 12h6M9.2 15.5h6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </span>
          <div className="form-header-title">
            <span className="form-header-badge">{form}</span>
            <h1>{title}</h1>
            {note ? <p className="form-header-note">{note}</p> : null}
          </div>
        </div>
        {shipmentName && statusKey ? (
          <div className="form-header-shipment">
            <span className="form-header-shipment-label">Shipment</span>
            <span className="form-header-shipment-name">{shipmentName}</span>
            <span className={`shipment-pill shipment-pill-${statusKey}`}>{shipmentStatusLabel(statusKey)}</span>
          </div>
        ) : null}
      </div>
      {locked ? (
        <div className="form-readonly-note">
          <span className="form-readonly-lock" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <rect x="6" y="11" width="12" height="9" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <path d="M8.5 11V8.2a3.5 3.5 0 0 1 7 0V11" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </span>
          <div>
            <strong>Read-only document</strong>
            <p>This shipment has been submitted and can no longer be edited.</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
