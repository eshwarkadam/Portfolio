import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import { LuArrowLeft } from "react-icons/lu";
import { Game } from "./game";

const sans = Geist({ variable: "--pro-sans", subsets: ["latin"] });

const title = "Lie to me | Eshwar Kadam";
const description = "Think of a card and answer 8 questions. You may lie once. This page still finds your card, and your lie.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/play" },
  openGraph: { type: "website", url: "/play", title, description, images: ["/og.jpg"] },
};

export default function PlayPage() {
  return (
    <div className={`${sans.variable} min-h-screen overflow-x-clip bg-[#0b1020] text-white`} style={{ fontFamily: "var(--pro-sans)" }}>
      <header className="mx-auto max-w-6xl px-5 py-4">
        <Link href="/" className="inline-flex items-center gap-2 py-2 font-medium text-white/75 transition hover:text-white"><LuArrowLeft /> Eshwar Kadam</Link>
      </header>
      <main className="px-5 pt-2 pb-16 md:pt-6"><Game /></main>
    </div>
  );
}
