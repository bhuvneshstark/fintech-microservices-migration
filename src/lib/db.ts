// Database connection and model exports
// Uses MongoDB (Mongoose ODM) when MONGODB_URI is set
// Falls back to local JSON storage when MongoDB is not available
import connectDB, { isUsingFallback, jsonDB } from "./mongodb";
import redis from "./redis";
import Product from "@/models/Product";
import Order from "@/models/Order";
import CartItem from "@/models/CartItem";

export { connectDB, isUsingFallback, jsonDB, redis, Product, Order, CartItem };
