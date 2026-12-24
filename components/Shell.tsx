"use client";
import {
  useState,
  useRef,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { MotionConfig, motion } from "framer-motion";
import { Menu, ShoppingBag, ArrowUpRight, Camera, ArrowUp } from "lucide-react";
import { Context, useCafe, type Panel } from "@/lib/context";
import { repository, type Change } from "@/lib/store";
import {
  initial,
  nav,
  url,
  categories,
  root,
  type Item,
  type Photo,
} from "@/lib/cafe";
import { Logo, Modal, Whats, Label, Arrows } from "./Shared";
import { Reservation, Details, Enquire, Newsletter } from "./Forms";
import { Cart, Product, Checkout } from "./Ordering";
const policy = {
  privacy: [
    "Privacy Policy",
    "This preview stores sample customer details, orders, enquiries, subscriptions and reservations in this browser. Anyone using this browser profile may access them in the demo dashboard. Clear site data to erase local records. External links, including WhatsApp, are handled by their own services.",
  ],
  terms: [
    "Terms & Conditions",
    "All dishes, dietary labels, prices, images, events and hours illustrate a sample café. No order, payment, subscription or reservation is sent to a business. Verify ingredients, allergens and availability with the café before ordering in person.",
  ],
  instagram: [
    "Instagram",
    "The café profile has not been supplied yet. Add the official Instagram URL in the dashboard’s Business settings.",
  ],
  directions: [
    "Get Directions",
    "The café’s location is awaiting confirmation. Add the official Google Maps link in Business settings to enable directions.",
  ],
};
function WhatsMenu({ topic }: { topic: string }) {
  const { data } = useCafe();
  const [type, set] = useState(topic),
    [copied, copy] = useState(false);
  const messages: Record<string, string> = {
    "General enquiry": "I would like to know more about the café.",
    "Table reservation": "I would like to enquire about reserving a table.",
    "Food enquiry": "I have a question about the food and drinks menu.",
    "Event booking": "I would like to discuss a private event at the café.",
  };
  const message = "Hello Aurélia Coffee & Kitchen! " + messages[type];
  const phone = data.settings.whatsapp.replace(/\D/g, "");
  return (
    <div className="pad">
      <Label>WhatsApp</Label>
      <h2>Talk to us</h2>
      <label>
        Enquiry type
        <select
          value={type}
          onChange={(e) => {
            set(e.target.value);
            copy(false);
          }}
        >
          {Object.keys(messages).map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </label>
      <p className="quoted">{message}</p>
      {!phone && (
        <p className="intro">
          Demo · No café number is configured. Select a recipient in WhatsApp or
          copy the message.
        </p>
      )}
      <a
        className="btn"
        href={"https://wa.me/" + phone + "?text=" + encodeURIComponent(message)}
        target="_blank"
        rel="noreferrer"
      >
        <Whats />
        Open WhatsApp
      </a>
      <button
        className="subLink"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(message);
            copy(true);
          } catch {
            window.prompt("Copy this message", message);
          }
        }}
      >
        {copied ? "Copied" : "Copy message"}
      </button>
    </div>
  );
}
function GalleryView({ images, start }: { images: Photo[]; start: number }) {
  const [i, set] = useState(start);
  const cycle = useCallback(
    (n: number) => set((a) => (a + n + images.length) % images.length),
    [images],
  );
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") cycle(-1);
      if (e.key === "ArrowRight") cycle(1);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [cycle]);
  const item = images[i];
  return (
    <div className="viewer">
      <img
        key={item.id}
        src={
          item.pic.startsWith("data:")
            ? item.pic
            : root + "/photos/" + item.pic + ".webp"
        }
        alt={item.name}
      />
      <div aria-live="polite">
        {item.name} · {i + 1} / {images.length}
      </div>
      {images.length > 1 && <Arrows cycle={cycle} label="image" />}
    </div>
  );
}
function Footer() {
  const { open, data, chat } = useCafe();
  return (
    <footer>
      <div className="wrap">
        <div className="footcols">
          <div>
            <Logo />
            <p>Every Sip. An Experience.</p>
            <div className="flex items-center gap-5">
              <button
                aria-label="Instagram profile"
                onClick={() =>
                  data.settings.instagram
                    ? window.open(
                        data.settings.instagram,
                        "_blank",
                        "noopener,noreferrer",
                      )
                    : open("instagram")
                }
              >
                <Camera />
              </button>
              <button
                aria-label="WhatsApp chat"
                onClick={() => chat("General enquiry")}
              >
                <Whats />
              </button>
            </div>
          </div>
          <div>
            <h3>Discover</h3>
            {nav.slice(1).map(([id, name]) => (
              <a
                key={id}
                href={id === "contact" ? url("contact") : url() + "#" + id}
              >
                {name}
              </a>
            ))}
            <a href={url("reserve")}>Reserve a Table</a>
          </div>
          <div>
            <h3>Our Menu</h3>
            {categories.map((c, i) => (
              <a key={c} href={url() + "?category=" + i + "#menu"}>
                {c}
              </a>
            ))}
          </div>
          <div>
            <h3>Visit Aurélia</h3>
            <Details />
          </div>
        </div>
        <div className="subscribe">
          <h3>Letters from Aurélia</h3>
          <Newsletter />
        </div>
        <div className="copyright">
          <span>© {new Date().getFullYear()} Aurélia Coffee &amp; Kitchen</span>
          <a href={url("admin")}>Demo Dashboard</a>
          <button onClick={() => open("privacy")}>Privacy Policy</button>
          <button onClick={() => open("terms")}>Terms &amp; Conditions</button>
        </div>
      </div>
    </footer>
  );
}
export default function Shell({ children }: { children: ReactNode }) {
  const path = usePathname() || "/";
  const admin = /\/admin(\/|$)/.test(path),
    home = !/\/(admin|reserve|contact)(\/|$)/.test(path);
  const [state, setState] = useState(initial),
    [ready, setReady] = useState(false),
    [failed, fail] = useState(false);
  const [panel, open] = useState<Panel>(null),
    [item, pick] = useState<Item>(),
    [topic, setTopic] = useState("General enquiry");
  const [view, setView] = useState<{ images: Photo[]; start: number }>();
  const [menu, setMenu] = useState(false),
    [scrolled, setScroll] = useState(false),
    [active, setActive] = useState(home ? "home" : "");
  const channel = useRef<BroadcastChannel | null>(null);
  useEffect(() => {
    const load = () =>
      repository
        .load()
        .then((d) => {
          setState(d);
          setReady(true);
          fail(false);
        })
        .catch(() => fail(true));
    load();
    if ("BroadcastChannel" in window) {
      channel.current = new BroadcastChannel("aurelia-updates");
      channel.current.onmessage = load;
    }
    function scroll() {
      setScroll(window.scrollY > 55);
      if (home)
        setActive(
          nav
            .filter(
              ([id]) =>
                (document.getElementById(id)?.getBoundingClientRect().top ??
                  Infinity) < 165,
            )
            .at(-1)?.[0] || "home",
        );
    }
    scroll();
    window.addEventListener("focus", load);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      channel.current?.close();
      window.removeEventListener("focus", load);
      window.removeEventListener("scroll", scroll);
    };
  }, [home]);
  const save = useCallback(async (fn: Change) => {
    setState(await repository.save(fn));
    channel.current?.postMessage("refresh");
  }, []);
  const cart = state.cart.reduce((a, l) => a + l.qty, 0);
  const chat = (t: string) => {
    setTopic(t);
    open("whatsapp");
  };
  const navLinks = nav.map(([id, name]) => (
    <a
      key={id}
      href={id === "contact" ? url("contact") : url() + "#" + id}
      aria-current={
        active === id || (id === "contact" && path.includes("contact"))
          ? "location"
          : undefined
      }
      onClick={() => setMenu(false)}
    >
      {name}
    </a>
  ));
  return (
    <MotionConfig reducedMotion="user">
      <Context.Provider
        value={{
          data: state,
          ready,
          save,
          open,
          chat,
          product: (p) => {
            pick(p);
            open("product");
          },
          gallery: (images, start) => {
            setView({ images, start });
            open("gallery");
          },
        }}
      >
        <a href="#content" className="skip">
          Skip to content
        </a>
        <header className={!home || scrolled ? "solidHead" : ""}>
          <div className="bar">
            <Logo />
            <nav aria-label="Primary">{navLinks}</nav>
            <div className="tools">
              <button
                className="bag"
                aria-label={"Cart, " + cart + " items"}
                onClick={() => open("cart")}
              >
                <ShoppingBag />
                {cart > 0 && <b>{cart}</b>}
              </button>
              <button className="btn" onClick={() => open("reserve")}>
                Reserve a Table
                <ArrowUpRight />
              </button>
              <button
                className="hamburger"
                aria-label="Open navigation"
                onClick={() => setMenu(true)}
              >
                <Menu />
              </button>
            </div>
          </div>
        </header>
        {menu && (
          <Modal
            variant="mobileMenu"
            close={() => setMenu(false)}
            label="Navigation"
          >
            <Logo />
            <nav>{navLinks}</nav>
            <button
              className="btn"
              onClick={() => {
                setMenu(false);
                open("reserve");
              }}
            >
              Reserve a Table
              <ArrowUpRight />
            </button>
          </Modal>
        )}
        {failed && (
          <p className="notice error" role="alert">
            Enable browser storage to use demo ordering, requests and editing.
          </p>
        )}
        <motion.div
          id="content"
          initial={{ opacity: 0.92 }}
          animate={{ opacity: 1 }}
        >
          {children}
        </motion.div>
        {!admin && <Footer />}
        {!admin && (
          <div className={"floating " + (scrolled || !home ? "visibleWA" : "")}>
            <button
              className="circle"
              aria-label="Back to top"
              onClick={() => window.scrollTo(0, 0)}
            >
              <ArrowUp />
            </button>
            <button
              className="wa"
              aria-label="WhatsApp enquiry"
              onClick={() =>
                chat(
                  path.includes("reserve")
                    ? "Table reservation"
                    : active === "menu"
                      ? "Food enquiry"
                      : "General enquiry",
                )
              }
            >
              <Whats />
            </button>
          </div>
        )}
        {panel && (
          <Modal
            key={panel}
            label={panel}
            variant={panel}
            close={() => open(null)}
          >
            {panel === "reserve" ? (
              <div className="pad">
                <Reservation />
              </div>
            ) : panel === "event" ? (
              <div className="pad">
                <Enquire event />
              </div>
            ) : panel === "cart" ? (
              <Cart />
            ) : panel === "order" ? (
              <Checkout />
            ) : panel === "product" && item ? (
              <Product item={item} />
            ) : panel === "gallery" && view ? (
              <GalleryView {...view} />
            ) : panel === "film" ? (
              <video
                controls
                playsInline
                autoPlay
                muted
                aria-label="A silent visit to Aurélia"
                src={root + "/film.mp4"}
              />
            ) : panel === "whatsapp" ? (
              <WhatsMenu topic={topic} />
            ) : panel in policy ? (
              <div className="pad">
                <Label>Demo information</Label>
                <h2>{policy[panel as keyof typeof policy][0]}</h2>
                <p>{policy[panel as keyof typeof policy][1]}</p>
              </div>
            ) : null}
          </Modal>
        )}
      </Context.Provider>
    </MotionConfig>
  );
}
