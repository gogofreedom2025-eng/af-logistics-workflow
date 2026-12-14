import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStore } from "../store/Store";

const SIGNED_IN_USER = "Avery North";

export function NewShipmentDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const { createLoadPlan, saveLoadPlan } = useStore();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [shipmentName, setShipmentName] = useState("");
  const name = shipmentName.trim();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      dialog.querySelector<HTMLInputElement>("#shipment-name")?.focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function close() {
    dialogRef.current?.close();
  }

  return (
    <dialog
      ref={dialogRef}
      className="new-shipment-dialog"
      aria-labelledby="new-shipment-title"
      onClose={() => {
        setShipmentName("");
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) close();
      }}
    >
      <div className="new-shipment-top">
        <h2 id="new-shipment-title">New shipment</h2>
        <button type="button" className="new-shipment-close" aria-label="Close" onClick={close}>
          ×
        </button>
      </div>
      <p>Create a shipment to begin planning and preparing your movement documents.</p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!name) return;
          const plan = createLoadPlan();
          saveLoadPlan({
            ...plan,
            shipmentName: name,
            userName: SIGNED_IN_USER,
            formSlugs: ["tcmd"],
            status: "draft",
          });
          close();
          navigate(`/load-plans/${plan.id}/tcmd`);
        }}
      >
        <label className="new-shipment-label" htmlFor="shipment-name">
          Shipment name <span className="required-mark">*</span>
        </label>
        <input
          id="shipment-name"
          className="new-shipment-input"
          value={shipmentName}
          placeholder="e.g. Whiteman to London"
          onChange={(event) => setShipmentName(event.target.value)}
        />
        <p className="new-shipment-hint">Choose a descriptive name to easily identify your shipment.</p>
        <div className="new-shipment-actions">
          <button type="button" className="new-shipment-cancel" onClick={close}>
            Cancel
          </button>
          <button type="submit" className="new-shipment-create" disabled={!name}>
            Create shipment →
          </button>
        </div>
      </form>
    </dialog>
  );
}
