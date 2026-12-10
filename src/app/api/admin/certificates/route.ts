import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { sb, dbReady, getCertificates } from "@/lib/db";
import { certificates as seedCertificates } from "@/data/site";
import {
  isValidUuid,
  sanitizeImageUrl,
  sanitizeText,
  sanitizeUrl,
} from "@/lib/admin-validate";

const JSON_HEADERS = { "Content-Type": "application/json" };

function pickCertificate(b: Record<string, unknown>) {
  const title = sanitizeText(b.title, 200);
  const issuer = sanitizeText(b.issuer, 200);
  const date = sanitizeText(b.date, 50);
  const description = sanitizeText(b.description ?? b.desc, 2000);
  const image = sanitizeImageUrl(b.image) ?? "";
  const link = sanitizeUrl(b.link);
  const sort = typeof b.sort === "number" ? b.sort : 0;

  return {
    title,
    issuer,
    date,
    description,
    image,
    link,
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
  return NextResponse.json(await getCertificates());
}

export async function POST(req: Request) {
  const g = await guard();
  if (g) return g;

  const b = await req.json().catch(() => ({}));

  if (b.seed) {
    const check = await sb("/rest/v1/certificates?select=id&limit=1");
    if (check.ok) {
      const existing = await check.json();
      if (Array.isArray(existing) && existing.length > 0) {
        return NextResponse.json(
          { message: "Certificate data already exists in the database.", skipped: true },
          { status: 200 }
        );
      }
    }

    const rows = seedCertificates.map((item, i) => ({
      ...pickCertificate({ ...item }),
      sort: i,
    }));

    const r = await sb("/rest/v1/certificates", {
      method: "POST",
      headers: { ...JSON_HEADERS, Prefer: "return=representation" },
      body: JSON.stringify(rows),
    });
    return NextResponse.json(await r.json().catch(() => ({})), { status: r.ok ? 200 : 500 });
  }

  const certData = pickCertificate(b);
  if (!certData.title || !certData.issuer || !certData.image) {
    return NextResponse.json(
      { error: "Certificate title, issuer and image are required" },
      { status: 400 }
    );
  }

  const r = await sb("/rest/v1/certificates", {
    method: "POST",
    headers: { ...JSON_HEADERS, Prefer: "return=representation" },
    body: JSON.stringify(certData),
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
    const r = await sb(`/rest/v1/certificates?id=eq.${b.id}`, {
      method: "PATCH",
      headers: JSON_HEADERS,
      body: JSON.stringify({ sort: b.sort }),
    });
    return NextResponse.json({ ok: r.ok }, { status: r.ok ? 200 : 500 });
  }

  const certData = pickCertificate(b);
  if (!certData.title || !certData.issuer || !certData.image) {
    return NextResponse.json(
      { error: "Certificate title, issuer and image are required" },
      { status: 400 }
    );
  }

  // Valid ID -> PATCH by ID
  if (isValidUuid(b.id)) {
    const r = await sb(`/rest/v1/certificates?id=eq.${b.id}`, {
      method: "PATCH",
      headers: JSON_HEADERS,
      body: JSON.stringify(certData),
    });
    return NextResponse.json({ ok: r.ok }, { status: r.ok ? 200 : 500 });
  }

  // No ID yet (editing seed data) -> insert into DB
  const r = await sb("/rest/v1/certificates", {
    method: "POST",
    headers: { ...JSON_HEADERS, Prefer: "return=representation" },
    body: JSON.stringify(certData),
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

  const r = await sb(`/rest/v1/certificates?id=eq.${id}`, { method: "DELETE" });
  return NextResponse.json({ ok: r.ok }, { status: r.ok ? 200 : 500 });
}

