import { Urbanist } from "next/font/google";
import { TemaDelPanel } from "@/components/admin/tema-panel";
import "./panel.css";

const urbanist = Urbanist({
  variable: "--font-urbanist",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`panel ${urbanist.variable}`}>
      <TemaDelPanel />
      <div className="p-escena" aria-hidden />
      {children}
    </div>
  );
}
