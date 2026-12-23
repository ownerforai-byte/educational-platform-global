"use client";

import { useState } from "react";
import { VisitorGuideWidget } from "@/components/home/visitor-guide-widget";
import { LEGAL_LINKS } from "@/lib/core/legal-links";
import { NAV_SECTIONS, navMinLevel } from "@/lib/core/navigation";
import { MASTER_BRAND_NAME } from "@/lib/core/platform-brand";
import { SOCIAL_LINKS } from "@/lib/core/social-links";
import "./home-public.css";

const excluded = new Set(["/teachers", "/school", ...LEGAL_LINKS.map(([, href]) => href)]);
const publicItems = NAV_SECTIONS.flatMap(section =>
  section.items.filter(item => !section.ownerOnly && !item.ownerOnly &&
    navMinLevel(item, section) === "guest" && !excluded.has(item.href)),
);
const information = new Set(["/about", "/official-sources", "/contact", "/help", "/sitemap-page", "/parents"]);

function Directory({ menu = false, close }: { menu?: boolean; close?: () => void }) {
  const items = publicItems.filter(item => menu || item.href !== "/plans");
  return (
    <div className="footer-links">
      {["Explore", "Information"].map((title, i) => (
        <div key={title}>
          <span className="footer-heading">{title}</span>
          {items.filter(item => information.has(item.href) === Boolean(i)).map(item => (
            <a key={item.href} href={item.href} onClick={close}>{item.label}</a>
          ))}
        </div>
      ))}
      <div>
        <span className="footer-heading">Your account</span>
        <a href="/signup" onClick={close}>Create account</a>
        <a href="/login" onClick={close}>Sign in</a>
      </div>
      <div>
        <span className="footer-heading">Follow us</span>
        {SOCIAL_LINKS.map(({id, label, href}) => (
          <a key={id} href={href} target="_blank" rel="noopener noreferrer" onClick={close}>
            {label} <ArrowIcon diagonal />
          </a>
        ))}
      </div>
    </div>
  );
}

type StudyLevel = "11" | "12";

const levelDetails: Record<StudyLevel, { title: string; intro: string; resources: string[] }> = {
  "11": {
    title: "Build a clear foundation.",
    intro: "Start with the ideas behind each topic, then use practice to see what is sticking.",
    resources: ["Class 11 subject notes", "Formula sheets and topic practice", "Visuals, diagrams and virtual labs"],
  },
  "12": {
    title: "Bring the whole picture together.",
    intro: "Connect subject notes with past questions and focused revision as you prepare for board exams.",
    resources: ["Class 12 subject notes", "Past-year question banks", "Worked examples and exam practice"],
  },
};

const features = [
  {
    number: "01", href: "#classes",
    title: "Study by the syllabus",
    description: "Class 11 and 12 materials are organised around subjects and topics, so it is easier to know where to begin.",
  },
  {
    number: "02", href: "/how-it-works",
    title: "Practise the method",
    description: "Topic sets, past questions and worked numericals help you test your reasoning, not only recognise an answer.",
  },
  {
    number: "03", href: "/features",
    title: "Make ideas visible",
    description: "Explore formula sheets, mindmaps, diagrams and virtual labs when a concept needs another angle.",
  },
  {
    number: "04", href: "/what-it-has",
    title: "Ask more focused questions",
    description: "Use Verner learning tools to explore a difficult step, then check the explanation against trusted material.",
  },
];

const studySteps = [
  {
    number: "01",
    title: "Choose one outcome",
    description: "Pick a class, subject and topic. Decide what you want to understand or solve.",
  },
  {
    number: "02",
    title: "Learn, then attempt",
    description: "Work through the idea and an example. Then close the answer and try it yourself.",
  },
  {
    number: "03",
    title: "Review and return",
    description: "Note what was unclear, revisit it later, and try a fresh question on the same idea.",
  },
];

