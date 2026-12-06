import { useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

export function FormSave({
  onSave,
  onSubmit,
  disabled = false,
  submitDisabled = false,
  hint,
  className,
}: {
  onSave: () => void;
  onSubmit?: () => void;
  disabled?: boolean;
  submitDisabled?: boolean;
  hint?: string;
  className?: string;
}) {
  const { id } = useParams();
  const navigate = useNavigate();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className={className ? `actions-row ${className}` : "actions-row"}>
      <button
        type="button"
        className="usa-button save-button"
        disabled={disabled}
        onClick={() => {
          onSave();
          dialogRef.current?.showModal();
        }}
      >
        Save
      </button>
      <dialog
        ref={dialogRef}
        className="save-dialog"
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current?.close();
        }}
      >
        <h2>Saved</h2>
        <p>Stay on this form, or return to the shipment.</p>
        <div className="save-dialog-actions">
          <button type="button" className="usa-button save-button" onClick={() => dialogRef.current?.close()}>
            Continue editing
          </button>
          <button
            type="button"
            className="usa-button stepper-next"
            onClick={() => {
              dialogRef.current?.close();
              if (id) navigate(`/shipments/${id}`);
            }}
          >
            Return to shipment
          </button>
        </div>
      </dialog>
      {onSubmit ? (
        <button
          type="button"
          className="usa-button submit-button"
          disabled={submitDisabled}
          onClick={() => {
            onSubmit();
            setSubmitted(true);
          }}
        >
          Submit
        </button>
      ) : null}
      {submitted && !submitDisabled ? <span className="saved-note">Submitted.</span> : null}
      {onSubmit && submitDisabled && hint ? <span className="save-hint">{hint}</span> : null}
      {!onSubmit && disabled && hint ? <span className="save-hint">{hint}</span> : null}
    </div>
  );
}
