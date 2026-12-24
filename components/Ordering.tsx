"use client";
import { useState, type FormEvent } from "react";
import { ArrowRight, Minus, Plus, Trash2 } from "lucide-react";
import { useCafe } from "@/lib/context";
import {
  type Item,
  type Order,
  additions,
  categories,
  total,
  money,
  quote,
  entry,
  uid,
  url,
} from "@/lib/cafe";
import { Identity, Submit, Success, failure } from "./Forms";
import { Pic, Whats, Label } from "./Shared";
function Qty({ qty, change }: { qty: number; change: (n: number) => void }) {
  return (
    <div className="qty">
      <button
        aria-label="Decrease quantity"
        disabled={qty === 1}
        onClick={() => change(qty - 1)}
      >
        <Minus />
      </button>
      {qty}
      <button aria-label="Increase quantity" onClick={() => change(qty + 1)}>
        <Plus />
      </button>
    </div>
  );
}
export function Product({ item }: { item: Item }) {
  const { data, save, open, chat } = useCafe();
  const p = data.items.find((i) => i.id === item.id);
  const [qty, setQty] = useState(1),
    [temp, setTemp] = useState(item.id === "food5" ? "Iced" : "Hot"),
    [extras, setExtras] = useState<string[]>([]),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  if (!p) return <p>This item is no longer listed.</p>;
  const choices = additions[categories.indexOf(p.category)];
  const extra = choices.reduce(
    (t, [x, n]) => t + (extras.includes(x) ? n : 0),
    0,
  );
  const options = [...(p.temperature ? [temp] : []), ...extras.slice().sort()];
  async function add() {
    setBusy(true);
    try {
      await save((d) => {
        const row = d.cart.find(
          (l) => l.product === item.id && l.options.join() === options.join(),
        );
        return {
          ...d,
          cart: row
            ? d.cart.map((l) => (l === row ? { ...l, qty: l.qty + qty } : l))
            : [...d.cart, { id: uid(), product: item.id, qty, options, extra }],
        };
      });
      open("cart");
    } catch {
      setError(failure);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="product">
      <Pic id={p.pic} alt={p.name} />
      <div className="pad">
        <Label>{p.category}</Label>
        <h2>{p.name}</h2>
        <p>{p.desc}</p>
        <div className="price">
          {money(p.price)}{" "}
          {p.veg && (
            <small>
              <i className="veg" /> Vegetarian
            </small>
          )}
        </div>
        {p.temperature && (
          <div className="switch">
            {["Hot", "Iced"].map((t) => (
              <button
                key={t}
                aria-pressed={temp === t}
                onClick={() => setTemp(t)}
              >
                {t}
              </button>
            ))}
          </div>
        )}
        <h4>Optional extras</h4>
        {choices.map(([x, price]) => (
          <label key={x} className="extra">
            <input
              type="checkbox"
              checked={extras.includes(x)}
              onChange={(e) =>
                setExtras(
                  e.target.checked
                    ? [...extras, x]
                    : extras.filter((k) => k !== x),
                )
              }
            />
            {x}
            <span>+{money(price)}</span>
          </label>
        ))}
        <div className="buy">
          <Qty qty={qty} change={setQty} />
          <button onClick={add} disabled={!p.available || busy} className="btn">
            {!p.available
              ? "Unavailable"
              : busy
                ? "Adding…"
                : "Add to Cart · " + money(qty * (p.price + extra))}
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
        <button className="subLink" onClick={() => chat("Food enquiry")}>
          <Whats />
          Food enquiries
        </button>
      </div>
    </div>
  );
}
export function Cart() {
  const { data, save, open } = useCafe();
  const lines = quote(data);
  const [error, setError] = useState("");
  async function edit(id: string, n: number) {
    try {
      await save((d) => ({
        ...d,
        cart: n
          ? d.cart.map((l) => (l.id === id ? { ...l, qty: n } : l))
          : d.cart.filter((l) => l.id !== id),
      }));
    } catch {
      setError(failure);
    }
  }
  return (
    <div className="cart pad">
      <Label>Coffee &amp; Kitchen</Label>
      <h2>Your Cart</h2>
      {!data.cart.length && (
        <p className="empty">
          Your cart is empty. Discover a new favourite on our menu.
        </p>
      )}
      {data.cart.map((l) => {
        const p = data.items.find((i) => i.id === l.product);
        return (
          <div key={l.id} className="cartline">
            {p && <Pic id={p.pic} />}
            <div>
              <h4>{p?.name || "Removed item"}</h4>
              <small>{l.options.join(" · ")}</small>
              {p?.available ? (
                <Qty qty={l.qty} change={(n) => edit(l.id, n)} />
              ) : (
                <p>Unavailable · Remove to continue</p>
              )}
            </div>
            <div>
              {p && money((p.price + l.extra) * l.qty)}
              <button
                aria-label={"Remove " + p?.name}
                onClick={() => edit(l.id, 0)}
              >
                <Trash2 />
              </button>
            </div>
          </div>
        );
      })}
      {error && <p role="alert">{error}</p>}
      {!!data.cart.length && (
        <>
          <div className="sum">
            Total <span>{money(total(lines))}</span>
          </div>
          <button
            className="btn w-full"
            disabled={lines.length !== data.cart.length}
            onClick={() => open("order")}
          >
            Demo Checkout <ArrowRight />
          </button>
        </>
      )}
      <a className="under" href={url() + "#menu"} onClick={() => open(null)}>
        Explore Our Menu
      </a>
    </div>
  );
}
export function Checkout() {
  const { data, save, open } = useCafe();
  const [mode, setMode] = useState("Takeaway"),
    [order, setOrder] = useState<Order>(),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const lines = quote(data);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const next: Order = {
      ...entry(e.currentTarget, "Received"),
      mode,
      lines,
      total: total(lines),
    };
    try {
      await save((d) => {
        if (
          !lines.length ||
          lines.length !== d.cart.length ||
          JSON.stringify(quote(d)) !== JSON.stringify(lines)
        )
          throw Error("cart");
        return { ...d, cart: [], orders: [next, ...d.orders] };
      });
      setOrder(next);
    } catch (e) {
      setError(
        e instanceof Error && e.message === "cart"
          ? "Your cart changed. Review it before placing the order."
          : failure,
      );
    } finally {
      setBusy(false);
    }
  }
  if (order)
    return (
      <Success
        title="Demo order placed"
        text={
          "#" +
          order.id.slice(-6).toUpperCase() +
          " · " +
          order.mode +
          " · " +
          money(order.total) +
          ". Your order was saved locally. No payment was collected and nothing was sent to the kitchen."
        }
        done={() => open(null)}
      />
    );
  return (
    <div className="pad">
      <Label>Demo checkout</Label>
      <h2>Order summary</h2>
      <div className="switch">
        {["Takeaway", "Dine-in"].map((m) => (
          <button key={m} onClick={() => setMode(m)} aria-pressed={m === mode}>
            {m}
          </button>
        ))}
      </div>
      {lines.map((l) => (
        <div className="summary" key={l.id}>
          <div>
            {l.qty} × {l.name}
            <small>{l.options.join(" · ")}</small>
          </div>
          <span>{money(l.qty * (l.price + l.extra))}</span>
        </div>
      ))}
      <div className="sum">
        Total <span>{money(total(lines))}</span>
      </div>
      <form className="form" onSubmit={submit}>
        <Identity required={false} />
        <label className="span">
          Order notes (optional)
          <textarea name="notes" maxLength={500} />
        </label>
        <Submit
          busy={busy}
          error={error}
          disabled={!lines.length}
          label="Place Demo Order"
        />
      </form>
      <button className="subLink" onClick={() => open("cart")}>
        Return to cart
      </button>
    </div>
  );
}
