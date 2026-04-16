import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";

const app = express();
const PORT = 3003;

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

const PAYMENT_METHODS = [
  { id: "upi", name: "UPI", icon: "📱", description: "Google Pay, PhonePe, Paytm" },
  { id: "card", name: "Credit/Debit Card", icon: "💳", description: "Visa, Mastercard, RuPay" },
  { id: "netbanking", name: "Net Banking", icon: "🏦", description: "SBI, HDFC, ICICI, Axis" },
  { id: "wallet", name: "Digital Wallet", icon: "👛", description: "Amazon Pay, MobiKwik" },
];

// ─── Health Check ────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({
    service: "payment-service",
    status: "healthy",
    port: PORT,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// ─── List Payment Methods ────────────────────────
app.get("/payments/methods", (_req, res) => {
  res.json({ success: true, methods: PAYMENT_METHODS });
});

// ─── Process Payment ─────────────────────────────
app.post("/payments/process", (req, res) => {
  const { userId, amount, method, currency } = req.body;

  if (!userId || !amount || !method) {
    return res.status(400).json({ error: "userId, amount, and method are required" });
  }

  if (!PAYMENT_METHODS.some((m) => m.id === method)) {
    return res.status(400).json({ error: `Invalid payment method: ${method}` });
  }

  // Simulate Stripe payment processing
  const succeeded = Math.random() > 0.1; // 90% success rate
  const paymentId = `pi_${Date.now().toString(36)}${Math.random().toString(36).substring(2, 10)}`;

  const payment = {
    id: `pay_${Date.now().toString(36)}${Math.random().toString(36).substring(2, 8)}`,
    userId,
    amount: Number(amount),
    currency: currency || "INR",
    method,
    status: succeeded ? "succeeded" : "failed",
    stripePaymentId: paymentId,
    orderId: `ord_${Date.now().toString(36)}`,
    createdAt: new Date().toISOString(),
  };

  const data = readDb();
  const payments = (data.payments || []) as Array<Record<string, unknown>>;
  payments.push(payment);
  data.payments = payments;
  writeDb(data);

  res.status(succeeded ? 201 : 400).json({
    success: succeeded,
    payment,
    message: succeeded ? "Payment processed successfully" : "Payment processing failed",
  });
});

// ─── List Payments ───────────────────────────────
app.get("/payments", (req, res) => {
  const data = readDb();
  const payments = (data.payments || []) as Array<Record<string, unknown>>;
  const userId = req.query.userId as string;

  let filtered = payments;
  if (userId) {
    filtered = payments.filter((p) => p.userId === userId);
  }

  filtered.sort((a, b) => new Date(b.createdAt as string).getTime() - new Date(a.createdAt as string).getTime());

  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const total = filtered.length;
  const totalPages = Math.ceil(total / limit);
  const offset = (page - 1) * limit;

  res.json({
    success: true,
    payments: filtered.slice(offset, offset + limit),
    pagination: { total, page, totalPages, limit },
  });
});

// ─── Payment Details ─────────────────────────────
app.get("/payments/:id", (req, res) => {
  const data = readDb();
  const payments = (data.payments || []) as Array<Record<string, unknown>>;
  const payment = payments.find((p) => p.id === req.params.id);

  if (!payment) {
    return res.status(404).json({ error: "Payment not found" });
  }

  res.json({ success: true, payment });
});

// ─── Refund Payment ──────────────────────────────
app.post("/payments/refund/:id", (req, res) => {
  const data = readDb();
  const payments = (data.payments || []) as Array<Record<string, unknown>>;
  const index = payments.findIndex((p) => p.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: "Payment not found" });
  }

  if (payments[index].status !== "succeeded") {
    return res.status(400).json({ error: "Only succeeded payments can be refunded" });
  }

  payments[index].status = "refunded";
  data.payments = payments;
  writeDb(data);

  res.json({
    success: true,
    payment: payments[index],
    message: "Payment refunded successfully",
  });
});

// ─── Start Server ────────────────────────────────
app.listen(PORT, () => {
  console.log(`[Payment Service] Running on port ${PORT}`);
});
