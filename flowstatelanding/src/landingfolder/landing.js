import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./landing.css";
import "./product-reel/styles.css";
import { Icon } from "./product-reel/core/Icon.jsx";
import { FeatureCard } from "./product-reel/app/FeatureCard.jsx";
import { FillerWordVisual } from "./product-reel/app/FillerWordVisual.jsx";
import { StarToFlowVisual } from "./product-reel/app/StarToFlowVisual.jsx";

import UploadImg from "../images/resumetointerview.webp";
import grade from "../images/grade.png";
import logo from "../images/flowstatelogo.png";

const COMING_SOON_URL = "/coming-soon";
const SIGNUP_URL = "https://www.withflowstate.app/signuppage";
const LOGIN_URL = "https://www.withflowstate.app/loginpage";
const DEAL_ENDS = "2026-12-01T00:00:00";
const SHOW_RIBBON = true;
const SHOW_STICKY_BAR = true;

// ---- Hero "flow" animation data (cards + SVG lane paths) ----
const RESUMES = [
  "fuad_farhan_resume.pdf", "rayat_chowdhury_resume.pdf", "priya_patel_resume.pdf", "marcus_lee_cv.pdf",
  "sofia_garcia_resume_final.pdf", "daniel_okafor_resume.pdf", "aisha_khan_resume.pdf", "jordan_kim_resume_2026.pdf",
  "zidane_emt_resume.pdf", "wadood_resume_v3.pdf", "emily_chen_resume.pdf", "omar_haddad_resume.pdf",
  "lucas_martin_cv.pdf", "nadia_rahman_resume.pdf", "ayman_ahsan_resume.pdf",
];
const QUESTIONS = [
  "Walk me through how you cut load time by 40%.", "What was your exact role on this project?",
  "You led a team of 4 here — what went wrong first?", "How did you measure that result?",
  "Why that stack and not something simpler?", "Which part of this bullet was you, not the team?",
  "What would you do differently next time?", "Tell me about a challenge at your current job.",
  "How did you handle pushback from your manager?", "What did this internship actually teach you?",
  "Explain this project to someone non-technical.", "What's the hardest bug you fixed here?",
  "Why did you leave this role?", "How did you prioritise with a tight deadline?",
];

const gradeBand = (v) =>
  v < 65 ? ["rgb(220,60,60)", "Needs work"]
  : v < 75 ? ["rgb(220,170,30)", "Fair"]
  : v < 90 ? ["rgb(80,200,140)", "Good"]
  : ["rgb(80,140,255)", "Excellent"];

const scoreCard = (v) => {
  const [ring, band] = gradeBand(v);
  return { kind: "score", value: v, ring, band, wash: ring.replace("rgb", "rgba").replace(")", ",.18)") };
};
const statCard = (value, title, note, ink, rgb) => ({
  kind: "stat", value, title, note, ink, wash: `rgba(${rgb},.16)`, edge: `rgba(${rgb},.4)`,
});
const qCard = (n) => ({ kind: "q", title: QUESTIONS[n % QUESTIONS.length] });

const RIGHT = [
  qCard(0), scoreCard(86), qCard(1), statCard("3", "Filler words", "−6 vs last", "#ffb45c", "255,180,92"),
  qCard(2), statCard("142", "Words per minute", "on pace", "#75a8ff", "117,168,255"), qCard(3), scoreCard(93),
  statCard("4/4", "STAR structure", "complete", "#50c88c", "80,200,140"), qCard(4), scoreCard(71),
  statCard("1.2%", "Filler rate", "low", "#50c88c", "80,200,140"), qCard(5),
  statCard("0", "Drifts", "stayed on topic", "#75a8ff", "117,168,255"), qCard(6),
  statCard("12", "Filler words", "um ×7", "#ffb45c", "255,180,92"),
];

const LEFT_LANE_Y = [64, 162, 282, 378];
const RIGHT_LANE_Y = [72, 176, 268, 372];

