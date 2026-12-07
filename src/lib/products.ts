const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export type BackendProduct = {
  id: string;
  name: string;
  unit: string;
  currentPrice: number;
  isAvailable: boolean;
  category: string | null;
  description: string | null;
  imageUrl: string | null;
};

export function toProductCard(p: BackendProduct): ProductCardProps {
  return {
    id: p.id,
    name: p.name,
    category: p.category || "Uncategorized",
    price: p.currentPrice,
    imageURL: p.imageUrl || "/assets/Untitled design.png",
    more: p.unit,
    // The list endpoint always sends null here; undefined means "not loaded yet".
    description: p.description ?? undefined,
  };
}

type CacheEntry = {
  at: number;
  products: ProductCardProps[];
};

const memoryCache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 60_000;
const inflight = new Map<string, Promise<ProductCardProps[]>>();

function cacheKey(params?: { search?: string; category?: string }) {
  return `${params?.search?.trim().toLowerCase() ?? ""}|${(params?.category ?? "all").toLowerCase()}`;
}

export function filterProductsByCategory(
  products: ProductCardProps[],
  category: string,
): ProductCardProps[] {
  if (!category || category === "all") return products;
  if (category.toLowerCase() === "other") {
    return products.filter((p) => {
      const c = (p.category || "").trim().toLowerCase();
      return !c || c === "other" || c === "uncategorized";
    });
  }
  const wanted = category.toLowerCase();
  return products.filter((p) => (p.category || "").toLowerCase() === wanted);
}

/** Simple seeded PRNG so a shuffle stays the same for a given seed. */
function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** YYYY-MM-DD in local time. Used so Browse all stays mixed but stable for the day. */
export function daySeed(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Stable shuffle for "All items": mixed categories, but the same order for a
 * given seed (e.g. today's date) so a refresh doesn't reshuffle every time.
 */
export function shuffleProductsStable(
  products: ProductCardProps[],
  seed: string,
): ProductCardProps[] {
  const out = products.slice();
  const rand = mulberry32(hashSeed(seed));
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Fresh Today: one recent item from each category first, then fill remaining
 * slots so the strip is a mix instead of one upload batch.
 * Input is assumed newest-first (API order).
 */
export function pickFreshToday(
  products: ProductCardProps[],
  limit = 6,
): ProductCardProps[] {
  if (products.length <= limit) return products.slice();

  const picked: ProductCardProps[] = [];
  const seenIds = new Set<string>();
  const seenCats = new Set<string>();

  for (const p of products) {
    if (picked.length >= limit) break;
    const cat = (p.category || "Uncategorized").trim().toLowerCase() || "uncategorized";
    if (seenCats.has(cat)) continue;
    seenCats.add(cat);
    seenIds.add(p.id);
    picked.push(p);
  }

  for (const p of products) {
    if (picked.length >= limit) break;
    if (seenIds.has(p.id)) continue;
    seenIds.add(p.id);
    picked.push(p);
  }

  return picked;
}

export async function fetchProducts(params?: {
  search?: string;
  category?: string;
}): Promise<ProductCardProps[]> {
  const key = cacheKey(params);
  const hit = memoryCache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
    return hit.products;
  }

  const pending = inflight.get(key);
  if (pending) return pending;

  const request = (async () => {
    const query = new URLSearchParams();
    if (params?.search?.trim()) query.set("search", params.search.trim());
    if (params?.category && params.category !== "all") {
      query.set("category", params.category);
    }
    const qs = query.toString();

    const res = await fetch(
      `${API_URL}/storefront-products${qs ? `?${qs}` : ""}`,
    );
    if (!res.ok) {
      throw new Error("Could not load products. Please try again.");
    }
    const data = (await res.json()) as BackendProduct[];
    const products = data.map(toProductCard);
    memoryCache.set(key, { at: Date.now(), products });
    return products;
  })();

  inflight.set(key, request);
  try {
    return await request;
  } finally {
    inflight.delete(key);
  }
}

const detailCache = new Map<string, Promise<ProductCardProps>>();

/** Single product incl. description (the list endpoint omits it to stay small). */
export function fetchProductDetail(id: string): Promise<ProductCardProps> {
  const hit = detailCache.get(id);
  if (hit) return hit;
  const request = fetch(
    `${API_URL}/storefront-products/${encodeURIComponent(id)}`,
  ).then(async (res) => {
    if (!res.ok) throw new Error("Could not load product details.");
    return toProductCard((await res.json()) as BackendProduct);
  });
  detailCache.set(id, request);
  request.catch(() => detailCache.delete(id));
  return request;
}

/** Drop client cache after cart-side mutations that shouldn't apply to products, or when forcing refresh. */
export function clearProductsCache() {
  memoryCache.clear();
  detailCache.clear();
}
