import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-24 pt-28 sm:px-6">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="mt-3 h-9 w-2/3" />
      <div className="mt-8 space-y-4 rounded-[24px] border border-white/[.08] bg-white/[.02] p-6">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
    </main>
  );
}
