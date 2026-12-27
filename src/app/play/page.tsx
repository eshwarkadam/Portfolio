import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import { LuArrowLeft } from "react-icons/lu";
import { Game } from "./game";

const sans = Geist({ variable: "--pro-sans", subsets: ["latin"] });

const title = "Fool the AI | Eshwar Kadam";
const description = "A puzzle game against a real neural network. Change up to three squares and make it see the wrong digit. Most puzzles have only one or two solutions.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/play" },
  openGraph: { type: "website", url: "/play", title, description, images: ["/og.jpg"] },
};

export default function PlayPage() {
  return (
    <div className={`${sans.variable} min-h-screen bg-[#fafaf7] text-[#0b1020]`} style={{ fontFamily: "var(--pro-sans)" }}>
      <header className="mx-auto max-w-6xl px-5 py-4">
        <Link href="/" className="inline-flex items-center gap-2 py-2 font-medium text-[#4a4f5e] transition hover:text-[#0b1020]"><LuArrowLeft /> Eshwar Kadam</Link>
      </header>
      <main className="px-5 pt-6 pb-20 md:pt-12"><Game /></main>
    </div>
  );
}
