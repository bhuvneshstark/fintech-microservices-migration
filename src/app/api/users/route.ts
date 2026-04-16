import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateId } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const role = searchParams.get("role");
    const status = searchParams.get("status");
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");

    let users = db.findAll<Record<string, unknown>>("users");

    if (role) users = users.filter((u) => u.role === role);
    if (status) users = users.filter((u) => u.status === status);
    if (search) {
      const s = search.toLowerCase();
      users = users.filter((u) =>
        (u.name as string).toLowerCase().includes(s) ||
        (u.email as string).toLowerCase().includes(s) ||
        (u.bank as string).toLowerCase().includes(s)
      );
    }

    const paginated = db.paginate(users, page, limit);

    return NextResponse.json({ success: true, ...paginated });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, phone, role, bank } = body;

    if (!name || !email) {
      return NextResponse.json({ error: "Name and email are required" }, { status: 400 });
    }

    const existing = db.query<Record<string, unknown>>("users", (u) => u.email === email);
    if (existing.length > 0) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const user = {
      id: generateId("usr"),
      name,
      email,
      phone: phone || "",
      role: role || "user",
      bank: bank || "SBI",
      accountLast4: String(Math.floor(1000 + Math.random() * 9000)),
      kycVerified: false,
      status: "active",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.insert("users", user);

    return NextResponse.json({ success: true, user }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
