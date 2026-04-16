import { NextResponse } from "next/server";
import Stripe from "stripe";

export const dynamic = "force-dynamic";

// Initialize Stripe with secret key
function getStripeClient(): Stripe {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error("STRIPE_SECRET_KEY is not defined in environment variables");
  }
  return new Stripe(secretKey);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { amount, currency = "inr", metadata } = body;

    // Check if Stripe is configured
    const stripeKey = process.env.STRIPE_SECRET_KEY;

    if (!stripeKey) {
      // Fallback: Simulate payment when Stripe is not configured
      console.warn("⚠️ Stripe not configured — using simulated payment");
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const paymentSuccess = Math.random() > 0.05; // 95% success rate
      if (!paymentSuccess) {
        return NextResponse.json(
          { success: false, error: "Payment failed. Please try again." },
          { status: 400 }
        );
      }

      return NextResponse.json({
        success: true,
        paymentId: `pay_sim_${Date.now()}_${Math.random().toString(36).slice(2)}`,
        status: "succeeded",
        message: "Payment processed successfully (simulated mode)",
      });
    }

    // Real Stripe integration
    const stripe = getStripeClient();

    // Create a PaymentIntent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to paisa (smallest currency unit)
      currency,
      metadata: metadata || {},
      automatic_payment_methods: {
        enabled: true,
      },
    });

    return NextResponse.json({
      success: true,
      clientSecret: paymentIntent.client_secret,
      paymentId: paymentIntent.id,
      status: paymentIntent.status,
    });
  } catch (error: unknown) {
    console.error("Checkout error:", error);
    const message =
      error instanceof Stripe.errors.StripeError
        ? error.message
        : "Payment processing failed";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
