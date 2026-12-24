import { Reservation } from "@/components/Forms";
import { image } from "@/lib/cafe";
export const metadata = { title: "Reserve a Table" };
export default function Page() {
  return (
    <main
      className="page booking"
      style={{
        backgroundImage:
          "linear-gradient(#0c08059c,#0c08059c),url(" + image("corner") + ")",
      }}
    >
      <div className="paper">
        <h1 className="sr-only">Table reservation</h1>
        <Reservation page />
      </div>
    </main>
  );
}
