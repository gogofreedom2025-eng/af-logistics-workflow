import { useDemoUser } from "../userContext";

export function Profile() {
  const { user } = useDemoUser();
  const fields = [
    ["First Name", user.firstName],
    ["Last Name", user.lastName],
    ["Email", user.email],
    ["Role", user.role],
  ] as const;

  return (
    <div className="page-wrap">
      <section className="profile-card">
        <h1>My profile</h1>
        <dl className="profile-fields">
          {fields.map(([label, value]) => (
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
