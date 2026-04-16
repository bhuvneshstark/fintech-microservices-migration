import { NextResponse } from "next/server";

export async function GET() {
  try {
    const services = [
      { name: "gateway", port: 3001 },
      { name: "auth", port: 3002 },
      { name: "payment", port: 3003 },
      { name: "transaction", port: 3004 },
    ];

    const results = await Promise.all(
      services.map(async ({ name, port }) => {
        try {
          const res = await fetch(`http://localhost:${port}/health`, { signal: AbortSignal.timeout(3000) });
          return { [name]: res.ok };
        } catch {
          return { [name]: false };
        }
      })
    );

    const health = Object.assign({}, ...results);

    return NextResponse.json({ success: true, ...health, timestamp: new Date().toISOString() });
  } catch (error) {
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
