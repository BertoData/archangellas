import { Link } from "react-router-dom";
import { SectionHeading } from "../components/common/SectionHeading";
import logo from "../assets/archangel-logo.png";

const processSteps = [
  {
    title: "Collect pressure data",
    copy:
      "Trigger a live scan through the Flask backend and capture the latest pressure payload from the Arduino-connected system."
  },
  {
    title: "Interpret gait and load",
    copy:
      "Translate pressure zones into readable biomechanical insights like arch compression, asymmetry, and stability needs."
  },
  {
    title: "Recommend footwear",
    copy:
      "Map pressure behavior to shoe attributes such as support type, cushioning, geometry, and width availability."
  }
];

export function HomePage() {
  return (
    <div className="page page-home">
      <section className="hero-panel">
        <div className="hero-copy">
          <p className="eyebrow">Smart Foot Pressure Analysis</p>
          <h2>Clear insight from every step.</h2>
          <p className="hero-description">
            ArchAngel presents foot pressure data through a clean, premium interface designed to feel
            simple, readable, and polished.
          </p>
          <div className="cta-row">
            <Link className="button button-primary" to="/scan">
              Start Scan
            </Link>
            <Link className="button button-secondary" to="/dashboard">
              View Dashboard
            </Link>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-logo-frame">
            <img src={logo} alt="ArchAngel logo" className="hero-logo" />
          </div>
          <div className="hero-spotlight" />
          <div className="hero-grid">
            <div className="hero-grid-cell hero-grid-gold" />
            <div className="hero-grid-cell hero-grid-dark" />
            <div className="hero-grid-cell hero-grid-gold" />
            <div className="hero-grid-cell hero-grid-dark" />
            <div className="hero-grid-cell hero-grid-gold" />
            <div className="hero-grid-cell hero-grid-dark" />
          </div>
        </div>
      </section>

      <section className="content-section">
        <SectionHeading
          eyebrow="Workflow"
          title="How ArchAngel works"
          description="A simple flow from scan to interpretation to recommendation."
        />
        <div className="process-grid">
          {processSteps.map((step, index) => (
            <article key={step.title} className="process-card">
              <span>0{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.copy}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
