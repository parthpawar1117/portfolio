import type { ComponentType } from "react";
import { alsoBuilt, experiments } from "@/lib/content";
import BagMove from "./diagrams/BagMove";
import CampusFix from "./diagrams/CampusFix";
import Eeg from "./diagrams/Eeg";
import FeeReflex from "./diagrams/FeeReflex";
import Featherweight from "./diagrams/Featherweight";
import LibraIq from "./diagrams/LibraIq";
import Mask from "./diagrams/Mask";
import QuantumVault from "./diagrams/QuantumVault";
import RedList from "./diagrams/RedList";
import Sentinel from "./diagrams/Sentinel";
import VoiceLens from "./diagrams/VoiceLens";
import Ward from "./diagrams/Ward";
import Reveal from "./Reveal";
import styles from "./Experiments.module.css";

/** Each run gets a live diagram of its real mechanism. */
const DIAGRAMS: Record<string, { Comp: ComponentType; caption: string }> = {
  "crypto-red-list": {
    Comp: RedList,
    caption: "Calibration on the years the model never saw: predicted chance of vanishing vs how many coins actually vanished, per IUCN category.",
  },
  voicelens: {
    Comp: VoiceLens,
    caption: "A voice note reaches the glasses as text in about 0.2 s; the spoken reply goes out in the sender's format after a 5 s undo.",
  },
  wardpulse: {
    Comp: Ward,
    caption: "One simulated hour of a slowly deteriorating patient: the trend alarm fires 18.5 min before a naive HR > 110 monitor, and disturbed readings are held.",
  },
  quantumvault: {
    Comp: QuantumVault,
    caption: "The covenant hashes each of the 67 revealed chains to its end, folds them into a root, checks the commitment, then rotates the key.",
  },
  "featherweight-locks": {
    Comp: Featherweight,
    caption: "A junk gate, then one lock per column, each touching only its own column. Right: real per-column repair rates against the stock team.",
  },
  "why-did-my-bag-move": {
    Comp: BagMove,
    caption: "Each API call gets an evidence ID, then the move is split with β×M, S−M and a residual that sums exactly.",
  },
  feereflex: {
    Comp: FeeReflex,
    caption: "The hooked pool lags the lead pool until the reactive callback lands (~2 s). Meanwhile arbitrage pays the dynamic fee.",
  },
  cybersentinel: {
    Comp: Sentinel,
    caption: "Six passive scanners run in turn against the project's local test bench; the weighted posture index updates live.",
  },
  "eeg-analysis": {
    Comp: Eeg,
    caption: "Every 1 s window becomes a point in feature space; the decision-tree surrogate turns the clusters into a readable rule.",
  },
  libraiq: {
    Comp: LibraIq,
    caption: "Records flow through the five compared classifiers into High, Medium and Low demand.",
  },
  campusfix: {
    Comp: CampusFix,
    caption: "Left: 18 ideas sorted with MoSCoW into a 4-feature MVP. Right: the tree test, where all 5 students found the task.",
  },
  advancemask: {
    Comp: Mask,
    caption: "Each particle is captured with the reported protection probability; the running rate converges on 76.42%.",
  },
};

export default function Experiments() {
  return (
    <section id="experiments" className="section">
      <div className="wrap">
        <header className="section-head">
          <p className="fig">
            <b>fig. 4</b> — experiment tracker
          </p>
          <div>
            <h2 className="h2">
              Twelve runs.
              <br />
              <em>Every diagram is running.</em>
            </h2>
            <p className="lede">
              Strongest first. Each panel runs a small live simulation of how the project actually works. Inputs marked
              simulated are illustrative; the numbers in the metric tiles are real.
            </p>
          </div>
        </header>

        <div className={styles.runs}>
          {experiments.map((e, i) => {
            const d = DIAGRAMS[e.slug];
            return (
              <Reveal as="article" key={e.slug} id={e.slug} className={`panel ${styles.run}`} threshold={0.08}>
                <header className={styles.head}>
                  <span className={styles.runId}>{e.run}</span>
                  <span className={styles.status} data-status={e.status}>
                    {e.status}
                  </span>
                  <span className="fig">{e.tag}</span>
                  <span className={`fig ${styles.year}`}>{e.year}</span>
                </header>

                <div className={styles.body}>
                  <figure className={styles.viz}>
                    {d && <d.Comp />}
                    <figcaption className="fig">
                      <b>fig. 4.{i + 1}</b> — {d?.caption}
                    </figcaption>
                  </figure>

                  <div className={styles.info}>
                    <h3 className={styles.title}>{e.name}</h3>
                    <p className={styles.summary}>{e.summary}</p>
                    <dl className={styles.metrics}>
                      {e.metrics.map((m) => (
                        <div key={m.k}>
                          <dt className="fig">{m.k}</dt>
                          <dd>{m.v}</dd>
                        </div>
                      ))}
                    </dl>
                    <ol className={styles.notes}>
                      {e.notes.map((n) => (
                        <li key={n}>{n}</li>
                      ))}
                    </ol>
                    <div className={styles.stack}>
                      {e.stack.map((s) => (
                        <span key={s} className="chip">
                          {s}
                        </span>
                      ))}
                    </div>
                    {(e.site || e.repo) && (
                      <div className={styles.links}>
                        {e.site && (
                          <a className="btn btn--signal" href={e.site} target="_blank" rel="noreferrer">
                            live demo ↗
                          </a>
                        )}
                        {e.repo && (
                          <a className="btn" href={e.repo} target="_blank" rel="noreferrer">
                            source ↗
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        <p className={`fig ${styles.also}`}>
          also built:{" "}
          {alsoBuilt.map((a, i) => (
            <span key={a.name}>
              {a.href ? (
                <a href={a.href} target="_blank" rel="noreferrer">
                  {a.name}
                </a>
              ) : (
                <b>{a.name}</b>
              )}{" "}
              — {a.line}
              {i < alsoBuilt.length - 1 ? " · " : ""}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
