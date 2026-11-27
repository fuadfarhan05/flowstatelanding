import { useState } from "react";
import { Link } from "react-router-dom";
import "./ComingSoon.css";
import { Icon } from "../landingfolder/product-reel/core/Icon.jsx";

import logo from "../images/flowstatelogo.png";
import productShot from "../images/onboarding-practice.png";

const SIGNUP_URL = "https://www.withflowstate.app/signuppage";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Same Apps Script web app the sticker form posts to (see
// google-apps-script/sticker-claims.gs) — it writes waitlist emails to their
// own "Coming Soon Waitlist" tab in that sheet.
const SHEET_ENDPOINT = process.env.REACT_APP_STICKER_SHEET_URL;

async function submitWaitlistEmail(value) {
  if (!SHEET_ENDPOINT) throw new Error("REACT_APP_STICKER_SHEET_URL is not set");

  // text/plain avoids a CORS preflight, which Apps Script can't answer.
  const response = await fetch(SHEET_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ form: "waitlist", email: value }),
  });
  const result = await response.json();
  if (!result.ok && result.code !== "already_subscribed") {
    throw new Error(result.error || result.code || "Email was not saved");
  }
}

function ComingSoon() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setEmail(e.target.value);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const value = email.trim();
    if (!EMAIL_RE.test(value)) {
      setError(value ? "That email doesn't look right. Check for typos." : "Add your email.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await submitWaitlistEmail(value);
      setDone(true);
    } catch (err) {
      console.error("Waitlist signup failed:", err);
      setError("We couldn't save that. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cs-page">
      <div className="cs-spotlight" aria-hidden="true" />
      <div className="cs-grid" aria-hidden="true" />

      <header className="cs-topbar">
        <Link to="/" className="cs-brand">
          <span>FlowState</span>
          <img src={logo} alt="" className="cs-brand-logo" />
        </Link>
        <Link to="/" className="cs-btn cs-btn-ghost">
          Back to home
        </Link>
      </header>

      <main className="cs-hero">
        <h1 className="cs-title">
          Your first interview
          <br />
          <span className="cs-title-sheen">is on us.</span>
        </h1>
        <p className="cs-subline">Free. Coming soon.</p>

        {!done ? (
          <form className="cs-form-bar" onSubmit={handleSubmit} noValidate>
            <div className="cs-field">
              <input
                type="email"
                className="cs-input"
                placeholder="you@email.com"
                value={email}
                onChange={handleChange}
                aria-invalid={!!error}
                aria-label="Email address"
              />
              {error && <span className="cs-field-error">{error}</span>}
            </div>
            <button type="submit" className="cs-btn cs-btn-primary" disabled={submitting}>
              {submitting ? "Saving…" : "Notify me"}
            </button>
          </form>
        ) : (
          <div className="cs-confirm">
            <span className="cs-confirm-icon">
              <Icon name="check" size={17} />
            </span>
            <span className="cs-confirm-text">You're on the list. We'll ping you the moment it's live.</span>
          </div>
        )}

        <div className="cs-skip">
          <a href={SIGNUP_URL} className="cs-skip-link">
            Don't want to wait? Sign up right now!
          </a>
          <span className="cs-skip-note">(3 day free trial included)</span>
        </div>
      </main>

      <div className="cs-shot-wrap" aria-hidden="true">
        <div className="cs-shot">
          <img src={productShot} alt="" />
          <div className="cs-shot-fade" />
        </div>
      </div>
    </div>
  );
}

export default ComingSoon;
