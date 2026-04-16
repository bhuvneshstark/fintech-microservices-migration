import { PrismaClient } from "@prisma/client";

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
const DESCRIPTIONS = [
  "UPI Transfer to vendor", "Salary credit", "EMI Payment - Home Loan",
  "Electricity Bill Payment", "Amazon Purchase", "Flipkart Refund",
  "Mutual Fund Investment", "Insurance Premium", "Freelance Payment Received",
  "Restaurant Payment", "Mobile Recharge", "Flight Ticket Booking",
  "Rent Transfer", "Stock Market Investment", "Cashback Reward",
  "Medical Bill Payment", "Education Fee Payment", "Gas Bill Payment",
  "Grocery Shopping", "Online Subscription",
];

function randomItem<T>(arr: readonly T[] | T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomAmount(min: number, max: number): number {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

function randomDate(daysAgo: number = 90): Date {
  const now = Date.now();
  const past = now - daysAgo * 24 * 60 * 60 * 1000;
  return new Date(past + Math.random() * (now - past));
}

function randomPhone(): string {
  const prefixes = ["98", "97", "96", "95", "94", "93", "91", "90", "88", "87"];
  return `+91 ${randomItem(prefixes)}${Math.floor(10000000 + Math.random() * 90000000)}`;
}

function randomAccountLast4(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function randomCuid(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).substring(2, 9)}`;
}

export async function generateSeedData(prisma: PrismaClient) {
  const existingCount = await prisma.finUser.count();
  if (existingCount > 0) {
    return { seeded: false, message: "Database already seeded", counts: { users: existingCount } };
  }

  // ─── Users ────────────────────────────────────
  const usersData = INDIAN_NAMES.map((name, index) => ({
    name,
    email: `${name.split(" ")[0].toLowerCase()}.${name.split(" ")[1].toLowerCase()}@example.com`,
    phone: randomPhone(),
    role: index === 0 ? "admin" : randomItem(ROLES),
    bank: randomItem(BANKS),
    accountLast4: randomAccountLast4(),
    kycVerified: Math.random() > 0.2,
    status: Math.random() > 0.15 ? "active" : "suspended",
    walletBalance: index === 0 ? 250000 : randomAmount(5000, 500000),
    passwordHash: "$2b$10$simulated_bcrypt_hash_for_nestjs_auth",
    createdAt: randomDate(180),
  }));

  const users = await Promise.all(
    usersData.map((u) => prisma.finUser.create({ data: u }))
  );

  // ─── Transactions ─────────────────────────────
  const txns = [];
  for (let i = 0; i < 25; i++) {
    const fromBank = randomItem(BANKS);
    let toBank = randomItem(BANKS);
    while (toBank === fromBank) toBank = randomItem(BANKS);
    txns.push({
      userId: randomItem(users).id,
      type: randomItem(TX_TYPES),
      amount: randomAmount(500, 500000),
      status: randomItem(TX_STATUSES),
      fromBank,
      fromAccount: `****${randomAccountLast4()}`,
      toBank,
      toAccount: `****${randomAccountLast4()}`,
      description: randomItem(DESCRIPTIONS),
      referenceId: `ref_${randomCuid()}`,
      createdAt: randomDate(90),
    });
  }
  await Promise.all(txns.map((t) => prisma.finTransaction.create({ data: t })));

  // ─── Payments ─────────────────────────────────
  const pays = [];
  for (let i = 0; i < 15; i++) {
    const succeeded = Math.random() > 0.1;
    pays.push({
      userId: randomItem(users).id,
      amount: randomAmount(100, 100000),
      method: randomItem(PAYMENT_METHODS),
      status: succeeded ? "succeeded" : "failed",
      stripePaymentId: `pi_${randomCuid()}`,
      orderId: `ord_${randomCuid()}`,
      createdAt: randomDate(90),
    });
  }
  await Promise.all(pays.map((p) => prisma.finPayment.create({ data: p })));

  // ─── Wallet Transactions ──────────────────────
  const walletDescs = [
    "Salary credit", "Freelance payment received", "UPI transfer sent",
    "Rent payment", "Electricity bill", "Cashback reward",
    "Refund received", "Online purchase", "Food delivery payment",
    "Insurance premium", "Mobile recharge", "Gas bill payment",
  ];
  const walletMethods = ["upi", "bank_transfer", "wallet"];
  for (const user of users) {
    let balance = user.walletBalance;
    const numEntries = 3 + Math.floor(Math.random() * 5);
    for (let j = 0; j < numEntries; j++) {
      const type = Math.random() > 0.5 ? "credit" : "debit";
      const amount = randomAmount(100, 20000);
      if (type === "debit" && balance < amount) continue;
      balance = type === "credit" ? balance + amount : balance - amount;
      await prisma.walletTransaction.create({
        data: {
          userId: user.id,
          type,
          amount,
          description: randomItem(walletDescs),
          referenceTxnId: `ref_${randomCuid()}`,
          method: randomItem(walletMethods),
          balance: Math.round(balance * 100) / 100,
          createdAt: randomDate(60),
        },
      });
    }
  }

  // ─── Money Requests ───────────────────────────
  const moneyRequests = [
    { fromUserId: users[1].id, toUserId: users[0].id, amount: 5000, description: "Trip expenses split" },
    { fromUserId: users[2].id, toUserId: users[0].id, amount: 12000, description: "Dinner and movie last weekend" },
    { fromUserId: users[0].id, toUserId: users[4].id, amount: 3500, description: "Shared cab fare" },
    { fromUserId: users[5].id, toUserId: users[0].id, amount: 8000, description: "Birthday gift contribution" },
  ];
  await Promise.all(
    moneyRequests.map((mr) =>
      prisma.moneyRequest.create({
        data: { ...mr, currency: "INR", status: "pending", createdAt: randomDate(7) },
      })
    )
  );

  // ─── Service Health (upsert to avoid unique constraint) ───
  const servicesList = [
    "api-gateway", "auth-service", "payment-service", "transaction-service",
  ];
  for (const svc of servicesList) {
    await prisma.serviceHealth.upsert({
      where: { service: svc },
      update: {
        status: "healthy",
        uptime: +(95 + Math.random() * 5).toFixed(2),
        responseTime: Math.round(10 + Math.random() * 200),
        requestsToday: Math.floor(100 + Math.random() * 5000),
        errorsToday: Math.floor(Math.random() * 15),
        lastCheck: new Date(),
      },
      create: {
        service: svc,
        status: "healthy",
        uptime: +(95 + Math.random() * 5).toFixed(2),
        responseTime: Math.round(10 + Math.random() * 200),
        requestsToday: Math.floor(100 + Math.random() * 5000),
        errorsToday: Math.floor(Math.random() * 15),
      },
    });
  }

  // ─── Audit Logs ───────────────────────────────
  const actions = [
    "user.login", "user.register", "payment.process", "payment.refund",
    "transaction.create", "transaction.status_update", "service.health_check", "service.restart",
  ];
  const serviceNames = ["api-gateway", "auth-service", "payment-service", "transaction-service"];
  for (let i = 0; i < 30; i++) {
    await prisma.auditLog.create({
      data: {
        service: randomItem(serviceNames),
        action: randomItem(actions),
        userId: Math.random() > 0.3 ? randomItem(users).id : null,
        details: "Action executed successfully",
        timestamp: randomDate(30),
      },
    });
  }

  return {
    seeded: true,
    message: "Database seeded successfully via Prisma ORM",
    counts: { users: users.length, transactions: txns.length, payments: pays.length },
  };
}
