import mongoose, { Schema, type Document } from "mongoose";

export interface ICartItem extends Document {
  productId: string;
  quantity: number;
  createdAt: Date;
}

const CartItemSchema = new Schema<ICartItem>(
  {
    productId: { type: String, required: true, index: true },
    quantity: { type: Number, required: true, default: 1 },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

export default mongoose.models.CartItem ||
  mongoose.model<ICartItem>("CartItem", CartItemSchema);
