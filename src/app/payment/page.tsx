import { Suspense } from "react";
import PaymentPage from "@/components/payment-page";

export const dynamic = "force-dynamic";
export const metadata = { title: "UPI Payment | Battleground Mobile India Store" };

export default function Page() {
  return (
    <Suspense fallback={<main className="grid min-h-screen place-items-center bg-[#141c2c] text-xs font-semibold text-[#5fe0b0]">LOADING PAYMENT...</main>}>
      <PaymentPage />
    </Suspense>
  );
}
