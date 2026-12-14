import aircraft from "../assets/c17.png";

export function Home() {
  return (
    <div className="page-wrap">
      <section className="home-card">
        <div className="home-copy">
          <h1>Welcome to COMPASS</h1>
          <p className="home-name">Capacity Optimization, Mobility Planning &amp; Allocation Support System</p>
          <span className="home-rule" />
          <p>Plan military shipments, prepare movement documentation, and coordinate the review and approval process within a single, centralized application.</p>
        </div>
        <div className="home-stage">
          <img className="home-aircraft" src={aircraft} alt="Military transport aircraft" />
        </div>
      </section>
    </div>
  );
}