const faqs = [
  {
    question: "Is this an official NEB or CDC platform?",
    answer:
      "No. Ravikisan's Platform is an independent study companion and is not affiliated with NEB, CDC or the Government of Nepal. Use official sources for current notices and examination instructions.",
  },
  {
    question: "Who is the platform for?",
    answer:
      "The core study experience is organised for NEB Class 11 and 12 students in Nepal, with notes, practice and learning resources arranged around the curriculum.",
  },
  {
    question: "Can AI guarantee the right answer or an exam result?",
    answer:
      "No. AI explanations and educational content can contain mistakes, and the platform does not promise marks or admission outcomes. Use AI as support, show your own attempt, and verify important information against trusted material.",
  },
  {
    question: "How do I get started?",
    answer:
      "Create an account and sign in to open your study home. Available sections depend on your current plan, so check the platform's access and plan information before using a locked feature.",
  },
];

function ArrowIcon({ diagonal = false }: { diagonal?: boolean }) {
  return diagonal ? (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M5 15 15 5M6 5h9v9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M3.5 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 36 36" fill="none">
        <path d="M6.5 10.5c4.1-.8 8.1.1 11.5 2.8v15c-3.4-2.7-7.4-3.6-11.5-2.8v-15Z" />
        <path d="M29.5 10.5c-4.1-.8-8.1.1-11.5 2.8v15c3.4-2.7 7.4-3.6 11.5-2.8v-15Z" />
        <path d="M18 13.5v14.7M12 7.2h12" />
      </svg>
    </span>
  );
}

