import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FormBanner } from "../components/FormBanner";
import { FormSave } from "../components/FormSave";
import { FormStepper, StepperFooter } from "../components/FormStepper";
import { boxIcon, clipboardIcon, listIcon, signIcon, StepHead } from "../components/StepHead";
import { emptyTcmdTrailer, withSavedForm, withTcmd } from "../data/loadPlan";
import { useStore } from "../store/Store";
import type { AirliftPacket, Tcmd, TcmdStop, TcmdTrailer } from "../types/loadPlan";
import { newId } from "../utils/format";

const STEPS = ["Shipment", "In transit", "Receipt", "Trailer"];
const STOP_NUMBERS = ["25", "26", "27"];

export function Form1384() {
  const { id } = useParams();
  const { getLoadPlan, saveLoadPlan } = useStore();
  const plan = id ? getLoadPlan(id) : undefined;

  if (!plan) {
    return (
      <div className="page-wrap">
        <h1>Load plan not found</h1>
        <Link to="/load-plans">Back to load plans</Link>
      </div>
    );
  }

  return <TcmdForm plan={plan} saveLoadPlan={saveLoadPlan} />;
}

function TcmdForm({
  plan,
  saveLoadPlan,
}: {
  plan: AirliftPacket;
  saveLoadPlan: (plan: AirliftPacket) => void;
}) {
  const form = withTcmd(plan.tcmd);
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const savedForm = () => withSavedForm({ ...plan, tcmd: form }, "DD Form 1384", "tcmd");
  const patch = (partial: Partial<Tcmd>) => saveLoadPlan({ ...plan, tcmd: { ...form, ...partial } });
  const updateStop = (index: number, partial: Partial<TcmdStop>) =>
    patch({
      stops: form.stops.map((stop, stopIndex) => (stopIndex === index ? { ...stop, ...partial } : stop)),
    });
  const updateTrailer = (index: number, partial: Partial<TcmdTrailer>) =>
    patch({
      trailers: form.trailers.map((trailer, trailerIndex) => (trailerIndex === index ? { ...trailer, ...partial } : trailer)),
    });

  return (
    <div className="page-wrap soft-form">
      <FormBanner
        title="Transportation Control and Movement Document"
        form="DD Form 1384"
        note="Previous editions may be used."
      />
      <FormStepper steps={STEPS} step={step} onStep={setStep} />

      {step === 0 ? (
        <div className="section-card worksheet-sheet sheet-frame worksheet-grid">
          <StepHead title="Shipment" text="Enter the prime shipment data." icon={clipboardIcon} />
          <div className="worksheet-row cols-tcmd-id">
            <Field id="1384-doc" label="1. Doc id" value={form.docId} onChange={(docId) => patch({ docId })} />
            <Field id="1384-trlr" label="2. Trailer counter" value={form.trailerCtr} onChange={(trailerCtr) => patch({ trailerCtr })} />
            <Field id="1384-consignor" label="3. Consignor" value={form.consignor} onChange={(consignor) => patch({ consignor })} />
            <Field id="1384-commodity" label="4. Commodity special handling" value={form.commodity} onChange={(commodity) => patch({ commodity })} />
          </div>
          <div className="worksheet-row cols-tcmd-air">
            <Field id="1384-air-dim" label="5. Air dimension" value={form.airDim} onChange={(airDim) => patch({ airDim })} />
            <Field id="1384-poe" label="6. POE" value={form.poe} onChange={(poe) => patch({ poe })} />
            <Field id="1384-pod" label="7. POD" value={form.pod} onChange={(pod) => patch({ pod })} />
          </div>
          <div className="worksheet-row cols-tcmd-id">
            <Field id="1384-mode" label="8. Mode" value={form.mode} onChange={(mode) => patch({ mode })} />
            <Field id="1384-pack" label="9. Pack" value={form.pack} onChange={(pack) => patch({ pack })} />
            <Field id="1384-tcn" label="10. Transportation control no." value={form.tcn} onChange={(tcn) => patch({ tcn })} />
            <Field id="1384-consignee" label="11. Consignee" value={form.consignee} onChange={(consignee) => patch({ consignee })} />
          </div>
          <div className="worksheet-row cols-tcmd-pri">
            <Field id="1384-pri" label="12. Priority" value={form.priority} onChange={(priority) => patch({ priority })} />
            <Field id="1384-rdd" label="13. RDD" value={form.rdd} onChange={(rdd) => patch({ rdd })} />
            <Field id="1384-proj" label="14. Project" value={form.project} onChange={(project) => patch({ project })} />
            <Field id="1384-shpd" label="15. Date shipped" type="date" value={form.dateShipped} onChange={(dateShipped) => patch({ dateShipped })} />
            <Field id="1384-eta" label="16. ETA" type="date" value={form.eta} onChange={(eta) => patch({ eta })} />
          </div>
          <div className="worksheet-row cols-tcmd-acct">
            <Field id="1384-tacct" label="17. Transportation account" value={form.transAcct} onChange={(transAcct) => patch({ transAcct })} />
            <Field id="1384-carrier" label="18. Carrier" value={form.carrier} onChange={(carrier) => patch({ carrier })} />
            <Field id="1384-flight" label="19. Flight-truck-voy-doc no." value={form.flightDocNo} onChange={(flightDocNo) => patch({ flightDocNo })} />
            <Field id="1384-ref" label="20. Reference" value={form.ref} onChange={(ref) => patch({ ref })} />
          </div>
          <div className="worksheet-row">
            <Field id="1384-remarks" label="21. Remarks" value={form.remarks} onChange={(remarks) => patch({ remarks })} multiline />
          </div>
          <div className="worksheet-row cols-3">
            <Field id="1384-pieces" label="22. Pieces" value={form.pieces} onChange={(pieces) => patch({ pieces })} />
            <Field id="1384-weight" label="23. Weight" value={form.weight} onChange={(weight) => patch({ weight })} />
            <Field id="1384-cube" label="24. Cube" value={form.cube} onChange={(cube) => patch({ cube })} />
          </div>
        </div>
      ) : null}

      {step === 1 ? (
        <>
          <div className="section-card worksheet-sheet sheet-frame worksheet-grid">
            <StepHead title="In transit" icon={listIcon} />
            <StopFields index={0} stop={form.stops[0]} onChange={(partial) => updateStop(0, partial)} />
          </div>
          {form.stops.slice(1).map((stop, index) => (
            <div className="sheet-block worksheet-grid transit-block" key={STOP_NUMBERS[index + 1]}>
              <StopFields index={index + 1} stop={stop} onChange={(partial) => updateStop(index + 1, partial)} />
            </div>
          ))}
        </>
      ) : null}

      {step === 2 ? (
        <div className="section-card worksheet-sheet sheet-frame worksheet-grid">
          <StepHead title="Receipt" text="Enter who received the shipment and its condition." icon={signIcon} />
          <div className="worksheet-row cols-2">
            <Field id="1384-receipt-consignee" label="28. Consignee" value={form.receiptConsignee} onChange={(receiptConsignee) => patch({ receiptConsignee })} />
            <div className="worksheet-cell">
              <label className="worksheet-label" htmlFor="1384-received">
                29. Date received/offered
              </label>
              <input
                id="1384-received"
                className="usa-input"
                type="date"
                value={form.dateReceived}
                onChange={(event) => patch({ dateReceived: event.target.value })}
              />
              <label className="worksheet-label" htmlFor="1384-receipt-sign">
                Signature
              </label>
              <input
                id="1384-receipt-sign"
                className="usa-input"
                value={form.receiptSignature}
                onChange={(event) => patch({ receiptSignature: event.target.value })}
              />
            </div>
          </div>
          <div className="worksheet-row cols-2">
            <Field id="1384-condition" label="30. Condition" value={form.condition} onChange={(condition) => patch({ condition })} />
          </div>
          <div className="worksheet-row">
            <Field id="1384-receipt-remarks" label="31. Remarks" value={form.receiptRemarks} onChange={(receiptRemarks) => patch({ receiptRemarks })} multiline />
          </div>
        </div>
      ) : null}

      {step === 3 ? (
        <>
          {form.trailers.map((trailer, index) => (
            <TrailerCard key={trailer.id} trailer={trailer} index={index} onChange={(partial) => updateTrailer(index, partial)} />
          ))}
          <div className="actions-row">
            <button type="button" className="usa-button stepper-add" onClick={() => patch({ trailers: [...form.trailers, emptyTcmdTrailer()] })}>
              Add trailer
            </button>
            {form.trailers.length > 1 ? (
              <button type="button" className="usa-button stepper-remove" onClick={() => patch({ trailers: form.trailers.slice(0, -1) })}>
                Remove trailer
              </button>
            ) : null}
          </div>
        </>
      ) : null}

      <StepperFooter step={step} count={STEPS.length} onStep={setStep}>
        <FormSave
          className="stepper-save"
          onSave={() =>
            saveLoadPlan({
              ...savedForm(),
              status: "draft",
              submittedAt: "",
              returnedAt: "",
            })
          }
          onSubmit={() => {
            const at = new Date().toISOString();
            saveLoadPlan({
              ...savedForm(),
              status: "submitted",
              submittedAt: at,
              returnedAt: "",
              audit: [...plan.audit, { id: newId("audit"), kind: "submitted", author: plan.userName || "Unknown", text: "", at }],
            });
            navigate("/shipments");
          }}
        />
      </StepperFooter>
    </div>
  );
}

