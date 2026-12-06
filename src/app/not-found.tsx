import Link from "next/link";
import { GridBackdrop } from "@/components/site-chrome";

import { ArrowLeft, Crosshair } from "lucide-react";

export const metadata = {
  title: "404: Page Not Found | Battleground Official India Store",
};

export default function NotFound() { return <main className="relative grid min-h-screen place-items-center overflow-hidden px-5 text-center"><GridBackdrop /><div className="relative"><Crosshair className="mx-auto text-5xl text-[#8fdcff]"/><p className="mt-6 text-[11px] font-semibold text-[#8fdcff]">OUT OF BOUNDS</p><h1 className="mt-3 text-6xl font-semibold tracking-[-.08em] text-[#f2f5fa]">404</h1><p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-[#9aa6bc]">This page does not exist. Return to the store and find your next upgrade.</p><Link href="/" className="btn-primary mt-7 inline-flex items-center gap-2"><ArrowLeft/> RETURN HOME</Link></div></main>; }
