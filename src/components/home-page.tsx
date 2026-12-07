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
import { LiveShelf, type ShelfCard } from "@/components/sections/live-shelf";
import { ShopRail, type RailDepartment } from "@/components/sections/shop-rail";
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

/** A UC bundle, flattened into the same card shape the shelf renders. */
export type ShelfUc = {
  id: string;
  ucAmount: number;
  price: number;
  bonusLabel?: string | null;
};

export default function HomePage({
  initialShelf = [],
  initialUc = [],
}: {
  initialShelf?: ShelfItem[];
  initialUc?: ShelfUc[];
}) {
  const { products, ucPackages, categories, loading } = useStoreCatalog();

  /* Server rows paint immediately; once the client catalogue resolves it takes
     over. Falling back rather than replacing means the shelf never blinks empty. */
  const live = useMemo(() => {
    const fromClient = products.filter((p) => isVisible(p) && p.image).slice(0, 5);
    if (fromClient.length > 0) return fromClient;
    return initialShelf;
  }, [products, initialShelf]);
  const categoryCount = useMemo(() => categories.filter((c) => isVisible(c)).length, [categories]);

  /* The shelf is deliberately mixed. The catalogue already holds accounts,
     UC bundles and cars, and showing only accounts made the rail look
     static — three near-identical cards on every visit.

     Server rows and client rows are merged rather than one replacing the
     other: the server list is what the first paint has, and the client fetch
     adds whatever it knows beyond that. Replacing wholesale meant the shelf
     lost its UC rows the moment the (accounts-only) client list landed. */
  const shelf: ShelfCard[] = useMemo(() => {
    const accountSource: ShelfItem[] = live.length > 0 ? live : initialShelf;
    const seen = new Set<string>();

    const accounts = accountSource
      .filter((item) => {
        if (seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      })
      .map((item) => ({
        id: item.id,
        title: item.title,
        meta: item.categorySlug ? item.categorySlug.replace(/-/g, " ") : "BGMI account",
        price: item.price ?? 0,
        image: item.image,
        href: categoryHref(item.categorySlug),
      }));

    const ucSource = ucPackages.length > 0 ? ucPackages : initialUc;
    const uc = ucSource.map((pack) => ({
      id: pack.id,
      title: `${pack.ucAmount.toLocaleString("en-IN")} UC`,
      meta: pack.bonusLabel ? `UC bundle · ${pack.bonusLabel}` : "UC bundle",
      price: pack.price,
      image: "",
      href: "/uc",
    }));

    return [...accounts, ...uc];
  }, [live, initialShelf, ucPackages, initialUc]);

  /* Departments for the band under the hero. Counts are read off the same
     catalogue the shelf renders, so the numbers cannot drift apart. */
  const departments: RailDepartment[] = useMemo(() => {
    /* Counts come from the raw catalogue, not from the shelf window. The shelf
       only carries what it is about to render; these numbers are about total
       stock, so reading them off the rail would undercount. */
    const accountsSrc = live.length > 0 ? live : initialShelf;
    const ucSrc = ucPackages.length > 0 ? ucPackages : initialUc;

    const categoryOf = (slug: string) => slug?.toLowerCase() ?? "";

    const accounts = accountsSrc.filter((p) => categoryOf(p.categorySlug).includes("account"));
    const cars = accountsSrc.filter((p) => {
      const c = categoryOf(p.categorySlug);
      return c.includes("car") || c.includes("supercar");
    });
    /* An account whose category is a premium skin collection still counts as an
       account; only cars and UC are pulled out. */
    const accountCount = accountsSrc.length - cars.length;

    const lowest = (prices: number[]) => {
      const valid = prices.filter((p) => p > 0);
      return valid.length === 0 ? "—" : formatINR(Math.min(...valid));
    };

    return [
      {
        key: "accounts",
        label: "BGMI accounts",
        blurb: "Level, skins, UC balance and garage written down before you buy.",
        count: Math.max(0, accountCount),
        countLabel: "live now",
        price: lowest(accountsSrc.filter((p) => !cars.includes(p)).map((p) => p.price ?? 0)),
        priceLabel: "from",
        href: "/accounts",
      },
      {
        key: "uc",
        label: "UC bundles",
        blurb: "Credited to the UID you give at checkout, usually within minutes.",
        count: ucSrc.length,
        countLabel: "bundles",
        price: lowest(ucSrc.map((p) => p.price ?? 0)),
        priceLabel: "from",
        href: "/uc",
      },
      {
        key: "cars",
        label: "Supercars",
        blurb: "Single and multi-car garages, verified against the listing.",
        count: cars.length,
        countLabel: "in stock",
        price: lowest(cars.map((p) => p.price ?? 0)),
        priceLabel: "from",
        href: "/special/super-cars",
      },
    ];
  }, [live, initialShelf, ucPackages, initialUc]);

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
          <ShopRail departments={departments} />

          <Stats
            items={[
              { value: loading ? "—" : String(live.length).padStart(2, "0"), label: "Listings live" },
              { value: String(categoryCount).padStart(2, "0"), label: "Collections" },
              { value: "48h", label: "Replacement" },
              { value: "24/7", label: "Support" },
            ]}
          />

          <LiveShelf
            items={shelf}
            heading="On the shelf now"
            eyebrow={loading ? "Reading live inventory" : "Live inventory"}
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
            <p className="flex items-center gap-2 text-[11px] text-[var(--text-faint)]">
              <Clock className="h-3.5 w-3.5 text-[var(--accent)]" />
              Replies during support hours, usually within the hour
            </p>
          </CtaBand>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