function StopFields({
  index,
  stop,
  onChange,
}: {
  index: number;
  stop: TcmdStop;
  onChange: (partial: Partial<TcmdStop>) => void;
}) {
  const block = STOP_NUMBERS[index];
  return (
    <>
      <div className="worksheet-row cols-4">
        <Field id={`1384-${index}-point`} label={`${block}a. Transship point`} value={stop.transshipPoint} onChange={(transshipPoint) => onChange({ transshipPoint })} />
        <Field id={`1384-${index}-rec`} label={`${block}b. Date received`} type="date" value={stop.dateRec} onChange={(dateRec) => onChange({ dateRec })} />
        <Field id={`1384-${index}-bay`} label={`${block}c. Bay or warehouse`} value={stop.bayWhse} onChange={(bayWhse) => onChange({ bayWhse })} />
        <Field id={`1384-${index}-shpd`} label={`${block}d. Date shipped`} type="date" value={stop.dateShpd} onChange={(dateShpd) => onChange({ dateShpd })} />
      </div>
      <div className="worksheet-row cols-4">
        <Field id={`1384-${index}-mode`} label={`${block}e. Mode carrier`} value={stop.modeCarrier} onChange={(modeCarrier) => onChange({ modeCarrier })} />
        <Field id={`1384-${index}-doc`} label={`${block}f. Flight, truck, or voyage document number`} value={stop.flightDocNo} onChange={(flightDocNo) => onChange({ flightDocNo })} />
        <Field id={`1384-${index}-ref`} label={`${block}g. Reference`} value={stop.ref} onChange={(ref) => onChange({ ref })} />
        <Field id={`1384-${index}-stow`} label={`${block}h. Stow location`} value={stop.stowLoc} onChange={(stowLoc) => onChange({ stowLoc })} />
      </div>
      <div className="worksheet-row cols-3">
        <Field id={`1384-${index}-split`} label={`${block}i. Split`} value={stop.split} onChange={(split) => onChange({ split })} />
        <Field id={`1384-${index}-cond`} label={`${block}j. Condition`} value={stop.condition} onChange={(condition) => onChange({ condition })} />
        <Field id={`1384-${index}-sign`} label={`${block}k. Signature-remarks`} value={stop.signatureRemarks} onChange={(signatureRemarks) => onChange({ signatureRemarks })} />
      </div>
    </>
  );
}

