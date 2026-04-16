import { connectDB, isUsingFallback, jsonDB } from "@/lib/db";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();

    if (isUsingFallback()) {
      const existing = await jsonDB.findOrderById(id);
      if (!existing) return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
      const order = await jsonDB.updateOrder(id, { status: body.status ?? existing.status });
      return NextResponse.json({ success: true, order });
    }

    await connectDB();
    const { default: OrderModel } = await import("@/models/Order");
    const existing = await OrderModel.findById(id);
    if (!existing) return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });

    const order = await OrderModel.findByIdAndUpdate(id, { status: body.status ?? existing.status }, { new: true }).lean();
    return NextResponse.json({ success: true, order });
  } catch (error) {
    console.error("Order PATCH error:", error);
    return NextResponse.json({ success: false, error: "Failed to update order" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    if (isUsingFallback()) {
      const existing = await jsonDB.findOrderById(id);
      if (!existing) return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
      await jsonDB.deleteOrder(id);
      return NextResponse.json({ success: true, message: "Order deleted" });
    }

    await connectDB();
    const { default: OrderModel } = await import("@/models/Order");
    const existing = await OrderModel.findById(id);
    if (!existing) return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });

    await OrderModel.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: "Order deleted" });
  } catch (error) {
    console.error("Order DELETE error:", error);
    return NextResponse.json({ success: false, error: "Failed to delete order" }, { status: 500 });
  }
}