export function HomePublic() {
  const [activeLevel, setActiveLevel] = useState<StudyLevel>("11");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [menuOpen, setMenuOpen] = useState(false);

  const [directory, setDirectory] = useState(false);
  const closeMenu = () => {
    setMenuOpen(false);
    setDirectory(false);
  };
  const currentLevel = levelDetails[activeLevel];

  return (
    <>
    <div className="neb-landing" data-testid="public-home">
      <section className="hero" id="top" aria-labelledby="hero-title">
        <div className="hero__image" aria-hidden="true" />
        <div className="hero__shade" aria-hidden="true" />

        <header role="banner" className="site-header"
          onKeyDown={event => { if (event.key === "Escape") closeMenu(); }}
          onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) closeMenu(); }}>
          <div className="site-header__inner shell">
            <a className="brand" href="#top" aria-label="Ravikisan's Platform home" onClick={closeMenu}>
              <BrandMark />
              <span className="brand__words">
                <span>Ravikisan&apos;s</span>
                <span>Platform</span>
              </span>
            </a>

            <nav className={`site-nav${menuOpen ? " site-nav--open" : ""}`} id="primary-navigation" aria-label="Primary public navigation">
              <a href="#toolkit" onClick={closeMenu}>Study tools</a>
              <a href="#approach" onClick={closeMenu}>How it works</a>
              <a href="#about" onClick={closeMenu}>Our approach</a>
              <a href="#faq" onClick={closeMenu}>FAQs</a>
              <button type="button" className="directory-button" aria-controls="public-directory"
                aria-expanded={directory} onClick={() => setDirectory(!directory)}>
                Explore {directory ? "−" : "+"}
              </button>
              <div id="public-directory" role="navigation" aria-label="All public navigation"
                   className="nav-directory" hidden={!directory}>
                <Directory menu close={closeMenu} />
              </div>
              <div className="site-nav__mobile-actions">
                <a href="/login" onClick={closeMenu}>Sign in</a>
                <a className="button button--lime" href="/signup" onClick={closeMenu}>Create account <ArrowIcon /></a>
              </div>
            </nav>

            <div className="site-header__actions">
              <a className="site-header__login" href="/login">Sign in</a>
              <a className="button button--header" href="/signup">
                Create account <ArrowIcon />
              </a>
            </div>

            <button
              className={`menu-toggle${menuOpen ? " menu-toggle--open" : ""}`}
              type="button"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={menuOpen}
              aria-controls="primary-navigation"
              onClick={() => { setDirectory(false); setMenuOpen(!menuOpen); }}
            >
              <span />
              <span />
            </button>
          </div>
        </header>

        <div className="hero__content shell">
          <div className="hero__copy">
            <p className="eyebrow eyebrow--light"><span /> NEB CLASS 11 &amp; 12 · NEPAL</p>
            <h1 id="hero-title" aria-label={MASTER_BRAND_NAME}>Ravikisan&apos;s<br /><em>Platform</em></h1>
            <p className="hero__intro">
              A clearer way to study for NEB. Syllabus-first notes, purposeful practice and learning tools, all in one place.
            </p>
            <div className="hero__actions">
              <a className="button button--lime button--large" href="/signup">
                Create your account <ArrowIcon />
              </a>
              <a className="text-link text-link--light" href="#approach">
                See how it works <span><ArrowIcon /></span>
              </a>
            </div>
          </div>
        </div>

      </section>

      <main>
        <section className="intro-section section-pad" id="intro">
          <div className="shell intro-grid">
            <div>
              <p className="eyebrow eyebrow--dark"><span /> A STUDY HOME FOR +2</p>
              <h2>From the syllabus to a study habit.</h2>
            </div>
            <div className="intro-copy">
              <p>
                Bring notes, practice questions, visuals and focused support into one thoughtful learning space. Choose one topic, understand the reasoning, and return to the parts that need more work.
              </p>
              <a className="text-link text-link--dark" href="/how-it-works">
                Explore the study workflow <span><ArrowIcon /></span>
              </a>
            </div>
          </div>
          <div className="intro-baseline shell" aria-hidden="true">
            <span>CLASS 11</span><span className="intro-baseline__rule" /><span>CLASS 12</span><span className="intro-baseline__rule" /><span>NEPAL</span>
          </div>
        </section>

        <section className="toolkit-section section-pad" id="toolkit" aria-labelledby="toolkit-title">
          <div className="shell">
            <div className="section-heading">
              <div>
                <p className="eyebrow eyebrow--dark"><span /> THE STUDY TOOLKIT</p>
                <h2 id="toolkit-title">Study tools for every topic.</h2>
              </div>
              <p className="section-heading__side-copy">
                Move from an idea to an attempt, then make time to review what is still unclear.
              </p>
            </div>

            <div className="feature-grid">
              {features.map((feature) => (
                <a href={feature.href} className="feature-item" key={feature.number}>
                  <span className="feature-item__number">{feature.number}</span>
                  <div>
                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>
                  </div>
                  <span className="feature-item__arrow" aria-hidden="true"><ArrowIcon diagonal /></span>
                </a>
              ))}
            </div>

            <div className="toolkit-footer">
              <span>Notes · practice · visual learning · Verner study tools</span>
              <a className="text-link text-link--dark" href="/what-it-has">
                See what the platform has <span><ArrowIcon /></span>
              </a>
            </div>
          </div>
        </section>

        <section className="class-section section-pad" id="classes" aria-labelledby="class-title">
          <div className="shell class-grid">
            <div className="class-heading">
              <p className="eyebrow eyebrow--light"><span /> YOUR NEXT STEP</p>
              <h2 id="class-title">Start with your class.</h2>
              <p>Choose a starting point and find a focused way into your study materials.</p>
              <div className="class-tabs" role="tablist" aria-label="Choose your class">
                <button
                  className={activeLevel === "11" ? "class-tab class-tab--active" : "class-tab"}
                  id="class-tab-11"
                  type="button"
                  role="tab"
                  aria-selected={activeLevel === "11"}
                  aria-controls="class-panel"
                  onClick={() => setActiveLevel("11")}
                >
                  Class 11 <ArrowIcon />
                </button>
                <button
                  className={activeLevel === "12" ? "class-tab class-tab--active" : "class-tab"}
                  id="class-tab-12"
                  type="button"
                  role="tab"
                  aria-selected={activeLevel === "12"}
                  aria-controls="class-panel"
                  onClick={() => setActiveLevel("12")}
                >
                  Class 12 <ArrowIcon />
                </button>
              </div>
            </div>

            <div className="class-panel" id="class-panel" role="tabpanel" aria-labelledby={`class-tab-${activeLevel}`} aria-live="polite">
              <p className="class-panel__label">NEB CLASS {activeLevel} / STUDY PATH</p>
              <h3 key={`title-${activeLevel}`}>{currentLevel.title}</h3>
              <p className="class-panel__intro" key={`intro-${activeLevel}`}>{currentLevel.intro}</p>
              <ul className="class-resource-list" key={`list-${activeLevel}`}>
                {currentLevel.resources.map((resource) => (
                  <li key={resource}><span aria-hidden="true">+</span>{resource}</li>
                ))}
              </ul>
              <a className="text-link text-link--light" href="/login">
                Sign in to start studying <span><ArrowIcon /></span>
              </a>
            </div>
          </div>
        </section>

        <section className="approach-section section-pad" id="approach" aria-labelledby="approach-title">
          <div className="shell">
            <div className="section-heading section-heading--approach">
              <div>
                <p className="eyebrow eyebrow--dark"><span /> A SIMPLE STUDY LOOP</p>
                <h2 id="approach-title">A rhythm built around understanding.</h2>
              </div>
              <p className="section-heading__side-copy">
                You do not need every tool at once. One clear goal is enough to begin.
              </p>
            </div>

            <div className="steps-grid">
              {studySteps.map((step) => (
                <article className="step-item" key={step.number}>
                  <span className="step-item__number">{step.number}</span>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </article>
              ))}
            </div>
            <a className="text-link text-link--dark approach-link" href="/how-it-works">
              Read the full study workflow <span><ArrowIcon /></span>
            </a>
          </div>
        </section>

        <section className="trust-section" id="about" aria-labelledby="trust-title">
          <div className="shell trust-grid">
            <div>
              <p className="eyebrow eyebrow--light"><span /> TRANSPARENT BY DESIGN</p>
              <h2 id="trust-title">Independent study support, with clear boundaries.</h2>
            </div>
            <div className="trust-copy">
              <p>
                {MASTER_BRAND_NAME} is independent of NEB, CDC and the Government of Nepal. Check official sources for exam instructions and verify AI explanations against your textbooks.
              </p>
              <a className="text-link text-link--light" href="/official-sources">
                Visit official sources <span><ArrowIcon /></span>
              </a>
            </div>
            <div className="trust-rule" aria-hidden="true"><span>INDEPENDENT PLATFORM</span><span className="trust-rule__line" /><span>NEPAL</span></div>
          </div>
        </section>

        <section className="faq-section section-pad" id="faq" aria-labelledby="faq-title">
          <div className="shell faq-grid">
            <div className="faq-heading">
              <p className="eyebrow eyebrow--dark"><span /> GOOD TO KNOW</p>
              <h2 id="faq-title">A few things to know before you begin.</h2>
              <p>Find out how access works and how to check your study materials.</p>
              <a className="text-link text-link--dark" href="/help">
                Visit the help centre <span><ArrowIcon /></span>
              </a>
            </div>
            <div className="faq-list">
              {faqs.map((faq, index) => {
                const isOpen = openFaq === index;
                return (
                  <article className={`faq-item${isOpen ? " faq-item--open" : ""}`} key={faq.question}>
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`faq-answer-${index}`}
                        onClick={() => setOpenFaq((current) => current === index ? null : index)}
                      >
                        <span>{faq.question}</span>
                        <span className="faq-toggle" aria-hidden="true" />
                      </button>
                    </h3>
                    <div className="faq-answer" id={`faq-answer-${index}`} hidden={!isOpen}>
                      <p>{faq.answer}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="closing-section" aria-labelledby="closing-title">
          <div className="shell closing-content">
            <p className="eyebrow eyebrow--light"><span /> YOUR NEXT STUDY SESSION</p>
            <h2 id="closing-title">Start with one topic.<br /><em>Build from there.</em></h2>
            <p>Choose a subject, set one small goal and get started at your own pace.</p>
            <a className="button button--lime button--large" href="/signup">
              Create your account <ArrowIcon />
            </a>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="shell">
          <div className="footer-main">
            <div className="footer-brand-block">
              <a className="brand brand--footer" href="#top" aria-label="Ravikisan's Platform home">
                <BrandMark />
                <span className="brand__words"><span>Ravikisan&apos;s</span><span>Platform</span></span>
              </a>
              <p>Study resources for NEB Class 11 and 12, organised around the curriculum.</p>
            </div>
            <nav aria-label="Public site directory"><Directory /></nav>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} {MASTER_BRAND_NAME}</span>
            <span className="footer-disclaimer">Independent platform · Not affiliated with NEB or the Government of Nepal.</span>
            <nav aria-label="Legal">
              {LEGAL_LINKS.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
            </nav>
          </div>
        </div>
      </footer>
    </div>
    <VisitorGuideWidget />
    </>
  );
}
