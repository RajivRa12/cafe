import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/cormorant-garamond";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "./style.css";
import Shell from "@/components/Shell";
import { image } from "@/lib/cafe";
const title = "Aurélia — Coffee & Kitchen";
const description =
  "Explore handcrafted coffee, slow brunches and candlelit dinners at Aurélia. Browse the menu, choose your favourites and request a table.";
export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_ORIGIN || "http://localhost:3000"),
  title: { default: title, template: "%s | " + title },
  description,
  openGraph: { title, description, images: [image("hero")], type: "website" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" data-scroll-behavior="smooth">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
