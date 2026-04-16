import { connectDB, Order } from "@/lib/db";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const body = await request.json();

    const existing = await Order.findById(id);
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Order not found" },
        { status: 404 }
      );
    }

    const order = await Order.findByIdAndUpdate(
      id,
      { status: body.status ?? existing.status },
      { new: true }
    ).lean();

    return NextResponse.json({ success: true, order });
  } catch (error) {
    console.error("Order PATCH error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update order" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;

    const existing = await Order.findById(id);
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Order not found" },
        { status: 404 }
      );
    }

    await Order.findByIdAndDelete(id);

    return NextResponse.json({ success: true, message: "Order deleted" });
  } catch (error) {
    console.error("Order DELETE error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete order" },
      { status: 500 }
    );
  }
}
