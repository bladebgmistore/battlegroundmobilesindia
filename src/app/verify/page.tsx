import VerifyPage from "@/components/verify-page";
import { Suspense } from "react";

export const metadata = { title: "Verification Payment | Battleground Official India Store" };

export default function Page() {
  return (
    <Suspense fallback={<div className="grid min-h-[60vh] place-items-center text-sm font-bold text-[var(--text-muted)]">Loading…</div>}>
      <VerifyPage />
    </Suspense>
  );
}
