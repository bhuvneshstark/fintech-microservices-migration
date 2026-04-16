import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import crypto from "crypto";

const app = express();
const PORT = 3002;

app.use(cors());
app.use(express.json());

const DB_PATH = path.join(__dirname, "..", "..", "db", "data.json");

function readDb(): Record<string, unknown[]> {
  if (!fs.existsSync(DB_PATH)) return { users: [], transactions: [], payments: [], auditLogs: [], serviceHealth: [] };
  return JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
}

function writeDb(data: Record<string, unknown[]>): void {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// Simple JWT-like token generation (simulation)
function generateToken(userId: string): { token: string; refreshToken: string } {
  const payload = JSON.stringify({ userId, iat: Date.now(), exp: Date.now() + 3600000 });
  const token = Buffer.from(payload).toString("base64url");
  const refreshPayload = JSON.stringify({ userId, iat: Date.now(), type: "refresh" });
  const refreshToken = Buffer.from(refreshPayload).toString("base64url");
  return { token, refreshToken };
}

function verifyToken(token: string): { userId: string; iat: number; exp: number } | null {
  try {
    const payload = JSON.parse(Buffer.from(token, "base64url").toString());
    if (payload.exp && payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

// ─── Health Check ────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({
    service: "auth-service",
    status: "healthy",
    port: PORT,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// ─── Register ────────────────────────────────────
app.post("/auth/register", (req, res) => {
  const { name, email, phone, role, bank } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: "Name and email are required" });
  }

  const data = readDb();
  const users = (data.users || []) as Array<Record<string, unknown>>;

  // Check duplicate
  if (users.some((u) => u.email === email)) {
    return res.status(409).json({ error: "Email already registered" });
  }

  const newUser = {
    id: `usr_${Date.now().toString(36)}${Math.random().toString(36).substring(2, 8)}`,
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

  users.push(newUser);
  data.users = users;
  writeDb(data);

  res.status(201).json({ success: true, user: newUser });
});

// ─── Login ───────────────────────────────────────
app.post("/auth/login", (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  const data = readDb();
  const users = (data.users || []) as Array<Record<string, unknown>>;
  const user = users.find((u) => u.email === email);

  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  if (user.status === "suspended") {
    return res.status(403).json({ error: "Account suspended" });
  }

  const { token, refreshToken } = generateToken(user.id as string);

  res.json({
    success: true,
    token,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
});

// ─── Verify Token ────────────────────────────────
app.get("/auth/verify", (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No token provided" });
  }

  const token = authHeader.replace("Bearer ", "");
  const payload = verifyToken(token);

  if (!payload) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }

  res.json({ success: true, userId: payload.userId, valid: true });
});

// ─── Refresh Token ───────────────────────────────
app.post("/auth/refresh", (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return res.status(400).json({ error: "Refresh token required" });
  }

  try {
    const payload = JSON.parse(Buffer.from(refreshToken, "base64url").toString());
    if (payload.type !== "refresh") {
      return res.status(401).json({ error: "Invalid refresh token" });
    }
    const { token } = generateToken(payload.userId);
    res.json({ success: true, token });
  } catch {
    res.status(401).json({ error: "Invalid refresh token" });
  }
});

// ─── List Users ──────────────────────────────────
app.get("/auth/users", (_req, res) => {
  const data = readDb();
  const users = (data.users || []) as Array<Record<string, unknown>>;
  res.json({ success: true, users, total: users.length });
});

// ─── Start Server ────────────────────────────────
app.listen(PORT, () => {
  console.log(`[Auth Service] Running on port ${PORT}`);
});
