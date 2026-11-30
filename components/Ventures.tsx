import D2C from "./diagrams/D2C";
import FundNexus from "./diagrams/FundNexus";
import Processes from "./Processes";
import Reveal from "./Reveal";
import UnitKpis from "./UnitKpis";
import { ventures } from "@/lib/content";
import styles from "./Ventures.module.css";

const DIAGRAM: Record<string, { Comp: () => React.JSX.Element; caption: string }> = {
  FundNexus: { Comp: FundNexus, caption: "Intros flow from startups to investors; matched nodes stay lit." },
  "Campus D2C": { Comp: D2C, caption: "Orders pop up in rooms, runners deliver from the store, rooms tick green." },
};

export default function Ventures() {
  return (
    <section id="processes" className={`section ${styles.section}`}>
      <div className="wrap">
        <header className="section-head">
          <p className="fig">
            <b>fig. 5</b> — in production
          </p>
          <div>
            <h2 className="h2">
              Models are nice.
              <br />
              <em>Customers are nicer.</em>
            </h2>
            <p className="lede">
              Two companies where the feedback loop is people, not a validation set. Founder at one, operator at the other,
              building both while studying AI.
            </p>
          </div>
        </header>

        <UnitKpis />

        <div className={styles.grid}>
          {ventures.map((v, i) => {
            const d = DIAGRAM[v.name];
            return (
              <Reveal as="article" key={v.name} index={i} className={`panel ${styles.venture}`} threshold={0.1}>
                <header className={styles.vHead}>
                  <span className="live">serving since {v.since}</span>
                  <span className="fig">{v.role}</span>
                </header>
                <div className={styles.vTitle}>
                  <h3>{v.name}</h3>
                  <p>{v.line}</p>
                </div>
                <figure className={styles.vViz}>
                  {d && <d.Comp />}
                  <figcaption className="fig">
                    <b>fig. 5.{i + 1}</b> — {d?.caption}
                  </figcaption>
                </figure>
                <footer className={styles.vFoot}>
                  <dl>
                    {v.kpis.map((k) => (
                      <div key={k.k}>
                        <dd>{k.v}</dd>
                        <dt className="fig">{k.k}</dt>
                      </div>
                    ))}
                  </dl>
                  <a className="btn btn--signal" href={v.href} target="_blank" rel="noreferrer">
                    {v.href.replace("https://", "")} ↗
                  </a>
                </footer>
              </Reveal>
            );
          })}
        </div>

        <div className={styles.psWrap}>
          <p className="fig">
            <b>fig. 5.3</b> — experience, as running processes
          </p>
          <Processes />
        </div>
      </div>
    </section>
  );
}
