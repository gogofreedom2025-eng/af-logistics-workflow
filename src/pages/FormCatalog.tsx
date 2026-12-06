import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { useStore } from "../store/Store";
import { PACKET_STEPS, stepPath } from "../types/loadPlan";

const BUILT_FORMS = PACKET_STEPS.filter((step) => step.built).sort((a, b) =>
  a.title.localeCompare(b.title, undefined, { numeric: true }),
);

export function FormCatalog() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getLoadPlan, saveLoadPlan } = useStore();
  const plan = id ? getLoadPlan(id) : undefined;

  if (!plan) {
    return (
      <div className="page-wrap">
        <h1>Shipment not found</h1>
        <Link to="/">Back to shipments</Link>
      </div>
    );
  }

  if (plan.submittedAt) return <Navigate to={`/shipments/${plan.id}`} replace />;

  const name = plan.shipmentName || plan.savedTitle || "Shipment";

  return (
    <div className="page-wrap">
      <p className="page-kicker">Forms</p>
      <h1>Form catalog</h1>
      <p>
        Choose a form for {name}. Each form you open is added to this shipment.{" "}
        <Link to={`/shipments/${plan.id}`}>Back to shipment</Link>
      </p>
      <div className="form-catalog">
        {BUILT_FORMS.map((form) => (
          <button
            key={form.title}
            type="button"
            className="usa-button usa-button--outline catalog-form"
            onClick={() => {
              const formSlugs = plan.formSlugs.includes(form.slug) ? plan.formSlugs : [...plan.formSlugs, form.slug];
              saveLoadPlan({ ...plan, formSlugs });
              navigate(stepPath(plan.id, form.slug));
            }}
          >
            {form.title}
          </button>
        ))}
      </div>
    </div>
  );
}
