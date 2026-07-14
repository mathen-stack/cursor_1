import Link from "next/link";

export default function HomePage() {
  return (
    <div className="landing">
      <nav className="landing-nav">
        <span className="brand-mark">TailorCV</span>
        <div className="landing-nav-actions">
          <Link href="/login" className="btn btn-ghost">
            Log in
          </Link>
          <Link href="/profile" className="btn btn-primary">
            Start free
          </Link>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-media" aria-hidden="true" />
        <div className="hero-content">
          <p className="hero-brand">TailorCV</p>
          <h1>One profile. Every job, rewritten.</h1>
          <p>
            Paste a job description, keep your facts honest, and download a
            tailored resume and cover letter in minutes.
          </p>
          <div className="cta-row">
            <Link href="/profile" className="btn btn-primary">
              Build your profile
            </Link>
            <Link href="/job" className="btn btn-secondary">
              I already have a profile
            </Link>
          </div>
        </div>
      </section>

      <section className="landing-strip">
        <article>
          <h2>Profile once</h2>
          <p>
            Capture contact info, three experiences, education, and optional
            certifications.
          </p>
        </article>
        <article>
          <h2>Generate with control</h2>
          <p>
            Set length, tone, template, seniority, and whether ATS keywords come
            first.
          </p>
        </article>
        <article>
          <h2>Edit, then download</h2>
          <p>
            Tweak the draft in a form editor, then export DOCX or PDF for the
            application.
          </p>
        </article>
      </section>
    </div>
  );
}
