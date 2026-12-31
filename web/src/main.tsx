import { useEffect, useState, type FormEvent } from "react";
import { createRoot } from "react-dom/client";

type Product = { id: number; name: string; stock: number };

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [message, setMessage] = useState("");

  async function load() {
    const res = await fetch("/api/products");
    setProducts(await res.json());
  }
  useEffect(() => { void load(); }, []);

  async function order(event: FormEvent<HTMLFormElement>, productId: number) {
    event.preventDefault();
    const quantity = Number(new FormData(event.currentTarget).get("quantity"));
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, quantity }),
    });
    setMessage(res.ok ? "Order placed" : (await res.json()).error);
    await load();
  }

  return (
    <main style={{ fontFamily: "system-ui", maxWidth: 560, margin: "40px auto", padding: 16 }}>
      <h1>Wholesale orders</h1>
      <p role="status">{message}</p>
      {products.map((p) => (
        <form key={p.id} onSubmit={(e) => order(e, p.id)} style={{ display: "flex", gap: 8, padding: "8px 0" }}>
          <span style={{ flex: 1 }}>{p.name} ({p.stock} in stock)</span>
          <input name="quantity" type="number" min={1} defaultValue={1} aria-label={`Quantity of ${p.name}`} style={{ width: 64 }} />
          <button disabled={p.stock === 0}>Order</button>
        </form>
      ))}
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
