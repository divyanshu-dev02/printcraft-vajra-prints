import { Suspense, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import {
  QueryClient,
  QueryClientProvider,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  catalog,
  orderInput,
  workflow,
  type OrderInput,
  type OrderStatus,
} from "@printcraft/shared";
import { useCartStore } from "legacy/store/useCartStore";
import { api, money } from "./api";
import { Editor, Laser, Packaging } from "./tools";
import "./style.css";

interface Order {
  id: string;
  sku: keyof typeof catalog;
  email: string;
  quantity: number;
  totalPaise: number;
  status: OrderStatus;
}

function Home() {
  return (
    <section className="demo-panel">
      <h1>PrintCraft by Vajra Prints</h1>
      <p>
        Design print artwork, preview packaging, measure laser artwork, and try
        the order workflow.
      </p>
      <p>
        Use a synthetic email address. Payments and fulfillment in this
        workspace are simulated.
      </p>
      <Link to="/checkout">Create a demo order</Link>
    </section>
  );
}

function ArtworkCart() {
  const items = useCartStore((state) => state.items);
  const remove = useCartStore((state) => state.removeItem);
  return (
    <section className="demo-panel">
      <h1>Artwork and quote cart</h1>
      <p>
        This cart keeps local artwork and estimates for review. Demo checkout
        uses the separate server-priced catalog.
      </p>
      {items.length === 0 && <p>Your cart is empty.</p>}
      {items.map((item) => (
        <article key={item.id}>
          <h2>{item.productName}</h2>
          <p>
            {item.quantity} units · Estimate{" "}
            {money(Math.round(item.totalPrice * 100))}
          </p>
          <button onClick={() => remove(item.id)}>Remove</button>
        </article>
      ))}
      <Link to="/checkout">Open demo checkout</Link>
    </section>
  );
}

function Checkout() {
  const requestKey = useRef<string | null>(null);
  const form = useForm<OrderInput>({
    resolver: zodResolver(orderInput),
    defaultValues: { sku: "visiting", quantity: 100, email: "" },
  });
  const order = useMutation({
    mutationFn: (input: OrderInput) =>
      api<Order>("orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": (requestKey.current ??= crypto.randomUUID()),
        },
        body: JSON.stringify(input),
      }),
  });
  return (
    <section className="demo-panel">
      <h1>Demo checkout</h1>
      <form
        onSubmit={form.handleSubmit((input) => order.mutate(input))}
        onChange={() => {
          requestKey.current = null;
          order.reset();
        }}
      >
        <label>
          Product{" "}
          <select {...form.register("sku")}>
            {Object.entries(catalog).map(([sku, item]) => (
              <option key={sku} value={sku}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Quantity{" "}
          <input
            type="number"
            min="1"
            max="2500"
            {...form.register("quantity", { valueAsNumber: true })}
          />
        </label>
        <label>
          Test email <input type="email" required {...form.register("email")} />
        </label>
        <p role="alert">
          {form.formState.errors.quantity?.message || order.error?.message}
        </p>
        <button disabled={order.isPending}>Place demo order</button>
      </form>
      {order.data && (
        <p role="status">
          Order {order.data.id} placed for {money(order.data.totalPaise)}. Open
          Staff to advance it.
        </p>
      )}
    </section>
  );
}

function Staff() {
  const queryClient = useQueryClient();
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const login = useMutation({
    mutationFn: () =>
      api("staff/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      }),
    onSuccess: () => {
      setPassword("");
      setAuthenticated(true);
    },
  });
  const orders = useQuery({
    queryKey: ["staff-orders"],
    queryFn: () => api<Order[]>("staff/orders"),
    enabled: authenticated,
    refetchInterval: 5000,
  });
  const advance = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      api(`staff/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["staff-orders"] }),
  });

  return (
    <section className="demo-panel">
      <h1>Staff demo</h1>
      {!authenticated && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            login.mutate();
          }}
        >
          <label>
            Staff password{" "}
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          <button disabled={login.isPending}>Sign in</button>
        </form>
      )}
      <p role="alert">
        {login.error?.message ||
          orders.error?.message ||
          advance.error?.message}
      </p>
      {orders.data?.length === 0 && <p>No orders yet.</p>}
      {orders.data?.map((order) => {
        const next = workflow[workflow.indexOf(order.status) + 1];
        return (
          <article key={order.id}>
            <h2>{catalog[order.sku].name}</h2>
            <p>
              {order.quantity} · {money(order.totalPaise)} · {order.status}
            </p>
            {next && (
              <button
                disabled={advance.isPending}
                onClick={() => advance.mutate({ id: order.id, status: next })}
              >
                {next === "PAID" ? "Simulate payment" : `Move to ${next}`}
              </button>
            )}
          </article>
        );
      })}
    </section>
  );
}

function App() {
  return (
    <>
      <header className="demo-nav">
        <nav aria-label="PrintCraft demo">
          <Link to="/">PrintCraft</Link>
          <Link to="/editor">Design studio</Link>
          <Link to="/customizer/box">3D packaging</Link>
          <Link to="/laser-cutting">Laser cutting</Link>
          <Link to="/cart">Artwork cart</Link>
          <Link to="/checkout">Demo checkout</Link>
          <Link to="/admin">Staff</Link>
        </nav>
      </header>
      <main>
        <Suspense fallback={<p role="status">Loading workspace…</p>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/editor" element={<Editor />} />
            <Route path="/customizer/box" element={<Packaging />} />
            <Route path="/laser-cutting" element={<Laser />} />
            <Route path="/cart" element={<ArtworkCart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/admin" element={<Staff />} />
            <Route
              path="*"
              element={
                <section className="demo-panel">
                  <h1>Page unavailable</h1>
                  <Link to="/">Go home</Link>
                </section>
              }
            />
          </Routes>
        </Suspense>
      </main>
      <footer className="demo-footer">
        Manish M · Divyanshu · Ilmaan Khan
      </footer>
    </>
  );
}

const root = document.getElementById("root");
if (!root) throw new Error("Missing app root");
createRoot(root).render(
  <QueryClientProvider client={new QueryClient()}>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </QueryClientProvider>,
);
