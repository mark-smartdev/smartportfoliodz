import { useState, type FormEvent } from "react";
import { ArrowUpRight, Code2, Github, Linkedin, Mail, ArrowRight, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { safeLink, type PortfolioContent, type Project } from "@/lib/portfolio";
export function PortfolioView({
  content,
  projects,
  theme,
  portfolioId,
}: {
  content: PortfolioContent;
  projects: Project[];
  theme: string;
  portfolioId?: string;
}) {
  const names = content.name.split(" ");
  const first = names.shift();
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  async function contact(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!portfolioId) return;
    setBusy(true);
    const form = e.currentTarget;
    const f = new FormData(form);
    const { error } = await supabase.from("portfolio_leads").insert({
      portfolio_id: portfolioId,
      sender_name: String(f.get("name")),
      sender_email: String(f.get("email")),
      message: String(f.get("message")),
    });
    setBusy(false);
    setStatus(
      error
        ? "Your message could not be sent. Please try again."
        : "Thank you! Your message has been sent.",
    );
    if (!error) form.reset();
  }
  return (
    <div
      className="portfolio"
      data-theme={theme}
      data-accent={content.style?.accent ?? "default"}
      data-font={content.style?.font ?? "default"}
      data-radius={content.style?.radius ?? "soft"}
      dir="ltr"
    >
      <nav className="portfolio-nav">
        <div className="portfolio-logo">
          <Code2 /> {content.name.toUpperCase().replace(" ", "/")}
        </div>
        <div className="portfolio-nav-links">
          <a href="#portfolio-about">ABOUT</a>
          <a href="#portfolio-projects">PROJECTS</a>
          <a href="#portfolio-skills">SKILLS</a>
          <a href="#portfolio-contact">CONTACT</a>
        </div>
        <a href="#portfolio-contact" className="portfolio-button portfolio-button-outline">
          LET'S TALK <ArrowUpRight size={9} />
        </a>
      </nav>
      <section className="portfolio-hero">
        {content.avatar && (
          <img
            src={content.avatar}
            alt={content.name}
            className="portfolio-portrait"
            width={768}
            height={1024}
          />
        )}
        <div className="portfolio-hero-copy">
          <div className="portfolio-eyebrow">Hello, I'm</div>
          <h1>
            {first} <span>{names.join(" ")}</span>
          </h1>
          <div className="portfolio-headline">
            {content.headline}
            <span className="text-primary"> |</span>
          </div>
          <p className="portfolio-bio">{content.bio}</p>
          <div className="portfolio-actions">
            <a className="portfolio-button" href="#portfolio-contact">
              HIRE ME <ArrowRight size={11} />
            </a>
            <a className="portfolio-button portfolio-button-outline" href="#portfolio-projects">
              VIEW MY WORK <Code2 size={11} />
            </a>
          </div>
          {content.available && <div className="availability">AVAILABLE FOR FREELANCE</div>}
          <div className="social-row">
            {safeLink(content.github) && (
              <a
                href={safeLink(content.github)}
                aria-label="GitHub"
                target="_blank"
                rel="noreferrer"
              >
                <Github />
              </a>
            )}
            {safeLink(content.linkedin) && (
              <a
                href={safeLink(content.linkedin)}
                aria-label="LinkedIn"
                target="_blank"
                rel="noreferrer"
              >
                <Linkedin />
              </a>
            )}
            {content.email && (
              <a href={`mailto:${content.email}`} aria-label="Email">
                <Mail />
              </a>
            )}
          </div>
        </div>
      </section>
      {content.sections.map((section) => {
        if (section === "about")
          return (
            <section
              className="portfolio-section portfolio-about"
              id="portfolio-about"
              key={section}
            >
              <div>
                <div className="portfolio-eyebrow">A little about me</div>
                <h2>
                  Building digital solutions.
                  <br />
                  Making a difference.
                </h2>
                <p>{content.about}</p>
              </div>
              <div className="self-center">
                <div className="metric-grid">
                  {[
                    [content.years, "Years Experience"],
                    [content.projectCount, "Projects Completed"],
                    [content.clients, "Happy Clients"],
                  ].map(([n, l]) => (
                    <div key={l} className="portfolio-metric">
                      <strong>{n}</strong>
                      <small>{l}</small>
                    </div>
                  ))}
                </div>
                {content.location && (
                  <p className="mt-4 text-center">Based in {content.location}</p>
                )}
              </div>
            </section>
          );
        if (section === "projects")
          return (
            <section className="portfolio-section" id="portfolio-projects" key={section}>
              <div className="portfolio-eyebrow">Selected projects</div>
              <h2>Some of my recent work</h2>
              <div className="portfolio-projects">
                {projects.map((p) => (
                  <article className="portfolio-project" key={p.id}>
                    {p.image_url && (
                      <img
                        src={p.image_url}
                        alt={p.title}
                        width={1024}
                        height={768}
                        loading="lazy"
                      />
                    )}
                    <div className="portfolio-project-body">
                      <div className="flex justify-between gap-2">
                        <h3>{p.title}</h3>
                        {safeLink(p.live_url) && (
                          <a
                            href={safeLink(p.live_url)}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`Open ${p.title}`}
                          >
                            <ArrowUpRight size={13} />
                          </a>
                        )}
                      </div>
                      <p>{p.summary}</p>
                      <div className="mt-3 flex flex-wrap gap-1">
                        {p.tags.map((t) => (
                          <span className="portfolio-tag" key={t}>
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        if (section === "skills")
          return (
            <section className="portfolio-section" id="portfolio-skills" key={section}>
              <div className="portfolio-eyebrow">My toolkit</div>
              <h2>Skills & technologies</h2>
              <div className="portfolio-skills">
                {content.skills.map((s) => (
                  <div key={s} className="portfolio-skill">
                    {s}
                  </div>
                ))}
              </div>
            </section>
          );
        if (section === "services" && content.services.length)
          return (
            <section className="portfolio-section" id="portfolio-services" key={section}>
              <div className="portfolio-eyebrow">What I do</div>
              <h2>My services</h2>
              <div className="portfolio-projects">
                {content.services.map((service, index) => (
                  <article className="portfolio-project portfolio-project-body" key={index}>
                    <Code2 size={24} />
                    <h3 className="mt-3">{service.title}</h3>
                    <p>{service.description}</p>
                    {safeLink(service.url) && (
                      <a
                        href={safeLink(service.url)}
                        className="portfolio-button mt-4"
                        target="_blank"
                        rel="noreferrer"
                      >
                        Let's talk <ArrowUpRight size={12} />
                      </a>
                    )}
                  </article>
                ))}
              </div>
            </section>
          );
        if (section === "testimonials" && content.testimonials.length)
          return (
            <section className="portfolio-section" id="portfolio-testimonials" key={section}>
              <div className="portfolio-eyebrow">Testimonials</div>
              <h2>What clients say</h2>
              <div className="portfolio-projects">
                {content.testimonials.map((item, index) => (
                  <figure className="portfolio-project portfolio-project-body" key={index}>
                    <blockquote className="portfolio-bio">“{item.quote}”</blockquote>
                    <figcaption className="mt-4">
                      <strong className="text-xs">{item.name}</strong>
                      <p>{item.role}</p>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
          );
        if (section === "contact")
          return (
            <section className="portfolio-section" id="portfolio-contact" key={section}>
              <div className="portfolio-eyebrow">Get in touch</div>
              <h2>
                Let's build something
                <br />
                amazing together.
              </h2>
              {portfolioId ? (
                <form onSubmit={contact} className="space-y-3 max-w-md">
                  <div className="grid grid-cols-2 gap-3">
                    <label className="field">
                      <span className="field-label">Your name</span>
                      <input name="name" required maxLength={100} />
                    </label>
                    <label className="field">
                      <span className="field-label">Your email</span>
                      <input name="email" type="email" required maxLength={254} />
                    </label>
                  </div>
                  <label className="field">
                    <span className="field-label">Your project</span>
                    <textarea name="message" required minLength={10} maxLength={5000} />
                  </label>
                  <Button type="submit" disabled={busy}>
                    <Send /> {busy ? "Sending…" : "Send message"}
                  </Button>
                  <p role="status">{status}</p>
                </form>
              ) : content.email ? (
                <a href={`mailto:${content.email}`} className="portfolio-button">
                  {content.email}
                  <ArrowUpRight size={12} />
                </a>
              ) : (
                <div className="portfolio-bio">
                  Open to thoughtful collaborations and ambitious ideas.
                </div>
              )}
            </section>
          );
        return null;
      })}
      <footer className="portfolio-footer">
        <span>
          © {new Date().getFullYear()} {content.name}
        </span>
        <span>Made with Folio Studio ↗</span>
      </footer>
    </div>
  );
}
