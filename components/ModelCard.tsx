import { site } from "@/lib/content";
import styles from "./ModelCard.module.css";

const rows: [string, string][] = [
  ["model", "parth-pawar"],
  ["architecture", "B.Tech AI & ML · Vijaybhoomi University · class of 2028"],
  ["trained on", "Akola → Yavatmal → Karjat → Pune"],
  ["intended use", "internships, hackathon teams, hard problems worth shipping"],
  ["known limitations", "still training: loss > 0"],
  ["license", "open to collaboration"],
];

export default function ModelCard() {
  return (
    <footer className={styles.footer}>
      <div className="wrap">
        <p className="fig">
          <b>appendix</b> — model card
        </p>
        <dl className={styles.card}>
          {rows.map(([k, v]) => (
            <div key={k} className={styles.row}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <div className={styles.base}>
          <p className={styles.big}>
            {site.handle}
          </p>
          <p className="fig">
            Built by hand in Pune. No template, no 3D library: the portrait is 2,600 points and one clustering algorithm.
          </p>
        </div>
      </div>
    </footer>
  );
}
