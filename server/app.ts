import express from "express";
import { pool } from "./db.js";
import { OutOfStock, placeOrder } from "./orders.js";

export const app = express();
app.use(express.json());

app.get("/api/products", async (_req, res) => {
  const { rows } = await pool.query("SELECT id, name, stock FROM products ORDER BY id");
  res.json(rows);
});

app.post("/api/orders", async (req, res) => {
  const { productId, quantity } = req.body ?? {};
  if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1) {
    return res.status(400).json({ error: "Invalid order" });
  }
  try {
    res.status(201).json({ id: await placeOrder(productId, quantity) });
  } catch (error) {
    if (error instanceof OutOfStock) return res.status(409).json({ error: error.message });
    throw error;
  }
});
