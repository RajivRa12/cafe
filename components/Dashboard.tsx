"use client";
import { useState, type FormEvent } from "react";
import { ArrowUpRight, Plus, Search, Pencil, Trash2 } from "lucide-react";
import {
  type Order,
  type Booking,
  type Enquiry,
  type Data,
  type Settings,
  type Item,
  type Photo,
  categories,
  galleries,
  money,
  pretty,
  dateIST,
  clock,
  orderStates,
  bookingStates,
  uid,
  url,
} from "@/lib/cafe";
import { upload, type Change } from "@/lib/store";
import { useCafe } from "@/lib/context";
import { Label, Pic, Modal } from "./Shared";
import { failure } from "./Forms";
const sections = [
  "Overview",
  "Orders",
  "Reservations",
  "Enquiries",
  "Events",
  "Menu",
  "Gallery",
  "Business settings",
];
const fields: { key: keyof Settings; name: string; type?: string }[] = [
  { key: "address", name: "Café address" },
  { key: "phone", name: "Phone number", type: "tel" },
  { key: "email", name: "Email", type: "email" },
  { key: "whatsapp", name: "WhatsApp with country code", type: "tel" },
  { key: "instagram", name: "Instagram profile URL", type: "url" },
  { key: "map", name: "Google Maps URL", type: "url" },
  { key: "opens", name: "Daily opening time (IST)", type: "time" },
  { key: "closes", name: "Daily closing time (IST)", type: "time" },
  { key: "seating", name: "Seating preferences (comma separated)" },
];
function Business() {
  const { data, save } = useCafe();
  const [msg, set] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const settings = Object.fromEntries(
      fields.map(({ key }) => [key, String(f.get(key)).trim()]),
    ) as Settings;
    if (settings.opens >= settings.closes)
      return set("Choose a closing time after opening time.");
    if (!settings.seating.split(",").some((v) => v.trim()))
      return set("Enter at least one seating option.");
    if (
      [settings.instagram, settings.map].some(
        (v) => v && !/^https:\/\//i.test(v),
      )
    )
      return set("Use a secure https:// address for links.");
    if (settings.whatsapp && !/^\+?\d{8,15}$/.test(settings.whatsapp))
      return set("Include country code and digits only for WhatsApp.");
    try {
      await save((d) => ({ ...d, settings }));
      set("Settings saved in this browser.");
    } catch {
      set(failure);
    }
  }
  return (
    <form className="paper form" onSubmit={submit}>
      {fields.map(({ name, key, type }) => (
        <label key={key} className={key === "seating" ? "span" : ""}>
          {name}
          <input
            name={key}
            type={type || "text"}
            placeholder={type === "url" ? "https://…" : "Not yet provided"}
            defaultValue={data.settings[key]}
            required={type === "time" || key === "seating"}
            maxLength={500}
          />
        </label>
      ))}
      <button className="btn">Save Settings</button>
      <p role="status">{msg}</p>
    </form>
  );
}
interface Editor {
  food: boolean;
  record?: Item | Photo;
}
function Edit({ editor, close }: { editor: Editor; close: () => void }) {
  const { save } = useCafe();
  const { food, record: r } = editor;
  const p = food ? (r as Item | undefined) : undefined;
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const title = (r ? "Edit " : "Add ") + (food ? "menu item" : "photo");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const value = (k: string) => String(f.get(k) || "").trim();
    setError("");
    setBusy(true);
    try {
      const file = f.get("image") as File;
      const base = {
        name: value("name"),
        category: value("category"),
        id: r?.id || uid(),
        pic: file?.size ? await upload(file) : r?.pic || "hero",
      };
      if (!base.name || (food && !value("desc")))
        throw Error("Enter a name and description.");
      if (food) {
        const item: Item = {
          ...base,
          desc: value("desc"),
          price: Number(value("price")),
          available: f.has("available"),
          veg: f.has("veg"),
          temperature: f.has("temperature"),
        };
        await save((d) => ({
          ...d,
          items: r
            ? d.items.map((x) => (x.id === r.id ? item : x))
            : [item, ...d.items],
        }));
      } else
        await save((d) => ({
          ...d,
          photos: r
            ? d.photos.map((x) => (x.id === r.id ? base : x))
            : [base, ...d.photos],
        }));
      close();
    } catch (err) {
      setError(
        err instanceof Error && /^(Choose|Enter)/.test(err.message)
          ? err.message
          : "Unable to save. Check image and storage space.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal label={title} close={close}>
      <div className="pad">
        <Label>Library</Label>
        <h2>{title}</h2>
        <form className="form" onSubmit={submit}>
          <label>
            {food ? "Item name" : "Photo title"}
            <input name="name" required maxLength={70} defaultValue={r?.name} />
          </label>
          <label>
            Category
            <select name="category" defaultValue={r?.category}>
              {(food ? categories : galleries).map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          {food && (
            <>
              <label className="span">
                Description
                <textarea
                  name="desc"
                  required
                  maxLength={220}
                  defaultValue={p?.desc}
                />
              </label>
              <label>
                Price (₹)
                <input
                  type="number"
                  min="1"
                  max="999999"
                  required
                  name="price"
                  defaultValue={p?.price}
                />
              </label>
              <div>
                <label className="extra">
                  <input
                    type="checkbox"
                    name="available"
                    defaultChecked={p?.available ?? true}
                  />
                  Available
                </label>
                <label className="extra">
                  <input type="checkbox" name="veg" defaultChecked={p?.veg} />
                  Vegetarian
                </label>
                <label className="extra">
                  <input
                    type="checkbox"
                    name="temperature"
                    defaultChecked={p?.temperature}
                  />
                  Hot / iced options
                </label>
              </div>
            </>
          )}
          {r && <Pic id={r.pic} className="max-h-28" />}
          <label className="span">
            {r
              ? "Replace image (optional)"
              : food
                ? "Image (optional, defaults to café cup)"
                : "Gallery image"}
            <input
              type="file"
              required={!r && !food}
              accept="image/webp,image/png,image/jpeg"
              name="image"
            />
          </label>
          <small className="span">JPG, PNG or WebP up to 6 MB.</small>
          {error && (
            <p className="error span" role="alert">
              {error}
            </p>
          )}
          <button className="btn span" disabled={busy}>
            {busy ? "Saving…" : "Save Changes"}
          </button>
        </form>
      </div>
    </Modal>
  );
}
function samples(d: Data): Data {
  if (d.orders.some((o) => o.sample))
    return {
      ...d,
      orders: d.orders.filter((o) => !o.sample),
      bookings: d.bookings.filter((o) => !o.sample),
      enquiries: d.enquiries.filter((o) => !o.sample),
    };
  const base = {
    name: "Sample guest",
    id: uid(),
    phone: "Demo number",
    email: "",
    notes: "",
    created: Date.now(),
    status: "New",
    sample: true,
  };
  const orders: Order[] = Array.from({ length: 12 }, (_, i) => {
    const qty = (i % 3) + 1;
    const line = {
      id: uid(),
      product: "food1",
      name: "Cappuccino",
      qty,
      price: 199,
      extra: 0,
      options: ["Hot"],
    };
    return {
      ...base,
      id: uid(),
      created: Date.now() - 86400000 * (i % 7),
      mode: i % 2 ? "Takeaway" : "Dine-in",
      total: qty * 199,
      lines: [line],
      status: i ? "Completed" : "Received",
    };
  });
  const booking = {
    ...base,
    status: "Requested",
    date: dateIST(Date.now() + 86400000),
    time: d.settings.opens,
    seat: d.settings.seating.split(",")[0],
    guests: 2,
    occasion: "Birthday",
  };
  return {
    ...d,
    orders: [...d.orders, ...orders],
    bookings: [...d.bookings, booking],
    enquiries: [
      ...d.enquiries,
      {
        ...base,
        id: uid(),
        kind: "Coffee workshop",
        notes: "Could we plan a tasting for our group?",
      },
      {
        ...base,
        id: uid(),
        kind: "Contact",
        notes: "Are window tables available?",
      },
    ],
  };
}
function Overview({ data, go }: { data: Data; go: (id: number) => void }) {
  const [metric, set] = useState("Revenue"),
    [focus, select] = useState(6);
  const revenue = (orders: Order[]) =>
    orders.reduce((a, o) => a + (o.status === "Completed" ? o.total : 0), 0);
  const days = Array.from({ length: 7 }, (_, i) => {
    const day = dateIST(Date.now() - (6 - i) * 86400000);
    const orders = data.orders.filter((o) => dateIST(o.created) === day);
    return {
      date: pretty(day),
      value:
        metric === "Revenue"
          ? revenue(orders)
          : metric === "Orders"
            ? orders.length
            : data.bookings.filter((b) => dateIST(b.created) === day).length,
    };
  });
  const max = Math.max(1, ...days.map((d) => d.value));
  const format = (value: number) =>
    metric === "Revenue" ? money(value) : value;
  const stats: [string, string | number, number][] = [
    ["Total orders", data.orders.length, 1],
    ["Reservation requests", data.bookings.length, 2],
    ["Customer enquiries", data.enquiries.length, 3],
    ["Demo revenue", money(revenue(data.orders)), 1],
  ];
  return (
    <>
      <div className="stats">
        {stats.map(([label, value, id]) => (
          <button key={label} onClick={() => go(id)}>
            {label}
            <strong>{value}</strong>
            <ArrowUpRight />
          </button>
        ))}
      </div>
      <div className="chart paper">
        <div className="sectionLine">
          <h3>Last seven days</h3>
          <div className="tabs">
            {["Revenue", "Orders", "Requests"].map((m) => (
              <button
                key={m}
                aria-pressed={metric === m}
                onClick={() => set(m)}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
        <p aria-live="polite">
          {days[focus].date} · {metric} · {format(days[focus].value)}
        </p>
        <div className="bars">
          {days.map(({ date, value }, i) => (
            <button
              key={date}
              onMouseEnter={() => select(i)}
              onFocus={() => select(i)}
              onClick={() => select(i)}
              aria-pressed={i === focus}
              aria-label={date + " " + format(value)}
            >
              <i
                style={{
                  height: Math.max(2, Math.round((90 * value) / max)) + "%",
                }}
              />
              <span>{date.split(" ")[0]}</span>
            </button>
          ))}
        </div>
        <small>
          Activity by date received, IST. Demo revenue counts completed orders
          only. No real payments.
        </small>
      </div>
    </>
  );
}
export default function Dashboard() {
  const { data, ready, save } = useCafe();
  const [tab, set] = useState(0),
    [query, search] = useState(""),
    [error, alert] = useState(""),
    [editor, edit] = useState<Editor>(),
    [remove, ask] = useState<Editor>();
  const [day, filter] = useState("");
  const go = (id: number) => {
    set(id);
    search("");
    filter("");
    alert("");
  };
  const match = (...v: unknown[]) =>
    v.join(" ").toLowerCase().includes(query.trim().toLowerCase());
  async function commit(fn: Change) {
    alert("");
    try {
      await save(fn);
      ask(undefined);
    } catch {
      alert(failure);
    }
  }
  function actions(row: Item | Photo) {
    const ed = { food: tab === 5, record: row };
    return (
      <div className="rowBtns">
        <button aria-label={"Edit " + row.name} onClick={() => edit(ed)}>
          <Pencil />
        </button>
        <button aria-label={"Delete " + row.name} onClick={() => ask(ed)}>
          <Trash2 />
        </button>
      </div>
    );
  }
  const list: (Order | Booking | Enquiry)[] =
    tab === 1
      ? data.orders
      : tab === 2
        ? data.bookings
        : data.enquiries.filter(
            (e) => tab === 3 || !["Contact", "Newsletter"].includes(e.kind),
          );
  const rows = list.filter(
    (r) =>
      match(
        r.name,
        r.phone,
        r.email,
        r.id,
        r.status,
        r.notes,
        "kind" in r
          ? r.kind
          : "lines" in r
            ? r.mode + " " + r.lines.map((l) => l.name).join(" ")
            : r.occasion + " " + r.seat,
      ) &&
      (!day || day === ("date" in r ? r.date : dateIST(r.created))),
  );
  const media = (
    (tab === 5 ? data.items : data.photos) as (Item | Photo)[]
  ).filter((r) => match(r.name, r.category));
  return (
    <main className="page wrap admin">
      <Label>Local demo · Owner view</Label>
      <h1>
        Café <em>Dashboard</em>
      </h1>
      <p>
        No authentication or shared backend. Use sample data only. Changes are
        saved to this browser.
      </p>
      <div className="tabs adminTabs">
        {sections.map((name, i) => (
          <button key={i} aria-pressed={i === tab} onClick={() => go(i)}>
            {name}
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {!ready ? (
        <p>Loading local data…</p>
      ) : (
        <>
          <div className="sectionLine">
            <h2>{sections[tab]}</h2>
            {tab === 0 ? (
              <button className="under" onClick={() => commit(samples)}>
                {data.orders.some((o) => o.sample)
                  ? "Remove sample records"
                  : "Load sample records"}
              </button>
            ) : (
              tab < 7 && (
                <div className="adminTools">
                  <label className="search">
                    <Search />
                    <input
                      type="search"
                      aria-label="Search records"
                      placeholder="Search records"
                      value={query}
                      onChange={(e) => search(e.target.value)}
                    />
                  </label>
                  {tab < 5 ? (
                    <label>
                      {tab === 2 ? "Reservation date" : "Received date"}
                      <input
                        type="date"
                        value={day}
                        onChange={(e) => filter(e.target.value)}
                      />
                    </label>
                  ) : (
                    <button
                      className="btn"
                      onClick={() => edit({ food: tab === 5 })}
                    >
                      <Plus />
                      {tab === 5 ? "Add Item" : "Add Photo"}
                    </button>
                  )}
                  {day && <button onClick={() => filter("")}>Clear</button>}
                </div>
              )
            )}
          </div>
          {tab === 0 ? (
            <Overview data={data} go={go} />
          ) : tab === 7 ? (
            <Business />
          ) : tab >= 5 ? (
            media.length ? (
              <div className="library">
                {media.map((r) => (
                  <article key={r.id}>
                    <Pic id={r.pic} alt={r.name} />
                    <div>
                      <small>{r.category}</small>
                      <h3>{r.name}</h3>
                      {"price" in r && (
                        <>
                          <p>{money(r.price)}</p>
                          <label className="extra">
                            <input
                              type="checkbox"
                              aria-label={r.name + " available"}
                              checked={r.available}
                              onChange={(e) => {
                                const available = e.target.checked;
                                commit((d) => ({
                                  ...d,
                                  items: d.items.map((p) =>
                                    p.id === r.id ? { ...p, available } : p,
                                  ),
                                }));
                              }}
                            />
                            {r.available ? "Available" : "Unavailable"}
                          </label>
                        </>
                      )}
                      {actions(r)}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="empty">No matching items.</p>
            )
          ) : !rows.length ? (
            <p className="empty">No matching records yet.</p>
          ) : (
            <div className="records">
              <table>
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Details</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const states =
                      "lines" in r
                        ? orderStates
                        : "date" in r
                          ? bookingStates
                          : ["New", "In progress", "Closed"];
                    const key =
                      "lines" in r
                        ? "orders"
                        : "date" in r
                          ? "bookings"
                          : "enquiries";
                    return (
                      <tr key={r.id}>
                        <td>
                          <strong>{r.name || r.email}</strong>
                          {r.sample && <b>Sample</b>}
                          <div>{r.phone}</div>
                          {r.name && <div>{r.email}</div>}
                          <small>
                            {pretty(dateIST(r.created))} · #
                            {r.id.slice(-6).toUpperCase()}
                          </small>
                        </td>
                        <td>
                          {"lines" in r ? (
                            <>
                              <strong>
                                {r.mode} · {money(r.total)}
                              </strong>
                              {r.lines.map((l) => (
                                <div key={l.id}>
                                  {l.qty} × {l.name} {l.options.join(", ")} ·{" "}
                                  {money((l.price + l.extra) * l.qty)}
                                </div>
                              ))}
                            </>
                          ) : "date" in r ? (
                            <>
                              <strong>
                                {pretty(r.date)} · {clock(r.time)} IST
                              </strong>
                              <div>
                                {r.guests} guest(s) · {r.seat} · {r.occasion}
                              </div>
                            </>
                          ) : (
                            <strong>{r.kind}</strong>
                          )}
                          {r.notes && <p>{r.notes}</p>}
                        </td>
                        <td>
                          <select
                            aria-label={"Status for " + (r.name || r.email)}
                            value={r.status}
                            onChange={(e) => {
                              const status = e.target.value;
                              commit((d) => ({
                                ...d,
                                [key]: d[key].map((x) =>
                                  x.id === r.id ? { ...x, status } : x,
                                ),
                              }));
                            }}
                          >
                            {states.map((s) => (
                              <option key={s}>{s}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
      {editor && <Edit editor={editor} close={() => edit(undefined)} />}
      {remove && (
        <Modal label="Remove item" close={() => ask(undefined)}>
          <div className="pad">
            <Label>Confirm deletion</Label>
            <h2>Remove {remove.record?.name}?</h2>
            <p>
              This removes it from the demo website. Existing orders will stay
              on file.
            </p>
            <div className="actions mt-6">
              <button onClick={() => ask(undefined)}>Cancel</button>
              <button
                className="btn"
                onClick={() =>
                  commit((d) => {
                    const key = remove.food ? "items" : "photos";
                    return {
                      ...d,
                      [key]: d[key].filter((x) => x.id !== remove.record?.id),
                    };
                  })
                }
              >
                Remove
              </button>
            </div>
          </div>
        </Modal>
      )}
      <div>
        <a className="under" href={url()}>
          Return to the café <ArrowUpRight />
        </a>
      </div>
    </main>
  );
}
