"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import BreadCrumb from "../Acomponents/bread-crumb";
import Filters from "../Acomponents/filters";
import AllProducts from "./components/all-products";
import { Home } from "../../../../public/svg/svg";
import FreshToday from "./components/fresh-today";
import {
  clearProductsCache,
  daySeed,
  fetchProducts,
  filterProductsByCategory,
  pickFreshToday,
  shuffleProductsStable,
} from "@/lib/products";
import ErrorState from "@/components/ui/ErrorState";

const AIAgent = dynamic(() => import("@/components/ui/AIAgent"), {
  ssr: false,
  loading: () => null,
});

const CookingRecommendations = dynamic(
  () => import("./components/cooking-recommendations"),
  { loading: () => null },
);

// Hidden until meals are built from real catalog products: the current meals
// are placeholder data whose cart lines ("meal-1") the server rejects.
const SHOW_COOKING_RECOMMENDATIONS = false;

const MarketplaceContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";

  const [catalog, setCatalog] = useState<ProductCardProps[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // ?category=Fruits (e.g. from a product page breadcrumb) opens that category.
  const [selectedCat, setSelectedCat] = useState(
    () => searchParams.get("category") || "all",
  );
  const [reloadKey, setReloadKey] = useState(0);

  // A new search covers the whole catalogue, not just the category the
  // shopper happened to be browsing (e.g. searching "Efo" from Cooking Oil).
  const [lastQuery, setLastQuery] = useState(query);
  if (query !== lastQuery) {
    setLastQuery(query);
    if (query) setSelectedCat("all");
  }

  // Picking a category ends any active search, so the tab shows its own items
  // instead of the old search results filtered by that category.
  const chooseCategory = (cat: string) => {
    setSelectedCat(cat);
    if (query) router.replace("/marketplace");
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchProducts({ search: query || undefined })
      .then((list) => {
        if (!cancelled) setCatalog(list);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Could not load products.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [query, reloadKey]);

  // Browse all: mixed order (stable for the day). One category: newest first.
  const products = useMemo(() => {
    const filtered = filterProductsByCategory(catalog, selectedCat);
    if (selectedCat === "all" && !query) {
      return shuffleProductsStable(filtered, `all:${daySeed()}`);
    }
    return filtered;
  }, [catalog, selectedCat, query]);

  // Always diversify from the full catalog, not the active category tab.
  const freshToday = useMemo(() => pickFreshToday(catalog, 6), [catalog]);

  return (
    <>
      <div className="md:max-w-300  lg:mx-auto w-full px-4 py-3">
        <BreadCrumb
          item={[
            {
              title: "Home",
              href: "/marketplace",
              icon: <Home size={18} className="text-grey-300" />,
            },
            { title: "Marketplace", href: "/marketplace" },
          ]}
        />
      </div>
      <Filters selectedCat={selectedCat} setSelectedCat={chooseCategory} />
      {query && (
        <p className="px-4 md:max-w-300 md:mx-auto text-grey-300">
          Showing results for &quot;{query}&quot;
        </p>
      )}
      {error ? (
        <ErrorState
          message={error}
          onRetry={() => {
            clearProductsCache();
            setReloadKey((k) => k + 1);
          }}
        />
      ) : (
        <>
          {!query && selectedCat === "all" && (
            <FreshToday products={freshToday} loading={loading} />
          )}
          {!query &&
            selectedCat === "all" &&
            SHOW_COOKING_RECOMMENDATIONS && <CookingRecommendations />}
          <AllProducts
            key={`${selectedCat}:${query}`}
            products={products}
            loading={loading}
          />
        </>
      )}
      <AIAgent />
    </>
  );
};

const Page = () => {
  return (
    <Suspense fallback={null}>
      <MarketplaceContent />
    </Suspense>
  );
};

export default Page;
