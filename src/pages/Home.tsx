import { Link } from "react-router-dom";
import aircraft from "../assets/c17.png";
import { useDemoUser } from "../userContext";

export function Home() {
  const { user } = useDemoUser();
  return (
    <div className="page-wrap">
      <section className="home-card">
        <div className="home-copy">
          <h1>Welcome to COMPASS</h1>
          <p className="home-name">Capacity Optimization, Mobility Planning &amp; Allocation Support System</p>
          <span className="home-rule" />
          <p>Plan military shipments, prepare movement documentation, and coordinate the review and approval process within a single, centralized application.</p>
          <Link className="home-shipments" to={user.homePath}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 13.2 21 4.5l-7.2 15.2-2.4-5.2L3 13.2z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
            {user.homeLabel}
          </Link>
        </div>
        <div className="home-stage">
          <img className="home-aircraft" src={aircraft} alt="Military transport aircraft" />
        </div>
      </section>
    </div>
  );
}
