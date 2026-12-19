const PROFILE = [
  ["First Name", "Avery"],
  ["Last Name", "North"],
  ["Email", "avery.north@compass.af.mil"],
  ["Role", "Shipment Manager"],
] as const;

export function Profile() {
  return (
    <div className="page-wrap">
      <section className="profile-card">
        <h1>My profile</h1>
        <dl className="profile-fields">
          {PROFILE.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