const FLOW_PATHS = [
  ...LEFT_LANE_Y.map((y) => `M -300 ${y} L 330 ${y} C 450 ${y} 440 220 532 220`),
  ...RIGHT_LANE_Y.map((y) => `M 668 220 C 760 220 750 ${y} 870 ${y} L 1500 ${y}`),
].map((d, i) => ({ d, dur: "2.2s", delay: (-((i * 0.83) % 2.2)).toFixed(2) + "s" }));

const LEFT_CARDS = [];
LEFT_LANE_Y.forEach((_, i) =>
  [0, 1].forEach((k) => LEFT_CARDS.push({ lane: i, k, title: RESUMES[(i * 2 + k) % RESUMES.length] }))
);

const RIGHT_CARDS = [];
RIGHT_LANE_Y.forEach((_, i) =>
  [0, 1, 2].forEach((k) => RIGHT_CARDS.push({ lane: i, k, ...RIGHT[(i * 3 + k) % RIGHT.length] }))
);

const REVIEWS = [
  {
    name: "Fahad",
    position: "Offered a Sales Professional role",
    quote:
      "Flowstate helped build my confidence when speaking. Usually I stutter in interviews because I overthink and get nervous, but practising with FlowState gave me a safe space for my communication skills. I became less afraid of making mistakes and more confident in my ability to communicate clearly, especially in interviews. If you haven't tried this, I absolutely recommend it. It's affordable too, and simple — never complicated to use.",
  },
  {
    name: "Wadood",
    position: "Offered a Lead Software Engineer role",
    quote:
      "Flowstate really helped me understand how I come across in interviews. What I liked most was how it analysed my answers and showed me what I was communicating well and what wasn't getting across. Looking back at the transcript of my exact words and seeing which parts were strong made the feedback feel really specific and useful.",
  },
  {
    name: "Zidane",
    position: "Offered an Emergency Medical Technician role",
    quote:
      "I didn't want to give Flowstate a chance — I'm in the medical field and thought this was more for CS. But I had an EMT interview coming up. I have my certifications and referrals, but I'm really bad at interviewing and speaking. I used FlowState to improve my speaking and interviewing skills, which helped me land the job.",
  },
  {
    name: "Ayman Ahsan",
    position: "Offered a Lead Software Engineer role",
    quote:
      "FlowState is an amazing product. The practice is rigorous and it will definitely help you. Check it out if you have an interview coming up.",
  },
];

const FAQS = [
  ["Who is FlowState for?", "Anyone new to interviewing, nervous about it, or who struggles with public speaking under pressure."],
  ["What is a resume grill?", "A style of interview where you're asked to explain the experience on your resume, bullet by bullet."],
  ["What is a curveball question?", "A far-fetched question asked to pressure you on the spot. FlowState's curveball interview lets you practise them before the real thing."],
  ["What kinds of interviews does it cover?", "Three styles: modern interviews, resume grill interviews and curveball interviews."],
  ["Do I need a partner?", "No. FlowState is your interviewer, so you can practise any time, alone."],
  ["Is there a free trial?", "Yes — every plan starts with a 3-day free trial and you can cancel anytime."],
  ["How long does the Black Friday price last?", "The 75% off yearly price is available until the countdown ends. Your $27/year rate applies to your first year."],
];

const FEATURES = [
  "Unlimited interview practice sessions",
  "In-depth feedback on every answer",
  "Unlimited STAR method practice",
  "Unlimited filler word practice",
  "Every future feature included",
];

const GRILL_QUESTIONS = [
  "You led a team of 4 here — what went wrong first?",
  "Walk me through how you cut load time by 40%.",
  "Why that stack and not something simpler?",
];

const pad = (n) => String(n).padStart(2, "0");

function useCountdown(target) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const targetMs = useMemo(() => new Date(target).getTime(), [target]);

  return useMemo(() => {
    const diff = Math.max(0, (Number.isNaN(targetMs) ? 0 : targetMs) - now);
    const sec = Math.floor(diff / 1000);
    return {
      d: pad(Math.floor(sec / 86400)),
      h: pad(Math.floor(sec / 3600) % 24),
      m: pad(Math.floor(sec / 60) % 60),
      s: pad(sec % 60),
    };
  }, [now, targetMs]);
}

