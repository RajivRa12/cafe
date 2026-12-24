"use client";
import { useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  Check,
  MapPin,
  Mail,
  Phone,
  Clock,
  Camera,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";
import { useCafe } from "@/lib/context";
import {
  type Booking,
  entry,
  events,
  clock,
  dateIST,
  times,
  hours,
  pretty,
  url,
} from "@/lib/cafe";
import { Label, Whats } from "./Shared";
export const failure =
  "Unable to save changes. Please check browser storage and try again.";
export function Identity({ required = true }: { required?: boolean }) {
  return (
    <>
      <label>
        Full name
        <input
          name="name"
          pattern=".*\S.*"
          autoComplete="name"
          required
          placeholder="Your name"
          maxLength={100}
        />
      </label>
      <label>
        Mobile number
        <input
          name="phone"
          type="tel"
          pattern="(?:\+?91[ ]?)?[6-9][0-9]{9}"
          title="10-digit Indian mobile number with optional +91"
          autoComplete="tel"
          required
          placeholder="+91 9876543210"
        />
      </label>
      <label className="span">
        Email{!required && " (optional)"}
        <input
          name="email"
          type="email"
          autoComplete="email"
          required={required}
          placeholder="you@example.com"
          maxLength={160}
        />
      </label>
    </>
  );
}
export function Submit({
  label,
  busy,
  error,
  disabled = false,
}: {
  label: string;
  busy: boolean;
  error: string;
  disabled?: boolean;
}) {
  const { ready } = useCafe();
  return (
    <>
      <small className="span">
        Demo only · Use sample details. Saved in this browser. No payment,
        message or confirmation will be sent.
      </small>
      {error && (
        <p role="alert" className="error span">
          {error}
        </p>
      )}
      <button
        type="submit"
        className="btn span"
        disabled={!ready || busy || disabled}
      >
        {busy ? (
          <>
            <LoaderCircle className="animate-spin" />
            Saving…
          </>
        ) : (
          <>
            {label}
            <ArrowRight />
          </>
        )}
      </button>
    </>
  );
}
export function Success({
  title,
  text,
  done,
}: {
  title: string;
  text: string;
  done?: () => void;
}) {
  return (
    <div className="success" role="status">
      <span className="circle">
        <Check />
      </span>
      <Label>Aurélia · Demo</Label>
      <h2>{title}</h2>
      <p>{text}</p>
      {done ? (
        <button className="btn" onClick={done}>
          Done
        </button>
      ) : (
        <a href={url()} className="btn">
          Return home
        </a>
      )}
    </div>
  );
}
export function Reservation({ page = false }: { page?: boolean }) {
  const { data, save, open, chat } = useCafe();
  const s = data.settings;
  const [day, setDay] = useState(""),
    [time, setTime] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [done, setDone] = useState<Booking>();
  const choices = times(day, s);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget,
      fields = new FormData(f);
    if (!times(day, s).includes(time)) {
      setError("Please select a future date and time.");
      return;
    }
    setBusy(true);
    const b: Booking = {
      ...entry(f, "Requested"),
      date: day,
      time,
      guests: Number(fields.get("guests")),
      seat: String(fields.get("seat")),
      occasion: String(fields.get("occasion")),
    };
    try {
      await save((d) => ({ ...d, bookings: [b, ...d.bookings] }));
      setDone(b);
    } catch {
      setError(failure);
    } finally {
      setBusy(false);
    }
  }
  if (done)
    return (
      <Success
        title="Request received"
        text={
          pretty(done.date) +
          " · " +
          clock(done.time) +
          " IST · " +
          done.guests +
          " guest(s). This demo request is stored on this device only. Your table is not confirmed."
        }
        done={page ? undefined : () => open(null)}
      />
    );
  return (
    <>
      <Label>Join us at Aurélia</Label>
      <h2>
        Reserve a <em>Table</em>
      </h2>
      <p className="intro">Daily · {hours(s)} IST · Sample hours</p>
      <form onSubmit={submit} className="form">
        <Identity />
        <label>
          Reservation date
          <input
            type="date"
            min={dateIST()}
            value={day}
            required
            onChange={(e) => {
              setDay(e.target.value);
              setTime("");
              setError("");
            }}
          />
        </label>
        <label>
          Preferred time
          <select
            required
            disabled={!choices.length}
            value={time}
            onChange={(e) => setTime(e.target.value)}
          >
            <option value="">Select a time</option>
            {choices.map((t) => (
              <option key={t} value={t}>
                {clock(t)}
              </option>
            ))}
          </select>
        </label>
        {day && !choices.length && (
          <small className="error span">
            No times remain on this date. Choose another day.
          </small>
        )}
        <label>
          Number of guests
          <input
            type="number"
            min="1"
            name="guests"
            required
            defaultValue={2}
          />
        </label>
        <label>
          Seating preference
          <select name="seat" required>
            {s.seating
              .split(",")
              .map((k) => k.trim())
              .filter(Boolean)
              .map((v, i) => (
                <option key={i}>{v}</option>
              ))}
          </select>
        </label>
        <label className="span">
          Special occasion (optional)
          <input
            name="occasion"
            placeholder="Birthday, anniversary…"
            maxLength={100}
          />
        </label>
        <label className="span">
          Additional requests (optional)
          <textarea
            name="notes"
            rows={2}
            maxLength={1000}
            placeholder="Anything we should know?"
          />
        </label>
        <Submit
          label="Request Reservation"
          busy={busy}
          error={error}
          disabled={!!day && !choices.length}
        />
      </form>
      <button className="subLink" onClick={() => chat("Table reservation")}>
        <Whats />
        Ask about a table
      </button>
    </>
  );
}
export function Enquire({ event = false }: { event?: boolean }) {
  const { save, open, chat } = useCafe();
  const [busy, setBusy] = useState(false),
    [done, setDone] = useState(false),
    [error, setError] = useState("");
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const record = {
      ...entry(form, "New"),
      kind: event ? String(new FormData(form).get("kind")) : "Contact",
    };
    if (!record.notes) {
      setError("Please enter your message.");
      return;
    }
    setBusy(true);
    try {
      await save((d) => ({ ...d, enquiries: [record, ...d.enquiries] }));
      setDone(true);
      setError("");
    } catch {
      setError(failure);
    } finally {
      setBusy(false);
    }
  }
  if (done)
    return (
      <Success
        title="Enquiry saved"
        text="Your sample enquiry was saved in this browser only. No message was sent."
        done={() => (event ? open(null) : setDone(false))}
      />
    );
  return (
    <>
      <Label>{event ? "Proposed experiences" : "Contact us"}</Label>
      <h2>{event ? "Plan an event" : "Get in touch"}</h2>
      <form className="form" onSubmit={send}>
        <Identity />
        {event && (
          <label className="span">
            Event type
            <select name="kind">
              {events.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
        )}
        <label className="span">
          Message
          <textarea
            required
            rows={4}
            name="notes"
            maxLength={1600}
            placeholder={
              event ? "Ideal date, group size and plans…" : "How can we help?"
            }
          />
        </label>
        <Submit label="Send Enquiry" busy={busy} error={error} />
      </form>
      {event && (
        <button className="subLink" onClick={() => chat("Event booking")}>
          <Whats />
          Ask about events
        </button>
      )}
    </>
  );
}
export function Details() {
  const {
    data: { settings: s },
    open,
    chat,
  } = useCafe();
  return (
    <div className="details">
      <div>
        <MapPin />
        {s.address || "Café address coming soon"}
      </div>
      <div>
        <Phone />
        {s.phone ? (
          <a href={"tel:" + s.phone}>{s.phone}</a>
        ) : (
          "Phone number pending"
        )}
      </div>
      <div>
        <Mail />
        {s.email ? (
          <a href={"mailto:" + s.email}>{s.email}</a>
        ) : (
          "Email address pending"
        )}
      </div>
      <div>
        <Clock />
        Daily · {hours(s)} IST (sample)
      </div>
      <button onClick={() => chat("General enquiry")}>
        <Whats />
        WhatsApp
      </button>
      <button
        onClick={() =>
          s.instagram
            ? window.open(s.instagram, "_blank", "noopener,noreferrer")
            : open("instagram")
        }
      >
        <Camera />
        Instagram
      </button>
    </div>
  );
}
export function Contact() {
  const {
    data: { settings: s },
    open,
  } = useCafe();
  return (
    <main className="page wrap contactPage">
      <div>
        <Label>Visit us</Label>
        <h1>
          Aurélia <em>Coffee &amp; Kitchen</em>
        </h1>
        <Details />
        <div className="map">
          <MapPin />
          {s.address || "Google Maps · Location pending"}
        </div>
        {s.map ? (
          <a className="under" href={s.map} target="_blank" rel="noreferrer">
            Get Directions <ArrowUpRight />
          </a>
        ) : (
          <button className="under" onClick={() => open("directions")}>
            Get Directions <ArrowUpRight />
          </button>
        )}
      </div>
      <div className="paper">
        <Enquire />
      </div>
    </main>
  );
}
export function Newsletter() {
  const { save } = useCafe();
  const [state, set] = useState("");
  return (
    <form
      className="news"
      onSubmit={async (e) => {
        e.preventDefault();
        const mail = entry(e.currentTarget, "New");
        set("Saving…");
        try {
          await save((d) =>
            d.enquiries.some(
              (x) => x.kind === "Newsletter" && x.email === mail.email,
            )
              ? d
              : {
                  ...d,
                  enquiries: [{ ...mail, kind: "Newsletter" }, ...d.enquiries],
                },
          );
          set("Saved in this browser. No emails will be sent.");
        } catch {
          set(failure);
        }
      }}
    >
      <input
        required
        aria-label="Newsletter email"
        type="email"
        name="email"
        placeholder="Your email address"
        maxLength={160}
      />
      <button aria-label="Subscribe" disabled={state === "Saving…"}>
        <ArrowRight />
      </button>
      <small role="status">{state || "Demo signup · Local only"}</small>
    </form>
  );
}
