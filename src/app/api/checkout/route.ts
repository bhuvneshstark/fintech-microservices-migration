import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Simulate Stripe payment processing
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Simulate payment success (in real app, this would call Stripe API)
    const paymentSuccess = Math.random() > 0.05; // 95% success rate

    if (!paymentSuccess) {
      return NextResponse.json(
        { success: false, error: "Payment failed. Please try again." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      paymentId: `pay_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      status: "succeeded",
      message: "Payment processed successfully",
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Payment processing failed" },
      { status: 500 }
    );
  }
}
