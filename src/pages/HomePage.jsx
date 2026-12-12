import { Link } from "react-router-dom";
import { ArrowDoodle, LoopDoodle, MarkDoodle, SparkDoodle, SquiggleDoodle } from "../components/common/Doodles";
import { useLanguage } from "../hooks/useFlowLanguage";
import "../styles/home.css";
const sandwich = "https://wait-for-the-green-light.lovable.app/__l5e/assets-v1/688a5e41-a2f9-48a3-bca9-9b1b6d260c98/frizer-sandwich.webp";
export default function HomePage() {
  const { t } = useLanguage();
  return (
    <main className="frizer-home">
      <section className="fh-hero">
        <div className="fh-grid">
          <div className="fh-copy">
            <span className="fh-pill">
              FRIZER NOMINATE
            </span>
            <h1 className="fh-title">
              {t.home.line1}
              <span className="fh-accent">
                {t.home.line2}
                <SquiggleDoodle className="fh-underline" />
              </span>
            </h1>
            <p className="fh-body">
              {t.home.body}
            </p>
            <div className="fh-cta-wrap">
              <Link to="/feedback?mode=nomination" className="fh-cta">
                {t.nav.start}
              </Link>
              <ArrowDoodle className="fh-cta-arrow" />
            </div>
          </div>

          {/* The sandwich breaks out of its orange frame so it reads as leaving the page. */}
          <div className="fh-art">
            <div className="fh-frame">
              <div className="fh-inset" />
              <MarkDoodle
                char="!"
                className="fh-bang"
              />
              <MarkDoodle
                char={t.qmark}
                className="fh-question"
              />
              <LoopDoodle className="fh-loop" />
            </div>
            <img
              src={sandwich}
              alt={t.home.alt}
              width={1600}
              height={553}
              fetchPriority="high"
              className="fh-sandwich"
            />
            <SparkDoodle className="fh-spark" />
            <ArrowDoodle className="fh-arrow" />
            <MarkDoodle
              char="!"
              className="fh-wiggle"
            />
            <SquiggleDoodle className="fh-squiggle" />
          </div>
        </div>
      </section>

      <section className="fh-about">
        <SparkDoodle className="fh-about-spark" />
        <LoopDoodle className="fh-about-loop" />
        <div className="fh-about-inner">
          <h2 className="fh-about-title">
            {t.home.about.title}
          </h2>
          <ol className="fh-steps">
            {t.home.about.steps.map((step, i) => (
              <li key={step} className="fh-card">
                <span
                  aria-hidden="true"
                  className="fh-number"
                >
                  {i + 1}
                </span>
                <p className="fh-step-text">
                  {step}
                </p>
              </li>
            ))}
          </ol>
          <p className="fh-closing">
            {t.home.about.closing}
          </p>
        </div>
      </section>
    </main>
  );
}