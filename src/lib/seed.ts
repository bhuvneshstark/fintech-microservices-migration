import { generateId } from "./utils";

const INDIAN_NAMES = [
  "Arjun Sharma", "Priya Patel", "Rahul Gupta", "Ananya Iyer",
  "Vikram Singh", "Sneha Reddy", "Amit Kumar", "Kavitha Nair",
  "Rohit Mehta", "Divya Joshi",
];

const BANKS = ["SBI", "HDFC", "ICICI", "Axis", "Kotak", "PNB"] as const;
const ROLES = ["admin", "user", "user", "user", "manager"] as const;
const TX_TYPES = ["transfer", "payment", "refund", "withdrawal"] as const;
const TX_STATUSES = ["completed", "pending", "failed", "processing"] as const;
const PAYMENT_METHODS = ["upi", "card", "netbanking", "wallet"] as const;
const PAYMENT_STATUSES = ["succeeded", "failed", "pending", "refunded"] as const;
const DESCRIPTIONS = [
  "UPI Transfer to vendor",
  "Salary credit",
  "EMI Payment - Home Loan",
  "Electricity Bill Payment",
  "Amazon Purchase",
  "Flipkart Refund",
  "Mutual Fund Investment",
  "Insurance Premium",
  "Freelance Payment Received",
  "Restaurant Payment",
  "Mobile Recharge",
  "Flight Ticket Booking",
  "Rent Transfer",
  "Stock Market Investment",
  "Cashback Reward",
  "Medical Bill Payment",
  "Education Fee Payment",
  "Gas Bill Payment",
  "Grocery Shopping",
  "Online Subscription",
];

function randomItem<T>(arr: readonly T[] | T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomAmount(min: number, max: number): number {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

function randomDate(daysAgo: number = 90): string {
  const now = Date.now();
  const past = now - daysAgo * 24 * 60 * 60 * 1000;
  const randomTime = past + Math.random() * (now - past);
  return new Date(randomTime).toISOString();
}

function randomPhone(): string {
  const prefixes = ["98", "97", "96", "95", "94", "93", "91", "90", "88", "87", "86", "85", "84", "83", "82", "80", "79", "78", "77", "76", "75", "74", "73", "72", "71", "70"];
  return `+91 ${randomItem(prefixes)}${Math.floor(10000000 + Math.random() * 90000000)}`;
}

function randomAccountLast4(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function generateSeedData() {
  // ─── Users ─────────────────────────────────────
  const users = INDIAN_NAMES.map((name, index) => {
    const firstName = name.split(" ")[0].toLowerCase();
    const lastName = name.split(" ")[1].toLowerCase();
    const createdAt = randomDate(180);
    return {
      id: generateId("usr"),
      name,
      email: `${firstName}.${lastName}@example.com`,
      phone: randomPhone(),
      role: index === 0 ? "admin" : randomItem(ROLES),
      bank: randomItem(BANKS),
      accountLast4: randomAccountLast4(),
      kycVerified: Math.random() > 0.2,
      status: Math.random() > 0.15 ? "active" : "suspended",
      createdAt,
      updatedAt: createdAt,
    };
  });

  // ─── Transactions ──────────────────────────────
  const transactions = [];
  for (let i = 0; i < 25; i++) {
    const fromBank = randomItem(BANKS);
    let toBank = randomItem(BANKS);
    while (toBank === fromBank) toBank = randomItem(BANKS);
    const type = randomItem(TX_TYPES);
    const status = randomItem(TX_STATUSES);
    const createdAt = randomDate(90);
    transactions.push({
      id: generateId("txn"),
      userId: randomItem(users).id,
      type,
      amount: randomAmount(500, 500000),
      currency: "INR",
      status,
      from: { bank: fromBank, account: `****${randomAccountLast4()}` },
      to: { bank: toBank, account: `****${randomAccountLast4()}` },
      description: randomItem(DESCRIPTIONS),
      referenceId: generateId("ref"),
      createdAt,
    });
  }
  transactions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // ─── Payments ──────────────────────────────────
  const payments = [];
  for (let i = 0; i < 15; i++) {
    const status = randomItem(PAYMENT_STATUSES);
    const createdAt = randomDate(90);
    payments.push({
      id: generateId("pay"),
      userId: randomItem(users).id,
      amount: randomAmount(100, 100000),
      currency: "INR",
      method: randomItem(PAYMENT_METHODS),
      status,
      stripePaymentId: `pi_${Math.random().toString(36).substring(2, 15)}`,
      orderId: generateId("ord"),
      createdAt,
    });
  }
  payments.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // ─── Service Health ────────────────────────────
  const services = [
    { service: "api-gateway", port: 3001 },
    { service: "auth-service", port: 3002 },
    { service: "payment-service", port: 3003 },
    { service: "transaction-service", port: 3004 },
  ];

  const serviceHealth = services.map((svc) => ({
    service: svc.service,
    status: "healthy" as const,
    uptime: +(95 + Math.random() * 5).toFixed(2),
    responseTime: Math.round(10 + Math.random() * 200),
    lastCheck: new Date().toISOString(),
    requestsToday: Math.floor(100 + Math.random() * 5000),
    errorsToday: Math.floor(Math.random() * 15),
  }));

  // ─── Audit Logs ────────────────────────────────
  const actions = ["user.login", "user.register", "payment.process", "payment.refund", "transaction.create", "transaction.status_update", "service.health_check", "service.restart"];
  const auditLogs = [];
  for (let i = 0; i < 30; i++) {
    auditLogs.push({
      id: generateId("log"),
      service: randomItem(["api-gateway", "auth-service", "payment-service", "transaction-service"]),
      action: randomItem(actions),
      userId: Math.random() > 0.3 ? randomItem(users).id : null,
      details: `Action executed successfully`,
      timestamp: randomDate(30),
    });
  }
  auditLogs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return {
    users,
    transactions,
    payments,
    serviceHealth,
    auditLogs,
  };
}
