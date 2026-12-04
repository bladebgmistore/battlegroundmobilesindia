import Link from "next/link";
import { FiArrowLeft, FiCrosshair } from "react-icons/fi";
import { GridBackdrop } from "@/components/site-chrome";

export const metadata = {
  title: "404: Page Not Found | Battleground India Store",
};

export default function NotFound() { return <main className="relative grid min-h-screen place-items-center overflow-hidden px-5 text-center"><GridBackdrop /><div className="relative"><FiCrosshair className="mx-auto text-5xl text-[#5eead4]"/><p className="mt-6 text-[11px] font-black tracking-[.2em] text-[#5eead4]">OUT OF BOUNDS</p><h1 className="mt-3 text-6xl font-black tracking-[-.08em] text-[#f2f2ef]">404</h1><p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-slate-400">This page does not exist. Return to the store and find your next upgrade.</p><Link href="/" className="btn-primary mt-7 inline-flex items-center gap-2"><FiArrowLeft/> RETURN HOME</Link></div></main>; }
