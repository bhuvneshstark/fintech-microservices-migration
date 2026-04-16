import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateSeedData } from "@/lib/seed";

export async function POST() {
  try {
    // Clear existing data
    db.clearAll();

    // Generate and insert seed data
    const seedData = generateSeedData();

    db.insertMany("users", seedData.users);
    db.insertMany("transactions", seedData.transactions);
    db.insertMany("payments", seedData.payments);
    db.insertMany("serviceHealth", seedData.serviceHealth);
    db.insertMany("auditLogs", seedData.auditLogs);

    return NextResponse.json({
      success: true,
      message: "Database seeded successfully",
      counts: {
        users: seedData.users.length,
        transactions: seedData.transactions.length,
        payments: seedData.payments.length,
        serviceHealth: seedData.serviceHealth.length,
        auditLogs: seedData.auditLogs.length,
      },
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
