"use client";
import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Github, ExternalLink, Globe, Layers } from "lucide-react";
import Image from "next/image";
import {
  about,
  skills,
  profile,
  timeline as defaultTimeline,
  certificates as defaultCertificates,
  type Project,
  type ExperienceItem,
  type CertificateItem,
  type CustomLink,
} from "@/data/site";
import Lightbox from "@/components/Lightbox";

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <motion.section
      id={id}
      className="sec wrap"
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6 }}
    >
      <h2>{title}</h2>
      {children}
    </motion.section>
  );
}

export function Marquee() {
  const all = Array.from(new Set(skills.flatMap((g) => g.items)));
  return (
    <div className="marquee" aria-hidden="true">
      <div className="track">
        {[...all, ...all].map((s, i) => (
          <span key={i}>{s}</span>
        ))}
      </div>
    </div>
  );
}

export function About() {
  return (
    <Section id="about" title="About">
      <div className="two">
        <p className="lead">
          I&apos;m Võ Viết Minh, a fourth-year Software Engineering student and Full-stack Developer, open to Intern /
          Fresher roles. I build products end to end, from user interfaces to APIs, databases and deployment, and
          I&apos;m going deeper into AI (RAG, LLMs, speech recognition) and IoT.
        </p>
        <dl className="facts">
          {about.map((a) => (
            <div key={a.t} className="card">
              <dt>{a.t}</dt>
              <dd>{a.d}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}

export function Skills() {
  return (
    <Section id="skills" title="Skills">
      <div className="grid">
        {skills.map((g) => (
          <div key={g.group} className="card">
            <h3>{g.group}</h3>
            <ul className="chips">
              {g.items.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

function ProjectLinks({ p, compact = false }: { p: Project; compact?: boolean }) {
  const extraLinks = Array.isArray(p.links) ? p.links : [];

  return (
    <div className="links2">
      {p.repo ? (
        <a href={p.repo} target="_blank" rel="noreferrer" className="link-item">
          <Github size={15} /> GitHub
        </a>
      ) : (
        <span className="muted">GitHub: Private</span>
      )}

      {p.demo ? (
        <a href={p.demo} target="_blank" rel="noreferrer" className="link-item">
          <Globe size={15} /> Live Demo
        </a>
      ) : (
        <span className="muted">Demo: Not public</span>
      )}

      {/* Compact summary on the card when there are extra links */}
      {compact && extraLinks.length > 0 && (
        <span className="extra-links-summary" title={extraLinks.map((l) => l.label).join(", ")}>
          <Layers size={13} /> +{extraLinks.length} demos/docs
        </span>
      )}

      {/* Full list inside the modal */}
      {!compact &&
        extraLinks.map((link: CustomLink, idx: number) => (
          <a
            key={`${link.url}-${idx}`}
            href={link.url}
            target="_blank"
            rel="noreferrer"
            className="link-item highlight"
          >
            <ExternalLink size={15} /> {link.label}
          </a>
        ))}
    </div>
  );
}

export function Projects({ list }: { list: Project[] }) {
  const [sel, setSel] = useState<Project | null>(null);
  const [zoomImg, setZoomImg] = useState<{ src: string; alt: string; title?: string } | null>(null);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (zoomImg) {
          setZoomImg(null);
        } else if (sel) {
          setSel(null);
        }
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [sel, zoomImg]);

  return (
    <Section id="projects" title="Projects">
      <div className="grid proj">
        {list.map((p) => (
          <motion.article
            key={p.id ?? p.slug}
            className="card"
            whileHover={{ y: -6 }}
            transition={{ duration: 0.2 }}
          >
            {p.image && (
              <div
                className="pimg-wrap"
                role="button"
                tabIndex={0}
                onClick={() => setSel(p)}
                onKeyDown={(e) => e.key === "Enter" && setSel(p)}
                aria-label={`View details of ${p.name}`}
              >
                <Image
                  src={p.image}
                  alt={`${p.name} cover image`}
                  width={800}
                  height={450}
                  className="pimg"
                  unoptimized
                />
              </div>
            )}
            <h3>{p.name}</h3>
            <p>{p.summary}</p>
            <ul className="chips">
              {p.tech.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <ProjectLinks p={p} compact />
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="btn"
              onClick={() => setSel(p)}
            >
              View details
            </motion.button>
          </motion.article>
        ))}
      </div>

      {/* Project detail modal */}
      <AnimatePresence>
        {sel && (
          <motion.div
            className="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSel(null)}
          >
            <motion.div
              className="modal project-detail-modal"
              role="dialog"
              aria-modal="true"
              aria-label={sel.name}
              initial={{ y: 25, scale: 0.94, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 16, scale: 0.96, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 320 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="close"
                aria-label="Close details"
                onClick={() => setSel(null)}
                autoFocus
              >
                <X />
              </button>

              {/* Cover image */}
              {sel.image && (
                <div
                  className="modal-cover-wrap"
                  onClick={() =>
                    setZoomImg({
                      src: sel.image as string,
                      alt: `${sel.name} cover image`,
                      title: sel.name,
                    })
                  }
                  title="Click to enlarge the cover image"
                >
                  <Image
                    src={sel.image}
                    alt={`${sel.name} screenshot`}
                    width={800}
                    height={450}
                    className="pimg zoomable"
                    unoptimized
                  />
                  <span className="zoom-hint">Enlarge image</span>
                </div>
              )}

              {/* Extra image gallery */}
              {sel.images && sel.images.length > 0 && (
                <div className="project-gallery-section">
                  <h4>Project gallery ({sel.images.length})</h4>
                  <div className="project-gallery-grid">
                    {sel.images.map((imgUrl, i) => (
                      <button
                        key={`${imgUrl}-${i}`}
                        type="button"
                        className="gallery-thumb-btn"
                        onClick={() =>
                          setZoomImg({
                            src: imgUrl,
                            alt: `${sel.name} illustration ${i + 1}`,
                            title: `${sel.name} - Image ${i + 1}`,
                          })
                        }
                        title="Click to view a larger image"
                      >
                        <Image
                          src={imgUrl}
                          alt={`${sel.name} demo image ${i + 1}`}
                          width={200}
                          height={120}
                          className="gallery-thumb"
                          unoptimized
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <h3>{sel.name}</h3>
              <p>{sel.summary}</p>

              <h4>Role</h4>
              <p>{sel.role || "Coming soon"}</p>

              <h4>Tech stack</h4>
              <ul className="chips">
                {sel.tech.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>

              <h4>Key features</h4>
              <ul className="feat">
                {sel.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>

              <h4>Links &amp; demos</h4>
              <ProjectLinks p={sel} compact={false} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightbox for large images */}
      <Lightbox
        src={zoomImg?.src ?? null}
        alt={zoomImg?.alt ?? ""}
        title={zoomImg?.title}
        onClose={() => setZoomImg(null)}
      />
    </Section>
  );
}

export function Experience({ list }: { list?: ExperienceItem[] }) {
  const [zoomImg, setZoomImg] = useState<{ src: string; alt: string; title?: string } | null>(null);
  const items = list && list.length > 0 ? list : defaultTimeline;

  return (
    <Section id="experience" title="Experience & Education">
      <ol className="tl">
        {items.map((t, idx) => (
          <li key={t.id ?? `${t.period}-${t.place}-${idx}`}>
            <p className="when">{t.period}</p>
            <h3>{t.place}</h3>
            <p className="muted">{t.role}</p>

            <ul className="feat">
              {t.points.map((x, pIdx) => (
                <li key={pIdx}>{x}</li>
              ))}
            </ul>

            {/* Small demo image grid */}
            {t.images && t.images.length > 0 && (
              <div className="tl-images-section">
                <span className="tl-section-label">Images / Results:</span>
                <div className="tl-images-grid">
                  {t.images.map((imgUrl, imgIdx) => (
                    <button
                      key={`${imgUrl}-${imgIdx}`}
                      type="button"
                      className="tl-thumb-btn"
                      onClick={() =>
                        setZoomImg({
                          src: imgUrl,
                          alt: `${t.role} at ${t.place} - image ${imgIdx + 1}`,
                          title: `${t.place} (${t.period})`,
                        })
                      }
                      title="Click to view a larger image"
                    >
                      <Image
                        src={imgUrl}
                        alt={`${t.role} at ${t.place} - image ${imgIdx + 1}`}
                        width={180}
                        height={110}
                        loading="lazy"
                        className="tl-thumb"
                        unoptimized
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Demo / document links */}
            {t.links && t.links.length > 0 && (
              <div className="tl-links-section">
                {t.links.map((link, lIdx) => (
                  <a
                    key={`${link.url}-${lIdx}`}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="tl-link-item"
                  >
                    <ExternalLink size={14} /> {link.label}
                  </a>
                ))}
              </div>
            )}
          </li>
        ))}
      </ol>

      {/* Lightbox for experience images */}
      <Lightbox
        src={zoomImg?.src ?? null}
        alt={zoomImg?.alt ?? ""}
        title={zoomImg?.title}
        onClose={() => setZoomImg(null)}
      />
    </Section>
  );
}

export function Certificates({ list }: { list?: CertificateItem[] }) {
  const [zoomImg, setZoomImg] = useState<{ src: string; alt: string; title?: string } | null>(null);
  const items = list && list.length > 0 ? list : defaultCertificates;

  return (
    <Section id="certificates" title="Certificates">
      <div className="certs">
        {items.map((c, idx) => {
          const desc = c.description || c.desc || "";
          return (
            <motion.article
              key={c.id ?? `${c.title}-${idx}`}
              className="card cert"
              whileHover={{ y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <button
                type="button"
                className="cert-img-btn"
                onClick={() =>
                  setZoomImg({
                    src: c.image,
                    alt: `${c.title} certificate issued by ${c.issuer} to Võ Viết Minh`,
                    title: `${c.title} - ${c.issuer}`,
                  })
                }
                title="Click to view the full-size certificate"
                aria-label={`View full-size certificate: ${c.title}`}
              >
                <Image
                  src={c.image}
                  alt={`${c.title} certificate issued by ${c.issuer} to Võ Viết Minh`}
                  width={c.w || 600}
                  height={c.h || 800}
                  sizes="(max-width: 820px) 90vw, 360px"
                  className="cert-thumb"
                  unoptimized
                />
                <span className="cert-zoom-pill">Enlarge</span>
              </button>

              <div className="cert-info">
                <h3>{c.title}</h3>
                <p className="muted">
                  {c.issuer} · {c.date}
                </p>
                {desc && <p className="cert-desc">{desc}</p>}

                {c.link && (
                  <div className="cert-links">
                    <a
                      href={c.link}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-sm btn-verify"
                    >
                      <ExternalLink size={14} /> Verify online
                    </a>
                  </div>
                )}
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Lightbox for certificate images */}
      <Lightbox
        src={zoomImg?.src ?? null}
        alt={zoomImg?.alt ?? ""}
        title={zoomImg?.title}
        onClose={() => setZoomImg(null)}
      />
    </Section>
  );
}

type Errs = Partial<Record<"name" | "email" | "subject" | "message", string>>;

export function Contact() {
  const [errs, setErrs] = useState<Errs>({});
  const [msg, setMsg] = useState("");

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    const er: Errs = {};
    if (v("name").length < 2) er.name = "Please enter your name (at least 2 characters).";
    if (!/^\S+@\S+\.\S+$/.test(v("email"))) er.email = "Please enter a valid email address.";
    if (v("subject").length < 3) er.subject = "Please enter a subject (at least 3 characters).";
    if (v("message").length < 10) er.message = "Your message must be at least 10 characters.";
    setErrs(er);
    if (Object.keys(er).length) {
      setMsg("");
      return;
    }
    const body = `${v("message")}\n\n— ${v("name")} (${v("email")})`;
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(
      v("subject")
    )}&body=${encodeURIComponent(body)}`;
    setMsg("Your email app has been opened. Press Send there to finish.");
  }

  const field = (k: keyof Errs, label: string, area?: boolean) => (
    <label className="f">
      {label}
      {area ? (
        <textarea name={k} rows={5} aria-invalid={!!errs[k]} />
      ) : (
        <input name={k} type={k === "email" ? "email" : "text"} aria-invalid={!!errs[k]} />
      )}
      {errs[k] && (
        <span className="err" role="alert">
          {errs[k]}
        </span>
      )}
    </label>
  );

  return (
    <Section id="contact" title="Contact">
      <div className="two">
        <div>
          <p className="lead">
            Have an opportunity or want to talk about a project? Send me a message or reach out through the channels below.
          </p>
          <ul className="contact">
            <li>
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </li>
            <li>
              <a href={profile.github} target="_blank" rel="noreferrer">
                GitHub
              </a>
            </li>
            <li>
              <a href={profile.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            </li>
            <li>
              <a href={profile.cv} download="CV_Vo_Viet_Minh.pdf">
                Download CV (PDF)
              </a>
            </li>
            <li>
              <a href={profile.cvPage} target="_blank" rel="noreferrer">
                View CV online
              </a>
            </li>
          </ul>
        </div>
        <form className="card" onSubmit={submit} noValidate>
          {field("name", "Name")}
          {field("email", "Email")}
          {field("subject", "Subject")}
          {field("message", "Message", true)}
          <button className="btn primary" type="submit">
            Send message
          </button>
          {msg && (
            <p className="ok" role="status">
              {msg}
            </p>
          )}
        </form>
      </div>
    </Section>
  );
}
