"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Project, ExperienceItem, CertificateItem, CustomLink } from "@/data/site";
import SingleImageUploader from "@/components/admin/SingleImageUploader";
import MultiImageUploader from "@/components/admin/MultiImageUploader";
import LinkListEditor from "@/components/admin/LinkListEditor";
import {
  FolderKanban,
  Briefcase,
  Award,
  ArrowUp,
  ArrowDown,
  Edit2,
  Trash2,
  LogOut,
  ExternalLink,
  Database,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

type TabKey = "projects" | "experiences" | "certificates";

// Project Form
type ProjectForm = {
  id?: string;
  slug: string;
  name: string;
  summary: string;
  role: string;
  tech: string;
  features: string;
  repo: string;
  demo: string;
  image: string;
  images: string[];
  links: CustomLink[];
};
const emptyProject: ProjectForm = {
  slug: "",
  name: "",
  summary: "",
  role: "",
  tech: "",
  features: "",
  repo: "",
  demo: "",
  image: "",
  images: [],
  links: [],
};

// Experience Form
type ExperienceForm = {
  id?: string;
  period: string;
  place: string;
  role: string;
  points: string;
  images: string[];
  links: CustomLink[];
};
const emptyExperience: ExperienceForm = {
  period: "",
  place: "",
  role: "",
  points: "",
  images: [],
  links: [],
};

// Certificate Form
type CertificateForm = {
  id?: string;
  title: string;
  issuer: string;
  date: string;
  description: string;
  image: string;
  link: string;
};
const emptyCertificate: CertificateForm = {
  title: "",
  issuer: "",
  date: "",
  description: "",
  image: "",
  link: "",
};

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("projects");
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState<{ text: string; type: "ok" | "err" } | null>(null);

  // Data states
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [experiences, setExperiences] = useState<ExperienceItem[] | null>(null);
  const [certificates, setCertificates] = useState<CertificateItem[] | null>(null);

  // Form states
  const [pForm, setPForm] = useState<ProjectForm>(emptyProject);
  const [eForm, setEForm] = useState<ExperienceForm>(emptyExperience);
  const [cForm, setCForm] = useState<CertificateForm>(emptyCertificate);

  // Edit mode tracking
  const [isEditingProject, setIsEditingProject] = useState(false);
  const [isEditingExp, setIsEditingExp] = useState(false);
  const [isEditingCert, setIsEditingCert] = useState(false);

  const showMsg = (text: string, type: "ok" | "err" = "ok") => {
    setMsg({ text, type });
  };

  // Loaders
  const loadProjects = useCallback(async () => {
    const res = await fetch("/api/admin/projects");
    if (res.status === 401) {
      setAuthed(false);
      return;
    }
    setAuthed(true);
    if (res.ok) {
      setProjects(await res.json());
    } else {
      const j = await res.json().catch(() => ({}));
      showMsg(j.error ?? "Failed to load projects", "err");
    }
  }, []);

  const loadExperiences = useCallback(async () => {
    const res = await fetch("/api/admin/experiences");
    if (res.status === 401) {
      setAuthed(false);
      return;
    }
    setAuthed(true);
    if (res.ok) {
      setExperiences(await res.json());
    } else {
      const j = await res.json().catch(() => ({}));
      showMsg(j.error ?? "Failed to load experience", "err");
    }
  }, []);

  const loadCertificates = useCallback(async () => {
    const res = await fetch("/api/admin/certificates");
    if (res.status === 401) {
      setAuthed(false);
      return;
    }
    setAuthed(true);
    if (res.ok) {
      setCertificates(await res.json());
    } else {
      const j = await res.json().catch(() => ({}));
      showMsg(j.error ?? "Failed to load certificates", "err");
    }
  }, []);

  const loadAll = useCallback(() => {
    loadProjects();
    loadExperiences();
    loadCertificates();
  }, [loadProjects, loadExperiences, loadCertificates]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Auth actions
  async function login(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pw }),
    });
    if (res.ok) {
      setPw("");
      setMsg(null);
      setAuthed(true);
      loadAll();
    } else {
      showMsg("Incorrect password", "err");
    }
  }

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthed(false);
  }

  // --- PROJECT HANDLERS ---
  async function saveProject(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      ...pForm,
      tech: pForm.tech.split(",").map((t) => t.trim()).filter(Boolean),
      features: pForm.features.split("\n").map((f) => f.trim()).filter(Boolean),
    };
    const method = (pForm.id || isEditingProject) ? "PUT" : "POST";
    const res = await fetch("/api/admin/projects", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const j = await res.json().catch(() => ({}));
    if (res.ok) {
      showMsg(isEditingProject ? "Project updated successfully." : "New project added.");
      setPForm(emptyProject);
      setIsEditingProject(false);
      loadProjects();
    } else {
      const err = j.error ?? "Failed to save project.";
      const isRls = err.includes("policy") || err.includes("violates");
      const hint = isRls ? " (Supabase RLS permission error: please run supabase.sql in the Supabase SQL Editor)." : "";
      showMsg(err + hint, "err");
    }
  }

  async function deleteProject(id?: string) {
    if (!id || !confirm("Are you sure you want to delete this project?")) return;
    const res = await fetch(`/api/admin/projects?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      showMsg("Project deleted.");
      loadProjects();
    } else {
      showMsg("Failed to delete project.", "err");
    }
  }

  async function seedProjects() {
    const res = await fetch("/api/admin/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ seed: true }),
    });
    const j = await res.json().catch(() => ({}));
    if (res.ok) {
      showMsg(j.message ?? "Seed projects imported into the database.");
      loadProjects();
    } else {
      showMsg(j.error ?? "Failed to import seed data.", "err");
    }
  }

  // --- EXPERIENCE HANDLERS ---
  async function saveExperience(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      ...eForm,
      points: eForm.points.split("\n").map((p) => p.trim()).filter(Boolean),
    };
    const method = (eForm.id || isEditingExp) ? "PUT" : "POST";
    const res = await fetch("/api/admin/experiences", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const j = await res.json().catch(() => ({}));
    if (res.ok) {
      showMsg(isEditingExp ? "Experience updated successfully." : "New experience added.");
      setEForm(emptyExperience);
      setIsEditingExp(false);
      loadExperiences();
    } else {
      const err = j.error ?? "Failed to save experience.";
      const isRls = err.includes("policy") || err.includes("violates");
      const hint = isRls ? " (Supabase RLS permission error: please run supabase.sql in the Supabase SQL Editor)." : "";
      showMsg(err + hint, "err");
    }
  }

  async function deleteExperience(id?: string) {
    if (!id || !confirm("Are you sure you want to delete this experience entry?")) return;
    const res = await fetch(`/api/admin/experiences?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      showMsg("Experience entry deleted.");
      loadExperiences();
    } else {
      showMsg("Delete failed.", "err");
    }
  }

  async function seedExperiences() {
    const res = await fetch("/api/admin/experiences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ seed: true }),
    });
    const j = await res.json().catch(() => ({}));
    if (res.ok) {
      showMsg(j.message ?? "Seed experience imported into the database.");
      loadExperiences();
    } else {
      showMsg(j.error ?? "Failed to import seed data.", "err");
    }
  }

  async function moveExperience(index: number, direction: "up" | "down") {
    if (!experiences) return;
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= experiences.length) return;

    const current = experiences[index];
    const target = experiences[targetIndex];
    if (!current.id || !target.id) {
      showMsg("Please import the seed data into the DB before reordering.", "err");
      return;
    }

    // Swap sort values
    const currentSort = current.sort ?? index;
    const targetSort = target.sort ?? targetIndex;
    const newCurrentSort = targetSort === currentSort ? targetIndex : targetSort;
    const newTargetSort = targetSort === currentSort ? index : currentSort;

    await Promise.all([
      fetch("/api/admin/experiences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: current.id, sort: newCurrentSort }),
      }),
      fetch("/api/admin/experiences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: target.id, sort: newTargetSort }),
      }),
    ]);
    loadExperiences();
  }

  // --- CERTIFICATE HANDLERS ---
  async function saveCertificate(e: React.FormEvent) {
    e.preventDefault();
    const method = (cForm.id || isEditingCert) ? "PUT" : "POST";
    const res = await fetch("/api/admin/certificates", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cForm),
    });
    const j = await res.json().catch(() => ({}));
    if (res.ok) {
      showMsg(isEditingCert ? "Certificate updated successfully." : "New certificate added.");
      setCForm(emptyCertificate);
      setIsEditingCert(false);
      loadCertificates();
    } else {
      const err = j.error ?? "Failed to save certificate.";
      const isRls = err.includes("policy") || err.includes("violates");
      const hint = isRls ? " (Supabase RLS permission error: please run supabase.sql in the Supabase SQL Editor)." : "";
      showMsg(err + hint, "err");
    }
  }

  async function deleteCertificate(id?: string) {
    if (!id || !confirm("Are you sure you want to delete this certificate?")) return;
    const res = await fetch(`/api/admin/certificates?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      showMsg("Certificate deleted.");
      loadCertificates();
    } else {
      showMsg("Delete failed.", "err");
    }
  }

  async function seedCertificates() {
    const res = await fetch("/api/admin/certificates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ seed: true }),
    });
    const j = await res.json().catch(() => ({}));
    if (res.ok) {
      showMsg(j.message ?? "Seed certificates imported into the database.");
      loadCertificates();
    } else {
      showMsg(j.error ?? "Failed to import seed certificates.", "err");
    }
  }

  async function moveCertificate(index: number, direction: "up" | "down") {
    if (!certificates) return;
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= certificates.length) return;

    const current = certificates[index];
    const target = certificates[targetIndex];
    if (!current.id || !target.id) {
      showMsg("Please import the seed data into the DB before reordering.", "err");
      return;
    }

    const currentSort = current.sort ?? index;
    const targetSort = target.sort ?? targetIndex;
    const newCurrentSort = targetSort === currentSort ? targetIndex : targetSort;
    const newTargetSort = targetSort === currentSort ? index : currentSort;

    await Promise.all([
      fetch("/api/admin/certificates", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: current.id, sort: newCurrentSort }),
      }),
      fetch("/api/admin/certificates", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: target.id, sort: newTargetSort }),
      }),
    ]);
    loadCertificates();
  }

  // Login view
  if (!authed) {
    return (
      <main className="adm">
        <form onSubmit={login} className="card adm-login-card">
          <h1>Admin login</h1>
          <p className="muted">Enter the admin password to edit the portfolio data.</p>
          <label className="f">
            Password
            <input
              type="password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              placeholder="Enter admin password..."
              autoFocus
              required
            />
          </label>
          <button className="btn primary" type="submit">
            Log in
          </button>
          {msg && (
            <p className={msg.type === "err" ? "err" : "ok"} role="alert">
              {msg.text}
            </p>
          )}
        </form>
      </main>
    );
  }

  const hasProjectId = projects?.some((p) => p.id);
  const hasExperienceId = experiences?.some((e) => e.id);
  const hasCertificateId = certificates?.some((c) => c.id);

  return (
    <main className="adm">
      {/* Top Header */}
      <header className="admh">
        <div>
          <h1>Admin Dashboard</h1>
          <p className="muted">Manage Projects, Experience &amp; Education, Certificates</p>
        </div>
        <div className="adm-header-actions">
          <Link className="btn" href="/" target="_blank">
            <ExternalLink size={16} /> View homepage
          </Link>
          <button className="btn" onClick={logout} title="Log out">
            <LogOut size={16} /> Log out
          </button>
        </div>
      </header>

      {/* Quick Setup Hint */}
      <div className="adm-quick-hint">
        <span>💡 <strong>Important:</strong> If you get a <em>403 Row-level security</em> error when uploading images or saving data, open Supabase &gt; SQL Editor, paste the whole <code>supabase.sql</code> file and press <strong>Run</strong> to grant storage permissions.</span>
      </div>

      {/* Notification Banner */}
      {msg && (
        <div className={`adm-banner ${msg.type === "err" ? "err" : "ok"}`} role="status">
          {msg.type === "err" ? <AlertCircle size={18} /> : <CheckCircle size={18} />}
          <span>{msg.text}</span>
          <button type="button" onClick={() => setMsg(null)} className="btn-close-banner">
            ✕
          </button>
        </div>
      )}

      {/* Tabs Navigation */}
      <nav className="adm-tabs" role="tablist" aria-label="Admin sections">
        <button
          role="tab"
          aria-selected={activeTab === "projects"}
          className={`adm-tab ${activeTab === "projects" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("projects");
            setMsg(null);
          }}
        >
          <FolderKanban size={18} />
          <span>Projects</span>
          <span className="adm-tab-count">({projects?.length ?? 0})</span>
        </button>

        <button
          role="tab"
          aria-selected={activeTab === "experiences"}
          className={`adm-tab ${activeTab === "experiences" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("experiences");
            setMsg(null);
          }}
        >
          <Briefcase size={18} />
          <span>Experience</span>
          <span className="adm-tab-count">({experiences?.length ?? 0})</span>
        </button>

        <button
          role="tab"
          aria-selected={activeTab === "certificates"}
          className={`adm-tab ${activeTab === "certificates" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("certificates");
            setMsg(null);
          }}
        >
          <Award size={18} />
          <span>Certificates</span>
          <span className="adm-tab-count">({certificates?.length ?? 0})</span>
        </button>
      </nav>

      {/* TAB 1: PROJECTS */}
      {activeTab === "projects" && (
        <section className="adm-tab-content">
          {projects && !hasProjectId && (
            <div className="card adm-seed-notice">
              <div>
                <strong>The site is showing fallback static data.</strong>
                <p className="muted">
                  The projects table in the database is empty. Import the seed data to start editing directly.
                </p>
              </div>
              <button className="btn primary" onClick={seedProjects}>
                <Database size={16} /> Import seed data into DB
              </button>
            </div>
          )}

          {/* Add / edit project form */}
          <form className={`card adm-form ${isEditingProject ? "editing-mode" : ""}`} onSubmit={saveProject}>
            <div className="form-header">
              <h2>{isEditingProject ? `Edit project: "${pForm.name}"` : "Add new project"}</h2>
              {isEditingProject && (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    setPForm(emptyProject);
                    setIsEditingProject(false);
                  }}
                >
                  Cancel edit (back to add new)
                </button>
              )}
            </div>

            <div className="form-row-2">
              <label className="f">
                Project name *
                <input
                  value={pForm.name}
                  onChange={(e) => setPForm({ ...pForm, name: e.target.value })}
                  placeholder="VD: Pawbound, Ecommerce Platform..."
                  required
                />
              </label>

              <label className="f">
                URL slug
                <input
                  value={pForm.slug}
                  onChange={(e) => setPForm({ ...pForm, slug: e.target.value })}
                  placeholder="auto-generated if left empty"
                />
              </label>
            </div>

            <label className="f">
              Summary
              <textarea
                rows={3}
                value={pForm.summary}
                onChange={(e) => setPForm({ ...pForm, summary: e.target.value })}
                placeholder="A short description of the solution and the project goals..."
              />
            </label>

            <div className="form-row-2">
              <label className="f">
                Your role
                <input
                  value={pForm.role}
                  onChange={(e) => setPForm({ ...pForm, role: e.target.value })}
                  placeholder="e.g. Full-stack Developer, Backend design..."
                />
              </label>

              <label className="f">
                Main technologies (comma-separated)
                <input
                  value={pForm.tech}
                  onChange={(e) => setPForm({ ...pForm, tech: e.target.value })}
                  placeholder="Next.js, TypeScript, PostgreSQL, Docker"
                />
              </label>
            </div>

            <label className="f">
              Key features (one per line)
              <textarea
                rows={4}
                value={pForm.features}
                onChange={(e) => setPForm({ ...pForm, features: e.target.value })}
                placeholder="Authentication & RBAC&#10;Product and category management&#10;AI Orchestration..."
              />
            </label>

            <div className="form-row-2">
              <label className="f">
                GitHub Repository (URL)
                <input
                  type="url"
                  value={pForm.repo}
                  onChange={(e) => setPForm({ ...pForm, repo: e.target.value })}
                  placeholder="https://github.com/..."
                />
              </label>

              <label className="f">
                Main live demo (URL)
                <input
                  type="url"
                  value={pForm.demo}
                  onChange={(e) => setPForm({ ...pForm, demo: e.target.value })}
                  placeholder="https://..."
                />
              </label>
            </div>

            {/* Cover image */}
            <SingleImageUploader
              folder="projects"
              value={pForm.image}
              onChange={(url) => setPForm({ ...pForm, image: url })}
              label="Project cover image"
              recommendedText="16:9 cover image, max 5MB"
            />

            {/* Image gallery */}
            <MultiImageUploader
              folder="projects"
              images={pForm.images}
              onChange={(imgs) => setPForm({ ...pForm, images: imgs })}
              label="Detail gallery (max 12 images)"
              maxImages={12}
            />

            {/* Additional demo links */}
            <LinkListEditor
              links={pForm.links}
              onChange={(links) => setPForm({ ...pForm, links })}
              label="Additional demo links (Video, Figma, Swagger, Mobile...)"
              presetLabels={["Video demo", "Figma", "Swagger API", "Mobile version", "Technical docs"]}
              maxLinks={8}
            />

            <div className="form-actions">
              <button className="btn primary" type="submit">
                {isEditingProject ? "Save project changes" : "Add project"}
              </button>
              {isEditingProject && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setPForm(emptyProject);
                    setIsEditingProject(false);
                  }}
                >
                  Cancel editing
                </button>
              )}
            </div>
          </form>

          {/* Project list */}
          <div className="adm-list-section">
            <div className="adm-list-header">
              <h3>Projects ({projects?.length ?? 0})</h3>
            </div>
            <ul className="admlist">
              {projects?.map((p) => (
                <li key={p.id ?? p.slug} className="card adm-item-card">
                  <div className="adm-item-main">
                    {p.image && (
                      <Image
                        src={p.image}
                        alt={`${p.name} image`}
                        width={90}
                        height={55}
                        className="adm-item-thumb"
                        unoptimized
                      />
                    )}
                    <div>
                      <strong>{p.name}</strong>
                      <p className="muted" style={{ fontSize: "0.85rem" }}>
                        {p.role || "No role yet"} · {p.tech.slice(0, 3).join(", ")}
                        {p.tech.length > 3 ? "..." : ""}
                      </p>
                      <div className="adm-item-badges">
                        {p.images && p.images.length > 0 && (
                          <span className="mini-badge">{p.images.length} demo images</span>
                        )}
                        {p.links && p.links.length > 0 && (
                          <span className="mini-badge">{p.links.length} extra links</span>
                        )}
                        {p.demo && <span className="mini-badge-ok">Live Demo</span>}
                        {p.repo && <span className="mini-badge-ok">GitHub</span>}
                      </div>
                    </div>
                  </div>

                  <div className="adm-item-actions">
                    <button
                      className="btn btn-sm"
                      onClick={() => {
                        setPForm({
                          id: p.id,
                          slug: p.slug,
                          name: p.name,
                          summary: p.summary,
                          role: p.role,
                          tech: p.tech.join(", "),
                          features: p.features.join("\n"),
                          repo: p.repo ?? "",
                          demo: p.demo ?? "",
                          image: p.image ?? "",
                          images: Array.isArray(p.images) ? p.images : [],
                          links: Array.isArray(p.links) ? p.links : [],
                        });
                        setIsEditingProject(true);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      title="Edit project"
                    >
                      <Edit2 size={14} /> Edit
                    </button>
                    {p.id && (
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => deleteProject(p.id)}
                        title="Delete project"
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* TAB 2: EXPERIENCE */}
      {activeTab === "experiences" && (
        <section className="adm-tab-content">
          {experiences && !hasExperienceId && (
            <div className="card adm-seed-notice">
              <div>
                <strong>The site is showing the fallback static timeline.</strong>
                <p className="muted">
                  The experience table in the DB is empty. Import the seed data once to start editing and adding images and demo links.
                </p>
              </div>
              <button className="btn primary" onClick={seedExperiences}>
                <Database size={16} /> Import seed experience into DB
              </button>
            </div>
          )}

          {/* Add / edit experience form */}
          <form className={`card adm-form ${isEditingExp ? "editing-mode" : ""}`} onSubmit={saveExperience}>
            <div className="form-header">
              <h2>{isEditingExp ? `Edit entry: "${eForm.place}"` : "Add new experience entry"}</h2>
              {isEditingExp && (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    setEForm(emptyExperience);
                    setIsEditingExp(false);
                  }}
                >
                  Cancel edit (back to add new)
                </button>
              )}
            </div>

            <div className="form-row-3">
              <label className="f">
                Period *
                <input
                  value={eForm.period}
                  onChange={(e) => setEForm({ ...eForm, period: e.target.value })}
                  placeholder="VD: 03/2026 – nay, 05/2025 – 07/2025"
                  required
                />
              </label>

              <label className="f">
                Workplace / School *
                <input
                  value={eForm.place}
                  onChange={(e) => setEForm({ ...eForm, place: e.target.value })}
                  placeholder="e.g. Tinfiniq AI Studio, Dong A University..."
                  required
                />
              </label>

              <label className="f">
                Role / Title *
                <input
                  value={eForm.role}
                  onChange={(e) => setEForm({ ...eForm, role: e.target.value })}
                  placeholder="e.g. Web Developer, AI Data Contributor..."
                  required
                />
              </label>
            </div>

            <label className="f">
              Responsibilities / Achievements (one per line)
              <textarea
                rows={4}
                value={eForm.points}
                onChange={(e) => setEForm({ ...eForm, points: e.target.value })}
                placeholder="Processed complex 3D datasets...&#10;Optimized the data processing workflow..."
              />
            </label>

            {/* Demo images */}
            <MultiImageUploader
              folder="experiences"
              images={eForm.images}
              onChange={(imgs) => setEForm({ ...eForm, images: imgs })}
              label="Images / Proof of results (max 12 images)"
              maxImages={12}
            />

            {/* Additional demo links */}
            <LinkListEditor
              links={eForm.links}
              onChange={(links) => setEForm({ ...eForm, links })}
              label="Proof links / Demo / Product website"
              presetLabels={["Company website", "Live product", "Report / Certificate", "GitHub"]}
              maxLinks={8}
            />

            <div className="form-actions">
              <button className="btn primary" type="submit">
                {isEditingExp ? "Save experience changes" : "Add experience"}
              </button>
              {isEditingExp && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setEForm(emptyExperience);
                    setIsEditingExp(false);
                  }}
                >
                  Cancel editing
                </button>
              )}
            </div>
          </form>

          {/* Experience list */}
          <div className="adm-list-section">
            <div className="adm-list-header">
              <h3>Experience timeline ({experiences?.length ?? 0})</h3>
              <p className="muted" style={{ fontSize: "0.85rem" }}>
                Use the up/down arrow buttons to change the order shown on the homepage.
              </p>
            </div>
            <ul className="admlist">
              {experiences?.map((exp, idx) => (
                <li key={exp.id ?? `${exp.period}-${exp.place}`} className="card adm-item-card">
                  <div className="adm-item-main">
                    <div className="reorder-controls">
                      <button
                        type="button"
                        className="btn-icon"
                        disabled={idx === 0}
                        onClick={() => moveExperience(idx, "up")}
                        title="Move up"
                        aria-label="Move up"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon"
                        disabled={idx === (experiences.length - 1)}
                        onClick={() => moveExperience(idx, "down")}
                        title="Move down"
                        aria-label="Move down"
                      >
                        <ArrowDown size={14} />
                      </button>
                    </div>

                    <div>
                      <span className="when" style={{ fontSize: "0.85rem" }}>{exp.period}</span>
                      <h4 style={{ margin: "2px 0", color: "var(--tx)", fontSize: "1rem" }}>{exp.place}</h4>
                      <p className="muted" style={{ fontSize: "0.85rem" }}>{exp.role}</p>

                      <div className="adm-item-badges">
                        {exp.images && exp.images.length > 0 && (
                          <span className="mini-badge">{exp.images.length} demo images</span>
                        )}
                        {exp.links && exp.links.length > 0 && (
                          <span className="mini-badge">{exp.links.length} links</span>
                        )}
                        <span className="mini-badge muted">{exp.points.length} achievements</span>
                      </div>
                    </div>
                  </div>

                  <div className="adm-item-actions">
                    <button
                      className="btn btn-sm"
                      onClick={() => {
                        setEForm({
                          id: exp.id,
                          period: exp.period,
                          place: exp.place,
                          role: exp.role,
                          points: exp.points.join("\n"),
                          images: Array.isArray(exp.images) ? exp.images : [],
                          links: Array.isArray(exp.links) ? exp.links : [],
                        });
                        setIsEditingExp(true);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      title="Edit experience"
                    >
                      <Edit2 size={14} /> Edit
                    </button>
                    {exp.id && (
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => deleteExperience(exp.id)}
                        title="Delete experience entry"
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* TAB 3: CERTIFICATES */}
      {activeTab === "certificates" && (
        <section className="adm-tab-content">
          {certificates && !hasCertificateId && (
            <div className="card adm-seed-notice">
              <div>
                <strong>The site is showing fallback static certificates.</strong>
                <p className="muted">
                  The certificates table in the DB is empty. Click &quot;Import seed certificates&quot; to add the AZ Media Green KPI certificate to the database.
                </p>
              </div>
              <button className="btn primary" onClick={seedCertificates}>
                <Database size={16} /> Import seed certificates into DB
              </button>
            </div>
          )}

          {/* Add / edit certificate form */}
          <form className={`card adm-form ${isEditingCert ? "editing-mode" : ""}`} onSubmit={saveCertificate}>
            <div className="form-header">
              <h2>{isEditingCert ? `Edit certificate: "${cForm.title}"` : "Add new certificate"}</h2>
              {isEditingCert && (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    setCForm(emptyCertificate);
                    setIsEditingCert(false);
                  }}
                >
                  Cancel edit (back to add new)
                </button>
              )}
            </div>

            <div className="form-row-2">
              <label className="f">
                Certificate / Award title *
                <input
                  value={cForm.title}
                  onChange={(e) => setCForm({ ...cForm, title: e.target.value })}
                  placeholder="e.g. Green KPI Achiever"
                  required
                />
              </label>

              <label className="f">
                Issuer *
                <input
                  value={cForm.issuer}
                  onChange={(e) => setCForm({ ...cForm, issuer: e.target.value })}
                  placeholder="e.g. AZ Media (AZ Homes), Da Nang"
                  required
                />
              </label>
            </div>

            <div className="form-row-2">
              <label className="f">
                Issue date
                <input
                  value={cForm.date}
                  onChange={(e) => setCForm({ ...cForm, date: e.target.value })}
                  placeholder="VD: 25/07/2026"
                />
              </label>

              <label className="f">
                Online verification link (optional)
                <input
                  type="url"
                  value={cForm.link}
                  onChange={(e) => setCForm({ ...cForm, link: e.target.value })}
                  placeholder="https://..."
                />
              </label>
            </div>

            <label className="f">
              Certificate description
              <textarea
                rows={3}
                value={cForm.description}
                onChange={(e) => setCForm({ ...cForm, description: e.target.value })}
                placeholder="Recognized for active contributions..."
              />
            </label>

            {/* Certificate image */}
            <SingleImageUploader
              folder="certificates"
              value={cForm.image}
              onChange={(url) => setCForm({ ...cForm, image: url })}
              label="Certificate / award image *"
              recommendedText="A clear photo of the original, PNG, JPG, WEBP supported"
            />

            <div className="form-actions">
              <button className="btn primary" type="submit">
                {isEditingCert ? "Save certificate changes" : "Add certificate"}
              </button>
              {isEditingCert && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setCForm(emptyCertificate);
                    setIsEditingCert(false);
                  }}
                >
                  Cancel editing
                </button>
              )}
            </div>
          </form>

          {/* Certificate list */}
          <div className="adm-list-section">
            <div className="adm-list-header">
              <h3>Certificates ({certificates?.length ?? 0})</h3>
            </div>
            <ul className="admlist">
              {certificates?.map((cert, idx) => (
                <li key={cert.id ?? cert.title} className="card adm-item-card">
                  <div className="adm-item-main">
                    <div className="reorder-controls">
                      <button
                        type="button"
                        className="btn-icon"
                        disabled={idx === 0}
                        onClick={() => moveCertificate(idx, "up")}
                        title="Move up"
                        aria-label="Move up"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon"
                        disabled={idx === (certificates.length - 1)}
                        onClick={() => moveCertificate(idx, "down")}
                        title="Move down"
                        aria-label="Move down"
                      >
                        <ArrowDown size={14} />
                      </button>
                    </div>

                    {cert.image && (
                      <Image
                        src={cert.image}
                        alt={`${cert.title} image`}
                        width={60}
                        height={75}
                        className="adm-item-cert-thumb"
                        unoptimized
                      />
                    )}
                    <div>
                      <strong>{cert.title}</strong>
                      <p className="muted" style={{ fontSize: "0.85rem" }}>
                        {cert.issuer} · {cert.date}
                      </p>
                      {cert.link && (
                        <a
                          href={cert.link}
                          target="_blank"
                          rel="noreferrer"
                          className="link-verified"
                        >
                          <ExternalLink size={12} /> Verification link
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="adm-item-actions">
                    <button
                      className="btn btn-sm"
                      onClick={() => {
                        setCForm({
                          id: cert.id,
                          title: cert.title,
                          issuer: cert.issuer,
                          date: cert.date,
                          description: cert.description || cert.desc || "",
                          image: cert.image,
                          link: cert.link ?? "",
                        });
                        setIsEditingCert(true);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      title="Edit certificate"
                    >
                      <Edit2 size={14} /> Edit
                    </button>
                    {cert.id && (
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => deleteCertificate(cert.id)}
                        title="Delete certificate"
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </main>
  );
}
