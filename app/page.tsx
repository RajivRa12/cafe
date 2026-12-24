"use client";
import { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Play,
  Pause,
  ArrowDown,
  Search,
  Plus,
  Maximize2,
  Camera,
  Clock,
  MapPin,
} from "lucide-react";
import { useCafe } from "@/lib/context";
import {
  type Photo,
  categories,
  galleries,
  events,
  image,
  root,
  url,
  hours,
  money,
} from "@/lib/cafe";
import { Label, Reveal, Pic, Arrows } from "@/components/Shared";

const slides = ["hero", "room", "pour"];
function Hero() {
  const { open } = useCafe();
  const [slide, setSlide] = useState(0),
    [allowed, setAllowed] = useState(false),
    [paused, pause] = useState(false);
  const video = useRef<HTMLVideoElement>(null),
    hero = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const small = matchMedia("(max-width: 760px)");
    const net = (
      navigator as Navigator & {
        connection?: { saveData: boolean; effectiveType: string };
      }
    ).connection;
    function check() {
      setAllowed(
        !small.matches &&
          !reduced &&
          !net?.saveData &&
          !["2g", "slow-2g", "3g"].includes(net?.effectiveType || ""),
      );
    }
    check();
    small.addEventListener("change", check);
    return () => small.removeEventListener("change", check);
  }, [reduced]);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const observe = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !paused && slide === 0)
        v.play().catch(() => setAllowed(false));
      else v.pause();
    });
    observe.observe(v);
    return () => observe.disconnect();
  }, [paused, allowed, slide]);
  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".headline>*",
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.88,
          stagger: 0.11,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
      );
      gsap.fromTo(
        ".heroFoot",
        { opacity: 0 },
        { opacity: 1, duration: 0.7, delay: 0.46 },
      );
    }, hero);
    function shift() {
      if (hero.current && window.scrollY < innerHeight)
        hero.current.style.setProperty("--shift", window.scrollY * 0.16 + "px");
    }
    window.addEventListener("scroll", shift, { passive: true });
    return () => {
      ctx.revert();
      window.removeEventListener("scroll", shift);
    };
  }, [reduced]);
  return (
    <section
      id="home"
      className={"hero slide" + slide + (paused ? " paused" : "")}
      ref={hero}
    >
      <div className="backdrop">
        {slides.map((id, i) => (
          <div key={id} className={"shot " + (slide === i ? "on" : "")}>
            <img
              fetchPriority={i === 0 ? "high" : "low"}
              src={image(id)}
              alt={
                i === 0 ? "A steaming cappuccino with a swan in the foam" : ""
              }
            />
            {i === 0 && allowed && (
              <video
                ref={video}
                src={root + "/steam.mp4"}
                poster={image("hero")}
                muted
                loop
                playsInline
                preload="metadata"
                aria-hidden="true"
              />
            )}
          </div>
        ))}
      </div>
      <div className="veil" />
      <div className="heroWrap">
        <div className="headline">
          <Label>Specialty Coffee &amp; All-Day Dining</Label>
          <h1>
            Every Sip.
            <br />
            <em>An Experience.</em>
          </h1>
          <p>
            Discover handcrafted coffee, exceptional flavours and timeless
            moments in an atmosphere designed to inspire.
          </p>
          <div className="actions">
            <a href="#menu" className="btn">
              Explore Our Menu
              <ArrowRight />
            </a>
            <button className="btn outline" onClick={() => open("reserve")}>
              <CalendarDays />
              Reserve a Table
            </button>
          </div>
        </div>
        <div className="heroFoot">
          <button className="watch" onClick={() => open("film")}>
            <span className="circle">
              <Play fill="currentColor" />
            </span>
            <span>
              Watch Our Film<small>00:24</small>
            </span>
          </button>
          <a href="#story" className="scroll">
            Scroll to explore
            <ArrowDown />
          </a>
          <div className="slideControls">
            {allowed && (
              <button
                aria-label={paused ? "Play animation" : "Pause animation"}
                className="pause"
                onClick={() => pause(!paused)}
              >
                {paused ? <Play /> : <Pause />}
              </button>
            )}
            <div className="count" aria-live="polite">
              0{slide + 1}
              <span>
                <i style={{ width: ((slide + 1) * 100) / 3 + "%" }} />
              </span>
              <b>03</b>
            </div>
            <Arrows
              label="scene"
              cycle={(by) => setSlide((slide + by + 3) % 3)}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
function Story() {
  return (
    <section id="story" className="block wrap split">
      <div className="storyImages">
        <motion.div
          className="mask"
          initial={{ clipPath: "inset(0 0 15% 0)" }}
          whileInView={{ clipPath: "inset(0 0 0% 0)" }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
        >
          <Pic
            id="room"
            alt="Sunlight over the brass and walnut café counter"
          />
        </motion.div>
        <Pic id="pour" alt="A barista finishing a cappuccino" />
      </div>
      <Reveal>
        <Label>Our Story</Label>
        <h2>
          More Than Coffee.
          <br />
          <em>A Way of Life.</em>
        </h2>
        <p>
          At Aurélia, mornings begin with the hum of the grinder, the snap of a
          croissant and the first light falling across the marble tables.
        </p>
        <p>
          Our baristas take time over each pour. In the kitchen, the same care
          goes into a simple slice of toast and the last layer of tiramisu. We
          leave the pace of the rest of the day to you.
        </p>
        <a className="under" href="#experience">
          The Aurélia Experience <ArrowUpRight />
        </a>
      </Reveal>
    </section>
  );
}
function Menu() {
  const { data, product } = useCafe();
  const [cat, setCat] = useState(0),
    [term, search] = useState("");
  useEffect(() => {
    const key = new URLSearchParams(location.search).get("category");
    if (key !== null && categories[+key]) setCat(+key);
  }, []);
  const shown = data.items.filter(
    (i) =>
      (cat === -1 || i.category === categories[cat]) &&
      (i.name + " " + i.desc).toLowerCase().includes(term.toLowerCase().trim()),
  );
  return (
    <section id="menu" className="block light">
      <div className="wrap">
        <Label>From our kitchen</Label>
        <div className="sectionLine">
          <h2>
            Signature <em>Menu</em>
          </h2>
          <label className="search">
            <Search />
            <input
              type="search"
              value={term}
              placeholder="Search the menu"
              aria-label="Search menu"
              onChange={(e) => {
                search(e.target.value);
                if (e.target.value) setCat(-1);
              }}
            />
          </label>
        </div>
        <div className="tabs">
          {["All", ...categories].map((t, i) => (
            <button
              key={t}
              aria-pressed={i - 1 === cat}
              onClick={() => setCat(i - 1)}
            >
              {t}
            </button>
          ))}
        </div>
        <motion.div
          key={cat}
          className="items"
          initial={{ opacity: 0.5, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {shown.map((i) => (
            <button className="dish" key={i.id} onClick={() => product(i)}>
              <Pic id={i.pic} />
              <div>
                <h3>
                  {i.name}
                  {i.veg && <i className="veg" aria-label="Vegetarian" />}
                </h3>
                <p>{i.desc}</p>
              </div>
              <div className="cost">
                {money(i.price)}
                {i.available ? (
                  <span className="circle">
                    <Plus />
                  </span>
                ) : (
                  <small>Unavailable</small>
                )}
              </div>
            </button>
          ))}
        </motion.div>
        {!shown.length && (
          <div className="empty">
            No matching dishes.{" "}
            <button
              className="under"
              onClick={() => {
                search("");
                setCat(-1);
              }}
            >
              Clear filters
            </button>
          </div>
        )}
        <small className="demoNote">
          <i className="veg" /> Vegetarian · Sample menu and prices. Please
          confirm allergens with the café.
        </small>
      </div>
    </section>
  );
}
function Specials() {
  const { data, product } = useCafe();
  const feature = [5, 11, 20, 7]
    .map((n) => data.items.find((p) => p.id === "food" + n))
    .filter((p) => !!p);
  if (!feature.length) return null;
  return (
    <section className="block wrap specials">
      <Label>House favourites</Label>
      <h2>
        Signature <em>Specials</em>
      </h2>
      <Reveal className="specialGrid">
        {feature.map((i) => (
          <button key={i.id} onClick={() => product(i)}>
            <span className="crop">
              <Pic id={i.pic} />
            </span>
            <h3>
              {i.name === "Butter Croissant"
                ? "Artisan Croissant"
                : i.name === "Spanish Latte"
                  ? "Signature Spanish Latte"
                  : i.name === "Cold Brew"
                    ? "Classic Cold Brew"
                    : i.name}
            </h3>
            <p>{i.desc}</p>
            <div>
              {i.available ? money(i.price) : "Unavailable"}
              <ArrowUpRight />
            </div>
          </button>
        ))}
      </Reveal>
    </section>
  );
}
const stories = [
  [
    "corner",
    "A quiet corner",
    "Soft leather, a window seat and a cup of coffee made by hand. Settle in with your favourite book.",
  ],
  [
    "work",
    "Time to focus",
    "Spread your notes across a marble table. A fresh espresso and a butter croissant make good company.",
  ],
  [
    "friends",
    "Room for everyone",
    "Pass the pancakes and share a few stories over a long brunch with friends and family.",
  ],
  [
    "date",
    "An evening for two",
    "As the lamps glow warm, share a dessert and linger over the last sip of the evening.",
  ],
];
function Experience() {
  const [i, set] = useState(0);
  const [pic, title, text] = stories[i];
  const { open } = useCafe();
  return (
    <section id="experience" className="experience">
      <motion.img
        loading="lazy"
        key={pic}
        src={image(pic)}
        initial={{ opacity: 0.3 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        alt={title}
      />
      <div className="wrap">
        <Reveal>
          <Label>The café experience</Label>
          <h2>
            Stay a Little <em>Longer.</em>
          </h2>
          <motion.div
            key={title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            aria-live="polite"
          >
            <h3>{title}</h3>
            <p>{text}</p>
          </motion.div>
          <div className="actions">
            <Arrows label="experience" cycle={(by) => set((i + by + 4) % 4)} />
            <button className="under" onClick={() => open("reserve")}>
              Reserve a Table <ArrowUpRight />
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
function Gallery() {
  const { data, gallery } = useCafe();
  const [group, set] = useState("All");
  const list = data.photos.filter(
    (p) => p.category === group || group === "All",
  );
  return (
    <section className="block wrap" id="gallery">
      <Label>Inside Aurélia</Label>
      <div className="sectionLine">
        <h2>
          Our <em>Gallery</em>
        </h2>
        <div className="tabs">
          {["All", ...galleries].map((g) => (
            <button key={g} aria-pressed={group === g} onClick={() => set(g)}>
              {g}
            </button>
          ))}
        </div>
      </div>
      <div className={"masonry " + (list.length < 3 ? "few" : "")}>
        {list.map((p, i) => (
          <button key={p.id} onClick={() => gallery(list, i)}>
            <Pic id={p.pic} alt={p.name} />
            <span>
              <Maximize2 />
            </span>
          </button>
        ))}
      </div>
      {!list.length && <p>No photos in this collection yet.</p>}
    </section>
  );
}
function Events() {
  const { open } = useCafe();
  return (
    <section className="events light" id="events">
      <Pic id="friends" alt="A group enjoying a café celebration" />
      <Reveal>
        <Label>Special events · Proposed</Label>
        <h2>
          Gather at <em>Aurélia.</em>
        </h2>
        <p>
          Planning a celebration or a hands-on coffee session? Tell us what you
          have in mind. These event ideas are awaiting café approval.
        </p>
        <ul>
          {events.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
        <button className="btn" onClick={() => open("event")}>
          Enquire About Events <ArrowUpRight />
        </button>
      </Reveal>
    </section>
  );
}
const samples = [
  "We came for a quick espresso. Two hours later, we were sharing tiramisu and still catching up.",
  "The first sip of the Spanish latte tasted like caramel. I saved the last bit of croissant to dip in it.",
  "There’s a table by the window where the afternoon light lands just right. It’s where I would spend a quiet Sunday.",
];
function Quote() {
  const [i, set] = useState(0);
  return (
    <section className="block wrap quote">
      <Label>Sample testimonials · Demo</Label>
      <motion.blockquote
        key={i}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        aria-live="polite"
      >
        “{samples[i]}”
      </motion.blockquote>
      <Arrows label="testimonial" cycle={(by) => set((i + by + 3) % 3)} />
    </section>
  );
}
const social: Photo[] = [
  "pour",
  "friends",
  "food5",
  "corner",
  "food13",
  "date",
].map((pic, i) => ({
  pic,
  name: [
    "Latte art",
    "Brunch together",
    "Spanish latte",
    "A sunlit seat",
    "Pancakes",
    "Date night",
  ][i],
  id: pic,
  category: "Life",
}));
function Social() {
  const {
    data: { settings: s },
    gallery,
    open,
  } = useCafe();
  return (
    <section className="social">
      <div className="sectionLine wrap">
        <h2>
          Life at <em>Aurélia</em>
        </h2>
        <button
          className="under"
          onClick={() =>
            s.instagram
              ? window.open(s.instagram, "_blank", "noopener,noreferrer")
              : open("instagram")
          }
        >
          <Camera />
          Visit Instagram
          <ArrowUpRight />
        </button>
      </div>
      <div>
        {social.map((p, i) => (
          <button
            key={p.pic}
            className="crop"
            onClick={() => gallery(social, i)}
          >
            <Pic id={p.pic} alt={p.name} />
          </button>
        ))}
      </div>
    </section>
  );
}
export default function Home() {
  return (
    <main>
      <Hero />
      <Story />
      <Menu />
      <Specials />
      <Experience />
      <Gallery />
      <Events />
      <Quote />
      <Social />
    </main>
  );
}
