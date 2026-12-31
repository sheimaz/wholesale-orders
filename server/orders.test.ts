import { after, test } from "node:test";
import assert from "node:assert/strict";
import { pool } from "./db.js";
import { placeOrder } from "./orders.js";

after(() => pool.end());

test("two simultaneous orders cannot oversell", async () => {
  const { rows } = await pool.query("INSERT INTO products (name, stock) VALUES ('Test item', 5) RETURNING id");
  const id: number = rows[0].id;
  // Open two connections first, so both orders really run at the same time.
  await Promise.all([pool.query("SELECT pg_sleep(0.05)"), pool.query("SELECT pg_sleep(0.05)")]);
  try {
    const results = await Promise.allSettled([placeOrder(id, 5), placeOrder(id, 5)]);
    const accepted = results.filter((r) => r.status === "fulfilled").length;
    assert.equal(accepted, 1, `${accepted} orders accepted for stock that covers 1`);
  } finally {
    await pool.query("DELETE FROM orders WHERE product_id = $1", [id]);
    await pool.query("DELETE FROM products WHERE id = $1", [id]);
  }
});
