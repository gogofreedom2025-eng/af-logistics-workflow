import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStore } from "../store/Store";

export function NewShipment() {
  const navigate = useNavigate();
  const { createLoadPlan, saveLoadPlan } = useStore();
  const [shipmentName, setShipmentName] = useState("");
  const [userName, setUserName] = useState("");
  const name = shipmentName.trim();

  return (
    <div className="page-wrap">
      <p className="page-kicker">Shipment</p>
      <h1>New shipment</h1>
      <form
        className="shipment-fields"
        onSubmit={(event) => {
          event.preventDefault();
          if (!name) return;
          const plan = createLoadPlan();
          saveLoadPlan({ ...plan, shipmentName: name, userName: userName.trim() });
          navigate(`/shipments/${plan.id}`);
        }}
      >
        <div>
          <label className="worksheet-label" htmlFor="shipment-name">
            Shipment name
          </label>
          <input
            id="shipment-name"
            className="usa-input"
            value={shipmentName}
            onChange={(event) => setShipmentName(event.target.value)}
            required
          />
        </div>
        <div>
          <label className="worksheet-label" htmlFor="shipment-user">
            User name
          </label>
          <p className="shipment-note">This will be filled in later through authentication.</p>
          <input
            id="shipment-user"
            className="usa-input"
            value={userName}
            onChange={(event) => setUserName(event.target.value)}
          />
        </div>
        <div className="shipment-actions">
          <button type="submit" className="usa-button save-button" disabled={!name}>
            Continue
          </button>
          <Link to="/">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
