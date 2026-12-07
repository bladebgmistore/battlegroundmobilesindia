import { Suspense } from "react";
import PaymentPage from "@/components/payment-page";

export const dynamic = "force-dynamic";
export const metadata = { title: "UPI Payment | Battleground Official India Store" };

export default function Page() {
  return (
    <Suspense fallback={<main className="grid min-h-screen place-items-center bg-black/[.045] text-xs font-semibold text-[var(--accent)]">LOADING PAYMENT...</main>}>
      <PaymentPage />
    </Suspense>
  );
}
