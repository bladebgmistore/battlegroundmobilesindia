import { Suspense } from "react";
import PaymentPage from "@/components/payment-page";

export const dynamic = "force-dynamic";
export const metadata = { title: "UPI Payment | Battleground Mobile India Store" };

export default function Page() {
  return (
    <Suspense fallback={<main className="grid min-h-screen place-items-center bg-[#161719] text-xs font-semibold tracking-[.15em] text-[#65a30d]">LOADING PAYMENT...</main>}>
      <PaymentPage />
    </Suspense>
  );
}
