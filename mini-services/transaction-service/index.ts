import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";

const app = express();
const PORT = 3004;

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

const BANKS = ["SBI", "HDFC", "ICICI", "Axis", "Kotak", "PNB"];
const TX_TYPES = ["transfer", "payment", "refund", "withdrawal"];

// ─── Health Check ────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({
    service: "transaction-service",
    status: "healthy",
    port: PORT,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// ─── List Transactions ───────────────────────────
app.get("/transactions", (req, res) => {
  const data = readDb();
  const transactions = (data.transactions || []) as Array<Record<string, unknown>>;

  let filtered = [...transactions];

  // Filters
  if (req.query.status) {
    filtered = filtered.filter((t) => t.status === req.query.status);
  }
  if (req.query.type) {
    filtered = filtered.filter((t) => t.type === req.query.type);
  }
  if (req.query.userId) {
    filtered = filtered.filter((t) => t.userId === req.query.userId);
  }
  if (req.query.fromDate) {
    const from = new Date(req.query.fromDate as string);
    filtered = filtered.filter((t) => new Date(t.createdAt as string) >= from);
  }
  if (req.query.toDate) {
    const to = new Date(req.query.toDate as string);
    filtered = filtered.filter((t) => new Date(t.createdAt as string) <= to);
  }

  // Sort by date descending
  filtered.sort((a, b) => new Date(b.createdAt as string).getTime() - new Date(a.createdAt as string).getTime());

  // Pagination
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const total = filtered.length;
  const totalPages = Math.ceil(total / limit);
  const offset = (page - 1) * limit;

  res.json({
    success: true,
    transactions: filtered.slice(offset, offset + limit),
    pagination: { total, page, totalPages, limit },
  });
});

// ─── Create Transaction ──────────────────────────
app.post("/transactions", (req, res) => {
  const { userId, type, amount, from, to, description } = req.body;

  if (!userId || !type || !amount) {
    return res.status(400).json({ error: "userId, type, and amount are required" });
  }

  if (!TX_TYPES.includes(type)) {
    return res.status(400).json({ error: `Invalid transaction type: ${type}` });
  }

  const transaction = {
    id: `txn_${Date.now().toString(36)}${Math.random().toString(36).substring(2, 8)}`,
    userId,
    type,
    amount: Number(amount),
    currency: "INR",
    status: "processing",
    from: from || { bank: "SBI", account: `****${String(Math.floor(1000 + Math.random() * 9000))}` },
    to: to || { bank: "HDFC", account: `****${String(Math.floor(1000 + Math.random() * 9000))}` },
    description: description || `${type} transaction`,
    referenceId: `ref_${Date.now().toString(36)}`,
    createdAt: new Date().toISOString(),
  };

  const data = readDb();
  const transactions = (data.transactions || []) as Array<Record<string, unknown>>;
  transactions.unshift(transaction);
  data.transactions = transactions;
  writeDb(data);

  res.status(201).json({ success: true, transaction });
});

// ─── Transaction Details ─────────────────────────
app.get("/transactions/:id", (req, res) => {
  const data = readDb();
  const transactions = (data.transactions || []) as Array<Record<string, unknown>>;
  const transaction = transactions.find((t) => t.id === req.params.id);

  if (!transaction) {
    return res.status(404).json({ error: "Transaction not found" });
  }

  res.json({ success: true, transaction });
});

// ─── Update Transaction Status ───────────────────
app.put("/transactions/:id/status", (req, res) => {
  const { status } = req.body;

  if (!status || !["completed", "pending", "failed", "processing"].includes(status)) {
    return res.status(400).json({ error: "Valid status is required" });
  }

  const data = readDb();
  const transactions = (data.transactions || []) as Array<Record<string, unknown>>;
  const index = transactions.findIndex((t) => t.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: "Transaction not found" });
  }

  transactions[index].status = status;
  data.transactions = transactions;
  writeDb(data);

  res.json({ success: true, transaction: transactions[index] });
});

// ─── Transaction Stats ───────────────────────────
app.get("/transactions/stats", (_req, res) => {
  const data = readDb();
  const transactions = (data.transactions || []) as Array<Record<string, unknown>>;

  const total = transactions.length;
  const completed = transactions.filter((t) => t.status === "completed").length;
  const pending = transactions.filter((t) => t.status === "pending").length;
  const failed = transactions.filter((t) => t.status === "failed").length;
  const processing = transactions.filter((t) => t.status === "processing").length;

  const totalAmount = transactions
    .filter((t) => t.status === "completed")
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  const byType: Record<string, number> = {};
  transactions.forEach((t) => {
    const type = t.type as string;
    byType[type] = (byType[type] || 0) + 1;
  });

  res.json({
    success: true,
    stats: {
      total,
      completed,
      pending,
      failed,
      processing,
      totalAmount,
      byType,
    },
  });
});

// ─── Start Server ────────────────────────────────
app.listen(PORT, () => {
  console.log(`[Transaction Service] Running on port ${PORT}`);
});
