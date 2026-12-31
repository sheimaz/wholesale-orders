import { pool } from "./db.js";

export class OutOfStock extends Error {}

export async function placeOrder(productId: number, quantity: number) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    // Check and decrement in one statement. Postgres locks the row, so two
    // concurrent orders cannot both see enough stock and both succeed.
    const updated = await client.query(
      "UPDATE products SET stock = stock - $1 WHERE id = $2 AND stock >= $1",
      [quantity, productId],
    );
    if (updated.rowCount === 0) throw new OutOfStock("Not enough stock");

    const order = await client.query(
      "INSERT INTO orders (product_id, quantity) VALUES ($1, $2) RETURNING id",
      [productId, quantity],
    );
    await client.query("COMMIT");
    return order.rows[0].id as number;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
