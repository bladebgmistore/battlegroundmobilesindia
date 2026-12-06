"use client";

/**
 * HomePage — rebuilt from the block set, not from the old landing sections.
 *
 * Composition: AcmeHero (floating pill nav + centred hero + glass preview)
 *   -> Stats      (one hairline row of figures)
 *   -> ProductGrid (catalogue rows)
 *   -> Features   (numbered spec sheet)
 *   -> CtaBand    (the single rich moment)
 *
 * The previous build stacked a dot-grid hero, a parallax collage, a bespoke
 * stats strip, an interactive bento and a Watermelon feature grid on top of
 * each other. That is four competing focal points; this page has one.
 */
import Link from "next/link";
import { useMemo } from "react";
import { ArrowRight, Clock, Layers, RefreshCw, ShieldCheck, Wallet } from "lucide-react";

import { AcmeHero } from "@/components/ui/acme-hero";
import { Button } from "@/components/ui/button";
import { CtaBand } from "@/components/sections/cta-band";
import { Features, type FeatureItem } from "@/components/sections/features";
import { ProductGrid, type ProductRow } from "@/components/sections/product-grid";
import { Stats } from "@/components/sections/stats";
import { Reviews } from "@/components/sections/reviews";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { categoryHref, isVisible } from "@/lib/catalog";
import { formatINR, reviews } from "@/lib/store-data";
import { useStoreCatalog } from "@/lib/use-store-catalog";

const PILLARS: FeatureItem[] = [
  {
    title: "Every listing is inspected",
    body: "Accounts arrive with their inventory written down — level, skins, UC balance — so the thing you buy is the thing you read about.",
    icon: ShieldCheck,
  },
  {
    title: "Handover is guided, not dropped",
    body: "A person walks the transfer. Credentials land in your order section, and the team stays reachable until you are inside the account.",
    icon: Layers,
  },
  {
    title: "UC lands on the UID you gave",
    body: "The player UID from checkout is re-read against the order before credit is issued. No guessing which account was meant.",
    icon: Wallet,
  },
  {
    title: "48 hours to change your mind",
    body: "If something does not match the listing, the replacement window is 48 hours — written down, not implied.",
    icon: RefreshCw,
  },
];

export type ShelfItem = {
  id: string;
  title: string;
  price: number;
  image: string;
  categorySlug: string;
};

export default function HomePage({ initialShelf = [] }: { initialShelf?: ShelfItem[] }) {
  const { products, categories, loading } = useStoreCatalog();

  /* Server rows paint immediately; once the client catalogue resolves it takes
     over. Falling back rather than replacing means the shelf never blinks empty. */
  const live = useMemo(() => {
    const fromClient = products.filter((p) => isVisible(p) && p.image).slice(0, 5);
    if (fromClient.length > 0) return fromClient;
    return initialShelf;
  }, [products, initialShelf]);
  const categoryCount = useMemo(() => categories.filter((c) => isVisible(c)).length, [categories]);

  const rows: ProductRow[] = useMemo(
    () =>
      live.map((item) => ({
        id: item.id,
        href: categoryHref(item.categorySlug),
        title: item.title,
        meta: item.categorySlug ? item.categorySlug.replace(/-/g, " ") : "BGMI",
        price: formatINR(item.price ?? 0),
        image: item.image,
        action: (
          <Button asChild variant="ghost" size="sm" className="rounded-full px-3">
            <Link href={categoryHref(item.categorySlug)} aria-label={`View ${item.title}`}>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        ),
      })),
    [live],
  );

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="pb-24">
        <AcmeHero
          links={[
            { label: "Accounts", href: "/accounts" },
            { label: "UC", href: "/uc" },
            { label: "Rewards", href: "/rewards" },
            { label: "Support", href: "/support" },
          ]}
          primaryAction={{ label: "Browse accounts", href: "/accounts" }}
          secondaryAction={{ label: "Buy UC", href: "/uc" }}
          listings={live.slice(0, 3).map((item) => ({
            id: item.id,
            title: item.title,
            price: formatINR(item.price ?? 0),
            image: item.image,
          }))}
        />

        <div className="space-y-20 sm:space-y-24">
          <Stats
            items={[
              { value: loading ? "—" : String(live.length).padStart(2, "0"), label: "Listings live" },
              { value: String(categoryCount).padStart(2, "0"), label: "Collections" },
              { value: "48h", label: "Replacement" },
              { value: "24/7", label: "Support" },
            ]}
          />

          <ProductGrid
            heading="On the shelf now"
            eyebrow="Live inventory"
            items={rows}
            emptyLabel={loading ? "Loading the shelf…" : "Nothing published yet — check back shortly."}
          />

          <Reviews reviews={reviews} />

          <Features
            heading="What buying here actually involves"
            eyebrow="How it works"
            items={PILLARS}
          />

          <CtaBand
            heading="Pick the account, or let the team find it for you."
            body="Browse the collections yourself, or send the team a budget and let them shortlist three accounts that fit it."
            primary={{ label: "Browse accounts", href: "/accounts" }}
            secondary={{ label: "Talk to support", href: "/support" }}
          >
            <p className="flex items-center gap-2 text-[11px] text-[#7e8aa0]">
              <Clock className="h-3.5 w-3.5 text-[#7fb6ff]" />
              Replies during support hours, usually within the hour
            </p>
          </CtaBand>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