function Landing() {
  const cd = useCountdown(DEAL_ENDS);

  const dealEndLabel = useMemo(() => {
    const end = new Date(DEAL_ENDS);
    return Number.isNaN(end.getTime())
      ? "soon"
      : end.toLocaleDateString("en-US", { month: "long", day: "numeric" });
  }, []);

  // Floating deal bar appears once the hero has scrolled out of view
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 720);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Hero flow animation: responsive stage scale
  const [windowWidth, setWindowWidth] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth : 1200
  );
  useEffect(() => {
    const onResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  const flowScale = useMemo(
    () => Math.max(0.55, Math.min(1, (windowWidth / 1200) * 0.82)),
    [windowWidth]
  );
  const flowH = Math.round(440 * flowScale);

  // Hero flow animation: cards travel along pre-sampled arc-length paths (rAF, transform/opacity only)
  const stageRef = useRef(null);
  useEffect(() => {
    const cub = (a, b, c, d, t) => {
      const u = 1 - t;
      return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
    };
    const line = (x0, y0, x1, y1) => (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
    const bez = (p) => (t) => [cub(p[0], p[2], p[4], p[6], t), cub(p[1], p[3], p[5], p[7], t)];
    const sampler = (segs) => {
      const pts = [];
      let len = 0;
      let prev = null;
      segs.forEach((f) => {
        for (let j = 0; j <= 80; j++) {
          const [x, y] = f(j / 80);
          if (prev) len += Math.hypot(x - prev[0], y - prev[1]);
          pts.push({ x, y, l: len });
          prev = [x, y];
        }
      });
      return {
        len,
        at(d) {
          let lo = 0;
          let hi = pts.length - 1;
          while (hi - lo > 1) {
            const m = (lo + hi) >> 1;
            if (pts[m].l < d) lo = m;
            else hi = m;
          }
          const a = pts[lo];
          const b = pts[hi];
          const t = b.l === a.l ? 0 : (d - a.l) / (b.l - a.l);
          return [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t];
        },
      };
    };

    const L = LEFT_LANE_Y.map((y) => sampler([line(-340, y, 330, y), bez([330, y, 450, y, 440, 220, 560, 220])]));
    const R = RIGHT_LANE_Y.map((y) => sampler([bez([640, 220, 760, 220, 750, y, 870, y]), line(870, y, 2500, y)]));
    const ease = (t) => t * t * (3 - 2 * t);
    const clamp = (v) => Math.max(0, Math.min(1, v));
    const SPEED = 78;
    const reduce =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sizes = new WeakMap();
    let els = [];
    let lastScan = 0;
    const t0 = performance.now();
    let raf;

    const frame = (now) => {
      const root = stageRef.current;
      if (root && (now - lastScan > 1000 || !els.length)) {
        els = [...root.querySelectorAll("[data-card]")];
        lastScan = now;
        els.forEach((el) => sizes.set(el, [el.offsetWidth, el.offsetHeight]));
      }
      const t = reduce ? 6 : (now - t0) / 1000;
      els.forEach((el) => {
        const side = el.dataset.card;
        const lane = +el.dataset.lane;
        const k = +el.dataset.k;
        const path = (side === "L" ? L : R)[lane];
        if (!path) return;
        const span = side === "L" ? path.len : path.len * 0.78;
        const d =
          (t * SPEED + lane * 173 + (k * span) / (side === "R" ? 3 : 2) + (side === "R" ? 90 : 0)) % span;
        const p = d / path.len;
        const [x, y] = path.at(d);
        let s, o;
        if (side === "L") {
          s = 1 - 0.9 * ease(clamp((p - 0.6) / 0.4));
          o = clamp(p / 0.08) * (1 - ease(clamp((p - 0.86) / 0.14)));
        } else {
          s = 0.1 + 0.9 * ease(clamp(p / 0.24));
          o = clamp(p / 0.06) * (1 - ease(clamp((p - 0.66) / 0.12)));
        }
        const [w, hgt] = sizes.get(el) || [240, 50];
        el.style.transform = `translate3d(${(x - w / 2).toFixed(2)}px,${(y - hgt / 2).toFixed(2)}px,0) scale(${s.toFixed(4)})`;
        el.style.opacity = o.toFixed(3);
      });
      if (!reduce) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    if (reduce) setTimeout(() => requestAnimationFrame(frame), 300);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Yearly price drops from $108 to $27 once pricing scrolls into view
  const pricingRef = useRef(null);
  const [yearlyPrice, setYearlyPrice] = useState(27);
  useEffect(() => {
    const reduce =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = pricingRef.current;
    if (reduce || !el || !("IntersectionObserver" in window)) {
      setYearlyPrice(27);
      return undefined;
    }

    let raf;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const step = (t) => {
          const p = Math.min(1, (t - start) / 900);
          const eased = 1 - Math.pow(1 - p, 3);
          setYearlyPrice(Math.round(108 - 81 * eased));
          if (p < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const [openFaq, setOpenFaq] = useState(0);
  const [expanded, setExpanded] = useState({});
  const navigate = useNavigate();

  const marqueeItems = [...REVIEWS, ...REVIEWS, ...REVIEWS, ...REVIEWS];
  const cdBlocks = [
    { v: cd.d, l: "days" },
    { v: cd.h, l: "hours" },
    { v: cd.m, l: "mins" },
    { v: cd.s, l: "secs" },
  ];

  return (
    <div className="bf-page">
      {SHOW_RIBBON && (
        <a href="#pricing" className="bf-ribbon">
          <span className="bf-ribbon-tag">BLACK FRIDAY</span>
          <span>Yearly plan 75% off — $27 instead of $108</span>
          <span className="bf-ribbon-countdown">
            {cd.d}d {cd.h}h {cd.m}m {cd.s}s
          </span>
          <span className="bf-ribbon-cta">Claim deal →</span>
        </a>
      )}

      <header className="bf-header">
        <div className="bf-header-inner">
          <a href="#top" className="bf-brand">
            <span>FlowState</span>
            <img src={logo} alt="" className="bf-brand-logo" />
          </a>
          <nav className="bf-nav">
            <a href="#how">How it works</a>
            <a href="#drills">Drills</a>
            <a href="#pricing">Pricing</a>
            <a href="#faq">FAQ</a>
          </nav>
          <div className="bf-header-actions">
            <a href={LOGIN_URL} className="bf-btn bf-btn-ghost">
              Log in
            </a>
            <Link to={COMING_SOON_URL} className="bf-btn bf-btn-light">
              Try it free
            </Link>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="bf-hero">
          <div className="bf-hero-bg" aria-hidden="true" />
          <div className="bf-hero-content">
            <h1 className="bf-hero-title">Your first mock interview is free</h1>
            <p className="bf-hero-lead">
              Upload your resume, answer out loud, and get scored instantly.
            </p>
            <div className="bf-hero-cta-wrap">
              <Link to={COMING_SOON_URL} className="bf-btn bf-btn-blue">
                Start free interview
              </Link>
              <div className="bf-hero-checks">
                <span className="bf-hero-check">
                  <span className="bf-check-dot">
                    <svg
                      width="11"
                      height="11"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#fff"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  </span>
                  No credit card required
                </span>
                <span className="bf-hero-check">
                  <span className="bf-check-dot">
                    <svg
                      width="11"
                      height="11"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#fff"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  </span>
                  No sign-up required
                </span>
              </div>
            </div>
          </div>

          <div className="bf-flow-wrap" style={{ height: flowH }} aria-hidden="true">
            <div
              ref={stageRef}
              className="bf-flow-stage"
              style={{ transform: `translateX(-50%) scale(${flowScale})` }}
            >
              <svg width="1200" height="440" viewBox="0 0 1200 440" className="bf-flow-svg">
                {FLOW_PATHS.flatMap((p, i) => [
                  <path key={`bg-${i}`} d={p.d} fill="none" stroke="rgba(255,255,255,.09)" strokeWidth="1.5" />,
                  <path
                    key={`tail-${i}`}
                    data-flow=""
                    d={p.d}
                    fill="none"
                    stroke="#75a8ff"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    pathLength="1000"
                    strokeDasharray="140 860"
                    style={{ opacity: 0.45, animation: `fsDash ${p.dur} linear infinite`, animationDelay: p.delay }}
                  />,
                  <path
                    key={`head-${i}`}
                    data-flow=""
                    d={p.d}
                    fill="none"
                    stroke="#BFD6FF"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    pathLength="1000"
                    strokeDasharray="34 966"
                    style={{ opacity: 1, animation: `fsDashHead ${p.dur} linear infinite`, animationDelay: p.delay }}
                  />,
                ])}
              </svg>

              {LEFT_CARDS.map((c, i) => (
                <div key={`l-${i}`} data-card="L" data-lane={c.lane} data-k={c.k} className="bf-flow-card">
                  <span className="bf-flow-card-icon bf-flow-card-icon--pdf">PDF</span>
                  <span className="bf-flow-card-text">{c.title}</span>
                </div>
              ))}

              {RIGHT_CARDS.map((c, i) => (
                <div key={`r-${i}`} data-card="R" data-lane={c.lane} data-k={c.k} className="bf-flow-card">
                  {c.kind === "q" && (
                    <>
                      <span className="bf-flow-card-icon bf-flow-card-icon--q">“</span>
                      <span className="bf-flow-card-text">{c.title}</span>
                    </>
                  )}
                  {c.kind === "score" && (
                    <>
                      <span
                        className="bf-flow-card-icon bf-flow-card-icon--score"
                        style={{ border: `2px solid ${c.ring}`, background: c.wash }}
                      >
                        {c.value}
                      </span>
                      <span className="bf-flow-card-score-text">
                        <span className="bf-flow-card-text">Speech score</span>
                        <span style={{ color: c.ring }}>{c.band}</span>
                      </span>
                    </>
                  )}
                  {c.kind === "stat" && (
                    <>
                      <span
                        className="bf-flow-card-icon bf-flow-card-icon--stat"
                        style={{ background: c.wash, border: `1px solid ${c.edge}`, color: c.ink }}
                      >
                        {c.value}
                      </span>
                      <span className="bf-flow-card-score-text">
                        <span className="bf-flow-card-text">{c.title}</span>
                        <span className="bf-flow-card-note">{c.note}</span>
                      </span>
                    </>
                  )}
                </div>
              ))}

              <div className="bf-flow-halo bf-flow-halo--1" />
              <div className="bf-flow-halo bf-flow-halo--2" />
              <div className="bf-flow-halo bf-flow-halo--3" />
              <div className="bf-flow-halo bf-flow-halo--4" />
              <div className="bf-flow-logo">
                <img src={logo} alt="" />
              </div>
            </div>
          </div>
        </section>

        <section className="bf-marquee">
          <div className="bf-marquee-track">
            {marqueeItems.map((m, i) => (
              <span className="bf-marquee-item" key={i}>
                <span className="bf-gold">★★★★★</span>
                <span>{m.name} —</span>
                <span className="bf-marquee-position">{m.position}</span>
              </span>
            ))}
          </div>
        </section>

        <section id="how" className="bf-section">
          <div className="bf-section-head bf-section-head--center">
            <span className="bf-eyebrow">HOW IT WORKS</span>
            <h2 className="bf-h2">
              You optimised your resume for ATS. Now you have to talk about it.
            </h2>
          </div>
          <div className="bf-how-grid">
            <article className="bf-how-card">
              <div className="bf-how-visual bf-how-visual--blue">
                <img src={UploadImg} alt="Resume turned into an interview" />
              </div>
              <div className="bf-how-body">
                <span className="bf-how-num">01</span>
                <h3>Upload your resume</h3>
                <p>Drop in the PDF. Every question comes from a bullet you actually wrote.</p>
              </div>
            </article>
            <article className="bf-how-card">
              <div className="bf-how-visual bf-how-visual--chips">
                {GRILL_QUESTIONS.map((q) => (
                  <div className="bf-grill-chip" key={q}>
                    {q}
                  </div>
                ))}
              </div>
              <div className="bf-how-body">
                <span className="bf-how-num">02</span>
                <h3>Get grilled, out loud</h3>
                <p>
                  Resume grill, modern and curveball interviews. No partner needed — FlowState
                  is the interviewer.
                </p>
              </div>
            </article>
            <article className="bf-how-card">
              <div className="bf-how-visual bf-how-visual--gold">
                <img src={grade} alt="Grade history" />
              </div>
              <div className="bf-how-body">
                <span className="bf-how-num">03</span>
                <h3>Get a score and one next step</h3>
                <p>Actionable feedback after every answer, so you practise improving — not guessing.</p>
              </div>
            </article>
          </div>
        </section>

        <section id="drills" className="bf-section">
          <div className="bf-section-head bf-section-head--split">
            <div className="bf-section-head-text">
              <span className="bf-eyebrow">FOCUS DRILLS</span>
              <h2 className="bf-h2">Fix the habits interviewers notice.</h2>
            </div>
            <Link to={COMING_SOON_URL} className="bf-btn bf-btn-outline">
              Try a drill free →
            </Link>
          </div>
          <div className="bf-drills-grid">
            <FeatureCard
              layout="tile"
              title="Filler Word Focus"
              description={'Catches every "um", "uh" and "like" in real time, then drills you until they\'re gone.'}
              icon={<Icon name="message-square-dashed" size={20} />}
              visual={<FillerWordVisual />}
              cta="Start drill"
              onClick={() => navigate(COMING_SOON_URL)}
            />
            <FeatureCard
              layout="tile"
              artTone="purple"
              title="S.T.A.R. Stories"
              description="Turn bullet points into stories. Practise Situation, Task, Action, Result until your answers hold up under pressure."
              icon={<Icon name="star" size={20} />}
              visual={<StarToFlowVisual />}
              cta="Start drill"
              onClick={() => navigate(COMING_SOON_URL)}
            />
          </div>
        </section>

        <section className="bf-section">
          <div className="bf-section-head bf-section-head--center">
            <span className="bf-eyebrow">THEY GOT THE OFFER</span>
            <h2 className="bf-h2">From sales floors to ambulances.</h2>
          </div>
          <div className="bf-testimonials-grid">
            {REVIEWS.map((t, i) => {
              const isExpanded = !!expanded[i];
              const isLong = t.quote.length > 220;
              return (
                <figure className="bf-testimonial-card" key={t.name}>
                  <span className="bf-gold bf-testimonial-stars">★★★★★</span>
                  <blockquote className={isExpanded ? "" : "bf-clamp-5"}>
                    "{t.quote}"
                  </blockquote>
                  {isLong && (
                    <button
                      type="button"
                      className="bf-testimonial-toggle"
                      onClick={() =>
                        setExpanded((prev) => ({ ...prev, [i]: !prev[i] }))
                      }
                    >
                      {isExpanded ? "Show less" : "Read more"}
                    </button>
                  )}
                  <figcaption className="bf-testimonial-foot">
                    <span className="bf-testimonial-name">{t.name}</span>
                    <span className="bf-testimonial-position">{t.position}</span>
                  </figcaption>
                </figure>
              );
            })}
          </div>
          <figure className="bf-founders-panel">
            <blockquote>
              "We'd quiz each other, run mock interviews, and review resumes, but it never
              matched the pressure of the real thing. That's why we built FlowState."
            </blockquote>
            <figcaption>
              <strong>Fuad Farhan &amp; Rayat Chowdhury</strong>
              <span>Founders, FlowState</span>
            </figcaption>
          </figure>
        </section>

        <section id="pricing" className="bf-section bf-section--center" ref={pricingRef}>
          <div className="bf-section-head bf-section-head--center">
            <span className="bf-eyebrow">BLACK FRIDAY PRICING</span>
            <h2 className="bf-h2">A year of practice for less than one coffee a month.</h2>
            <div className="bf-cd-tiles">
              {cdBlocks.map((b) => (
                <span className="bf-cd-tile" key={b.l}>
                  <span className="bf-cd-tile-value">{b.v}</span>
                  <span className="bf-cd-tile-label">{b.l}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="bf-pricing-grid">
            <div className="bf-price-card">
              <div className="bf-price-head">
                <span className="bf-price-plan">Monthly</span>
                <span className="bf-price-row">
                  <span className="bf-price-was">$9</span>
                  <span className="bf-price-now">$4</span>
                  <span className="bf-price-period">/month</span>
                </span>
                <span className="bf-price-note">Black Friday price · 3-day free trial · cancel anytime</span>
              </div>
              <ul className="bf-price-features">
                {FEATURES.map((f) => (
                  <li key={f}>
                    <span>✓</span>
                    {f}
                  </li>
                ))}
              </ul>
              <a href={SIGNUP_URL} className="bf-btn bf-btn-outline bf-btn-full">
                Start monthly
              </a>
            </div>

            <div className="bf-price-card bf-price-card--yearly">
              <span className="bf-price-badge">BLACK FRIDAY · 75% OFF</span>
              <div className="bf-price-head">
                <span className="bf-price-plan bf-price-plan--gold">Yearly</span>
                <span className="bf-price-row">
                  <span className="bf-price-was">$108</span>
                  <span className="bf-price-now">${yearlyPrice}</span>
                  <span className="bf-price-period">/year</span>
                </span>
                <span className="bf-price-note bf-price-note--light">
                  That's <strong>$2.25 a month</strong> · 3-day free trial
                </span>
              </div>
              <ul className="bf-price-features bf-price-features--gold">
                {FEATURES.map((f) => (
                  <li key={f}>
                    <span className="bf-gold">✓</span>
                    {f}
                  </li>
                ))}
              </ul>
              <a href={SIGNUP_URL} className="bf-btn bf-btn-gold bf-btn-full">
                Claim 75% off →
              </a>
            </div>
          </div>
          <p className="bf-pricing-footnote">
            Secure checkout with Stripe · Cancel anytime · Deal ends {dealEndLabel}
          </p>
        </section>

        <section id="faq" className="bf-section bf-section--narrow">
          <h2 className="bf-h2 bf-h2--center">Questions, answered.</h2>
          <div className="bf-faq-list">
            {FAQS.map(([question, answer], i) => {
              const isOpen = openFaq === i;
              return (
                <div className="bf-faq-item" key={question}>
                  <button
                    type="button"
                    className="bf-faq-question"
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                  >
                    {question}
                    <span className="bf-faq-toggle">{isOpen ? "−" : "+"}</span>
                  </button>
                  {isOpen && <p className="bf-faq-answer">{answer}</p>}
                </div>
              );
            })}
          </div>
        </section>

        <section className="bf-section">
          <div className="bf-final-cta">
            <h2>Your next interview is coming. Walk in ready.</h2>
            <p>
              $27 for the whole year. Black Friday ends in{" "}
              <strong>
                {cd.d}d {cd.h}h {cd.m}m
              </strong>
              .
            </p>
            <a href={SIGNUP_URL} className="bf-btn bf-btn-dark bf-btn-lg">
              Start your free trial →
            </a>
            <a href={LOGIN_URL} className="bf-final-cta-login">
              Already have an account? Log in
            </a>
          </div>
        </section>
      </main>

      <footer className="bf-footer">
        <span className="bf-brand bf-brand--footer">
          <span>FlowState</span>
          <img src={logo} alt="" className="bf-brand-logo" />
        </span>
        <nav className="bf-footer-nav">
          <a href="#pricing">Pricing</a>
          <a href="#faq">FAQ</a>
          <a href="https://tally.so/r/7R0EE0">Support us</a>
          <a href={LOGIN_URL}>Log in</a>
        </nav>
        <span className="bf-footer-copy">© 2026 FlowState</span>
      </footer>

      {SHOW_STICKY_BAR && scrolled && (
        <div className="bf-sticky-bar">
          <span>
            <strong className="bf-gold">75% off</strong> yearly · {cd.d}d {cd.h}h {cd.m}m
          </span>
          <a href={SIGNUP_URL} className="bf-btn bf-btn-gold">
            Claim deal
          </a>
        </div>
      )}
    </div>
  );
}

export default Landing;
