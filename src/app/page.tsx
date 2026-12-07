import HomePage from "@/components/home-page";
import { getShelfProducts, getShelfUc } from "@/lib/store-queries";

/**
 * The home page is server-rendered with a populated shelf, so the first paint
 * already shows listings instead of an empty "nothing published yet" state
 * that later swaps in. Logged-out visitors and crawlers see the same content.
 */
export const dynamic = "force-dynamic";

export default async function Page() {
  const [shelf, uc] = await Promise.all([getShelfProducts(6), getShelfUc(6)]);
  return <HomePage initialShelf={shelf} initialUc={uc} />;
}
