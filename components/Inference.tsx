"use client";

import { useState } from "react";
import { site } from "@/lib/content";
import styles from "./Inference.module.css";

/** Contact as a model call. Nothing is submitted anywhere: the button is a
 *  mailto: link prefilled with what the visitor typed. */
export default function Inference() {
  const [idea, setIdea] = useState("");
  const [copied, setCopied] = useState(false);
  const trimmed = idea.trim();

  const mailto = `mailto:${site.email}?subject=${encodeURIComponent("parth.predict() — let's build")}&body=${encodeURIComponent(
    trimmed || "Hi Parth,\n\n",
  )}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="inference" className={`section ${styles.section}`}>
      <div className="wrap">
        <header className="section-head">
          <p className="fig">
            <b>fig. 7</b> — inference
          </p>
          <div>
            <h2 className="h2">
              Run the model
              <br />
              <em>on your problem.</em>
            </h2>
          </div>
        </header>

        <div className={styles.terminal}>
          <div className={styles.bar} aria-hidden="true">
            <span />
            <span />
            <span />
            <p>parth.fit() — python 3.12</p>
          </div>
          <div className={styles.screen}>
            <p className={styles.line}>
              <span className={styles.prompt}>&gt;&gt;&gt;</span> from parth import model
            </p>
            <label htmlFor="idea" className={styles.line}>
              <span className={styles.prompt}>&gt;&gt;&gt;</span> model.predict(
              <span className={styles.str}>&quot;describe what you&apos;re building&quot;</span>)
            </label>
            <textarea
              id="idea"
              className={styles.input}
              rows={3}
              maxLength={600}
              placeholder="An internship, a hackathon team, a startup idea, a research problem…"
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
            />
            <p className={styles.out} aria-live="polite">
              {trimmed ? (
                <>
                  <span className={styles.ok}>→</span> input received ({trimmed.length} chars). Routing to a human. Confidence of a
                  reply: high.
                </>
              ) : (
                <>
                  <span className={styles.muted}># waiting for input…</span>
                </>
              )}
            </p>
            <div className={styles.actions}>
              <a className="btn btn--signal" href={mailto}>
                send to inbox ↗
              </a>
              <button type="button" className="btn" onClick={copy}>
                {copied ? "copied ✓" : site.email}
              </button>
            </div>
          </div>
        </div>

        <ul className={styles.socials}>
          {site.socials.map((s) => (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noreferrer">
                {s.label} ↗
              </a>
            </li>
          ))}
          <li>
            <a href={site.resume} target="_blank" rel="noreferrer">
              Resume (PDF) ↗
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
