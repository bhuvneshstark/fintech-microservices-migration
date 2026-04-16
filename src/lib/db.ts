// Database connection and model exports
// Uses MongoDB (Mongoose ODM) + Redis (ioredis) for caching
import connectDB from "./mongodb";
import redis from "./redis";
import Product from "@/models/Product";
import Order from "@/models/Order";
import CartItem from "@/models/CartItem";

export { connectDB, redis, Product, Order, CartItem };
