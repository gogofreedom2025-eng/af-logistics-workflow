import { Link } from "react-router-dom";
import { FORM_PREVIEW_ID } from "../data/loadPlan";
import { PACKET_STEPS, stepPath } from "../types/loadPlan";

const BUILT_FORMS = PACKET_STEPS.filter((step) => step.built).sort((a, b) =>
  a.title.localeCompare(b.title, undefined, { numeric: true }),
);

export function FormCatalog() {
  return (
    <div className="page-wrap">
      <h1>Form catalog</h1>
      <div className="form-catalog">
        {BUILT_FORMS.map((form) => (
          <Link key={form.title} className="usa-button usa-button--outline catalog-form" to={stepPath(FORM_PREVIEW_ID, form.slug)}>
            {form.title}
          </Link>
        ))}
      </div>
    </div>
  );
}