function TrailerCard({
  trailer,
  index,
  onChange,
}: {
  trailer: TcmdTrailer;
  index: number;
  onChange: (partial: Partial<TcmdTrailer>) => void;
}) {
  const id = trailer.id;
  return (
    <div className="section-card worksheet-sheet sheet-frame worksheet-grid">
      <StepHead title={`Trailer ${index + 1}`} text="Enter the trailer or container data." icon={boxIcon} />
      <div className="worksheet-row cols-4">
        <Field id={`${id}-doc`} label="32. Doc id" value={trailer.docId} onChange={(docId) => onChange({ docId })} />
        <Field id={`${id}-container`} label="33. Trailer-container" value={trailer.container} onChange={(container) => onChange({ container })} />
        <Field id={`${id}-consignor`} label="34. Consignor" value={trailer.consignor} onChange={(consignor) => onChange({ consignor })} />
        <Field id={`${id}-abbr`} label="Commodity abbreviation" value={trailer.commAbbr} onChange={(commAbbr) => onChange({ commAbbr })} />
      </div>
      <div className="worksheet-row cols-4">
        <Field id={`${id}-other`} label="Other" value={trailer.consignorOther} onChange={(consignorOther) => onChange({ consignorOther })} />
        <Field id={`${id}-commodity`} label="35. Commodity special handling" value={trailer.commodity} onChange={(commodity) => onChange({ commodity })} />
        <Field id={`${id}-voy`} label="36. Voyage number" value={trailer.voyNo} onChange={(voyNo) => onChange({ voyNo })} />
        <Field id={`${id}-air`} label="36a. Air dimension" value={trailer.airDim} onChange={(airDim) => onChange({ airDim })} />
      </div>
      <div className="worksheet-row cols-4">
        <Field id={`${id}-poe`} label="36b. POE" value={trailer.poe} onChange={(poe) => onChange({ poe })} />
        <Field id={`${id}-pod`} label="37. POD" value={trailer.pod} onChange={(pod) => onChange({ pod })} />
        <Field id={`${id}-mode`} label="38. Mode" value={trailer.mode} onChange={(mode) => onChange({ mode })} />
        <Field id={`${id}-pack`} label="39. Type pack" value={trailer.typePack} onChange={(typePack) => onChange({ typePack })} />
      </div>
      <div className="worksheet-row cols-3">
        <Field id={`${id}-tcn`} label="40. Transportation control number" value={trailer.tcn} onChange={(tcn) => onChange({ tcn })} />
        <Field id={`${id}-consignee`} label="41. Consignee" value={trailer.consignee} onChange={(consignee) => onChange({ consignee })} />
        <Field id={`${id}-pri`} label="42. Priority" value={trailer.priority} onChange={(priority) => onChange({ priority })} />
      </div>
      <div className="worksheet-row">
        <Field id={`${id}-remarks`} label="43. Remarks and/or" value={trailer.remarks} onChange={(remarks) => onChange({ remarks })} multiline />
      </div>
      <div className="worksheet-row cols-even-5">
        <Field id={`${id}-rdd`} label="43a. RDD" value={trailer.rdd} onChange={(rdd) => onChange({ rdd })} />
        <Field id={`${id}-proj`} label="43b. Project" value={trailer.project} onChange={(project) => onChange({ project })} />
        <Field id={`${id}-stow`} label="43c. Stow location" value={trailer.stowLoc} onChange={(stowLoc) => onChange({ stowLoc })} />
        <Field id={`${id}-shpd`} label="Date shipped" type="date" value={trailer.shipped} onChange={(shipped) => onChange({ shipped })} />
        <Field id={`${id}-eta`} label="43d. ETA" type="date" value={trailer.eta} onChange={(eta) => onChange({ eta })} />
      </div>
      <div className="worksheet-row cols-4">
        <Field id={`${id}-tac`} label="43e. Tac" value={trailer.tac} onChange={(tac) => onChange({ tac })} />
        <Field id={`${id}-extra`} label="44. Additional remarks or" value={trailer.additionalRemarks} onChange={(additionalRemarks) => onChange({ additionalRemarks })} />
        <Field id={`${id}-pieces`} label="44a. Pieces" value={trailer.pieces} onChange={(pieces) => onChange({ pieces })} />
        <Field id={`${id}-weight`} label="44b. Weight" value={trailer.weight} onChange={(weight) => onChange({ weight })} />
      </div>
      <div className="worksheet-row">
        <Field id={`${id}-cube`} label="44c. Cube" value={trailer.cube} onChange={(cube) => onChange({ cube })} />
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  note,
  value,
  onChange,
  type = "text",
  multiline = false,
}: {
  id: string;
  label: string;
  note?: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  multiline?: boolean;
}) {
  return (
    <div className="worksheet-cell">
      <label className="worksheet-label" htmlFor={id}>
        {label}
        {note ? <span className="worksheet-unit"> {note}</span> : null}
      </label>
      {multiline ? (
        <textarea id={id} className="usa-textarea" rows={3} value={value} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input
          id={id}
          className="usa-input"
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </div>
  );
}
