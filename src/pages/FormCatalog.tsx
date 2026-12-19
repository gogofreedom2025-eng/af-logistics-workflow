import { useState } from "react";
import { Link } from "react-router-dom";
import { FORM_PREVIEW_ID } from "../data/loadPlan";
import { PACKET_STEPS, stepPath } from "../types/loadPlan";

const BUILT_FORMS = PACKET_STEPS.filter((step) => step.built).sort((a, b) =>
  a.title.localeCompare(b.title, undefined, { numeric: true }),
);

export function FormCatalog() {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const visible = BUILT_FORMS.filter((form) => {
    if (!needle) return true;
    return `${form.title} ${form.short}`.toLowerCase().includes(needle);
  });

  return (
    <div className="page-wrap">
      <h1 className="form-catalog-title">Form catalog</h1>
      <p className="form-catalog-lead">Open a form to preview it.</p>
      <div className="form-catalog-tools">
        <label className="usa-sr-only" htmlFor="catalog-search">
          Search forms
        </label>
        <input
          id="catalog-search"
          className="usa-input shipment-search"
          placeholder="Search forms..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      {visible.length === 0 ? (
        <p className="form-catalog-empty">No forms match.</p>
      ) : (
        <div className="form-catalog">
          {visible.map((form) => (
            <Link key={form.title} className="catalog-form" to={stepPath(FORM_PREVIEW_ID, form.slug)}>
              <span className="catalog-form-number">{form.title}</span>
              <span className="catalog-form-name">{form.short}</span>
              <span className="catalog-form-open" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M9 6.5 14.5 12 9 17.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
