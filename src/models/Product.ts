import mongoose, { Schema, type Document } from "mongoose";

export interface IProduct extends Document {
  name: string;
  slug: string;
  description: string;
  price: number;
  comparePrice?: number;
  image: string;
  images: string[];
  category: string;
  tags: string[];
  brand: string;
  highlights: string[];
  specifications: Record<string, string>;
  warranty: string;
  stock: number;
  rating: number;
  reviewCount: number;
  featured: boolean;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    comparePrice: { type: Number },
    image: { type: String, required: true },
    images: { type: [String], default: [] },
    category: { type: String, required: true, index: true },
    tags: { type: [String], default: [] },
    brand: { type: String, default: "" },
    highlights: { type: [String], default: [] },
    specifications: { type: Map, of: String, default: {} },
    warranty: { type: String, default: "" },
    stock: { type: Number, default: 0, index: true },
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    featured: { type: Boolean, default: false, index: true },
    active: { type: Boolean, default: true, index: true },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Text index for search
ProductSchema.index({
  name: "text",
  description: "text",
  category: "text",
  tags: "text",
  brand: "text",
});

export default mongoose.models.Product ||
  mongoose.model<IProduct>("Product", ProductSchema);
