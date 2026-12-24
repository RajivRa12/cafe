import { createContext, useContext } from "react";
import { Item, initial, Photo } from "./cafe";
import type { Change } from "./store";
export type Panel =
  | "reserve"
  | "order"
  | "cart"
  | "whatsapp"
  | "event"
  | "privacy"
  | "terms"
  | "instagram"
  | "directions"
  | "film"
  | "product"
  | "gallery"
  | null;
export const Context = createContext({
  data: initial,
  ready: false,
  save: async (fn: Change) => {
    void fn;
  },
  open: (p: Panel) => {
    void p;
  },
  product: (item: Item) => {
    void item;
  },
  gallery: (photos: Photo[], i: number) => {
    void photos;
    void i;
  },
  chat: (topic: string) => {
    void topic;
  },
});
export const useCafe = () => useContext(Context);
