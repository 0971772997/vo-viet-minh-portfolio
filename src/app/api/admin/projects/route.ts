import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { sb, dbReady, getProjects } from "@/lib/db";
import { projects as seed } from "@/data/site";
import {
  isValidUuid,
  sanitizeImageUrl,
  sanitizeImages,
  sanitizeLinks,
  sanitizeStringArray,
  sanitizeText,
  sanitizeUrl,
} from "@/lib/admin-validate";

const JSON_HEADERS = { "Content-Type": "application/json" };

function pickProject(b: Record<string, unknown>) {
  const name = sanitizeText(b.name, 200);
  const rawSlug = sanitizeText(b.slug, 100).toLowerCase().replace(/[^a-z0-9-]+/g, "-");
  const slug = rawSlug || crypto.randomUUID().slice(0, 8);
  const summary = sanitizeText(b.summary, 2000);
  const role = sanitizeText(b.role, 300);
  const tech = sanitizeStringArray(b.tech, 50, 100);
  const features = sanitizeStringArray(b.features, 50, 500);
  const repo = sanitizeUrl(b.repo);
  const demo = sanitizeUrl(b.demo);
  const image = sanitizeImageUrl(b.image);
  const images = sanitizeImages(b.images, 12);
  const links = sanitizeLinks(b.links, 8);
  const sort = typeof b.sort === "number" ? b.sort : 0;

  return {
    slug,
    name,
    summary,
    role,
    tech,
    features,
    repo,
    demo,
    image,
    images,
    links,
    sort,
  };
}

async function guard() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  }
  if (!dbReady) {
    return NextResponse.json({ error: "Supabase is not configured (.env)" }, { status: 503 });
  }
  return null;
}

export async function GET() {
  const g = await guard();
  if (g) return g;
  return NextResponse.json(await getProjects());
}

export async function POST(req: Request) {
  const g = await guard();
  if (g) return g;

  const b = await req.json().catch(() => ({}));

  if (b.seed) {
    // Check whether the projects table already has data
    const check = await sb("/rest/v1/projects?select=id&limit=1");
    if (check.ok) {
      const existing = await check.json();
      if (Array.isArray(existing) && existing.length > 0) {
        return NextResponse.json(
          { message: "Project data already exists in the database.", skipped: true },
          { status: 200 }
        );
      }
    }

    const rows = seed.map((p, i) => ({
      ...pickProject({ ...p }),
      sort: i,
    }));
    const r = await sb("/rest/v1/projects", {
      method: "POST",
      headers: {
        ...JSON_HEADERS,
        Prefer: "resolution=merge-duplicates,return=representation",
      },
      body: JSON.stringify(rows),
    });
    if (!r.ok) {
      const err = await r.text().catch(() => "");
      return NextResponse.json({ error: `Failed to import seed data: ${err}` }, { status: 500 });
    }
    return NextResponse.json(await r.json().catch(() => ({})), { status: 200 });
  }

  const projectData = pickProject(b);
  if (!projectData.name) {
    return NextResponse.json({ error: "Project name is required" }, { status: 400 });
  }

  // Use resolution=merge-duplicates to update automatically if the slug already exists
  const r = await sb("/rest/v1/projects", {
    method: "POST",
    headers: {
      ...JSON_HEADERS,
      Prefer: "resolution=merge-duplicates,return=representation",
    },
    body: JSON.stringify(projectData),
  });

  if (!r.ok) {
    const errText = await r.text().catch(() => "");
    return NextResponse.json({ error: `Save failed: ${errText}` }, { status: 500 });
  }

  return NextResponse.json(await r.json().catch(() => ({})), { status: 200 });
}

export async function PUT(req: Request) {
  const g = await guard();
  if (g) return g;

  const b = await req.json().catch(() => ({}));

  // Supports quick sort-order updates
  if (isValidUuid(b.id) && typeof b.sort === "number" && Object.keys(b).length === 2) {
    const r = await sb(`/rest/v1/projects?id=eq.${b.id}`, {
      method: "PATCH",
      headers: JSON_HEADERS,
      body: JSON.stringify({ sort: b.sort }),
    });
    return NextResponse.json({ ok: r.ok }, { status: r.ok ? 200 : 500 });
  }

  const projectData = pickProject(b);
  if (!projectData.name) {
    return NextResponse.json({ error: "Project name is required" }, { status: 400 });
  }

  // Valid ID -> PATCH by ID
  if (isValidUuid(b.id)) {
    const r = await sb(`/rest/v1/projects?id=eq.${b.id}`, {
      method: "PATCH",
      headers: JSON_HEADERS,
      body: JSON.stringify(projectData),
    });
    if (!r.ok) {
      const errText = await r.text().catch(() => "");
      return NextResponse.json({ error: `Update failed: ${errText}` }, { status: 500 });
    }
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  // No ID but has a slug (e.g. editing an original seed project) -> upsert by slug
  const r = await sb("/rest/v1/projects", {
    method: "POST",
    headers: {
      ...JSON_HEADERS,
      Prefer: "resolution=merge-duplicates,return=representation",
    },
    body: JSON.stringify(projectData),
  });

  if (!r.ok) {
    const errText = await r.text().catch(() => "");
    return NextResponse.json({ error: `Save failed: ${errText}` }, { status: 500 });
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}

export async function DELETE(req: Request) {
  const g = await guard();
  if (g) return g;

  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "Invalid id (UUID required)" }, { status: 400 });
  }

  const r = await sb(`/rest/v1/projects?id=eq.${id}`, { method: "DELETE" });
  return NextResponse.json({ ok: r.ok }, { status: r.ok ? 200 : 500 });
}
