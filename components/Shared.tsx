"use client";
import { type ReactNode, useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { image, url } from "@/lib/cafe";
export function Logo() {
  return (
    <a
      className="logo"
      href={url() + "#home"}
      aria-label="Aurélia Coffee and Kitchen home"
    >
      <span>
        AURÉLIA<small>Coffee &amp; Kitchen</small>
      </span>
    </a>
  );
}
export function Label({ children }: { children: ReactNode }) {
  return (
    <div className="label">
      <i />
      {children}
    </div>
  );
}
export function Reveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px 40px 0px" }}
      transition={{ duration: 0.65, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
export function Pic({
  id,
  alt = "",
  className = "",
}: {
  id: string;
  alt?: string;
  className?: string;
}) {
  return <img className={className} src={image(id)} alt={alt} loading="lazy" />;
}
export function Arrows({
  cycle,
  label,
}: {
  cycle: (by: number) => void;
  label: string;
}) {
  return (
    <div className="arrows">
      <button
        className="circle"
        aria-label={"Previous " + label}
        onClick={() => cycle(-1)}
      >
        <ArrowLeft />
      </button>
      <button
        className="circle"
        aria-label={"Next " + label}
        onClick={() => cycle(1)}
      >
        <ArrowRight />
      </button>
    </div>
  );
}
export function Modal({
  label,
  variant = "",
  children,
  close,
}: {
  label: string;
  variant?: string;
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    const old = document.body.style.overflow;
    d.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      d.close();
      document.body.style.overflow = old;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={variant}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="modalInner">
        <button className="circle close" onClick={close} aria-label="Close">
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
export function Whats() {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M16 2a13.7 13.7 0 0 0-11.9 20.5L2 30l7.7-2A13.8 13.8 0 1 0 16 2m0 2.4a11.4 11.4 0 1 1-5.9 21.2l-.4-.2-4.3 1.1 1.2-4.2-.3-.5A11.4 11.4 0 0 1 16 4.4m-5.6 5.9c.4-.4.7-.5 1.1-.5h.9c.3 0 .6.1.8.7l1.2 2.9c.2.4.1.7-.1 1l-1 1.2c-.2.2-.2.4 0 .7 1 1.8 2.4 3 4.4 3.8.4.2.6.1.8-.1l1.4-1.7c.3-.3.5-.4.9-.2l2.8 1.4c.4.2.6.3.6.6 0 .4-.2 1.9-.9 2.4-.7.7-2 1.1-3.1 1-1.4-.1-4.3-1.2-6.8-3.5-2-1.8-4.1-4.6-4.2-6.9 0-1.2.4-2.1 1.2-2.8"
      />
    </svg>
  );
}
